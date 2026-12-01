import { MARK_PATHS } from "@/components/Logo";

/**
 * The thumbprint tracing itself, line by line, while a page loads. It waits a
 * moment before appearing, so pages that load quickly never flash it.
 */
export function LoadingMark() {
  return (
    <div role="status" className="flex min-h-[60dvh] items-center justify-center">
      <svg
        viewBox="0 0 32 32"
        className="loading-mark h-11 w-11 text-ink"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
      >
        {MARK_PATHS.map((d, i) => (
          <path key={d} d={d} strokeWidth="1.8" pathLength={1} style={{ "--i": i } as React.CSSProperties} />
        ))}
      </svg>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
