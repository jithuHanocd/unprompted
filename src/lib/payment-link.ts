// Sellers take payment through their own links. "Pay" buttons on our pages carry
// our name, so they only go to known payment providers, not to any page that
// could ask a buyer for their card details.
const PROVIDERS = [
  "razorpay.me",
  "razorpay.com",
  "rzp.io",
  "paypal.me",
  "paypal.com",
  "buy.stripe.com",
  "instamojo.com",
  "imojo.in",
  "payu.in",
  "cashfree.com",
];

export const PAYMENT_LINK_HELP = "Use a Razorpay, PayPal, Stripe, Instamojo, PayU or Cashfree payment link, or your UPI ID, such as name@okhdfc.";
export const UPI_NEEDS_RUPEES = "UPI only takes rupees. Price this in INR, or use another payment link.";

// name@bank. An email address has a dot after the @, so it never passes.
const UPI_ID = /^[a-z0-9._-]{2,256}@[a-z][a-z0-9]{1,63}$/i;

function parse(raw: string) {
  try {
    return new URL(raw);
  } catch {
    return null;
  }
}

/** The link if it's safe to send buyers to, otherwise null. */
export function parsePaymentLink(raw: string) {
  const link = raw.trim();
  if (link.length > 500) return null;
  // Sellers can type just their UPI ID.
  if (UPI_ID.test(link)) return `upi://pay?pa=${link}`;
  const url = parse(link);
  if (!url || url.username || url.password) return null;
  if (url.protocol === "upi:") return url.hostname === "pay" && UPI_ID.test(url.searchParams.get("pa") ?? "") ? link : null;
  if (url.protocol !== "https:") return null;
  return PROVIDERS.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`)) ? link : null;
}

/** The UPI ID in a upi:// link, shown so people on a computer can pay from their phone. */
export function upiId(link: string) {
  const url = parse(link);
  return url?.protocol === "upi:" ? url.searchParams.get("pa") : null;
}

/** A plain UPI ID goes back into the form as the seller typed it, not as a link. */
export function editablePaymentLink(link: string | null) {
  const id = link && upiId(link);
  return id && link === `upi://pay?pa=${id}` ? id : (link ?? "");
}

/**
 * The seller's UPI link with this order's amount and number filled in, or null
 * if it isn't a UPI link or the price isn't in rupees. Signed merchant links are
 * left alone: changing anything in one makes UPI apps refuse it.
 */
export function upiPayLink(link: string, order: { priceCents: number; currency: string; payee: string; note: string }) {
  const url = parse(link);
  if (url?.protocol !== "upi:" || order.currency !== "INR") return null;
  const params = new Map(url.searchParams);
  if (params.has("sign")) return link;
  if (!params.has("pn")) params.set("pn", order.payee);
  params.delete("mam");
  params.set("am", (order.priceCents / 100).toFixed(2));
  params.set("cu", "INR");
  params.set("tn", order.note);
  // UPI apps want %20 for spaces, which URLSearchParams writes as "+", and a plain @ in the ID.
  return `upi://pay?${[...params].map(([key, value]) => `${key}=${encodeURIComponent(value).replace(/%40/g, "@")}`).join("&")}`;
}

/**
 * Whether we can ask for any amount through this link, and so sell more than one
 * at a time. Other providers' links, and signed UPI ones, have their own amount.
 */
export function takesAnyAmount(link: string, currency: string) {
  const url = parse(link);
  return url?.protocol === "upi:" && currency === "INR" && !url.searchParams.has("sign");
}

/** Where a payment link goes, for the button. */
export function paymentProvider(link: string) {
  const url = parse(link);
  if (!url) return "the seller's payment page";
  return url.protocol === "upi:" ? "UPI" : url.hostname.replace(/^www\./, "");
}
