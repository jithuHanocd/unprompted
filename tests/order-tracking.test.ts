import { expect, it } from "vitest";
import { cartTimeline, orderTimeline, parseTrackingNumber } from "@/lib/order-tracking";

const day = (n: number) => new Date(Date.UTC(2026, 11, n));
const order = { status: "pending", amountCents: 50000, createdAt: day(1), paidAt: null, shippedAt: null, deliveredAt: null };
const done = (o: typeof order | Parameters<typeof orderTimeline>[0]) => orderTimeline(o).filter((s) => s.done).map((s) => s.label);

it("moves an order through its steps", () => {
  expect(done(order)).toEqual(["Order placed"]);
  const paid = { ...order, status: "paid", paidAt: day(2) };
  expect(done(paid)).toEqual(["Order placed", "Payment confirmed"]);
  expect(done({ ...paid, shippedAt: day(3) })).toEqual(["Order placed", "Payment confirmed", "Shipped"]);
  expect(done({ ...paid, shippedAt: day(3), deliveredAt: day(5) })).toEqual(["Order placed", "Payment confirmed", "Shipped", "Delivered"]);
});

it("leaves out shipping for an order handed over in person, and payment for a free one", () => {
  expect(orderTimeline({ ...order, status: "paid", amountCents: 0, deliveredAt: day(2) }).map((s) => s.label)).toEqual(["Order placed", "Order confirmed", "Delivered"]);
});

it("follows a cart as one parcel, delivered once everything in it has arrived", () => {
  const mug = { ...order, status: "paid", paidAt: day(2), shippedAt: day(3), physical: true };
  const bowl = { ...mug, createdAt: day(2) };
  const essay = { ...order, status: "paid", paidAt: day(2), physical: false };
  const cart = (items: Parameters<typeof cartTimeline>[0]) => cartTimeline(items).filter((s) => s.done).map((s) => s.label);
  expect(cart([mug, bowl, essay])).toEqual(["Order placed", "Payment confirmed", "Shipped"]);
  expect(cart([{ ...mug, deliveredAt: day(5) }, bowl, essay])).toEqual(["Order placed", "Payment confirmed", "Shipped"]);
  const both = cartTimeline([{ ...mug, deliveredAt: day(5) }, { ...bowl, deliveredAt: day(6) }, essay]);
  expect(both.at(-1)).toEqual({ label: "Delivered", at: day(6), done: true });
  expect(both[0].at).toEqual(day(1));
  // Nothing to post: it ends once the payment is confirmed.
  expect(cartTimeline([essay]).map((s) => s.label)).toEqual(["Order placed", "Payment confirmed"]);
  expect(cart([{ ...essay, status: "pending", paidAt: null }])).toEqual(["Order placed"]);
});

it("tidies tracking numbers and refuses anything else", () => {
  expect(parseTrackingNumber(" ee 123 456 789 in ")).toBe("EE123456789IN");
  expect(parseTrackingNumber("")).toBe("");
  expect(parseTrackingNumber("https://evil.com/track")).toBeNull();
  expect(parseTrackingNumber("123")).toBeNull();
});
