import { describe, expect, it } from "vitest";
import { whatsappLink } from "@/lib/direct-orders";
import { editablePaymentLink, parsePaymentLink, paymentProvider, upiId, upiPayLink } from "@/lib/payment-link";

describe("parsePaymentLink", () => {
  it.each([
    "https://rzp.io/l/abc",
    "https://razorpay.me/@maker",
    "https://pages.razorpay.com/maker",
    "https://www.paypal.com/ncp/payment/ABC",
    "https://paypal.me/maker/25",
    "https://buy.stripe.com/abc123",
    "upi://pay?pa=maker@okhdfc&am=500",
  ])("accepts %s", (link) => {
    expect(parsePaymentLink(link)).toBe(link);
  });

  it.each([
    "http://rzp.io/l/abc",
    "https://evil.com/rzp.io",
    "https://rzp.io.evil.com/l/abc",
    "https://notrzp.io/l/abc",
    "https://rzp.io@evil.com/l/abc",
    "https://stripe.com.evil.com",
    "https://evil.com#paypal.com",
    "javascript:alert(1)",
    "data:text/html,hi",
    "upi://pay",
    "upi://evil?pa=x",
    "not a link",
    "",
    `https://rzp.io/${"a".repeat(500)}`,
  ])("refuses %s", (link) => {
    expect(parsePaymentLink(link)).toBeNull();
  });

  it("turns a plain UPI ID into a link, and back for the form", () => {
    expect(parsePaymentLink(" maker.art@okhdfc ")).toBe("upi://pay?pa=maker.art@okhdfc");
    expect(editablePaymentLink("upi://pay?pa=maker.art@okhdfc")).toBe("maker.art@okhdfc");
    expect(editablePaymentLink("upi://pay?pa=maker@okhdfc&mc=5411")).toBe("upi://pay?pa=maker@okhdfc&mc=5411");
    expect(editablePaymentLink(null)).toBe("");
    expect(parsePaymentLink("maker@gmail.com")).toBeNull();
    expect(parsePaymentLink("upi://pay?pa=maker@gmail.com")).toBeNull();
  });

  it("trims spaces", () => {
    expect(parsePaymentLink("  https://rzp.io/l/abc ")).toBe("https://rzp.io/l/abc");
  });
});

describe("upiPayLink", () => {
  const order = { priceCents: 49950, currency: "INR", payee: "Asha & Co", note: "UNP-12-34" };

  it("fills in the amount, payee and order number", () => {
    expect(upiPayLink("upi://pay?pa=maker@okhdfc", order)).toBe("upi://pay?pa=maker@okhdfc&pn=Asha%20%26%20Co&am=499.50&cu=INR&tn=UNP-12-34");
  });

  it("replaces an old amount but keeps the seller's merchant details", () => {
    expect(upiPayLink("upi://pay?pa=maker@okhdfc&pn=My+Shop&mc=5411&am=1&mam=1", order)).toBe("upi://pay?pa=maker@okhdfc&pn=My%20Shop&mc=5411&am=499.50&cu=INR&tn=UNP-12-34");
  });

  it("never changes a signed link, and skips other links and currencies", () => {
    expect(upiPayLink("upi://pay?pa=maker@okhdfc&sign=abc", order)).toBe("upi://pay?pa=maker@okhdfc&sign=abc");
    expect(upiPayLink("https://rzp.io/l/abc", order)).toBeNull();
    expect(upiPayLink("upi://pay?pa=maker@okhdfc", { ...order, currency: "USD" })).toBeNull();
  });
});

it("opens WhatsApp with the message typed out", () => {
  expect(whatsappLink("+919876543210", 'Hi, "Mug" & tray\nOrder')).toBe("https://wa.me/919876543210?text=Hi%2C%20%22Mug%22%20%26%20tray%0AOrder");
});

describe("payment link details", () => {
  it("names where a link goes", () => {
    expect(paymentProvider("https://www.paypal.com/x")).toBe("paypal.com");
    expect(paymentProvider("upi://pay?pa=maker@okhdfc")).toBe("UPI");
  });

  it("finds the UPI ID", () => {
    expect(upiId("upi://pay?pa=maker@okhdfc&am=500")).toBe("maker@okhdfc");
    expect(upiId("https://rzp.io/l/abc")).toBeNull();
  });
});
