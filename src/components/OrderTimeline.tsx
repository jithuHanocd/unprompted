import Link from "next/link";
import { markDelivered } from "@/app/actions/listings";
import { formatDate } from "@/lib/format";
import { COURIERS, orderTimeline, type TrackedOrder } from "@/lib/order-tracking";
import { SubmitButton } from "./SubmitButton";

/** Where a buyer's physical order has got to, one step under another. */
export function OrderTimeline({ order, code, sellerName }: { order: TrackedOrder & { id: number; quantity: number; courier: string; trackingNumber: string }; code: string; sellerName: string }) {
  const steps = orderTimeline(order);
  const next = steps.findIndex((step) => !step.done);
  const courier = COURIERS[order.courier];
  return (
    <div className="rounded-lg bg-paper px-4 py-4 text-sm">
      <p className="flex items-baseline justify-between gap-3">
        <span className="font-semibold text-ink">Your order{order.quantity > 1 && ` of ${order.quantity}`}</span>
        <span className="text-xs text-muted tabular-nums">{code}</span>
      </p>
      <ol className="mt-4">
        {steps.map((step, i) => (
          <li key={step.label} className="intro-rise relative flex gap-3 pb-5 last:pb-0" style={{ "--d": `${200 + i * 110}ms` } as React.CSSProperties}>
            {i < steps.length - 1 && <span aria-hidden="true" className={`absolute left-[7px] top-4 h-full w-px ${steps[i + 1].done ? "bg-human" : "bg-line"}`} />}
            <span
              aria-hidden="true"
              className={`relative mt-0.5 h-[15px] w-[15px] shrink-0 rounded-full border-2 ${step.done ? "border-human bg-human" : i === next ? "border-ink bg-paper" : "border-line bg-paper"}`}
            />
            <div className="min-w-0">
              <p className={step.done ? "font-semibold text-ink" : "text-muted"}>
                {step.label}
                <span className="sr-only">{step.done ? ": done" : ": not yet"}</span>
              </p>
              {step.done && step.at && <p className="text-xs text-muted">{formatDate(step.at)}</p>}
              {i === next && step.label.endsWith("confirmed") && <p className="text-xs text-muted">{sellerName} is checking your payment.</p>}
              {i === next && step.label === "Shipped" && <p className="text-xs text-muted">{sellerName} is getting it ready.</p>}
              {step.label === "Shipped" && step.done && courier && (
                <p className="mt-1 break-words text-ink-soft">
                  {courier.label}
                  {order.trackingNumber && (
                    <>
                      {" · "}
                      <span className="select-all font-mono text-ink">{order.trackingNumber}</span>
                    </>
                  )}
                  {courier.url && order.trackingNumber && (
                    <a href={courier.url} target="_blank" rel="nofollow noopener noreferrer" className="link mt-1 block text-ink">
                      Track on {courier.label}&apos;s site
                    </a>
                  )}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
      {order.status === "paid" && !order.deliveredAt && (
        // Can't be undone, so it takes two taps.
        <details className="mt-4">
          <summary className="cursor-pointer font-medium text-ink">Has it arrived?</summary>
          <form action={markDelivered} className="mt-2">
            <input type="hidden" name="id" value={order.id} />
            <SubmitButton className="btn-ghost w-full" pendingText="Saving…">
              Yes, I&apos;ve received it
            </SubmitButton>
          </form>
        </details>
      )}
      <p className="mt-3 text-xs leading-relaxed text-muted">
        {sellerName} updates these steps. If something&apos;s wrong, ask them first, then <Link href="/contact" className="link">contact us</Link>.
      </p>
    </div>
  );
}
