import type { RefObject } from "react";
import { helmetPartDefinitions } from "./helmet-config";

export function HelmetCallouts({ overlay }: { overlay: RefObject<SVGSVGElement | null> }) {
  return (
    <svg className="helmet-callouts" ref={overlay} aria-hidden="true">
      {helmetPartDefinitions.flatMap(({ callout }) => callout ? [callout] : []).map((callout, index) => (
        <g key={callout.label}>
          <polyline />
          <circle r="2" />
          <text textAnchor={callout.side === "right" ? "end" : "start"}>
            {String(index + 1).padStart(2, "0")} · {callout.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
