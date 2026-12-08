import { describe, expect, it } from "vitest";
import { emissionsVsActionsRows } from "./content";
import type { ClimatePlanSectorRow } from "./types";

const row = (
  sectorId: ClimatePlanSectorRow["sectorId"],
  emissionShare: number,
  measureCount: number,
): ClimatePlanSectorRow => ({
  sectorId,
  emissionShare,
  measureCount,
  specificShiftCount: null,
  covered: false,
  labelKey: sectorId,
});

describe("emissionsVsActionsRows", () => {
  it("orders by emission share and adds action share", () => {
    const rows = emissionsVsActionsRows([
      row("energy", 0.1, 1),
      row("transport", 0.6, 3),
      row("industry", 0.3, 0),
      row("waste", 0, 0),
    ]);
    expect(rows.map((r) => r.sectorId)).toEqual([
      "transport",
      "industry",
      "energy",
    ]);
    expect(rows[0]?.actionShare).toBe(0.75);
    expect(rows[1]?.actionShare).toBe(0);
    expect(rows[2]?.actionShare).toBe(0.25);
  });

  it("uses zero action shares when nothing is tagged", () => {
    const rows = emissionsVsActionsRows([row("transport", 1, 0)]);
    expect(rows[0]?.actionShare).toBe(0);
  });

  it("returns no rows without emissions data", () => {
    expect(
      emissionsVsActionsRows([row("transport", 0, 3), row("energy", 0, 1)]),
    ).toEqual([]);
  });
});
