"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { enquireOnWhatsapp } from "@/app/actions/listings";
import { QuantityField } from "./DirectPayment";
import { keepFields } from "./keepFields";

/**
 * Saves an order request, then opens WhatsApp with the message typed out.
 * `loginHref` is set when nobody is logged in, and replaces the button with a link.
 * `quantity` is how many the form around it asks for, or "ask" to ask here, up to `max`.
 * `main` makes it the listing's main button, for sellers with no payment link.
 */
export function WhatsappEnquiry({ slug, creatorName, main, requested, loginHref, quantity = 1, max = 1 }: { slug: string; creatorName: string; main: boolean; requested: boolean; loginHref?: string; quantity?: number | "ask"; max?: number }) {
  const [state, action, pending] = useActionState(enquireOnWhatsapp, null);
  const [asked, setAsked] = useState(1);
  const firstName = creatorName.split(" ")[0];
  const look = `${main ? "btn-accent py-3 text-[15px]" : "btn-ghost"} block w-full text-center`;

  // Leaves in this tab: browsers block a new one opened after waiting for the server.
  useEffect(() => {
    if (state?.url) window.location.assign(state.url);
  }, [state]);

  if (loginHref) {
    return (
      <Link href={loginHref} className={look}>
        Log in to enquire on WhatsApp
      </Link>
    );
  }
  return (
    <form action={action} onSubmit={keepFields(action)}>
      <input type="hidden" name="slug" value={slug} />
      {quantity === "ask" ? <div className="mb-3"><QuantityField value={Math.min(asked, max)} max={max} onChange={setAsked} /></div> : <input type="hidden" name="quantity" value={quantity} />}
      {state?.url ? (
        <p role="status" className="rounded-lg bg-paper px-4 py-3 text-sm text-ink-soft">
          <strong className="text-ink">Your request is saved.</strong> If WhatsApp didn&apos;t open,{" "}
          <a href={state.url} target="_blank" rel="nofollow noopener noreferrer" className="link text-ink">
            open the chat
          </a>
          .
        </p>
      ) : (
        <button className={look} disabled={pending}>
          {pending ? "Opening WhatsApp…" : requested ? "Continue on WhatsApp" : "Enquire on WhatsApp"}
        </button>
      )}
      {state?.message && (
        <p role="alert" className="mt-2 text-sm font-medium text-heavy">
          {state.message}
        </p>
      )}
      <p className="mt-2 text-xs leading-relaxed text-muted">
        {requested ? `You've asked ${firstName} about this. ` : ""}
        {main ? `You'll agree payment and delivery with ${firstName}, and pay them directly. Unprompters doesn't handle or hold the money. ` : ""}
        {firstName} will see your name here, and your number on WhatsApp.
      </p>
    </form>
  );
}
