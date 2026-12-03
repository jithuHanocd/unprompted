import type { CSSProperties } from "react";
import { MARK_PATHS } from "@/components/Logo";

/**
 * missing: the outline where a print should be (404)
 * refused: a thumb on a scanner that won't have it (403)
 * mended:  torn in two and stitched back together (a crash)
 * faint:   ridges dropping out like a weak signal (offline)
 * wet:     pressed into fresh paint (the site was just updated)
 */
export type StatusMarkKind = "missing" | "refused" | "mended" | "faint" | "wet";

const order = (i: number) => ({ "--i": i }) as CSSProperties;

// The tear runs across the print; each half is cut along the same jagged line.
const TEAR = "2 19 9 17 12 18.6 17 15.6 21 16.8 30 13";
const STITCHES = ["M6.6 16.6l1.2 4.6", "M11.2 16.8l1 4.4", "M15.6 14.8l1.4 4.6", "M20.4 15l.9 4.4", "M24.6 13.2l1.3 4.4"];
const DRIPS = ["M8.5 23.5v4.2", "M15 26.5v3.6", "M20.5 26v2", "M25.4 22.3v5.4"];

function Lines({ width = 1.4 }: { width?: number }) {
  return MARK_PATHS.map((d, i) => <path key={d} d={d} className="status-line" pathLength={1} strokeWidth={width} style={order(i)} />);
}

/** The thumbprint from the logo, in whatever state the page is in. Animated by the .status-* rules in globals.css. */
export function StatusMark({ kind, size }: { kind: StatusMarkKind; size?: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      className={size ? undefined : "h-40 w-40 sm:h-56 sm:w-56"}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      overflow="visible"
    >
      {kind === "missing" && (
        <g className="status-fade" strokeWidth={0.9} strokeDasharray="0.01 1.9" opacity={0.6}>
          {MARK_PATHS.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      )}

      {kind === "refused" && (
        <g className="status-shake">
          <path d="M1 6V1h5M26 1h5v5M31 26v5h-5M6 31H1v-5" strokeWidth={0.9} strokeLinecap="square" />
          <g transform="rotate(48 16 16)">
            <Lines />
          </g>
        </g>
      )}

      {kind === "mended" && (
        <>
          <clipPath id="status-upper">
            <polygon points={`${TEAR} 30 0 2 0`} />
          </clipPath>
          <clipPath id="status-lower">
            <polygon points={`${TEAR} 30 32 2 32`} />
          </clipPath>
          <g transform="translate(-0.5 -0.7)">
            <g clipPath="url(#status-upper)">
              <Lines />
            </g>
          </g>
          <g transform="translate(0.7 1)">
            <g clipPath="url(#status-lower)">
              <Lines />
            </g>
          </g>
          {STITCHES.map((d, i) => (
            <path key={d} d={d} className="status-line" pathLength={1} strokeWidth={0.9} style={{ ...order(i + 8), stroke: "var(--human, #2f6b3c)" }} />
          ))}
        </>
      )}

      {kind === "faint" &&
        MARK_PATHS.map((d, i) => (
          // The inner ridge (2) holds; the ones around it keep dropping out.
          <path key={d} d={d} strokeWidth={1.4} className={i === 2 ? undefined : "status-drop"} style={order([2, 1, 0, 2, 1][i])} />
        ))}

      {kind === "wet" && (
        <>
          <Lines width={2.1} />
          {DRIPS.map((d, i) => (
            <path key={d} d={d} className="status-line" pathLength={1} strokeWidth={1.3} style={order(i * 2 + 7)} />
          ))}
        </>
      )}
    </svg>
  );
}
