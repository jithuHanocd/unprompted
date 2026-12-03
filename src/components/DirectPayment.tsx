"use client";

import { useActionState, useState } from "react";
import { claimPayment } from "@/app/actions/listings";
import { formatPrice } from "@/lib/format";
import { paymentProvider, takesAnyAmount, upiId, upiPayLink } from "@/lib/payment-link";
import { AddToCart } from "./AddToCart";
import { keepFields } from "./keepFields";
import { QrCode } from "./QrCode";
import { QuantityField } from "./QuantityField";
import { WhatsappEnquiry } from "./WhatsappEnquiry";

/**
 * Paying a seller directly: for a physical product how many and where to, then
 * their UPI QR code or payment link, then telling them it's paid.
 */
export function DirectPayment({
  slug, paymentUrl, priceCents, currency, sellerName, buyerName, code, seq, physical, max, onWhatsapp, requested, inCart,
}: {
  slug: string;
  paymentUrl: string;
  priceCents: number;
  currency: string;
  sellerName: string;
  buyerName: string;
  code: string;
  seq: number;
  physical: boolean;
  /** The most this buyer can order at once. */
  max: number;
  onWhatsapp: boolean;
  requested: boolean;
  /** How many are in their cart already, or null if this can't go in one. */
  inCart: number | null;
}) {
  const [state, action, pending] = useActionState(claimPayment, null);
  const [wanted, setQuantity] = useState(inCart || 1);
  // Someone else may have bought some since it was chosen, and the total has to match what is sent.
  const quantity = Math.max(1, Math.min(wanted, max));

  return (
    <div className="space-y-4">
      {inCart !== null && (
        <>
          <AddToCart slug={slug} quantity={quantity} max={physical ? max : 1} onQuantity={setQuantity} inCart={inCart} />
          <p className="border-t border-line pt-4 text-sm text-ink-soft">Or pay for just this now:</p>
        </>
      )}
      <form action={action} onSubmit={keepFields(action)} className="space-y-4">
        <input type="hidden" name="slug" value={slug} />
        <input type="hidden" name="seq" value={seq} />
        {/* With a cart, how many is chosen above, for both. */}
        {inCart !== null ? <input type="hidden" name="quantity" value={quantity} /> : physical && takesAnyAmount(paymentUrl, currency) && <QuantityField value={quantity} max={max} onChange={setQuantity} />}
        {physical && <DeliveryFields sellerName={sellerName} buyerName={buyerName} />}
        <PayStep paymentUrl={paymentUrl} amountCents={priceCents * quantity} currency={currency} sellerName={sellerName} code={code} />
        <PaidStep message={state?.message} pending={pending} physical={physical} />
      </form>
      {onWhatsapp && (
        <div className="border-t border-line pt-4">
          <WhatsappEnquiry slug={slug} creatorName={sellerName} main={false} requested={requested} quantity={quantity} />
        </div>
      )}
    </div>
  );
}

/** Where a physical order should go, read by parseDelivery. */
export function DeliveryFields({ sellerName, buyerName }: { sellerName: string; buyerName: string }) {
  const [pickup, setPickup] = useState(false);
  const firstName = sellerName.split(" ")[0];
  return (
    <fieldset className="space-y-2">
      <legend className="mb-1 text-sm font-semibold">Where should it go?</legend>
      {!pickup && (
        <>
          <label className="block text-sm">
            Name
            <input name="deliveryName" className="field mt-1" defaultValue={buyerName} required maxLength={100} autoComplete="shipping name" />
          </label>
          <label className="block text-sm">
            Phone for the courier
            <input name="deliveryPhone" type="tel" inputMode="tel" className="field mt-1" required maxLength={20} autoComplete="shipping tel" />
          </label>
          <label className="block text-sm">
            Full address with PIN code
            <textarea name="deliveryAddress" rows={3} className="field mt-1" required minLength={10} maxLength={500} autoComplete="shipping street-address" />
          </label>
        </>
      )}
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="pickup" checked={pickup} onChange={(e) => setPickup(e.target.checked)} />
        I&apos;ll collect it from {firstName}
      </label>
      {!pickup && <p className="text-xs leading-relaxed text-muted">Only {firstName} sees this. We delete it once the order is delivered.</p>}
    </fieldset>
  );
}

/** The seller's payment link, or their UPI QR code on a computer, with the amount and order number filled in. */
export function PayStep({ paymentUrl, amountCents, currency, sellerName, code }: { paymentUrl: string; amountCents: number; currency: string; sellerName: string; code: string }) {
  const total = formatPrice(amountCents, currency);
  const upi = upiId(paymentUrl);
  const upiLink = upiPayLink(paymentUrl, { priceCents: amountCents, currency, payee: sellerName, note: code });
  return (
    <div>
      {/* A computer can't open a UPI link, so it shows the QR code instead of the button. */}
      <a href={upiLink ?? paymentUrl} target={upiLink ? undefined : "_blank"} rel="nofollow noopener noreferrer" className={`btn-accent block w-full py-3 text-center text-[15px] ${upiLink ? "lg:pointer-fine:hidden" : ""}`}>
        Pay {total} with {paymentProvider(paymentUrl)}
      </a>
      {upiLink && (
        <div className="hidden text-center lg:pointer-fine:block">
          <p className="text-sm font-semibold" aria-live="polite">Scan to pay {total} with any UPI app</p>
          <QrCode text={upiLink} label={`UPI QR code to pay ${sellerName}`} className="mx-auto mt-3 w-52 border border-line" />
        </div>
      )}
      {upi && (
        <p className="mt-2 break-words text-center text-xs text-muted">
          UPI ID: <span className="text-ink">{upi}</span>
          {upiLink && <> · Order <span className="text-ink">{code}</span></>}
        </p>
      )}
      <p className="mt-2 text-xs leading-relaxed text-muted">
        You pay the seller directly. Unprompters doesn&apos;t handle or hold the money. Check the amount before you pay.
      </p>
    </div>
  );
}

/** Telling the seller it's paid, so they can look for the money. */
export function PaidStep({ message, pending, physical }: { message?: string; pending: boolean; physical: boolean }) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold">
        Paid? Tell the seller
        <input name="reference" className="field mt-1 font-normal" maxLength={120} placeholder="Transaction ID or name on the payment" />
      </label>
      {message && <p role="alert" className="text-sm font-medium text-heavy">{message}</p>}
      <button className="btn-ghost w-full" disabled={pending}>
        {pending ? "Sending…" : "I've paid"}
      </button>
      <p className="text-xs leading-relaxed text-muted">
        {physical ? "The seller checks the payment, then you can follow your order here." : "The seller checks the payment, then the work unlocks here."}
      </p>
    </div>
  );
}
