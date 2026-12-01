import type { CSSProperties, ReactNode } from "react";

// The one layout every "this didn't work" page shares (404, 403, crashes), so
// they read as the same site: a small label, a big plain sentence, what to do next.
export function StatusMessage({
  eyebrow,
  title,
  children,
  actions,
  footnote,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
  actions: ReactNode;
  footnote?: ReactNode;
}) {
  const step = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
  return (
    <div className="mx-auto max-w-xl px-4 py-28 text-center sm:px-6">
      <p className="eyebrow intro-rise">{eyebrow}</p>
      <h1 className="intro-rise mt-3 text-5xl font-light" style={step(80)}>
        {title}
      </h1>
      <p className="intro-rise mt-4 text-lg text-ink-soft" style={step(160)}>
        {children}
      </p>
      <div className="intro-rise mt-10 flex flex-wrap justify-center gap-3" style={step(240)}>
        {actions}
      </div>
      {footnote && (
        <p className="intro-rise mt-8 text-xs text-muted" style={step(320)}>
          {footnote}
        </p>
      )}
    </div>
  );
}
