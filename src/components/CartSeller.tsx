"use client";

import Link from "next/link";
import { startTransition, useActionState, useOptimistic } from "react";
import { placeCart, setCartQuantity } from "@/app/actions/cart";
import { cartCode, cartSignature } from "@/lib/direct-orders";
import { formatPrice } from "@/lib/format";
import { Cover } from "./Cover";
import { DeliveryFields, PaidStep, PayStep } from "./DirectPayment";
import { keepFields } from "./keepFields";
import { WhatsappEnquiry } from "./WhatsappEnquiry";

export type CartSellerLine = {
  listingId: number;
  slug: string;
  title: string;
  category: string;
  coverFile: string | null;
  coverTheme: string | null;
  coverPattern: string | null;
  priceCents: number;
  currency: string;
  physical: boolean;
  quantity: number;
  wanted: number;
  max: number;
  problem: string | null;
};

/** Everything in the cart from one seller, with one total and one payment to them. */
export function CartSeller({ id, declined, requested, onWhatsapp, sellerName, sellerHandle, payTo, lines, buyerName }: {
  id: number;
  declined: boolean;
  /** Sent to the seller on WhatsApp, and not changed since. */
  requested: boolean;
  onWhatsapp: boolean;
  sellerName: string;
  sellerHandle: string;
  /** The seller's UPI, or null when it's all agreed on WhatsApp. */
  payTo: string | null;
  lines: CartSellerLine[];
  buyerName: string;
}) {
  const [state, action, pending] = useActionState(placeCart, null);
  // The total and QR code follow a change at once, while it's being saved.
  const [shown, change] = useOptimistic(lines, (now, to: { listingId: number; quantity: number }) =>
    to.quantity ? now.map((l) => (l.listingId === to.listingId ? { ...l, quantity: to.quantity, wanted: to.quantity } : l)) : now.filter((l) => l.listingId !== to.listingId),
  );
  const set = (listingId: number, quantity: number) =>
    startTransition(async () => {
      change({ listingId, quantity });
      await setCartQuantity(id, listingId, quantity);
    });

  const ready = shown.filter((l) => !l.problem);
  const physical = ready.some((l) => l.physical);
  const currency = ready[0]?.currency ?? "INR";
  const totalCents = ready.reduce((n, l) => n + l.priceCents * l.quantity, 0);
  const firstName = sellerName.split(" ")[0];

  return (
    <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="min-w-0">
        <h2 className="text-2xl font-normal">
          From <Link href={`/u/${sellerHandle}`} className="hover:text-accent">{sellerName}</Link>
        </h2>
        {declined && (
          <p className="mt-3 rounded-lg bg-accent-soft px-4 py-3 text-sm text-ink">
            {sellerName.split(" ")[0]} couldn&apos;t confirm your payment for this. If you did pay, check your reference and send it again. Don&apos;t pay twice.
          </p>
        )}
        <ul className="mt-4 border-b border-line">
          {shown.map((l) => (
            <li key={l.listingId} className="flex gap-4 border-t border-line py-4">
              <Link href={`/listing/${l.slug}`} tabIndex={-1} aria-hidden="true" className={`h-20 w-20 shrink-0 overflow-hidden bg-field ${l.problem ? "opacity-50" : ""}`}>
                <Cover slug={l.slug} category={l.category} coverFile={l.coverFile} theme={l.coverTheme} pattern={l.coverPattern} title="" sizes="80px" />
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-4">
                  <Link href={`/listing/${l.slug}`} className="min-w-0 break-words font-medium hover:text-accent">{l.title}</Link>
                  <span className={`shrink-0 font-semibold tabular-nums ${l.problem ? "text-muted line-through" : ""}`}>{formatPrice(l.priceCents * l.quantity, l.currency)}</span>
                </div>
                {l.quantity > 1 && !l.problem && <p className="text-xs text-muted tabular-nums">{formatPrice(l.priceCents, l.currency)} each</p>}
                {l.problem ? (
                  <p className="mt-1 text-sm font-medium text-heavy">{l.problem}</p>
                ) : l.wanted > l.quantity && l.physical ? (
                  <p className="mt-1 text-sm font-medium text-assist">Only {l.max} left, so it&apos;s down from {l.wanted}.</p>
                ) : null}
                <div className="mt-2 flex items-center gap-4 text-sm">
                  {!l.problem && l.max > 1 && (
                    <select className="field w-20 py-1.5" aria-label={`How many of ${l.title}`} value={l.quantity} onChange={(e) => set(l.listingId, Number(e.target.value))}>
                      {Array.from({ length: l.max }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
                    </select>
                  )}
                  <button type="button" className="link py-1.5" onClick={() => set(l.listingId, 0)}>
                    Remove<span className="sr-only"> {l.title}</span>
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {ready.length > 0 && (payTo || onWhatsapp) && (
        <div className="h-fit space-y-4">
          {payTo && (
            <form action={action} onSubmit={keepFields(action)} className="card space-y-4 p-5">
              <input type="hidden" name="cartId" value={id} />
              <input type="hidden" name="seen" value={cartSignature(ready)} />
              <Total label={`Total to ${firstName}`} cents={totalCents} currency={currency} />
              {physical && <DeliveryFields sellerName={sellerName} buyerName={buyerName} />}
              <PayStep paymentUrl={payTo} amountCents={totalCents} currency={currency} sellerName={sellerName} code={cartCode(id)} />
              <PaidStep message={state?.message} pending={pending} physical={physical} />
            </form>
          )}
          {onWhatsapp && (
            <div className={payTo ? "px-1" : "card space-y-4 p-5"}>
              {payTo ? (
                <p className="mb-3 text-sm text-ink-soft">Or ask {firstName} first, with everything here in one message:</p>
              ) : (
                <Total label={`Total to ${firstName}`} cents={totalCents} currency={currency} />
              )}
              {/* A new form once the cart changes, so the chat link from before isn't offered for the new list. */}
              <WhatsappEnquiry key={cartSignature(ready)} cartId={id} creatorName={sellerName} main={!payTo} requested={requested} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Total({ label, cents, currency }: { label: string; cents: number; currency: string }) {
  return (
    <p className="flex items-baseline justify-between gap-4">
      <span className="text-sm text-ink-soft">{label}</span>
      <span className="font-display text-3xl font-light tabular-nums" aria-live="polite">{formatPrice(cents, currency)}</span>
    </p>
  );
}