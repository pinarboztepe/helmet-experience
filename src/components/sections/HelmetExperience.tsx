"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { assembledPose, type HelmetController, type HelmetPose } from "@/components/helmet/helmet-config";

import "./story.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const HelmetCanvas = dynamic(() => import("@/components/helmet/HelmetCanvas"), { ssr: false });

const revealPose: HelmetPose = {
  ...assembledPose, rotationY: 0.49, cameraX: 0.12, cameraY: 0.31,
  cameraZ: 3.92, modelX: 0.76, visorAngle: -0.56,
};

const explodedPose: HelmetPose = {
  ...assembledPose, rotationY: -0.71, cameraY: 0.42, cameraZ: 8.25,
  modelX: 0.19, modelY: 0.15, separation: 1, visorAngle: -0.12,
};

const reassembledPose: HelmetPose = {
  ...assembledPose, rotationY: -0.87, cameraZ: 5.38, modelX: 0.73,
};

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
  const [hasRendered, setHasRendered] = useState(false);
  const [cinematicInView, setCinematicInView] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const element = experience.current;
    if (!element) return;
    // The top inset removes the zero-area intersection at direct #collection navigation.
    const observer = new IntersectionObserver(([entry]) => setCinematicInView(entry.isIntersecting), {
      rootMargin: "-2px 0px 0px",
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const controller = useRef<HelmetController["current"]>({ pose: { ...assembledPose }, invalidate: null });
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const onReady = useCallback((invalidate: () => void) => {
    const scene = controller.current;
    scene.invalidate = invalidate;
    setHasRendered(true);
    setStatus((current) => current === "loading" ? "ready" : current);

    return () => {
      if (scene.invalidate === invalidate) scene.invalidate = null;
      setStatus((current) => current === "ready" ? "loading" : current);
    };
  }, []);
  const onFailure = useCallback(() => {
    setHasRendered(false);
    setStatus("failed");
  }, []);

  const showCanvas = Boolean(modelUrl);
  const renderCanvas = showCanvas && status !== "failed";

  useEffect(() => {
    if (!modelUrl || !cinematicInView || status !== "loading") return;
    const timeout = window.setTimeout(() => setStatus("failed"), 12000);
    return () => window.clearTimeout(timeout);
  }, [cinematicInView, modelUrl, status]);

  useGSAP(() => {
    if (!showCanvas || !track.current || !experience.current) return;

    const story = track.current;
    const scope = experience.current;
    const motion = gsap.matchMedia();

    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const chapters = Array.from(story.querySelectorAll<HTMLElement>(".story-chapter"));
      const pose = controller.current.pose;
      let animation: gsap.Context | undefined;
      let dimensions = "";
      let frame = 0;

      function measureAndBuild() {
        const height = window.innerHeight;
        const origin = story.getBoundingClientRect().top;
        const starts = chapters.map((chapter) => Math.round(chapter.getBoundingClientRect().top - origin));
        const end = story.offsetHeight - height * 0.42;
        const signature = [height, end, ...starts].join("|");
        if (signature === dimensions) return;
        dimensions = signature;

        animation?.revert();
        Object.assign(pose, assembledPose);

        animation = gsap.context(() => {
          const [reveal, anatomy, engineering, reassembly] = starts;
          const assembledAt = reassembly + height * 0.68;
          const fadeAt = Math.max(assembledAt + height * 0.12, end - height * 0.44);
          const timeline = gsap.timeline({ defaults: { ease: "none" }, paused: true });
          const viewport = scope.querySelector(".helmet-viewport");

          timeline
            .to(".hero-footer", { autoAlpha: 0, duration: height * 0.075 }, 0)
            .to("#hero-heading", { opacity: 0, duration: height * 0.46 }, height * 0.08)
            .to(pose, { rotationY: -0.86, duration: reveal, ease: "sine.out" }, 0)
            .to(pose, { ...revealPose, duration: (anatomy - reveal) * 0.79, ease: "sine.inOut" }, reveal)
            .to(pose, { ...explodedPose, duration: engineering - anatomy, ease: "sine.inOut" }, anatomy)
            .to(pose, { callouts: 1, duration: height * 0.16 }, engineering)
            .to(pose, { callouts: 0, duration: height * 0.18 }, reassembly - height * 0.23)
            .to(pose, { ...reassembledPose, duration: assembledAt - reassembly, ease: "sine.inOut" }, reassembly)
            .to(pose, { cameraZ: 5.72, duration: end - fadeAt, ease: "sine.in" }, fadeAt)
            .to(".helmet-atmosphere", { "--atmosphere": "#221115", "--glow-x": "66%", duration: height * 0.8 }, reveal - height * 0.15)
            .to(".helmet-atmosphere", { "--atmosphere": "#171b22", "--glow-x": "49%", duration: height * 0.85 }, anatomy)
            .to(".helmet-atmosphere", { "--atmosphere": "#25262a", "--glow-x": "58%", duration: height * 0.65 }, engineering - height * 0.15)
            .to(".helmet-atmosphere", { "--atmosphere": "#211816", "--glow-x": "57%", duration: height * 0.65 }, reassembly)
            .to(".helmet-atmosphere", { "--atmosphere": "#eae9e5", "--atmosphere-base": "#eae9e5", duration: end - fadeAt }, fadeAt);

          if (viewport) timeline.to(viewport, { opacity: 0, duration: end - fadeAt }, fadeAt);

          chapters.forEach((section, index) => {
            const copy = section.querySelector(".chapter-copy");
            const lines = section.querySelectorAll(".chapter-line");
            const support = section.querySelector(".chapter-support span");
            const enter = Math.max(0, starts[index] - height * 0.09);
            const leave = index === chapters.length - 1 ? fadeAt - height * 0.12 : starts[index + 1] - height * 0.22;

            timeline.fromTo(copy, { autoAlpha: 0 }, { autoAlpha: 1, duration: height * 0.15 }, enter)
              .fromTo(lines, { yPercent: 105 }, {
                yPercent: 0, duration: height * 0.20, stagger: height * 0.045, ease: "sine.out",
              }, enter)
              .fromTo(support, { yPercent: 103 }, {
                yPercent: 0, duration: height * 0.15, ease: "sine.out",
              }, enter + height * 0.13)
              .to(copy, { autoAlpha: 0, duration: height * 0.12 }, leave);
          });

          ScrollTrigger.create({
            trigger: story,
            start: "top top",
            end: `+=${end}`,
            scrub: true,
            animation: timeline,
            onUpdate: () => controller.current.invalidate?.(),
            onRefresh: () => controller.current.invalidate?.(),
          });
        }, scope);
      }

      function scheduleMeasure() {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(measureAndBuild);
      }

      measureAndBuild();
      const observer = new ResizeObserver(scheduleMeasure);
      observer.observe(story);
      window.addEventListener("resize", scheduleMeasure);

      return () => {
        observer.disconnect();
        window.removeEventListener("resize", scheduleMeasure);
        cancelAnimationFrame(frame);
        animation?.revert();
        Object.assign(pose, assembledPose);
        controller.current.invalidate?.();
      };
    }, scope);

    return () => motion.revert();
  }, { scope: experience, dependencies: [showCanvas], revertOnUpdate: true });

  const ready = Boolean(showCanvas && (status === "ready" || hasRendered));

  return (
    <ProductCanvasAllowed.Provider value={!cinematicInView}>
      <div
        className="helmet-experience"
        data-model-available={Boolean(showCanvas)}
        data-model-ready={ready}
        ref={experience}
      >
        <div className="helmet-atmosphere" aria-hidden="true" />
        <div className="helmet-viewport">
          <Image
            className="helmet-poster"
            src="/images/helmet-hero.webp"
            alt=""
            width={1440}
            height={900}
            sizes="100vw"
            preload
            unoptimized
          />
          {renderCanvas && cinematicInView && modelUrl && (
            <HelmetCanvas
              key={attempt}
              url={modelUrl}
              controller={controller}
              onReady={onReady}
              onFailure={onFailure}
            />
          )}
          {status === "failed" && modelUrl && (
            <button
              className="helmet-retry"
              type="button"
              onClick={() => {
                setStatus("loading");
                setAttempt((value) => value + 1);
              }}
            >
              Retry 3D preview
            </button>
          )}
          <span className="sr-only" role="status">
            {status === "loading" ? "Interactive helmet view is loading; the static preview remains visible." :
              status === "failed" ? "Interactive helmet view failed; the static preview remains visible." : ""}
          </span>
        </div>
        <div className="helmet-track" ref={track}>{children}</div>
      </div>
      {collection}
    </ProductCanvasAllowed.Provider>
  );
}
