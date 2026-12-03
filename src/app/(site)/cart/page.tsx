import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CartSeller } from "@/components/CartSeller";
import { requireUser } from "@/lib/auth";
import { getCarts, getPlacedCart } from "@/lib/cart";
import { cartCode } from "@/lib/direct-orders";

export const metadata: Metadata = { title: "Cart", robots: { index: false } };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default function CartPage(props: Props) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <Suspense fallback={<div className="card h-96 animate-pulse" />}>
        <Cart {...props} />
      </Suspense>
    </div>
  );
}

async function Cart({ searchParams }: Props) {
  const user = await requireUser("/cart");
  const placedId = Number((await searchParams).placed);
  const [carts, placed] = await Promise.all([getCarts(user.id), Number.isInteger(placedId) && placedId > 0 ? getPlacedCart(placedId, user.id) : []]);

  return (
    <>
      <h1 className="intro-rise text-4xl font-light">Your cart</h1>
      {placed.length > 0 && (
        <div role="status" className="intro-rise mt-6 rounded-xl border border-human/40 bg-card px-4 py-4 text-sm text-ink">
          <p>
            <strong>{placed[0].sellerName.split(" ")[0]} has been told.</strong> They&apos;ll check your payment for order {cartCode(placedId)}. You can follow each thing on its own page:
          </p>
          <ul className="mt-2 space-y-1">
            {placed.map((o) => (
              <li key={o.id}>
                {o.quantity > 1 && `${o.quantity} × `}
                <Link href={`/listing/${o.slug}`} className="link">{o.title}</Link>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-ink-soft">They&apos;re all in <Link href="/dashboard" className="link">your account</Link> too.</p>
        </div>
      )}
      {carts.length === 0 ? (
        <p className="mt-6 text-ink-soft">
          {placed.length ? "Nothing else in your cart." : "Nothing here yet."}{" "}
          <Link href="/marketplace" className="link font-semibold text-ink">See what&apos;s for sale</Link>
        </p>
      ) : (
        <>
          <p className="intro-rise mt-3 max-w-2xl text-ink-soft" style={{ "--d": "80ms" } as React.CSSProperties}>
            {carts.length > 1
              ? `You'll make ${carts.length} separate payments, because each one goes straight to its seller. Finish one, then the next.`
              : "You pay the seller directly, once for everything here. Nothing is held for you until you've paid."}
          </p>
          <div className="mt-10 space-y-14">
            {carts.map((cart, i) => (
              <section key={cart.id} className="intro-rise" style={{ "--d": `${160 + i * 100}ms` } as React.CSSProperties}>
                <CartSeller
                  id={cart.id}
                  declined={cart.declined}
                  sellerName={cart.sellerName}
                  sellerHandle={cart.sellerHandle}
                  payTo={cart.payTo}
                  buyerName={user.name}
                  // Only what the page shows. The rest of a line is for the server.
                  lines={cart.lines.map((l) => ({
                    listingId: l.listingId, slug: l.slug, title: l.title, category: l.category, coverFile: l.coverFile, coverTheme: l.coverTheme, coverPattern: l.coverPattern,
                    priceCents: l.priceCents, currency: l.currency, physical: l.physical, quantity: l.quantity, wanted: l.wanted, max: l.max, problem: l.problem,
                  }))}
                />
              </section>
            ))}
          </div>
        </>
      )}
    </>
  );
}
