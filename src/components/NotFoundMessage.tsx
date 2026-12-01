import Link from "next/link";
import { StatusMessage } from "@/components/StatusMessage";

export function NotFoundMessage() {
  return (
    <StatusMessage
      eyebrow="404"
      title="Nothing here."
      actions={
        <>
          <Link href="/explore" className="btn-primary">
            Explore the work
          </Link>
          <Link href="/" className="btn-ghost">
            Go to the home page
          </Link>
        </>
      }
    >
      This page doesn&apos;t exist, or it was taken down. If you typed the address, check it for a typo.
    </StatusMessage>
  );
}
