"use client";

import dynamic from "next/dynamic";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HelmetLoader } from "@/components/helmet/HelmetLoader";
import { assembledPose, type HelmetController, type HelmetPose } from "@/components/helmet/helmet-config";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const HelmetCanvas = dynamic(() => import("@/components/helmet/HelmetCanvas"), { ssr: false });

const revealPose: HelmetPose = {
  ...assembledPose, rotationY: 0.52, cameraZ: 4.9, modelX: 0.54, visorAngle: -0.56,
};

const explodedPose: HelmetPose = {
  ...assembledPose, rotationY: -0.71, cameraY: 0.48, cameraZ: 8.15,
  modelX: 0.10, modelY: 0.15, separation: 1, visorAngle: -0.12,
};

const reassembledPose: HelmetPose = {
  ...assembledPose, rotationY: -0.87, cameraZ: 4.7, modelX: 0.55,
};

const chapterStarts = [0.12, 0.275, 0.52, 0.75];
const ProductCanvasAllowed = createContext(true);

export function useProductCanvasAllowed() {
  return useContext(ProductCanvasAllowed);
}

export function HelmetExperience({
  children,
  modelUrl,
  collection,
}: {
  children: ReactNode;
  modelUrl: string | null;
  collection: ReactNode;
}) {
  const experience = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [cinematicInView, setCinematicInView] = useState(true);

  useEffect(() => {
    const element = experience.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setCinematicInView(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const controller = useRef<HelmetController["current"]>({ pose: { ...assembledPose }, invalidate: null });
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const onReady = useCallback((invalidate: () => void) => {
    const scene = controller.current;
    scene.invalidate = invalidate;
    setStatus((current) => current === "loading" ? "ready" : current);

    return () => {
      if (scene.invalidate === invalidate) scene.invalidate = null;
    };
  }, []);
  const onFailure = useCallback(() => setStatus("failed"), []);

  useGSAP(() => {
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const chapters = gsap.utils.toArray<HTMLElement>("[data-experience-chapter]", track.current);
      const pose = controller.current.pose;
      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        onUpdate: () => controller.current.invalidate?.(),
        scrollTrigger: {
          trigger: track.current,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });

      timeline
        .to("#hero-heading", { opacity: 0, duration: 0.095 }, 0.015)
        .to(".hero-footer", { autoAlpha: 0, duration: 0.016 }, 0)
        .to(pose, { rotationY: -0.82, duration: 0.15, ease: "sine.out" }, 0)
        .to(pose, { ...revealPose, duration: 0.15, ease: "sine.inOut" }, 0.15)
        .to(pose, { ...explodedPose, duration: 0.25, ease: "sine.inOut" }, 0.30)
        .to(pose, { callouts: 1, duration: 0.045 }, 0.55)
        .to(pose, { callouts: 0, duration: 0.055 }, 0.705)
        .to(pose, { ...reassembledPose, duration: 0.19, ease: "sine.inOut" }, 0.76)
        .to(pose, { cameraZ: 5.30, duration: 0.05, ease: "sine.in" }, 0.95)
        .to(".helmet-atmosphere", { "--atmosphere": "#221115", "--glow-x": "66%", duration: 0.16 }, 0.13)
        .to(".helmet-atmosphere", { "--atmosphere": "#131822", "--glow-x": "43%", duration: 0.20 }, 0.32)
        .to(".helmet-atmosphere", { "--atmosphere": "#1a1d1d", "--glow-x": "67%", duration: 0.20 }, 0.55)
        .to(".helmet-atmosphere", { "--atmosphere": "#211816", "--glow-x": "57%", duration: 0.17 }, 0.76)
        .to(".helmet-atmosphere", { "--atmosphere": "#eae9e5", "--atmosphere-base": "#eae9e5", duration: 0.05 }, 0.95)
        .to("#reassembly .chapter-copy", { autoAlpha: 0, duration: 0.04 }, 0.945);

      const viewport = experience.current?.querySelector(".helmet-viewport");
      if (viewport) timeline.to(viewport, { opacity: 0, duration: 0.05 }, 0.95);

      chapters.forEach((chapter, index) => {
        timeline.fromTo(chapter.querySelectorAll(".chapter-line"), { yPercent: 108 }, {
          yPercent: 0,
          duration: 0.044,
          stagger: 0.008,
          ease: "sine.out",
          immediateRender: true,
        }, chapterStarts[index]);
        timeline.fromTo(chapter.querySelector(".chapter-support"), { opacity: 0, y: 9 }, {
          opacity: 1,
          y: 0,
          duration: 0.031,
          immediateRender: true,
        }, chapterStarts[index] + 0.030);
      });

      return () => {
        Object.assign(pose, assembledPose);
        controller.current.invalidate?.();
      };
    }, experience);

    return () => motion.revert();
  }, { scope: experience });

  const showCanvas = modelUrl && status !== "failed";
  const ready = Boolean(showCanvas && status === "ready");

  return (
    <ProductCanvasAllowed.Provider value={!cinematicInView}>
      <div
        className="helmet-experience"
        data-model-available={Boolean(showCanvas)}
        data-model-ready={ready}
        ref={experience}
      >
        <div className="helmet-atmosphere" aria-hidden="true" />
        {showCanvas && (
          <div className="helmet-viewport">
            {cinematicInView && (
              <HelmetCanvas
                url={modelUrl}
                controller={controller}
                onReady={onReady}
                onFailure={onFailure}
              />
            )}
            {!ready && cinematicInView && <HelmetLoader />}
          </div>
        )}
        <div className="helmet-track" ref={track}>{children}</div>
      </div>
      {collection}
    </ProductCanvasAllowed.Provider>
  );
}
