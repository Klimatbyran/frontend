import { describe, expect, it } from "vitest";
import type { DataPoint } from "@/types/emissions";
import { planTargetMarkers } from "./targetMarkers";
import type { ClimatePlanTargets } from "./types";

const point = (year: number, total: number | undefined): DataPoint => ({
  year,
  total,
  trend: undefined,
  approximated: undefined,
  carbonLaw: undefined,
});

const EMISSIONS = [point(1990, 1000), point(2010, 800), point(2023, 500)];

const targets = (
  overrides: Partial<ClimatePlanTargets> = {},
): ClimatePlanTargets => ({
  netZero: {
    year: 2045,
    type: "NET_ZERO",
    boundary: "TERRITORIAL",
    enabling: false,
    text: "",
  },
  netZeroEnabling: null,
  by2030: {
    reductionPercent: 63,
    baseYear: 1990,
    boundary: "NOT_STATED",
    enabling: false,
    text: "",
  },
  by2030Enabling: null,
  ...overrides,
});

describe("planTargetMarkers", () => {
  it("scales the 2030 target from the base year's total", () => {
    const markers = planTargetMarkers(targets(), EMISSIONS);
    expect(markers.by2030?.value).toBeCloseTo(370);
    expect(markers.by2030?.baseYear).toBe(1990);
    expect(markers.netZero).toEqual({ year: 2045, type: "NET_ZERO" });
  });

  it("skips a 2030 target without a usable base year", () => {
    expect(
      planTargetMarkers(
        targets({
          by2030: {
            reductionPercent: 50,
            baseYear: null,
            boundary: "TERRITORIAL",
            enabling: false,
            text: "",
          },
        }),
        EMISSIONS,
      ).by2030,
    ).toBeNull();
    expect(
      planTargetMarkers(
        targets({
          by2030: {
            reductionPercent: 50,
            baseYear: 2005,
            boundary: "TERRITORIAL",
            enabling: false,
            text: "",
          },
        }),
        EMISSIONS,
      ).by2030,
    ).toBeNull();
  });

  it("leaves out targets for the organisation or consumption", () => {
    const markers = planTargetMarkers(
      targets({
        netZero: {
          year: 2030,
          type: "CLIMATE_NEUTRAL",
          boundary: "MUNICIPAL_ORGANISATION",
          enabling: false,
          text: "",
        },
        by2030: {
          reductionPercent: 50,
          baseYear: 2010,
          boundary: "CONSUMPTION",
          enabling: false,
          text: "",
        },
      }),
      EMISSIONS,
    );
    expect(markers).toEqual({ by2030: null, netZero: null });
  });

  it("returns nothing when targets are missing", () => {
    expect(planTargetMarkers(null, EMISSIONS)).toEqual({
      by2030: null,
      netZero: null,
    });
  });
});
