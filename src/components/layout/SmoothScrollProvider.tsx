"use client";

import { useEffect, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const motion = gsap.matchMedia();
    let lenis: Lenis | undefined;
    let locationFrame = 0;
    const previousScrollRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";

    function scrollToHash(hash: string, recordHistory = false) {
      let id: string;
      try {
        id = hash && hash !== "#" ? decodeURIComponent(hash.slice(1)) : "top";
      } catch {
        return;
      }

      const target = document.getElementById(id);
      if (!target) return;

      if (recordHistory && window.location.hash !== hash) {
        window.history.pushState(null, "", hash);
      }

      const chapterOffset = target.classList.contains("story-chapter")
        ? window.innerHeight * 0.4
        : 0;

      ScrollTrigger.refresh();
      const destination = Math.max(0, target.getBoundingClientRect().top + window.scrollY + chapterOffset);
      const finish = () => {
        ScrollTrigger.refresh();
        ScrollTrigger.update();
        if (id !== "top") target.focus({ preventScroll: true });
      };

      if (lenis) {
        lenis.scrollTo(destination, {
          duration: 0.85,
          immediate: id === "top",
          force: true,
          onComplete: finish,
        });
      } else {
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: destination, behavior: reducedMotion || id === "top" ? "auto" : "smooth" });
        if (reducedMotion || id === "top") finish();
        else window.addEventListener("scrollend", finish, { once: true });
      }
    }

    function followLocation() {
      cancelAnimationFrame(locationFrame);
      locationFrame = requestAnimationFrame(() => {
        locationFrame = 0;
        scrollToHash(window.location.hash);
      });
    }

    motion.add("(prefers-reduced-motion: no-preference)", () => {
      lenis = new Lenis({ autoRaf: false, stopInertiaOnNavigate: true });
      const unsubscribe = lenis.on("scroll", ScrollTrigger.update);
      const tick = (seconds: number) => lenis?.raf(seconds * 1000);

      gsap.ticker.add(tick);

      return () => {
        gsap.ticker.remove(tick);
        unsubscribe();
        lenis?.destroy();
        lenis = undefined;
      };
    });

    function handleClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const origin = event.target;
      if (!(origin instanceof Element)) return;
      const anchor = origin.closest<HTMLAnchorElement>("a[href^='#']");
      if (!anchor || anchor.target || anchor.hasAttribute("download")) return;

      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname || url.search !== window.location.search) return;

      event.preventDefault();
      scrollToHash(url.hash, true);
    }

    document.addEventListener("click", handleClick);
    window.addEventListener("popstate", followLocation);
    window.addEventListener("hashchange", followLocation);

    // Browsers can restore a prior scroll position on a hashless reload. The
    // root route always starts at the hero; explicit hashes retain their target.
    followLocation();

    return () => {
      cancelAnimationFrame(locationFrame);
      document.removeEventListener("click", handleClick);
      window.removeEventListener("popstate", followLocation);
      window.removeEventListener("hashchange", followLocation);
      window.history.scrollRestoration = previousScrollRestoration;
      motion.revert();
    };
  }, []);

  return children;
}
