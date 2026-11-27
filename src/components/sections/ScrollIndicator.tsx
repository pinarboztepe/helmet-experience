export function ScrollIndicator({ href }: { href: string }) {
  return (
    <a className="scroll-indicator editorial-label" href={href}>
      <span className="scroll-indicator-track" aria-hidden="true" />
      <span>Scroll to explore</span>
    </a>
  );
}
