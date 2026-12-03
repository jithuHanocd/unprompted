"use client";

import Link from "next/link";
import { startTransition, useCallback, useEffect, useState, useSyncExternalStore } from "react";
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

// Whether our server really answers. The browser's own online/offline flag only
// knows about the network cable or Wi-Fi, not whether anything is on the other end.
async function siteAnswers() {
  try {
    await fetch("/robots.txt", { method: "HEAD", cache: "no-store" });
    return true;
  } catch {
    return false;
  }
}

// A new release replaced the page's script files while this tab was open, so
// the old page can't fetch the next piece it needs. Only a full reload fixes it.
function isStaleRelease(error: unknown) {
  const name = error instanceof Error ? error.name : "";
  const message = error instanceof Error ? error.message : String(error);
  return name === "ChunkLoadError" || /loading (css )?chunk|dynamically imported module|importing a module script failed/i.test(message);
}

const NOT_OFFLINE = Symbol("not offline");

// What a visitor sees when a page breaks, in place of the framework's bare
// crash screen: what happened, a way to retry, and a way out.
export function ErrorMessage({ error, retry }: { error: unknown; retry: () => void }) {
  // Server errors arrive with a short id and were reported where they happened
  // (instrumentation.ts). Without one, it broke in this browser, so tell us from here.
  const digest = typeof error === "object" && error !== null && "digest" in error && error.digest ? String(error.digest) : "";
  const stale = isStaleRelease(error);

  // Once this error has been seen offline, it keeps the offline screen until the
  // page has actually been retried. Otherwise it would turn into "the problem is
  // on our side" the moment the connection came back.
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
  const [offlineFor, setOfflineFor] = useState<unknown>(() => (typeof navigator !== "undefined" && !navigator.onLine ? error : NOT_OFFLINE));
  const offline = !online || offlineFor === error;
  const [stillOffline, setStillOffline] = useState(false);

  useEffect(() => {
    // Lost connections and old tabs after a release aren't bugs; don't log them.
    if (digest || stale || !navigator.onLine) return;
    const message = error instanceof Error ? error.message : String(error);
    void reportClientError({ message, path: window.location.pathname }).catch(() => {});
  }, [error, digest, stale]);

  // Retrying without a connection makes the framework reload the whole page,
  // which swaps this screen for the browser's own error page. So check first.
  const reconnect = useCallback(async () => {
    if (!(await siteAnswers())) return false;
    if (stale) window.location.reload();
    else
      startTransition(() => {
        setOfflineFor(NOT_OFFLINE);
        retry();
      });
    return true;
  }, [retry, stale]);

  useEffect(() => {
    const keep = () => setOfflineFor(error);
    window.addEventListener("offline", keep);
    return () => window.removeEventListener("offline", keep);
  }, [error]);

  // Load the page by itself once the connection is back.
  useEffect(() => {
    if (!offline || !online) return;
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    const check = async () => {
      if (!(await reconnect()) && !stopped) timer = setTimeout(check, 4000);
    };
    timer = setTimeout(check, 300);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [offline, online, reconnect]);

  const home = (
    <Link href="/" className="btn-ghost">
      Go to the home page
    </Link>
  );

  if (offline) {
    return (
      <StatusMessage
        mark="faint"
        eyebrow="You're offline"
        title="Paper still works."
        actions={
          <button type="button" onClick={async () => setStillOffline(!(await reconnect()))} className="btn-primary">
            Try again
          </button>
        }
        footnote={<span role="status">{stillOffline && "Still no connection. Good moment to sketch something."}</span>}
      >
        This page needs the internet, though. Check your Wi-Fi or mobile data, and it will load by itself when you&apos;re
        back.
      </StatusMessage>
    );
  }

  if (stale) {
    return (
      <StatusMessage
        mark="wet"
        eyebrow="The site was just updated"
        title="Wet paint."
        actions={
          <>
            <button type="button" onClick={() => window.location.reload()} className="btn-primary">
              Reload the page
            </button>
            {home}
          </>
        }
      >
        We changed something while you had this page open. Reload to get the new version; nothing you&apos;ve saved is
        lost.
      </StatusMessage>
    );
  }

  return (
    <StatusMessage
      mark="mended"
      eyebrow="Something went wrong"
      title="To err is human."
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
      This one is our mistake, not yours, and it has been logged. We believe in mending things, so try again before you
      replace us.
    </StatusMessage>
  );
}
