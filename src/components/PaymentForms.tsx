"use client";

import { useActionState } from "react";
import { updatePaymentLink, updateStock } from "@/app/actions/listings";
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

/** The seller's stock for a physical product. Works after it has orders, when the listing itself can't be edited. */
export function StockForm({ slug, left }: { slug: string; left: number | null }) {
  const [state, action, pending] = useActionState(updateStock, null);
  return (
    <form action={action} onSubmit={keepFields(action)} className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
      <input type="hidden" name="slug" value={slug} />
      <label className="block font-semibold">
        How many do you have left?
        <span className="mt-1 flex gap-2">
          <input key={left} name="stock" className="field min-w-0 flex-1 font-normal" inputMode="numeric" maxLength={4} defaultValue={left ?? ""} placeholder="No limit" />
          <button className="btn-ghost shrink-0 px-5 py-2" disabled={pending}>
            {pending ? "Saving…" : "Save"}
          </button>
        </span>
      </label>
      {state?.message && <p role="status" className={`font-medium ${state.ok ? "text-human" : "text-heavy"}`}>{state.message}</p>}
      <p className="text-xs leading-relaxed text-muted">Orders already placed aren&apos;t in this number. Leave it empty for no limit.</p>
    </form>
  );
}
