"use client";

import Link from "next/link";
import { useActionState } from "react";
import { addToCart } from "@/app/actions/cart";
import { keepFields } from "./keepFields";
import { QuantityField } from "./QuantityField";

/** A form of its own, so a tap that comes before the page's scripts still counts. */
export function AddToCart({ slug, quantity, max, onQuantity, inCart }: { slug: string; quantity: number; max: number; onQuantity: (n: number) => void; inCart: number }) {
  const [state, action, pending] = useActionState(addToCart, null);
  const failed = state && !state.ok;

  return (
    <form action={action} onSubmit={keepFields(action)} className="space-y-4">
      <input type="hidden" name="slug" value={slug} />
      <QuantityField value={quantity} max={max} onChange={onQuantity} />
      <div className="space-y-2">
        {inCart === quantity ? (
          <Link href="/cart" className="btn-primary block w-full py-3 text-center text-[15px]">
            View cart
          </Link>
        ) : (
          <button className="btn-primary w-full py-3 text-[15px]" disabled={pending}>
            {pending ? "Saving…" : inCart ? `Change cart to ${quantity}` : "Add to cart"}
          </button>
        )}
        <p role="status" className={`text-sm font-medium empty:hidden ${failed ? "text-heavy" : "text-human"}`}>
          {failed ? state.message : inCart > 1 ? `${inCart} in your cart.` : inCart ? "In your cart." : null}
        </p>
      </div>
    </form>
  );
}
