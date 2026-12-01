// The targets in docs/ROADMAP.md, phase by phase. Change them here when the
// roadmap changes. The admin page shows the nearest target that's still ahead,
// or the last one once every deadline has passed.

export type Measure = "works" | "creators" | "members" | "founding" | "sales";

interface Milestone {
  /** The last day of the phase, inclusive (YYYY-MM-DD, India time is close enough). */
  by: string;
  targets: Partial<Record<Measure, number>>;
}

export const MILESTONES: Milestone[] = [
  // Phase A: make the site worth sharing.
  { by: "2026-12-07", targets: { works: 30 } },
  // Phase B, halfway: outreach at 20 messages a day.
  { by: "2027-01-15", targets: { creators: 50, members: 100 } },
  // Phase B done: founding creators and the first launch.
  { by: "2027-02-15", targets: { works: 200, creators: 100, members: 100, founding: 100, sales: 20 } },
];

export function currentTarget(measure: Measure, today: Date): { target: number; by: string } | null {
  const day = today.toISOString().slice(0, 10);
  const withMeasure = MILESTONES.filter((m) => m.targets[measure] !== undefined);
  const next = withMeasure.find((m) => m.by >= day) ?? withMeasure.at(-1);
  return next ? { target: next.targets[measure]!, by: next.by } : null;
}
