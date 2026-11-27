import type { RefObject } from "react";
import { helmetPartDefinitions } from "./helmet-config";

export function HelmetCallouts({ overlay }: { overlay: RefObject<SVGSVGElement | null> }) {
  return (
    <svg className="helmet-callouts" ref={overlay} aria-hidden="true">
      {helmetPartDefinitions.map(({ callout }) => callout && (
        <g key={callout.label}>
          <polyline />
          <circle r="2" />
          <text textAnchor={callout.side === "right" ? "end" : "start"}>
            {callout.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
