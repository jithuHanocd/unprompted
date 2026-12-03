"use client";

import { useActionState, useState } from "react";
import { claimPayment } from "@/app/actions/listings";
import { formatPrice } from "@/lib/format";
import { paymentProvider, takesAnyAmount, upiId, upiPayLink } from "@/lib/payment-link";
import { keepFields } from "./keepFields";
import { QrCode } from "./QrCode";
import { WhatsappEnquiry } from "./WhatsappEnquiry";

/**
 * Paying a seller directly: for a physical product how many and where to, then
 * their UPI QR code or payment link, then telling them it's paid.
 */
export function DirectPayment({
  slug, paymentUrl, priceCents, currency, sellerName, buyerName, code, seq, physical, max, onWhatsapp, requested,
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
}) {
  const [state, action, pending] = useActionState(claimPayment, null);
  const [wanted, setQuantity] = useState(1);
  // Someone else may have bought some since it was chosen, and the total has to match what is sent.
  const quantity = Math.max(1, Math.min(wanted, max));
  const [pickup, setPickup] = useState(false);
  const total = formatPrice(priceCents * quantity, currency);
  const upi = upiId(paymentUrl);
  // The seller's UPI link with this order's amount and number filled in.
  const upiLink = upiPayLink(paymentUrl, { priceCents: priceCents * quantity, currency, payee: sellerName, note: code });

  return (
    <div className="space-y-4">
      <form action={action} onSubmit={keepFields(action)} className="space-y-4">
        <input type="hidden" name="slug" value={slug} />
        <input type="hidden" name="seq" value={seq} />
        {physical && (
          <>
            {takesAnyAmount(paymentUrl, currency) && <QuantityField value={quantity} max={max} onChange={setQuantity} />}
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
                I&apos;ll collect it from {sellerName.split(" ")[0]}
              </label>
              {!pickup && <p className="text-xs leading-relaxed text-muted">Only {sellerName.split(" ")[0]} sees this. We delete it once the order is delivered.</p>}
            </fieldset>
          </>
        )}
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
        <div className="space-y-2">
          <label className="block text-sm font-semibold">
            Paid? Tell the seller
            <input name="reference" className="field mt-1 font-normal" maxLength={120} placeholder="Transaction ID or name on the payment" />
          </label>
          {state?.message && <p role="alert" className="text-sm font-medium text-heavy">{state.message}</p>}
          <button className="btn-ghost w-full" disabled={pending}>
            {pending ? "Sending…" : "I've paid"}
          </button>
          <p className="text-xs leading-relaxed text-muted">
            {physical ? "The seller checks the payment, then you can follow your order here." : "The seller checks the payment, then the work unlocks here."}
          </p>
        </div>
      </form>
      {onWhatsapp && (
        <div className="border-t border-line pt-4">
          <WhatsappEnquiry slug={slug} creatorName={sellerName} main={false} requested={requested} quantity={quantity} />
        </div>
      )}
    </div>
  );
}

export function QuantityField({ value, max, onChange }: { value: number; max: number; onChange: (n: number) => void }) {
  if (max <= 1) return <input type="hidden" name="quantity" value={1} />;
  return (
    <label className="flex items-center justify-between gap-4 text-sm font-semibold">
      Quantity
      <select name="quantity" className="field w-24 font-normal" value={value} onChange={(e) => onChange(Number(e.target.value))}>
        {Array.from({ length: max }, (_, i) => (
          <option key={i} value={i + 1}>{i + 1}</option>
        ))}
      </select>
    </label>
  );
}
