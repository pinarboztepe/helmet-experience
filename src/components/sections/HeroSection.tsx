"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollIndicator } from "./ScrollIndicator";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function HeroSection() {
  const hero = useRef<HTMLElement>(null);
  const headline = useRef<HTMLHeadingElement>(null);

  useGSAP(() => {
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({ defaults: { ease: "power3.out", immediateRender: false } })
        .from(".hero-title-word", { yPercent: 110, duration: 1.05, stagger: 0.12 })
        .from(".model-stage", { opacity: 0, y: 14, duration: 0.9 }, 0.28)
        .from("[data-hero-detail]", { opacity: 0, y: 8, duration: 0.65, stagger: 0.09 }, 0.55);

      gsap.to(headline.current, {
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: hero.current,
          start: "top top",
          end: "55% top",
          scrub: true,
        },
      });
    }, hero);

    return () => motion.revert();
  }, { scope: hero });

  return (
    <section id="top" className="hero" ref={hero} aria-labelledby="hero-heading">
      <div className="hero-inner">
        <p className="hero-kicker editorial-label" data-hero-detail>
          <span aria-hidden="true" /> Anatomy of a helmet
        </p>
        <h1 id="hero-heading" className="hero-title" ref={headline}>
          <span className="hero-title-line"><span className="hero-title-word">Beyond</span></span>{" "}
          <span className="hero-title-line"><span className="hero-title-word">Protection<span className="hero-period">.</span></span></span>
        </h1>
        <div className="model-stage">
          {/* Mount the future React Three Fiber canvas in this stage. */}
          <div className="model-placeholder">
            <div className="model-reticle" aria-hidden="true" />
            <span className="editorial-label">3D helmet placeholder</span>
          </div>
        </div>
        <div className="hero-footer">
          <p className="hero-subtitle" data-hero-detail>
            Engineered for the road.<br /> Designed for the rider.
          </p>
          <ScrollIndicator href="#reveal" />
          <p className="hero-index editorial-label" data-hero-detail>VANTA Helmets<br />Design Study / 01</p>
        </div>
      </div>
    </section>
  );
}
