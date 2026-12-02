"use client";

import { useEffect, useState } from "react";

export function BackToTop() {
  const [visible, setVisible] = useState(false);
  const [lightSection, setLightSection] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("top");
    const collection = document.getElementById("collection");
    if (!hero || !collection) return;

    const syncVisibility = () => {
      const heroBounds = hero.getBoundingClientRect();
      const collectionBounds = collection.getBoundingClientRect();
      setVisible(heroBounds.bottom <= 1);
      setLightSection(collectionBounds.top < window.innerHeight && collectionBounds.bottom > 0);
    };

    syncVisibility();
    window.addEventListener("scroll", syncVisibility, { passive: true });
    window.addEventListener("resize", syncVisibility, { passive: true });
    return () => {
      window.removeEventListener("scroll", syncVisibility);
      window.removeEventListener("resize", syncVisibility);
    };
  }, []);

  return (
    <a
      className="back-to-top"
      data-visible={visible}
      data-theme={lightSection ? "light" : "dark"}
      href="#top"
      aria-label="Back to top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
    >
      Back to top <span aria-hidden="true">↑</span>
    </a>
  );
}
