import "server-only";
import { sql } from "drizzle-orm";
import { db } from "./db";
import { SITE } from "./site";
import { currentTarget, type Measure } from "./progress-targets";

// The numbers docs/ROADMAP.md says to watch every week, for the admin page.
//
// Everything here counts real people only. Left out:
// - demo accounts (emails ending @unprompted.test) and demo work, live or not;
// - the team: moderators, the company owner, the founder (SITE.founderHandle)
//   and any account listed in GA4_EXCLUDED_ACCOUNTS (IDs or emails). Their work
//   still counts towards "real works", because seeding the site is part of the
//   plan, but not towards creators, members, sales or activity.

export interface Progress {
  works: number;
  outsideWorks: number;
  creators: number;
  members: number;
  founding: number;
  sales: number;
  /** Members outside the team who haven't published anything yet. */
  membersWithoutWork: number;
  /** Of those, how many have an unfinished draft saved. */
  stuckInDraft: number;
  /** Each row: this week (last 7 days) and the 7 days before. */
  weeks: { label: string; now: number; before: number }[];
  targets: Record<Measure, { target: number; by: string } | null>;
}

type Row = Record<string, number> & {
  works: number;
  outside_works: number;
  creators: number;
  members: number;
  founding: number;
  sales: number;
  members_without_work: number;
  stuck_in_draft: number;
};

// Activity counted per week. Each source names its table, its time column and
// the column holding the person who did it, so only real members' activity
// counts (no team, no demo accounts).
const ACTIVITY = [
  { key: "joined", label: "New members", from: "users", at: "created_at", by: "id", where: "true" },
  { key: "posted", label: "Works published", from: "works", at: "created_at", by: "creator_id", where: "true", keepTeam: true },
  { key: "follows", label: "Follows", from: "follows", at: "created_at", by: "follower_id", where: "true" },
  { key: "appreciations", label: "Appreciations", from: "post_appreciations", at: "created_at", by: "user_id", where: "true" },
  { key: "comments", label: "Comments", from: "post_comments", at: "created_at", by: "author_id", where: "status = 'visible'" },
  { key: "questions", label: "Questions to creators", from: "inquiries", at: "created_at", by: "sender_id", where: "true" },
  { key: "messages", label: "Chat messages", from: "direct_messages", at: "created_at", by: "sender_id", where: "true" },
] as const;

function weekColumns() {
  return sql.join(
    ACTIVITY.map((a) => {
      const team = "keepTeam" in a ? sql`` : sql.raw(` and ${a.by} in (select id from real_members)`);
      const base = sql.raw(`select count(*)::int from ${a.from} where ${a.where}`);
      return sql`
        (${base}${team} and ${sql.raw(a.at)} > now() - interval '7 days') as ${sql.raw(`${a.key}_now`)},
        (${base}${team} and ${sql.raw(a.at)} > now() - interval '14 days' and ${sql.raw(a.at)} <= now() - interval '7 days') as ${sql.raw(`${a.key}_before`)}`;
    }),
    sql`,`,
  );
}

export async function getProgress(today = new Date()): Promise<Progress> {
  const excluded = (process.env.GA4_EXCLUDED_ACCOUNTS ?? "")
    .split(",")
    .map((a) => a.trim().toLowerCase())
    .filter(Boolean)
    .join(",");
  const owner = process.env.COMPANY_OWNER_USER_ID?.trim() ?? "";

  const [row] = await db.execute<Row>(sql`
    with team as (
      select id from users
      where role = 'admin'
        or lower(handle) = lower(${SITE.founderHandle})
        or id::text = ${owner}
        or id::text = any(string_to_array(${excluded}, ','))
        or lower(email) = any(string_to_array(${excluded}, ','))
    ),
    real_members as (
      select id from users
      where deleted_at is null
        and (email is null or email not like '%@unprompted.test')
        and id not in (select id from team)
    ),
    works as (
      select author_id as creator_id, created_at from posts where status = 'published' and not is_demo
      union all
      select creator_id, created_at from listings where status in ('published', 'sold') and not is_demo
    )
    select
      (select count(*)::int from works) as works,
      (select count(*)::int from works where creator_id in (select id from real_members)) as outside_works,
      (select count(distinct creator_id)::int from works where creator_id in (select id from real_members)) as creators,
      (select count(*)::int from real_members) as members,
      (select count(*)::int from users where founding and id in (select id from real_members)) as founding,
      (select count(*)::int from orders o join listings l on l.id = o.listing_id
        where o.status = 'paid' and o.amount_cents > 0 and not l.is_demo
          and o.buyer_id in (select id from real_members)) as sales,
      (select count(*)::int from real_members m
        where not exists (select 1 from works w where w.creator_id = m.id)) as members_without_work,
      (select count(distinct d.user_id)::int from work_drafts d
        where d.completed_at is null and d.user_id in (select id from real_members)
          and not exists (select 1 from works w where w.creator_id = d.user_id)) as stuck_in_draft,
      ${weekColumns()}
  `);

  return {
    works: row.works,
    outsideWorks: row.outside_works,
    creators: row.creators,
    members: row.members,
    founding: row.founding,
    sales: row.sales,
    membersWithoutWork: row.members_without_work,
    stuckInDraft: row.stuck_in_draft,
    weeks: ACTIVITY.map((a) => ({ label: a.label, now: row[`${a.key}_now`], before: row[`${a.key}_before`] })),
    targets: {
      works: currentTarget("works", today),
      creators: currentTarget("creators", today),
      members: currentTarget("members", today),
      founding: currentTarget("founding", today),
      sales: currentTarget("sales", today),
    },
  };
}
