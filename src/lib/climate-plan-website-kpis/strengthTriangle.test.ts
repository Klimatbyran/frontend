import { describe, expect, it } from "vitest";
import {
  VOLUME_AXIS_FULL_AT,
  buildStrengthTriangleModel,
  buildRegionClimatePlanWebsiteKpis,
  labelLines,
  normalizeActionDetailStrength,
  normalizeActionsFoundStrength,
  normalizeBiggestSourceStrength,
} from "./index";

describe("climate plan website KPI helpers", () => {
  it("normalizes the three overview axes independently", () => {
    expect(normalizeActionDetailStrength(50)).toBeCloseTo(0.5);
    expect(normalizeBiggestSourceStrength("partial")).toBe(0.5);
    expect(normalizeActionsFoundStrength(VOLUME_AXIS_FULL_AT)).toBe(1);
  });

  it("builds a strength model without a single quality score", () => {
    const model = buildStrengthTriangleModel({
      concretenessScore: 85,
      focusVerdict: "match",
      focusShortLabel: "Yes",
      uniqueMeasureCount: 3,
    });
    expect(model.axes).toHaveLength(3);
    expect(model.axes[0]?.display).toBe("85/100");
    expect(model.axes[2]?.display).toBe("3");
  });

  it("splits long multi-word corner labels onto two lines", () => {
    expect(labelLines("Clarity")).toEqual(["Clarity"]);
    expect(labelLines("Largest-source focus")).toEqual([
      "Largest-source",
      "focus",
    ]);
    expect(labelLines("Climate Plan Clarity")).toEqual([
      "Climate Plan",
      "Clarity",
    ]);
    expect(labelLines("Klimatplantydlighet")).toEqual(["Klimatplantydlighet"]);
  });

  it("rolls municipality fixtures up to Västerbottens län", () => {
    const regions = buildRegionClimatePlanWebsiteKpis();
    const vasterbotten = regions.get("Västerbottens län");
    expect(vasterbotten?.actionsFound).toBe(6);
    expect(vasterbotten?.planActionDetail).toBeCloseTo(80);
    expect(vasterbotten?.biggestSourceFit).toBeCloseTo(1 / 3);
  });
});
