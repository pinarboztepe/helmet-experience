import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./information.module.css";

export default function InformationLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className={styles.header}>
        <Link className="wordmark" href="/" aria-label="VANTA home">VANTA<span>.</span></Link>
        <Link className={styles.returnLink} href="/">Back to the experience</Link>
      </header>
      <main className={styles.content} id="main-content" tabIndex={-1}>
        {children}
      </main>
    </>
  );
}
