import { stat } from "node:fs/promises";
import { join } from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { helmetAsset, helmetPartDefinitions } from "@/components/helmet/helmet-config";
import { HelmetExperience } from "@/components/sections/HelmetExperience";
import { HeroSection } from "@/components/sections/HeroSection";
import { BackToTop } from "@/components/layout/BackToTop";
import { Navbar } from "@/components/layout/Navbar";
import styles from "@/components/sections/ProductExperience.module.css";
import { ProductConfigurator } from "@/components/sections/ProductConfigurator";

const title = "VANTA / 01 | Interactive 3D Concept Helmet";
const description =
  "Explore VANTA / 01, an interactive 3D concept motorcycle helmet. Scroll to reveal its components, then try different finishes in the configurator.";
const shareImage = {
  url: "/images/vanta-social.jpg",
  width: 1200,
  height: 630,
  alt: "Three-quarter view of the Obsidian Black VANTA / 01 helmet with its dark visor and red rim lighting.",
};

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "VANTA",
    title,
    description,
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [shareImage],
  },
};

const chapters = [
  { id: "reveal", name: "The Reveal", lines: ["Every Detail", "Matters."], support: "Nothing here is by accident." },
  { id: "anatomy", name: "Anatomy", lines: ["More Than", "Meets the Eye."], support: "Discover what lies beneath the surface." },
  { id: "engineering", name: "Engineering", lines: ["Precision in", "Every Part."], support: "Explore the anatomy of VANTA." },
  { id: "reassembly", name: "Reassembly", lines: ["Made to Move", "as One."], support: "Every element. One purpose." },
];

export default async function Home() {
  const file = await stat(join(process.cwd(), helmetAsset.file)).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return null;
    throw error;
  });
  const modelUrl = file?.isFile() && file.size > 0 ? helmetAsset.url : null;

  const collection = (
    <section id="collection" className={styles.collection} tabIndex={-1} aria-labelledby="collection-heading">
      <div className={styles.collectionIntro}>
        <p className="editorial-label">06 / Collection</p>
        <h2 id="collection-heading">Make It Yours.</h2>
        <p>Your road. Your rules. Your VANTA.</p>
      </div>
      <ProductConfigurator modelUrl={modelUrl} />
    </section>
  );

  return (
    <>
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <HelmetExperience modelUrl={modelUrl} collection={collection}>
          <HeroSection />
          {chapters.map(({ id, name, lines, support }, index) => (
            <section className="story-chapter" key={id} id={id} tabIndex={-1} aria-labelledby={`${id}-heading`}>
              <div className="chapter-copy" data-experience-chapter>
                <p className="editorial-label">{String(index + 2).padStart(2, "0")} / {name}</p>
                <h2 id={`${id}-heading`}>
                  {lines.map((line, lineIndex) => (
                    <span className="chapter-mask" key={line}>
                      {lineIndex > 0 && " "}<span className="chapter-line">{line}</span>
                    </span>
                  ))}
                </h2>
                <p className="chapter-support"><span>{support}</span></p>
                {id === "engineering" && modelUrl && (
                  <ul className="sr-only motion-reduce:not-sr-only helmet-part-index editorial-label" aria-label="Helmet parts">
                    {helmetPartDefinitions.map(({ callout }) => callout && (
                      <li key={callout.label}>{callout.label}</li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          ))}
        </HelmetExperience>
      </main>
      <footer className={styles.footer}>
        <div className={styles.footerBrand}>
          <a href="#top" className="wordmark" aria-label="VANTA home">VANTA<span>.</span></a>
          <p>VANTA is a concept project.</p>
        </div>
        <nav className={styles.footerLinks} aria-label="Experience chapters">
          <a href="#engineering">Technology</a>
          <a href="#collection">Collection</a>
          <a href="#reveal">About</a>
        </nav>
        <nav className={styles.footerLinks} aria-label="Site information">
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms of Use</Link>
          <Link href="/credits">Credits</Link>
        </nav>
        {modelUrl && (
          <p className={styles.credit}>
            Motorcycle Helmet by <a href="https://vinish.dev/free-3d-models/">vinish.dev</a>
            {" · "}
            <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
            {" · Adapted with new finishes, removed decals, and visor and part animations."}
          </p>
        )}
      </footer>
      <BackToTop />
    </>
  );
}
