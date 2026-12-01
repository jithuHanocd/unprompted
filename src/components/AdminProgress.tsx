import { CountUp } from "@/components/CountUp";
import { Reveal } from "@/components/Reveal";
import { requireAdmin } from "@/lib/auth";
import { getProgress } from "@/lib/progress";

const DAY = 24 * 60 * 60 * 1000;

function shortDate(day: string) {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
}

function daysLeft(day: string, today: Date) {
  return Math.ceil((new Date(`${day}T23:59:59Z`).getTime() - today.getTime()) / DAY);
}

// The roadmap's weekly numbers, so the admin page answers "how close are we?"
// with real people only (see progress.ts for who's left out).
export async function AdminProgress() {
  await requireAdmin();
  const today = new Date();
  const p = await getProgress(today);

  const tiles = [
    { label: "Real works", value: p.works, target: p.targets.works, note: `${p.outsideWorks} by people outside the team` },
    { label: "Creators with a work", value: p.creators, target: p.targets.creators, note: "Outside the team, with at least one public work" },
    { label: "Members", value: p.members, target: p.targets.members, note: `${p.weeks[0].now} joined in the last 7 days` },
    { label: "Founding Unprompters", value: p.founding, target: p.targets.founding, note: "Add them further down this page" },
    { label: "Sales", value: p.sales, target: p.targets.sales, note: "Paid orders from real buyers" },
  ];

  return (
    <section className="mt-10">
      <Reveal>
        <h2 className="text-2xl font-normal">How close we are</h2>
        <p className="mt-1 max-w-2xl text-sm text-ink-soft">
          Targets from the roadmap, nearest deadline first. Demo accounts and the team&apos;s own accounts are left out of
          everything except real works.
        </p>
      </Reveal>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map((t, i) => {
          const delay = i * 90;
          const share = t.target ? Math.min(1, t.value / t.target.target) : 0;
          const left = t.target ? daysLeft(t.target.by, today) : 0;
          return (
            <div key={t.label} className="intro-rise card p-5" style={{ "--d": `${delay}ms` } as React.CSSProperties}>
              <span className="eyebrow">{t.label}</span>
              <p className="mt-1 font-display text-3xl font-light tabular-nums">
                <CountUp to={t.value} delay={delay + 250} format="number" />
                {t.target && (
                  <span className="ml-1.5 text-base text-muted">
                    / {t.target.target.toLocaleString("en-US")}
                  </span>
                )}
              </p>
              {t.target && (
                <>
                  <div
                    className="mt-3 h-1.5 overflow-hidden rounded-full bg-line"
                    role="progressbar"
                    aria-label={`${t.label}: ${t.value} of ${t.target.target}`}
                    aria-valuemin={0}
                    aria-valuemax={t.target.target}
                    aria-valuenow={Math.min(t.value, t.target.target)}
                  >
                    <span
                      className={`bar-fill block h-full rounded-full ${share >= 1 ? "bg-human" : "bg-ink"}`}
                      style={{ width: `${Math.max(share * 100, t.value > 0 ? 2 : 0)}%`, "--d": `${delay + 300}ms` } as React.CSSProperties}
                    />
                  </div>
                  <p className="mt-2 text-xs font-semibold text-muted">
                    {share >= 1
                      ? `Reached · target was ${shortDate(t.target.by)}`
                      : left >= 0
                        ? `By ${shortDate(t.target.by)} · ${left} ${left === 1 ? "day" : "days"} left`
                        : `Was due ${shortDate(t.target.by)}`}
                  </p>
                </>
              )}
              <p className="mt-1 text-sm text-ink-soft">{t.note}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <Reveal className="card p-5">
          <h3 className="eyebrow">Last 7 days</h3>
          <table className="mt-3 w-full text-sm tabular-nums">
            <thead>
              <tr className="text-left text-xs text-muted">
                <th className="pb-2 font-semibold">Activity outside the team</th>
                <th className="pb-2 text-right font-semibold">This week</th>
                <th className="pb-2 text-right font-semibold">Week before</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line border-t border-line">
              {p.weeks.map((w) => {
                const diff = w.now - w.before;
                return (
                  <tr key={w.label}>
                    <td className="py-2 text-ink-soft">{w.label}</td>
                    <td className="py-2 text-right font-semibold text-ink">
                      {w.now.toLocaleString("en-US")}
                      {diff !== 0 && (
                        <span className={`ml-1.5 text-xs ${diff > 0 ? "text-human" : "text-muted"}`}>
                          {diff > 0 ? `+${diff}` : `−${-diff}`}
                        </span>
                      )}
                    </td>
                    <td className="py-2 text-right text-muted">{w.before.toLocaleString("en-US")}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-muted">&ldquo;Works published&rdquo; includes the team&apos;s own work.</p>
        </Reveal>

        <Reveal className="card p-5">
          <h3 className="eyebrow">Signed up, not posted</h3>
          <p className="mt-1 font-display text-3xl font-light tabular-nums">
            <CountUp to={p.membersWithoutWork} delay={300} format="number" inView />
            <span className="ml-1.5 text-base text-muted">of {p.members.toLocaleString("en-US")} members</span>
          </p>
          <p className="mt-2 text-sm text-ink-soft">
            {p.stuckInDraft > 0
              ? `${p.stuckInDraft} of them ${p.stuckInDraft === 1 ? "has" : "have"} an unfinished draft saved.`
              : "None of them has an unfinished draft saved."}
          </p>
          <p className="mt-3 text-sm text-ink-soft">
            If this number grows while works don&apos;t, the posting flow is the problem, not the outreach message. Watch
            three people post over a call and fix what they trip on.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
