import { describe, expect, it } from "vitest";
import { currentTarget } from "@/lib/progress-targets";

const on = (day: string) => new Date(`${day}T12:00:00Z`);

describe("currentTarget", () => {
  it("picks the nearest deadline still ahead", () => {
    expect(currentTarget("works", on("2026-11-27"))).toEqual({ target: 30, by: "2026-12-07" });
    expect(currentTarget("creators", on("2026-11-27"))).toEqual({ target: 50, by: "2027-01-15" });
  });

  it("counts the deadline day itself as still ahead", () => {
    expect(currentTarget("works", on("2026-12-07"))).toEqual({ target: 30, by: "2026-12-07" });
  });

  it("moves on to the next phase once a deadline passes", () => {
    expect(currentTarget("works", on("2026-12-08"))).toEqual({ target: 200, by: "2027-02-15" });
  });

  it("keeps the last target once every deadline has passed", () => {
    expect(currentTarget("sales", on("2027-06-01"))).toEqual({ target: 20, by: "2027-02-15" });
  });
});
