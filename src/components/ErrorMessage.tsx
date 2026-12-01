"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { reportClientError } from "@/app/actions/errors";
import { StatusMessage } from "@/components/StatusMessage";

const subscribeOnline = (onChange: () => void) => {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
};

// A new release replaced the page's script files while this tab was open, so
// the old page can't fetch the next piece it needs. Only a full reload fixes it.
function isStaleRelease(error: unknown) {
  const name = error instanceof Error ? error.name : "";
  const message = error instanceof Error ? error.message : String(error);
  return name === "ChunkLoadError" || /loading (css )?chunk|dynamically imported module|importing a module script failed/i.test(message);
}

// What a visitor sees when a page breaks, in place of the framework's bare
// crash screen: what happened, a way to retry, and a way out.
export function ErrorMessage({ error, retry }: { error: unknown; retry: () => void }) {
  // Server errors arrive with a short id and were reported where they happened
  // (instrumentation.ts). Without one, it broke in this browser, so tell us from here.
  const digest = typeof error === "object" && error !== null && "digest" in error && error.digest ? String(error.digest) : "";
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
  const stale = isStaleRelease(error);

  useEffect(() => {
    // Lost connections and old tabs after a release aren't bugs; don't log them.
    if (digest || stale || !navigator.onLine) return;
    const message = error instanceof Error ? error.message : String(error);
    void reportClientError({ message, path: window.location.pathname }).catch(() => {});
  }, [error, digest, stale]);

  const home = (
    <Link href="/" className="btn-ghost">
      Go to the home page
    </Link>
  );

  if (!online) {
    return (
      <StatusMessage
        eyebrow="You're offline"
        title="No internet connection."
        actions={
          <button type="button" onClick={() => retry()} className="btn-primary">
            Try again
          </button>
        }
      >
        This page needs the internet to load. Check your Wi-Fi or mobile data, then try again.
      </StatusMessage>
    );
  }

  if (stale) {
    return (
      <StatusMessage
        eyebrow="Update available"
        title="We just updated the site."
        actions={
          <>
            <button type="button" onClick={() => window.location.reload()} className="btn-primary">
              Reload the page
            </button>
            {home}
          </>
        }
      >
        This tab is still running the old version. Reloading picks up the new one; nothing you&apos;ve saved is lost.
      </StatusMessage>
    );
  }

  return (
    <StatusMessage
      eyebrow="Something went wrong"
      title="This page didn't load."
      actions={
        <>
          <button type="button" onClick={() => retry()} className="btn-primary">
            Try again
          </button>
          {home}
        </>
      }
      footnote={digest && `If you contact us about this, mention reference ${digest}.`}
    >
      The problem is on our side and it has been logged. Trying again usually works.
    </StatusMessage>
  );
}
