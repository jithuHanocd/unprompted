import Link from "next/link";
import { StatusMessage } from "@/components/StatusMessage";

export function NotFoundMessage() {
  return (
    <StatusMessage
      mark="missing"
      eyebrow="404 · Page not found"
      title="Nobody made this."
      actions={
        <>
          <Link href="/explore" className="btn-primary">
            See what people did make
          </Link>
          <Link href="/" className="btn-ghost">
            Go to the home page
          </Link>
        </>
      }
    >
      Or somebody did, and then took it down. If you typed the address yourself, check it for a typo. Those are very
      human too.
    </StatusMessage>
  );
}
