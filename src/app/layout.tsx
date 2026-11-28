import type { Metadata } from "next";
import Script from "next/script";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { SmoothScrollProvider } from "@/components/layout/SmoothScrollProvider";
import "lenis/dist/lenis.css";
import "./globals.css";

const spaceGrotesk = localFont({
  src: "./fonts/SpaceGrotesk.ttf",
  weight: "300 700",
  display: "swap",
});

export const metadata: Metadata = {
  title: "VANTA Helmets | Beyond Protection",
  description: "Anatomy of a Helmet, a VANTA Helmets product experience.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={spaceGrotesk.className}>
      <body>
        <Script id="vanta-scroll-restoration" strategy="beforeInteractive">
          {`if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; if (!location.hash) window.scrollTo(0, 0);`}
        </Script>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <SmoothScrollProvider>
          <Navbar />
          {children}
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
