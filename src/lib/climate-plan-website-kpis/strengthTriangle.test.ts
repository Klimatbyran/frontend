import { describe, expect, it } from "vitest";
import {
  VOLUME_AXIS_FULL_AT,
  buildStrengthTriangleModel,
  buildRegionClimatePlanWebsiteKpis,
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

  it("rolls municipality overview rows up to regions", () => {
    const regions = buildRegionClimatePlanWebsiteKpis([
      {
        region: "Västerbottens län",
        planActionDetail: 85,
        biggestSourceFit: 1,
        actionsFound: 3,
      },
      {
        region: "Västerbottens län",
        planActionDetail: 55,
        biggestSourceFit: 0,
        actionsFound: 1,
      },
      {
        region: "Västerbottens län",
        planActionDetail: 100,
        biggestSourceFit: 0,
        actionsFound: 2,
      },
      {
        region: "Västerbottens län",
        planActionDetail: null,
        biggestSourceFit: null,
        actionsFound: null,
      },
      { region: "Stockholms län" },
    ]);
    const vasterbotten = regions.get("Västerbottens län");
    expect(vasterbotten?.actionsFound).toBe(6);
    expect(vasterbotten?.planActionDetail).toBeCloseTo(80);
    expect(vasterbotten?.biggestSourceFit).toBeCloseTo(1 / 3);
    expect(regions.get("Stockholms län")).toEqual({
      planActionDetail: null,
      biggestSourceFit: null,
      actionsFound: null,
    });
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
      methodVersion: "website-visuals-v2",
    });
    expect(place.sectorRows.map((row) => row.labelKey)).toEqual([
      "detailPage.sectors.industry",
      "municipalityDetailPage.climatePlanWebsiteKpis.sectors.buildings",
    ]);
    expect(place.actionsFound).toBe(1);
    expect(climatePlanSectorLabelKey("waste")).toBe("detailPage.sectors.waste");
    expect(climatePlanSectorLabelKey("energy")).toBe(
      "municipalityDetailPage.climatePlanWebsiteKpis.sectors.energy",
    );
  });
});
