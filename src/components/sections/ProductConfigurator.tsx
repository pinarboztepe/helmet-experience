"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { assembledPose, type HelmetController } from "@/components/helmet/helmet-config";
import styles from "./ProductExperience.module.css";
import { useProductCanvasAllowed } from "./HelmetExperience";
import {
  addBagVariant,
  bagLineKey,
  changeBagQuantity,
  countBagItems,
  finishes,
  readBag,
  removeBagLine,
  sizes,
  type BagLine,
} from "./shopping-bag";

const HelmetCanvas = dynamic(() => import("@/components/helmet/HelmetCanvas"), { ssr: false });

const referenceCircumferences = {
  XS: "53–54",
  S: "55–56",
  M: "57–58",
  L: "59–60",
  XL: "61–62",
} satisfies Record<(typeof sizes)[number], string>;
const initialAngle = -0.84;
const preferenceKey = "vanta-product-preferences";
const preferenceEvent = "vanta-product-preferences-change";
const bagKey = "vanta-shopping-bag";

function getBagSnapshot() {
  try {
    return window.localStorage.getItem(bagKey) ?? "";
  } catch {
    return "";
  }
}

function subscribeBag(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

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

function getEmptySnapshot() {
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
  const sizeGuide = useRef<HTMLDialogElement>(null);
  const sizeGuideTrigger = useRef<HTMLButtonElement>(null);
  const bagDialog = useRef<HTMLDialogElement>(null);
  const bagTrigger = useRef<HTMLButtonElement>(null);
  const bagClose = useRef<HTMLButtonElement>(null);
  const controller = useRef<HelmetController["current"]>({
    pose: { ...assembledPose, rotationY: initialAngle, cameraZ: 4.35, modelX: 0, modelY: 0 },
    invalidate: null,
  });
  const drag = useRef<{ id: number; x: number } | null>(null);
  const preferenceText = useSyncExternalStore(subscribePreferences, getPreferenceSnapshot, getEmptySnapshot);
  const bagSnapshot = useSyncExternalStore(subscribeBag, getBagSnapshot, getEmptySnapshot);
  const savedBag = useMemo(() => readBag(bagSnapshot), [bagSnapshot]);
  const [localBag, setLocalBag] = useState<BagLine[] | null>(null);
  const [bagFeedback, setBagFeedback] = useState("");
  const bag = localBag ?? savedBag;
  const bagQuantity = countBagItems(bag);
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

  function updateBag(lines: BagLine[]) {
    setLocalBag(lines);
    try {
      window.localStorage.setItem(bagKey, JSON.stringify(lines));
    } catch {
      // Keep the current bag in memory when storage is unavailable.
    }
  }

  function changeQuantity(line: BagLine, change: number) {
    const lines = changeBagQuantity(bag, line, change);
    if (lines !== bag) updateBag(lines);
  }

  function addToBag() {
    const lines = addBagVariant(bag, { finishId: finish.image, size });
    if (lines === bag) {
      setBagFeedback("This configuration has reached the maximum quantity.");
      return;
    }
    updateBag(lines);
    setBagFeedback(`Added ${finish.name}, size ${size}. ${bagQuantity + BigInt(1)} in bag.`);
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
        <fieldset aria-labelledby={`${groupId}-size-label`}>
          <legend className={styles.sizeLegend}>
            <strong id={`${groupId}-size-label`}>Size</strong>
            <button
              ref={sizeGuideTrigger}
              className={styles.sizeGuideTrigger}
              type="button"
              aria-haspopup="dialog"
              onClick={() => sizeGuide.current?.showModal()}
            >
              Size guide
            </button>
            <span>{size}</span>
          </legend>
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
        <dialog
          ref={sizeGuide}
          className={styles.sizeGuideDialog}
          data-lenis-prevent
          aria-labelledby={`${groupId}-size-guide-title`}
          onClose={() => sizeGuideTrigger.current?.focus({ preventScroll: true })}
        >
          <h4 id={`${groupId}-size-guide-title`}>Size guide</h4>
          <p>Wrap a soft measuring tape around your head just above your eyebrows and ears. Keep the tape level and comfortably snug, then note the circumference.</p>
          <table className={styles.sizeGuideTable}>
            <caption>Reference sizing</caption>
            <thead>
              <tr>
                <th scope="col">Size</th>
                <th scope="col">Head circumference (cm)</th>
              </tr>
            </thead>
            <tbody>
              {sizes.map((option) => (
                <tr key={option}>
                  <th scope="row">{option}</th>
                  <td>{referenceCircumferences[option]}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>These reference ranges are based on the AGV K1 S and Shoei sizing charts. VANTA / 01 is a concept helmet and has no validated fit ranges.</p>
          <button
            className={styles.sizeGuideClose}
            type="button"
            autoFocus
            onClick={() => sizeGuide.current?.close()}
            onKeyDown={(event) => {
              // Close is the only tab stop in this dialog.
              if (event.key === "Tab") event.preventDefault();
            }}
          >
            Close
          </button>
        </dialog>
        <div className={styles.bagActions}>
          <button type="button" onClick={addToBag}>Add to bag</button>
          <button
            ref={bagTrigger}
            type="button"
            aria-haspopup="dialog"
            onBlur={(event) => event.currentTarget.removeAttribute("data-bag-pointer-focus")}
            onKeyDown={(event) => event.currentTarget.removeAttribute("data-bag-pointer-focus")}
            onClick={(event) => {
              setBagFeedback("");
              bagClose.current?.toggleAttribute("data-bag-pointer-focus", event.detail > 0);
              bagDialog.current?.showModal();
            }}
          >
            View bag ({bagQuantity.toString()})
          </button>
        </div>
        <p className={styles.bagFeedback} role="status">{bagFeedback}</p>
        <dialog
          ref={bagDialog}
          className={styles.sizeGuideDialog}
          data-lenis-prevent
          aria-labelledby={`${groupId}-bag-title`}
          onClose={() => bagTrigger.current?.focus({ preventScroll: true })}
          onKeyDownCapture={(event) => {
            bagClose.current?.removeAttribute("data-bag-pointer-focus");
            if (event.key !== "Tab") return;

            const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button:enabled"))
              .filter((button) => button.tabIndex >= 0);
            const first = buttons[0];
            const last = buttons[buttons.length - 1];
            const boundary = event.shiftKey ? first : last;
            const destination = event.shiftKey ? last : first;
            if (destination && event.target === boundary) {
              event.preventDefault();
              destination.focus();
            }
          }}
        >
          <h4 id={`${groupId}-bag-title`}>Shopping bag</h4>
          {bag.length ? (
            <ul className={styles.bagLines}>
              {bag.map((line) => {
                const finishName = finishes.find(({ image }) => image === line.finishId)?.name;
                const variant = `${finishName}, size ${line.size}`;
                return (
                  <li key={bagLineKey(line)}>
                    <strong>VANTA / 01</strong>
                    <p>{variant}</p>
                    <div className={styles.bagLineControls}>
                      <button
                        type="button"
                        aria-label={`Decrease quantity for ${variant}`}
                        disabled={line.quantity === 1}
                        onClick={(event) => {
                          if (line.quantity === 2) {
                            event.currentTarget.parentElement?.querySelector<HTMLButtonElement>("[data-increase]")?.focus();
                          }
                          changeQuantity(line, -1);
                        }}
                      >−</button>
                      <span role="status">Qty {line.quantity}</span>
                      <button
                        type="button"
                        data-increase
                        aria-label={`Increase quantity for ${variant}`}
                        disabled={line.quantity === Number.MAX_SAFE_INTEGER}
                        onClick={() => changeQuantity(line, 1)}
                      >+</button>
                      <button
                        type="button"
                        aria-label={`Remove ${variant}`}
                        onClick={(event) => {
                          const row = event.currentTarget.closest("li");
                          const nextRow = row?.nextElementSibling ?? row?.previousElementSibling;
                          const nextRemove = nextRow?.querySelector<HTMLButtonElement>("[data-remove]");
                          (nextRemove ?? bagClose.current)?.focus();
                          updateBag(removeBagLine(bag, line));
                        }}
                        data-remove
                      >Remove</button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : <p role="status">Your bag is empty.</p>}
          <p>Concept demo with no checkout.</p>
          <button
            ref={bagClose}
            className={styles.sizeGuideClose}
            type="button"
            autoFocus
            onClick={(event) => {
              bagTrigger.current?.toggleAttribute("data-bag-pointer-focus", event.detail > 0);
              bagDialog.current?.close();
            }}
          >
            Close
          </button>
        </dialog>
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
