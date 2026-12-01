import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Use | VANTA",
};

export default function TermsPage() {
  return (
    <>
      <h1>Terms of Use</h1>
      <h2>Portfolio concept</h2>
      <p>VANTA / 01 is a portfolio concept for an interactive motorcycle helmet experience. The 3D model and configurator let you explore the design and try different finishes and sizes.</p>

      <h2>Demo shopping bag</h2>
      <p>The shopping bag lets you save configurations for the demo. There is no checkout, and adding an item does not place an order.</p>

      <h2>Reference sizing</h2>
      <p>The Size Guide shows reference head circumference ranges based on AGV K1 S and Shoei sizing charts. VANTA / 01 has no validated fit ranges.</p>
    </>
  );
}
