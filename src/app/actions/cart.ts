"use server";

import { and, asc, count, eq, inArray, isNotNull, isNull, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { fitsCart, getCartLines, MAX_CART_ITEMS, savePaymentClaim } from "@/lib/cart";
import { getNextOrder, getStock } from "@/lib/data";
import { db, schema } from "@/lib/db";
import { cartCode, cartSignature, parseDelivery, parseQuantity, titlesLabel } from "@/lib/direct-orders";
import { formatPrice } from "@/lib/format";
import { emailOf, notify } from "@/lib/order-email";
import { withinLimit } from "@/lib/rate-limit";
import { track } from "@/lib/track";

const { carts, cartItems, listings } = schema;

export type CartState = { message: string; ok?: boolean } | null;

/** Puts a listing in the buyer's cart for its seller, or changes how many of it are there. */
export async function addToCart(_prev: CartState, fd: FormData): Promise<CartState> {
  const user = await getCurrentUser();
  if (!user) return { message: "Your session expired. Log in again." };
  if (!(await withinLimit(`cart:user:${user.id}`, 200, 60 * 60))) return { message: "That's a lot of changes to your cart. Try again in an hour." };

  const [listing] = await db.select().from(listings).where(eq(listings.slug, String(fd.get("slug") ?? ""))).limit(1);
  if (!listing || listing.creatorId === user.id || !fitsCart(listing)) return { message: "This can't go in a cart." };
  const wanted = listing.license === "physical" ? parseQuantity(fd.get("quantity")) : 1;
  if (!wanted) return { message: "Choose how many you'd like." };
  const { left } = await getStock(listing.id);
  if (left !== null && wanted > left) return { message: left ? `Only ${left} left.` : "This is sold out." };
  const next = await getNextOrder(listing, user.id);
  if (next.status === "pending") return { message: "You've already paid for this. The seller is checking it." };
  if (next.status && ["paid", "demo", "refunded"].includes(next.status)) return { message: "You already have this." };

  const added = await db.transaction(async (tx) => {
    // Already in a cart whose payment was declined: change it there, so it isn't paid for in two places.
    const changed = await tx
      .update(cartItems)
      .set({ quantity: wanted })
      .where(and(
        eq(cartItems.listingId, listing.id),
        inArray(cartItems.cartId, tx.select({ id: carts.id }).from(carts).where(and(eq(carts.buyerId, user.id), isNull(carts.placedAt), isNotNull(carts.declinedAt)))),
      ))
      .returning({ cartId: cartItems.cartId });
    if (changed.length) return true;
    // Opens a cart, or locks the open one, so it can't be placed halfway through this.
    const [cart] = await tx
      .insert(carts)
      .values({ buyerId: user.id, sellerId: listing.creatorId })
      .onConflictDoUpdate({
        target: [carts.buyerId, carts.sellerId],
        targetWhere: sql`placed_at is null and declined_at is null`,
        set: { sellerId: listing.creatorId },
      })
      .returning({ id: carts.id });
    const [others] = await tx.select({ n: count() }).from(cartItems).where(and(eq(cartItems.cartId, cart.id), sql`${cartItems.listingId} <> ${listing.id}`));
    if (others.n >= MAX_CART_ITEMS) return false;
    await tx
      .insert(cartItems)
      .values({ cartId: cart.id, listingId: listing.id, quantity: wanted })
      .onConflictDoUpdate({ target: [cartItems.cartId, cartItems.listingId], set: { quantity: wanted } });
    return true;
  });
  if (!added) return { message: `A cart holds ${MAX_CART_ITEMS} different things. Pay for this one first.` };
  // The number in the header is in the layout.
  revalidatePath("/", "layout");
  return { ok: true, message: wanted > 1 ? `${wanted} in your cart.` : "In your cart." };
}

/** Changes how many of something are in a cart. Zero takes it out. */
export async function setCartQuantity(cartId: number, listingId: number, quantity: number) {
  const user = await getCurrentUser();
  if (!user || !Number.isInteger(cartId) || !Number.isInteger(listingId)) return;
  const wanted = quantity === 0 ? 0 : parseQuantity(String(quantity));
  if (wanted === null) return;
  if (!(await withinLimit(`cart:user:${user.id}`, 200, 60 * 60))) return;
  const mine = and(
    eq(cartItems.listingId, listingId),
    inArray(cartItems.cartId, db.select({ id: carts.id }).from(carts).where(and(eq(carts.id, cartId), eq(carts.buyerId, user.id), isNull(carts.placedAt)))),
  );
  if (wanted) await db.update(cartItems).set({ quantity: wanted }).where(mine);
  else await db.delete(cartItems).where(mine);
  revalidatePath("/", "layout");
}

/**
 * The buyer says they've paid for a whole cart. Each item becomes an order of its own, with the
 * same payment reference and cart, so the seller checks one payment.
 */
export async function placeCart(_prev: CartState, fd: FormData): Promise<CartState> {
  const user = await getCurrentUser();
  if (!user) return { message: "Your session expired. Log in again." };
  const cartId = Number(fd.get("cartId"));
  if (!Number.isInteger(cartId)) return { message: "This cart isn't available." };
  const reference = String(fd.get("reference") ?? "").trim();
  if (reference.length < 3 || reference.length > 120) {
    return { message: "Enter the transaction ID or name on the payment, so the seller can find it." };
  }
  if (!(await withinLimit(`claim:user:${user.id}`, 10, 60 * 60))) {
    return { message: "That's a lot of payment claims. Try again in an hour." };
  }

  // Locks go cart first, then listings by ID, the same way round as reviewOrder.
  const result = await db.transaction(async (tx) => {
    const [cart] = await tx.select().from(carts).where(and(eq(carts.id, cartId), eq(carts.buyerId, user.id))).for("update");
    if (!cart) return { message: "This cart isn't available." };
    if (cart.placedAt) return { message: "You've already told the seller about this cart. Reload the page to see it." };
    await tx
      .select({ id: listings.id })
      .from(listings)
      .where(inArray(listings.id, tx.select({ id: cartItems.listingId }).from(cartItems).where(eq(cartItems.cartId, cart.id))))
      .orderBy(asc(listings.id))
      .for("update");

    const lines = (await getCartLines(cart.id, tx)).filter((l) => !l.problem);
    // Someone else may have bought some, or the seller changed a price, since the buyer opened the page and paid.
    if (!lines.length || cartSignature(lines) !== fd.get("seen")) {
      return { message: "Something here changed since you opened this page, so check the items and total again. If you've already paid, message the seller before paying anything more.", changed: true };
    }
    const physical = lines.some((l) => l.physical);
    const delivery = physical ? parseDelivery(fd) : { address: "" };
    if ("message" in delivery) return { message: delivery.message };

    for (const line of lines) {
      const listing = { id: line.listingId, license: line.license, priceCents: line.priceCents, currency: line.currency };
      const { seq } = await getNextOrder(listing, user.id, tx);
      const order = await savePaymentClaim(tx, {
        listing, buyerId: user.id, seq, quantity: line.quantity, deliveryAddress: line.physical ? delivery.address : "", reference, cartId: cart.id,
      });
      // Can't happen while the listings are locked. Undo everything rather than record half a payment.
      if (!order) throw new Error(`Cart ${cart.id}: listing ${line.listingId} already has an order that stands`);
    }
    await tx.update(carts).set({ placedAt: new Date() }).where(eq(carts.id, cart.id));
    return { lines, sellerId: cart.sellerId, physical };
  });
  if ("message" in result) {
    if (result.changed) revalidatePath("/cart");
    return { message: result.message! };
  }

  const { lines, physical } = result;
  for (const line of lines) {
    track(user, "checkout_started", { method: "cart", listing_id: line.listingId, category: line.category, amount: (line.priceCents * line.quantity) / 100, currency: line.currency });
  }
  const total = lines.reduce((n, l) => n + l.priceCents * l.quantity, 0);
  await notify(
    await emailOf(result.sellerId),
    `Check a payment for ${titlesLabel(lines.map((l) => l.title))}`,
    [
      `${user.name} (@${user.handle}) says they've paid ${formatPrice(total, lines[0].currency)} for ${lines.length === 1 ? "this" : `these ${lines.length} items`}:`,
      ...lines.map((l) => `${l.quantity} × ${l.title}: ${formatPrice(l.priceCents * l.quantity, l.currency)}`),
      `Order number: ${cartCode(cartId)}`,
      `Their payment reference: ${reference}`,
      `Check that the money arrived, then mark the order as paid on your dashboard.${physical ? " Their delivery details are there too." : ""}`,
    ],
    "/dashboard",
  );
  revalidatePath("/", "layout");
  redirect(`/cart?placed=${cartId}`);
}
