"use client";

import type { CSSProperties } from "react";

// The last resort: shown when the root layout itself fails, so it brings its
// own <html>, <body> and styles (the site's stylesheet isn't loaded here).
const css = `
@keyframes ge-rise { from { opacity: 0; filter: blur(6px); translate: 0 18px; } }
.ge-rise { animation: ge-rise 0.9s cubic-bezier(0.22, 1, 0.36, 1) var(--d, 0ms) both; }
@media (prefers-reduced-motion: reduce) { .ge-rise { animation: none; } }
`;

const step = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100dvh", display: "grid", placeItems: "center", background: "#fff", color: "#111", fontFamily: "ui-sans-serif, system-ui, sans-serif" }}>
        <title>Something went wrong · Unprompters</title>
        <style>{css}</style>
        <div style={{ maxWidth: 520, padding: "0 24px", textAlign: "center" }}>
          <p className="ge-rise" style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase", color: "#767676" }}>Unprompters</p>
          <h1 className="ge-rise" style={{ ...step(80), margin: "12px 0 0", fontSize: 40, fontWeight: 300, letterSpacing: "-0.02em" }}>This page didn&apos;t load.</h1>
          <p className="ge-rise" style={{ ...step(160), margin: "16px 0 0", fontSize: 18, lineHeight: 1.6, color: "#3c3c3c" }}>
            The problem is on our side and it has been logged. Trying again usually works.
          </p>
          <div className="ge-rise" style={{ ...step(240), marginTop: 40, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12 }}>
            <button
              type="button"
              onClick={() => retry()}
              style={{ padding: "14px 28px", border: 0, background: "#111", color: "#fff", fontSize: 13, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", cursor: "pointer" }}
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
      </body>
    </html>
  );
}
