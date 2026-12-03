// Where a physical order has got to, from what the buyer and seller have told us.
// We don't ask couriers: the buyer follows the parcel itself on the courier's site.

// Only couriers' own tracking pages, so a seller can't send buyers to a look-alike.
// "other" has no page; the buyer still sees the tracking number.
export const COURIERS: Record<string, { label: string; url: string | null }> = {
  indiapost: { label: "India Post", url: "https://www.indiapost.gov.in" },
  delhivery: { label: "Delhivery", url: "https://www.delhivery.com/tracking" },
  dtdc: { label: "DTDC", url: "https://www.dtdc.com/track-your-shipment/" },
  bluedart: { label: "Blue Dart", url: "https://www.bluedart.com/tracking" },
  xpressbees: { label: "Xpressbees", url: "https://www.xpressbees.com/shipment/tracking" },
  ekart: { label: "Ekart", url: "https://www.ekartlogistics.com" },
  other: { label: "Another courier", url: null },
};

/** The tracking number without spaces, "" if none was given, or null if it can't be one. */
export function parseTrackingNumber(raw: string) {
  const number = raw.replace(/\s+/g, "").toUpperCase();
  return number === "" || /^[A-Z0-9-]{5,40}$/.test(number) ? number : null;
}

export type TrackedOrder = {
  status: string;
  amountCents: number;
  createdAt: Date;
  paidAt: Date | null;
  shippedAt: Date | null;
  deliveredAt: Date | null;
};

export type TimelineStep = { label: string; at: Date | null; done: boolean };

/** Ordered, paid, shipped, delivered. A later step being done means the earlier ones are, such as a pickup that never shipped. */
export function orderTimeline(order: TrackedOrder): TimelineStep[] {
  const paid = order.status === "paid";
  const delivered = paid && order.deliveredAt !== null;
  const steps: TimelineStep[] = [
    { label: "Order placed", at: order.createdAt, done: true },
    { label: order.amountCents > 0 ? "Payment confirmed" : "Order confirmed", at: order.paidAt, done: paid },
    { label: "Shipped", at: order.shippedAt, done: paid && order.shippedAt !== null },
    { label: "Delivered", at: order.deliveredAt, done: delivered },
  ];
  // Handed over in person: there was no parcel to ship.
  return delivered && !order.shippedAt ? steps.filter((step) => step.label !== "Shipped") : steps;
}
