import { expect, it } from "vitest";
import { orderTimeline, parseTrackingNumber } from "@/lib/order-tracking";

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

it("tidies tracking numbers and refuses anything else", () => {
  expect(parseTrackingNumber(" ee 123 456 789 in ")).toBe("EE123456789IN");
  expect(parseTrackingNumber("")).toBe("");
  expect(parseTrackingNumber("https://evil.com/track")).toBeNull();
  expect(parseTrackingNumber("123")).toBeNull();
});
