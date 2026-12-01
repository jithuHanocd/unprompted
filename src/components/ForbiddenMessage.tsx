import Link from "next/link";
import { StatusMessage } from "@/components/StatusMessage";

// Shown when someone signed in opens a page their account can't use (forbidden()).
export function ForbiddenMessage() {
  return (
    <StatusMessage
      eyebrow="403"
      title="This page isn't open to you."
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
      Your account doesn&apos;t have access to it. If you think it should,{" "}
      <Link href="/contact" className="underline underline-offset-4">
        contact us
      </Link>
      .
    </StatusMessage>
  );
}
