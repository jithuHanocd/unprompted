import Link from "next/link";
import { StatusMessage } from "@/components/StatusMessage";

// Shown when someone signed in opens a page their account can't use (forbidden()).
export function ForbiddenMessage() {
  return (
    <StatusMessage
      mark="refused"
      eyebrow="403 · No access"
      title="Wrong thumb."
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
      It&apos;s a perfectly good thumb, but your account doesn&apos;t have access to this page. If you think it should,{" "}
      <Link href="/contact" className="link text-ink">
        contact us
      </Link>
      .
    </StatusMessage>
  );
}
