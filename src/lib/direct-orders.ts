// Orders a buyer and seller settle between themselves, over UPI or WhatsApp.

/**
 * The number buyer and seller both quote. A buyer has one order per listing, so
 * the pair names it, even before the order is saved: the UPI link on the listing
 * can carry it. Merchandise paid through Cashfree uses "UNP" and the payment's ID.
 */
export function orderCode(listingId: number, buyerId: number) {
  return `UNP-${listingId}-${buyerId}`;
}

/** Opens a WhatsApp chat with this number (E.164) and the message already typed. */
export function whatsappLink(phone: string, message: string) {
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}
