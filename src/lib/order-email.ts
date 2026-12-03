import "server-only";
import { eq } from "drizzle-orm";
import { db, schema } from "./db";
import { escapeHtml, sendEmail } from "./email";
import { siteUrl } from "./format";

/** An email about an order, with a link. Phone-only accounts have no address; they see the order on their dashboard instead. */
export async function notify(to: string | null, subject: string, lines: string[], path: string) {
  if (!to) return;
  const link = `${siteUrl()}${path}`;
  await sendEmail({
    to,
    subject,
    text: `${lines.join("\n\n")}\n\n${link}\n\nUnprompters`,
    html: `${lines.map((l) => `<p>${escapeHtml(l)}</p>`).join("")}<p><a href="${escapeHtml(link)}">${escapeHtml(link)}</a></p><p>Unprompters</p>`,
  });
}

export async function emailOf(userId: number) {
  const [row] = await db.select({ email: schema.users.email }).from(schema.users).where(eq(schema.users.id, userId)).limit(1);
  return row?.email ?? null;
}
