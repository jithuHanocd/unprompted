"use client";

import type { CSSProperties } from "react";
import { StatusMark } from "@/components/StatusMark";

// The last resort: shown when the root layout itself fails, so it brings its
// own <html>, <body> and styles (the site's stylesheet isn't loaded here).
// It looks like the ordinary crash page in ErrorMessage.tsx.
const css = `
@keyframes ge-rise { from { opacity: 0; filter: blur(6px); translate: 0 18px; } }
@keyframes status-line { from { stroke-dashoffset: 1; opacity: 0; } 15% { opacity: 1; } }
.ge-rise { animation: ge-rise 0.9s cubic-bezier(0.22, 1, 0.36, 1) var(--d, 0ms) both; }
.status-line { stroke-dasharray: 1; animation: status-line 0.8s cubic-bezier(0.65, 0, 0.35, 1) calc(var(--i, 0) * 90ms) both; }
@media (prefers-reduced-motion: reduce) { .ge-rise, .status-line { animation: none; } }
`;

const step = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100dvh", display: "grid", placeItems: "center", background: "#fff", color: "#111", fontFamily: "'Figtree Variable', ui-sans-serif, system-ui, sans-serif" }}>
        <title>Something went wrong · Unprompters</title>
        <style>{css}</style>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "40px 64px", maxWidth: 848, padding: "48px 24px", boxSizing: "border-box" }}>
          <StatusMark kind="mended" size={176} />
          <div style={{ flex: "1 1 300px" }}>
            <p className="ge-rise" style={{ margin: 0, fontSize: 11, fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase", color: "#767676" }}>
              Unprompters · Something went wrong
            </p>
            <h1 className="ge-rise" style={{ ...step(80), margin: "12px 0 0", fontSize: 48, lineHeight: 1.05, fontWeight: 300, letterSpacing: "-0.02em" }}>
              To err is human.
            </h1>
            <p className="ge-rise" style={{ ...step(160), margin: "20px 0 0", maxWidth: 448, fontSize: 18, lineHeight: 1.6, color: "#3c3c3c" }}>
              This one is our mistake, not yours, and it has been logged. We believe in mending things, so try again before you replace us.
            </p>
            <div className="ge-rise" style={{ ...step(240), marginTop: 36, display: "flex", flexWrap: "wrap", gap: 12 }}>
              <button
                type="button"
                onClick={() => retry()}
                style={{ padding: "14px 28px", border: 0, background: "#111", color: "#fff", fontFamily: "inherit", fontSize: 13, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", cursor: "pointer" }}
              >
                Try again
              </button>
              {/* A plain link, not next/link: the app around it is what broke, so load the home page fresh. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a
                href="/"
                style={{ padding: "13px 27px", border: "1px solid #111", color: "#111", fontSize: 13, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", textDecoration: "none" }}
              >
                Home page
              </a>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
