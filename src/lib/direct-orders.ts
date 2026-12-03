// Orders a buyer and seller settle between themselves, over UPI or WhatsApp.

/**
 * The number buyer and seller both quote. The listing, the buyer and which of their
 * orders it is name it, even before the order is saved: the UPI link on the listing
 * can carry it. Merchandise paid through Cashfree uses "UNP" and the payment's ID.
 */
export function orderCode(listingId: number, buyerId: number, seq = 1) {
  return `UNP-${listingId}-${buyerId}${seq > 1 ? `-${seq}` : ""}`;
}

/** The order number for a cart, whose items are paid for together. */
export function cartCode(cartId: number) {
  return `UNP-C${cartId}`;
}

/** The number on an order: its cart's, if it was paid for in one. */
export function codeOf(order: { listingId: number; buyerId: number; seq: number; cartId: number | null }) {
  return order.cartId ? cartCode(order.cartId) : orderCode(order.listingId, order.buyerId, order.seq);
}

/**
 * What the buyer saw when they paid for a cart. The server compares it with the cart as it
 * is then, so nobody's payment is recorded against items or prices they weren't shown.
 */
export function cartSignature(items: { listingId: number; quantity: number; priceCents: number }[]) {
  return items.map((i) => `${i.listingId}x${i.quantity}@${i.priceCents}`).sort().join(",");
}

/** Orders that were paid for in one cart together, and the rest by themselves, in the order given. */
export function groupByCart<T extends { id: number; cartId: number | null }>(orders: T[]): T[][] {
  const groups = new Map<string, T[]>();
  for (const order of orders) {
    const key = order.cartId ? `cart ${order.cartId}` : `order ${order.id}`;
    groups.set(key, [...(groups.get(key) ?? []), order]);
  }
  return [...groups.values()];
}

/** "Mug", or "Mug" and 2 more. */
export function titlesLabel(titles: string[]) {
  return `"${titles[0]}"${titles.length > 1 ? ` and ${titles.length - 1} more` : ""}`;
}

/** Opens a WhatsApp chat with this number (E.164) and the message already typed. */
export function whatsappLink(phone: string, message: string) {
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

export const MAX_QUANTITY = 10;

/** How many were asked for (one if nothing was said), or null if it isn't a number we take. */
export function parseQuantity(raw: FormDataEntryValue | null) {
  const n = raw === null || raw === "" ? 1 : Number(raw);
  return Number.isInteger(n) && n >= 1 && n <= MAX_QUANTITY ? n : null;
}

/** How many a seller has: null for no limit when left empty, or undefined if it is not a number we take. */
export function parseStock(raw: FormDataEntryValue | null) {
  const text = String(raw ?? "").trim();
  if (!text) return null;
  return /^\d{1,4}$/.test(text) ? Number(text) : undefined;
}

export const STOCK_HELP = "Enter a whole number from 0 to 9999, or leave it empty for no limit.";

/** The delivery details as the seller will read them, "" for a pickup, or what's missing. */
export function parseDelivery(fd: FormData): { address: string } | { message: string } {
  if (fd.get("pickup") === "on") return { address: "" };
  const field = (name: string) => String(fd.get(name) ?? "").replace(/\r\n?/g, "\n").trim();
  const name = field("deliveryName").replace(/\s+/g, " ");
  const phone = field("deliveryPhone").replace(/\s+/g, " ");
  const address = field("deliveryAddress").replace(/\n{2,}/g, "\n");
  if (!name || name.length > 100) return { message: "Enter the name for the parcel." };
  if (!/^\+?[\d -]{7,20}$/.test(phone)) return { message: "Enter a phone number the courier can call." };
  if (address.length < 10 || address.length > 500) return { message: "Enter the full delivery address, with the PIN code." };
  return { address: `${name}\n${address}\nPhone: ${phone}` };
}
