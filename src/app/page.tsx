import { HeroSection } from "@/components/sections/HeroSection";

const chapters = [
  { id: "reveal", title: "The Reveal" },
  { id: "anatomy", title: "Anatomy" },
  { id: "engineering", title: "Engineering" },
  { id: "reassembly", title: "Reassembly" },
  { id: "collection", title: "Collection" },
];

export default function Home() {
  return (
    <main id="main-content" tabIndex={-1}>
      <HeroSection />
      {chapters.map(({ id, title }) => (
        <section className="chapter" key={id} id={id} tabIndex={-1} aria-labelledby={`${id}-heading`}>
          <h2 id={`${id}-heading`}>{title}</h2>
          <p className="editorial-label">Coming soon</p>
        </section>
      ))}
    </main>
  );
}
