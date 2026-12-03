"use client";

import { useActionState } from "react";
import { updatePaymentLink } from "@/app/actions/listings";
import { editablePaymentLink } from "@/lib/payment-link";
import { keepFields } from "./keepFields";

export function PaymentLinkForm({ slug, current }: { slug: string; current: string | null }) {
  const [state, action, pending] = useActionState(updatePaymentLink, null);
  return (
    <details className="mt-3 text-sm" open={!current}>
      <summary className="cursor-pointer list-none font-medium text-muted hover:text-ink">
        {current ? "Change how buyers pay you" : "Add your UPI ID or a payment link so buyers can pay you"}
      </summary>
      <form action={action} onSubmit={keepFields(action)} className="mt-2 space-y-2">
        <input type="hidden" name="slug" value={slug} />
        <input name="paymentUrl" className="field" defaultValue={editablePaymentLink(current)} placeholder="name@okhdfc or https://rzp.io/…" aria-label="UPI ID or payment link" autoCapitalize="none" autoCorrect="off" spellCheck={false} />
        {state?.message && <p className={`text-sm font-medium ${state.ok ? "text-human" : "text-heavy"}`}>{state.message}</p>}
        <button className="btn-ghost w-full" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </button>
      </form>
    </details>
  );
}
