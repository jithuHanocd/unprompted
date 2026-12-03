import { describe, expect, it } from "vitest";
import { cartSignature, codeOf, groupByCart, orderCode, parseDelivery, parseQuantity, parseStock, titlesLabel } from "@/lib/direct-orders";
import { takesAnyAmount } from "@/lib/payment-link";

const fields = (values: Record<string, string>) => { const fd = new FormData(); for (const [k, v] of Object.entries(values)) fd.set(k, v); return fd; };

describe("carts", () => {
  const order = { listingId: 5, buyerId: 9, seq: 2 };
  it("gives everything in a cart the cart's order number", () => {
    expect(codeOf({ ...order, cartId: null })).toBe("UNP-5-9-2");
    expect(codeOf({ ...order, cartId: 12 })).toBe("UNP-C12");
  });

  it("notices when an item, quantity or price isn't what the buyer saw, but not their order", () => {
    const mug = { listingId: 1, quantity: 2, priceCents: 500 };
    const bowl = { listingId: 2, quantity: 1, priceCents: 900 };
    const seen = cartSignature([mug, bowl]);
    expect(cartSignature([bowl, mug])).toBe(seen);
    for (const changed of [[mug], [{ ...mug, quantity: 1 }, bowl], [mug, { ...bowl, priceCents: 901 }]]) expect(cartSignature(changed)).not.toBe(seen);
  });

  it("keeps a cart's orders together and others apart", () => {
    const rows = [{ id: 1, cartId: 7 }, { id: 7, cartId: null }, { id: 2, cartId: 7 }, { id: 3, cartId: null }];
    expect(groupByCart(rows).map((g) => g.map((o) => o.id))).toEqual([[1, 2], [7], [3]]);
  });

  it("names a few things shortly", () => {
    expect(titlesLabel(["Mug"])).toBe('"Mug"');
    expect(titlesLabel(["Mug", "Bowl", "Vase"])).toBe('"Mug" and 2 more');
  });
});

it("numbers repeat orders without changing first orders' numbers", () => {
  expect(orderCode(77, 59)).toBe("UNP-77-59");
  expect(orderCode(77, 59, 1)).toBe("UNP-77-59");
  expect(orderCode(77, 59, 2)).toBe("UNP-77-59-2");
});

it("takes whole quantities from 1 to 10, and one when nothing is said", () => {
  expect([null, "", "1", "10"].map(parseQuantity)).toEqual([1, 1, 1, 10]);
  expect(["0", "-1", "11", "2.5", "lots"].map(parseQuantity)).toEqual([null, null, null, null, null]);
});

it("keeps delivery details readable and asks for what's missing", () => {
  const details = { deliveryName: "  Asha   K ", deliveryPhone: "+91 00000 00000", deliveryAddress: "1 Test Street\r\n\r\nPune 411001" };
  expect(parseDelivery(fields(details))).toEqual({ address: "Asha K\n1 Test Street\nPune 411001\nPhone: +91 00000 00000" });
  expect(parseDelivery(fields({ ...details, pickup: "on" }))).toEqual({ address: "" });
  expect(parseDelivery(fields({}))).toHaveProperty("message");
});

it("sells more than one only where we can set the amount", () => {
  expect(takesAnyAmount("upi://pay?pa=maker@okhdfc", "INR")).toBe(true);
  expect(takesAnyAmount("upi://pay?pa=maker@okhdfc", "USD")).toBe(false);
  expect(takesAnyAmount("upi://pay?pa=maker@okhdfc&am=10&sign=abc", "INR")).toBe(false);
  expect(takesAnyAmount("https://rzp.io/l/mug", "INR")).toBe(false);
});

it("reads stock as a whole number, with empty meaning no limit", () => {
  expect([null, "", "  ", "0", " 12 ", "9999"].map(parseStock)).toEqual([null, null, null, 0, 12, 9999]);
  expect(["-1", "2.5", "1e3", "10000", "lots"].map(parseStock)).toEqual([undefined, undefined, undefined, undefined, undefined]);
});
