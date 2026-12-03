"use client";

import { useActionState } from "react";
import { shipOrder } from "@/app/actions/listings";
import { COURIERS } from "@/lib/order-tracking";
import { keepFields } from "./keepFields";

/** The seller's courier and tracking number for one order. Stays editable until it's delivered. */
export function ShipOrderForm({ id, shipped, courier, trackingNumber }: { id: number; shipped: boolean; courier: string; trackingNumber: string }) {
  const [state, action, pending] = useActionState(shipOrder, null);
  return (
    <form action={action} onSubmit={keepFields(action)} className="space-y-2">
      <input type="hidden" name="id" value={id} />
      <div className="flex flex-col gap-2 sm:flex-row">
        <select name="courier" className="field sm:w-44" defaultValue={courier} aria-label="Courier" required>
          <option value="" disabled>
            Courier
          </option>
          {Object.entries(COURIERS).map(([key, c]) => (
            <option key={key} value={key}>
              {c.label}
            </option>
          ))}
        </select>
        <input
          name="trackingNumber"
          className="field min-w-0 flex-1"
          defaultValue={trackingNumber}
          placeholder="Tracking number"
          aria-label="Tracking number"
          maxLength={60}
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
        />
        <button className={`${shipped ? "btn-ghost" : "btn-primary"} shrink-0 px-5 py-2`} disabled={pending}>
          {pending ? "Saving…" : shipped ? "Update" : "Mark as shipped"}
        </button>
      </div>
      {state?.message && (
        <p role="status" className={`text-sm font-medium ${state.ok ? "text-human" : "text-heavy"}`}>
          {state.message}
        </p>
      )}
    </form>
  );
}
