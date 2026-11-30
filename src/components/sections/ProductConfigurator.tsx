"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { assembledPose, matteBlack, type HelmetController } from "@/components/helmet/helmet-config";
import styles from "./ProductExperience.module.css";
import { useProductCanvasAllowed } from "./HelmetExperience";

const HelmetCanvas = dynamic(() => import("@/components/helmet/HelmetCanvas"), { ssr: false });

const finishes = [
  { name: "Obsidian Black", color: matteBlack, image: "obsidian-black" },
  { name: "Arctic White", color: "#e8e5df", image: "arctic-white" },
  { name: "Crimson Red", color: "#a51229", image: "crimson-red" },
  { name: "Titanium Grey", color: "#747984", image: "titanium-grey" },
] as const;

const sizes = ["XS", "S", "M", "L", "XL"] as const;
const initialAngle = -0.84;
const preferenceKey = "vanta-product-preferences";
const preferenceEvent = "vanta-product-preferences-change";

function subscribePreferences(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(preferenceEvent, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(preferenceEvent, callback);
  };
}

function getPreferenceSnapshot() {
  try {
    return window.localStorage.getItem(preferenceKey) ?? "";
  } catch {
    return "";
  }
}

function getPreferenceServerSnapshot() {
  return "";
}

function savePreference(finish: string, size: string) {
  try {
    window.localStorage.setItem(preferenceKey, JSON.stringify({ finish, size }));
    window.dispatchEvent(new Event(preferenceEvent));
  } catch {
    // Keep the configurator usable when storage is disabled or full.
  }
}

export function ProductConfigurator({ modelUrl }: { modelUrl: string | null }) {
  const groupId = useId();
  const preview = useRef<HTMLDivElement>(null);
  const controller = useRef<HelmetController["current"]>({
    pose: { ...assembledPose, rotationY: initialAngle, cameraZ: 4.35, modelX: 0, modelY: 0 },
    invalidate: null,
  });
  const drag = useRef<{ id: number; x: number } | null>(null);
  const preferenceText = useSyncExternalStore(subscribePreferences, getPreferenceSnapshot, getPreferenceServerSnapshot);
  const [localFinish, setLocalFinish] = useState<string | null>(null);
  const [localSize, setLocalSize] = useState<(typeof sizes)[number] | null>(null);
  let saved: { finish?: string; size?: string } = {};
  try {
    saved = preferenceText ? JSON.parse(preferenceText) as { finish?: string; size?: string } : {};
  } catch {
    saved = {};
  }
  const finish = finishes.find((option) => option.name === (localFinish ?? saved.finish)) ?? finishes[0];
  const size = sizes.find((option) => option === (localSize ?? saved.size)) ?? "M";
  const [inView, setInView] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [attempt, setAttempt] = useState(0);
  const allowed = useProductCanvasAllowed();
  const active = allowed && inView && status !== "failed" && Boolean(modelUrl);
  const ready = active && status === "ready";

  useLayoutEffect(() => {
    controller.current.shellColor = finish.color;
    controller.current.invalidate?.();
  }, [finish]);

  useEffect(() => {
    const element = preview.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!active || status !== "loading") return;
    const timeout = window.setTimeout(() => setStatus("failed"), 12000);
    return () => window.clearTimeout(timeout);
  }, [active, attempt, status]);

  const onReady = useCallback((invalidate: () => void) => {
    const scene = controller.current;
    scene.invalidate = invalidate;
    setStatus((previous) => previous === "failed" ? previous : "ready");
    return () => {
      if (scene.invalidate !== invalidate) return;
      scene.invalidate = null;
      drag.current = null;
      setStatus((previous) => previous === "ready" ? "loading" : previous);
    };
  }, []);
  const onFailure = useCallback(() => setStatus("failed"), []);

  function turn(angle: number) {
    const scene = controller.current;
    scene.pose.rotationY = (scene.pose.rotationY + angle) % (Math.PI * 2);
    scene.invalidate?.();
  }

  return (
    <div className={styles.configurator}>
      <div>
        <div
          className={styles.preview}
          data-inspectable={ready}
          ref={preview}
          onPointerDown={(event) => {
            if (!ready || !event.isPrimary || event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { id: event.pointerId, x: event.clientX };
          }}
          onPointerMove={(event) => {
            const gesture = drag.current;
            if (gesture?.id !== event.pointerId) return;
            turn((event.clientX - gesture.x) * 0.012);
            gesture.x = event.clientX;
          }}
          onLostPointerCapture={() => { drag.current = null; }}
        >
          <Image
            className={styles.poster}
            src={`/images/helmet-${finish.image}.webp`}
            alt=""
            fill
            sizes="(max-width: 48rem) 100vw, (max-width: 90rem) 58vw, 64rem"
            unoptimized
            loading="eager"
          />
          <span className="sr-only" role="status">
            {ready ? "Interactive product preview ready." : active ? "Interactive product preview is loading; the static preview remains visible." : status === "failed" ? "Interactive product preview failed; the static preview remains visible." : "Static product preview displayed."}
          </span>
          {active && modelUrl && (
            <HelmetCanvas
              key={attempt}
              url={modelUrl}
              controller={controller}
              onReady={onReady}
              onFailure={onFailure}
              showCallouts={false}
            />
          )}
          {status === "failed" && modelUrl && (
            <button
              className={styles.retry}
              type="button"
              onClick={() => {
                setStatus("loading");
                setAttempt((value) => value + 1);
              }}
            >
              Retry 3D preview
            </button>
          )}
        </div>
        <div className={styles.inspection} role="group" aria-label="Product inspection controls">
          <p>360° inspection{ready ? " · Drag to rotate" : ""}</p>
          <button type="button" disabled={!ready} onClick={() => turn(-Math.PI / 8)} aria-label="Rotate helmet left">←</button>
          <button type="button" disabled={!ready} onClick={() => turn(Math.PI / 8)} aria-label="Rotate helmet right">→</button>
        </div>
      </div>

      <div className={styles.options}>
        <h3>VANTA / 01</h3>
        <fieldset>
          <legend>Finish <span>{finish.name}</span></legend>
          <div className={styles.choices}>
            {finishes.map((option) => (
              <label key={option.name} className={styles.finishChoice}>
                <input
                  className={styles.visuallyHidden}
                  type="radio"
                  name={`${groupId}-finish`}
                  value={option.name}
                  checked={finish === option}
                  onChange={() => {
                    setLocalFinish(option.name);
                    controller.current.shellColor = option.color;
                    controller.current.invalidate?.();
                    savePreference(option.name, size);
                  }}
                />
                <span className={styles.swatch} style={{ backgroundColor: option.color }} />
                <span className={styles.visuallyHidden}>{option.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Size <span>{size}</span></legend>
          <div className={styles.choices}>
            {sizes.map((option) => (
              <label key={option} className={styles.sizeChoice}>
                <input
                  className={styles.visuallyHidden}
                  type="radio"
                  name={`${groupId}-size`}
                  value={option}
                  checked={size === option}
                  onChange={() => {
                    setLocalSize(option);
                    savePreference(finish.name, option);
                  }}
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <section className={styles.details} aria-labelledby={`${groupId}-details`}>
          <h4 id={`${groupId}-details`}>Product Details &amp; Specifications</h4>
          <p>VANTA / 01 is a full-face concept helmet with a sculpted outer shell.</p>
          <dl>
            <dt>Visor</dt>
            <dd>Hinged smoked visor</dd>
            <dt>Liner</dt>
            <dd>Interior liner</dd>
            <dt>Strap</dt>
            <dd>Chin strap with buckle</dd>
          </dl>
        </section>
      </div>
    </div>
  );
}
