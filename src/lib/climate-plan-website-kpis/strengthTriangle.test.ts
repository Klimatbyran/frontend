import { describe, expect, it } from "vitest";
import {
  VOLUME_AXIS_FULL_AT,
  buildStrengthTriangleModel,
  climatePlanSectorLabelKey,
  climatePlanWebsiteKpiOverview,
  climatePlanWebsiteKpiPlaceFromContent,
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

  it("normalizes missing overview fields to null", () => {
    expect(climatePlanWebsiteKpiOverview({ actionsFound: 4 })).toEqual({
      planActionDetail: null,
      biggestSourceFit: null,
      actionsFound: 4,
    });
  });

  it("maps API sector rows to UI label keys", () => {
    const place = climatePlanWebsiteKpiPlaceFromContent({
      planActionDetail: 55,
      provisional: true,
      slotPoints: { who: 10, what: 35, when: 10, how: 0 },
      biggestSourceFit: "miss",
      biggestSourceMapValue: 0,
      sectorRows: [
        { sectorId: "industry", emissionShare: 0.573, measureCount: 0 },
        { sectorId: "buildings", emissionShare: 0, measureCount: 0 },
      ],
      actionsFound: 1,
      exactTefCount: 0,
      catalogueMeasures: [],
      methodVersion: "website-visuals-v2",
    });
    expect(place.sectorRows.map((row) => row.labelKey)).toEqual([
      "municipalityDetailPage.climatePlanWebsiteKpis.sectors.industry",
      "municipalityDetailPage.climatePlanWebsiteKpis.sectors.buildings",
    ]);
    expect(place.actionsFound).toBe(1);
    expect(climatePlanSectorLabelKey("waste")).toBe(
      "municipalityDetailPage.climatePlanWebsiteKpis.sectors.waste",
    );
    expect(climatePlanSectorLabelKey("energy")).toBe(
      "municipalityDetailPage.climatePlanWebsiteKpis.sectors.energy",
    );
  });
});
