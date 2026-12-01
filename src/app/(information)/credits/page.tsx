import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Credits | VANTA",
};

export default function CreditsPage() {
  return (
    <>
      <h1>Credits</h1>
      <h2>Helmet model and preview images</h2>
      <p><a href="https://vinish.dev/free-3d-models/helmets">Motorcycle Helmet by vinish.dev</a> is licensed under <a href="https://creativecommons.org/licenses/by/4.0/">Creative Commons Attribution 4.0 International</a>.</p>
      <p>VANTA’s presentation uses new finishes, hides decals, and animates the visor and separated parts. The hero and Collection preview images were rendered from this model with those presentation changes.</p>

      <h2>Typography</h2>
      <p><a href="https://github.com/floriankarsten/space-grotesk">Space Grotesk</a> by the Space Grotesk Project Authors is licensed under the SIL Open Font License 1.1.</p>

      <h2>Tools</h2>
      <p>Built with Next.js and React in TypeScript, with CSS Modules and Tailwind CSS for styling. Three.js, React Three Fiber and Drei render the 3D scene. GSAP and its ScrollTrigger plugin coordinate scroll-driven animation with Lenis.</p>
    </>
  );
}
