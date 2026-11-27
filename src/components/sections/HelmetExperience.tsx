"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HelmetLoader } from "@/components/helmet/HelmetLoader";
import { assembledPose, type HelmetController } from "@/components/helmet/helmet-config";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const HelmetCanvas = dynamic(() => import("@/components/helmet/HelmetCanvas"), { ssr: false });

const chapterPoses = [
  { ...assembledPose, rotationY: 0.35, cameraZ: 4.5, modelX: 0.55 },
  { ...assembledPose, rotationY: 0.95, cameraY: 0.38, cameraZ: 4.3, modelX: 0.6 },
  { ...assembledPose, rotationY: 1.65, cameraY: 0.55, cameraZ: 4.4, modelX: 0.6 },
  { ...assembledPose, modelX: 0.5 },
];

export function HelmetExperience({
  children,
  modelUrl,
}: {
  children: ReactNode;
  modelUrl: string | null;
}) {
  const experience = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const controller = useRef<HelmetController["current"]>({ pose: { ...assembledPose }, invalidate: null });
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const onReady = useCallback((invalidate: () => void) => {
    const scene = controller.current;
    scene.invalidate = invalidate;
    setStatus((current) => current === "loading" ? "ready" : current);

    return () => {
      scene.invalidate = null;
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

      timeline.to("#hero-heading", { opacity: 0, duration: 0.55 }, 0);
      chapters.forEach((chapter, index) => {
        timeline.to(pose, { ...chapterPoses[index], duration: 1 }, index);
        timeline.fromTo(chapter, { opacity: 0.45 }, {
          opacity: 1,
          duration: 0.45,
          immediateRender: false,
        }, index + 0.55);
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
    <div className="helmet-experience" data-model-ready={ready} ref={experience}>
      {showCanvas && (
        <div className="helmet-viewport">
          <HelmetCanvas
            url={modelUrl}
            controller={controller}
            onReady={onReady}
            onFailure={onFailure}
          />
          {!ready && <HelmetLoader />}
        </div>
      )}
      <div className="helmet-track" ref={track}>{children}</div>
    </div>
  );
}
