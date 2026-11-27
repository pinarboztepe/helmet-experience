"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";

gsap.registerPlugin(useGSAP);

const links = [
  { label: "Technology", href: "#engineering" },
  { label: "Collection", href: "#collection" },
  { label: "About", href: "#reveal" },
];

export function Navbar() {
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useGSAP(() => {
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-nav-entry]", {
        immediateRender: false,
        opacity: 0,
        y: -8,
        duration: 0.65,
        stagger: 0.075,
        ease: "power2.out",
        clearProps: "opacity,transform",
      });
    }, header);
    return () => motion.revert();
  }, { scope: header });

  return (
    <header
      className="site-header"
      ref={header}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          menuButton.current?.focus();
        }
      }}
    >
      <a className="wordmark" href="#top" aria-label="VANTA Helmets home" data-nav-entry>
        VANTA<span>.</span>
      </a>
      <button
        className="menu-toggle"
        ref={menuButton}
        type="button"
        aria-controls="primary-navigation"
        aria-expanded={open}
        onClick={() => setOpen((previous) => !previous)}
        data-nav-entry
      >
        {open ? "Close" : "Menu"}
      </button>
      <nav id="primary-navigation" className="primary-nav" aria-label="Primary" data-open={open}>
        {links.map(({ label, href }) => (
          <a key={href} href={href} data-nav-entry onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </nav>
      <a className="shop-link" href="#collection" data-nav-entry onClick={() => setOpen(false)}>
        Shop <span aria-hidden="true">↗</span>
      </a>
    </header>
  );
}
