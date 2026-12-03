import Link from "next/link";
import type { OrderedCart } from "@/lib/cart";
import { cartCode } from "@/lib/direct-orders";
import { formatDate, formatPrice } from "@/lib/format";
import { cartTimeline } from "@/lib/order-tracking";
import { Cover } from "./Cover";
import { ArrivedForm, SellerUpdates, TimelineSteps } from "./OrderTimeline";

/** A cart the buyer has paid for: what's in it, and one timeline, since it travels as one parcel. */
export function CartOrder({ cart }: { cart: OrderedCart }) {
  const { items } = cart;
  const sellerName = cart.sellerName.split(" ")[0];
  const shipped = items.find((item) => item.physical && item.shippedAt);
  // The buyer says so one thing at a time, in case something is missing.
  const waiting = items.filter((item) => item.physical && item.status === "paid" && !item.deliveredAt);
  const totalCents = items.reduce((n, item) => n + item.amountCents, 0);

  return (
    <div className="card grid gap-x-10 gap-y-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0">
        <p className="flex items-baseline justify-between gap-4">
          <span className="text-lg">
            From <Link href={`/u/${cart.sellerHandle}`} className="hover:text-accent">{cart.sellerName}</Link>
          </span>
          <span className="shrink-0 text-xs text-muted tabular-nums">{cartCode(cart.id)}</span>
        </p>
        <ul className="mt-4 border-b border-line">
          {items.map((item) => (
            <li key={item.id} className="flex gap-4 border-t border-line py-3">
              <Link href={`/listing/${item.slug}`} tabIndex={-1} aria-hidden="true" className="h-14 w-14 shrink-0 overflow-hidden bg-field">
                <Cover slug={item.slug} category={item.category} coverFile={item.coverFile} theme={item.coverTheme} pattern={item.coverPattern} title="" sizes="56px" />
              </Link>
              <div className="min-w-0 flex-1 text-sm">
                <div className="flex items-baseline justify-between gap-4">
                  <Link href={`/listing/${item.slug}`} className="min-w-0 break-words font-medium hover:text-accent">
                    {item.quantity > 1 && `${item.quantity} × `}
                    {item.title}
                  </Link>
                  <span className="shrink-0 tabular-nums">{formatPrice(item.amountCents, item.currency)}</span>
                </div>
                {item.status === "paid" && (item.physical ? (
                  item.deliveredAt && <p className="mt-0.5 text-xs font-medium text-human">Arrived {formatDate(item.deliveredAt)}</p>
                ) : (
                  <p className="mt-0.5 text-xs font-medium text-human">
                    Unlocked · <Link href={`/listing/${item.slug}`} className="link">Open it</Link>
                  </p>
                ))}
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-3 flex items-baseline justify-between gap-4 text-sm">
          <span className="text-ink-soft">Total to {sellerName}</span>
          <span className="font-semibold tabular-nums">{formatPrice(totalCents, items[0].currency)}</span>
        </p>
      </div>

      <div className="rounded-lg bg-paper px-4 py-4 text-sm">
        <p className="font-semibold text-ink">Where it&apos;s got to</p>
        <TimelineSteps steps={cartTimeline(items)} sellerName={sellerName} courier={shipped?.courier ?? ""} trackingNumber={shipped?.trackingNumber ?? ""} />
        {waiting.length > 0 && (
          // Can't be undone, so it takes two taps.
          <details className="mt-4">
            <summary className="cursor-pointer font-medium text-ink">Has it arrived?</summary>
            {waiting.length > 1 && <p className="mt-2 text-xs text-muted">Tell us for each thing, in case something&apos;s missing.</p>}
            {waiting.map((item) => (
              <ArrivedForm key={item.id} id={item.id}>
                {waiting.length > 1 ? <>{item.title} has arrived</> : <>Yes, I&apos;ve received it</>}
              </ArrivedForm>
            ))}
          </details>
        )}
        <SellerUpdates sellerName={sellerName} />
      </div>
    </div>
  );
}
