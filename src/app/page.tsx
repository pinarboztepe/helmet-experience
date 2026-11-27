import { stat } from "node:fs/promises";
import { join } from "node:path";
import { helmetAsset, helmetPartDefinitions } from "@/components/helmet/helmet-config";
import { HelmetExperience } from "@/components/sections/HelmetExperience";
import { HeroSection } from "@/components/sections/HeroSection";

const chapters = [
  { id: "reveal", title: "The Reveal" },
  { id: "anatomy", title: "Anatomy" },
  { id: "engineering", title: "Engineering" },
  { id: "reassembly", title: "Reassembly" },
];

export default async function Home() {
  const file = await stat(join(process.cwd(), helmetAsset.file)).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return null;
    throw error;
  });
  const modelUrl = file?.isFile() && file.size > 0 ? helmetAsset.url : null;

  return (
    <main id="main-content" tabIndex={-1}>
      <HelmetExperience modelUrl={modelUrl}>
        <HeroSection />
        {chapters.map(({ id, title }) => (
          <section className="experience-chapter" key={id} id={id} tabIndex={-1} aria-labelledby={`${id}-heading`}>
            <h2 id={`${id}-heading`} data-experience-chapter>{title}</h2>
            {id === "engineering" && modelUrl && (
              <ul className="sr-only motion-reduce:not-sr-only helmet-part-index editorial-label" aria-label="Helmet parts">
                {helmetPartDefinitions.map(({ callout }) => callout && (
                  <li key={callout.label}>{callout.label}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </HelmetExperience>
      <section className="chapter" id="collection" tabIndex={-1} aria-labelledby="collection-heading">
        <h2 id="collection-heading">Collection</h2>
        <p className="editorial-label">Coming soon</p>
      </section>
      {modelUrl && (
        <footer className="model-credit">
          Motorcycle Helmet by <a href="https://vinish.dev/free-3d-models/">vinish.dev</a>
          {" · "}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
          {" · Adapted with a matte finish, removed decals, and visor and part animations."}
        </footer>
      )}
    </main>
  );
}
