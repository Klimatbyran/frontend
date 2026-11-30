import type { ClimatePlanWebsiteKpiPlace } from "./types";

/**
 * Stage-only snapshot derived from Validate Website visuals v2 demo extracts
 * (Umeå, Skellefteå, Lycksele). Replace with Unearth API fields when public
 * climate-plan content KPIs ship.
 */
export const CLIMATE_PLAN_WEBSITE_KPI_PLACES: ClimatePlanWebsiteKpiPlace[] = [
  {
    name: "Umeå",
    region: "Västerbottens län",
    planActionDetail: 85,
    provisional: false,
    slotPoints: { who: 20, what: 35, when: 13.3, how: 16.7 },
    biggestSourceFit: "match",
    biggestSourceMapValue: 1,
    sectorRows: [
      {
        sectorId: "transport",
        labelKey: "detailPage.sectors.transport",
        emissionShare: 0.645,
        measureCount: 2,
      },
      {
        sectorId: "industry",
        labelKey: "detailPage.sectors.industry",
        emissionShare: 0.134,
        measureCount: 0,
      },
      {
        sectorId: "afolu",
        labelKey: "municipalityDetailPage.climatePlanWebsiteKpis.sectors.afolu",
        emissionShare: 0.081,
        measureCount: 0,
      },
      {
        sectorId: "buildings",
        labelKey:
          "municipalityDetailPage.climatePlanWebsiteKpis.sectors.buildings",
        emissionShare: 0.097,
        measureCount: 0,
      },
      {
        sectorId: "energy",
        labelKey:
          "municipalityDetailPage.climatePlanWebsiteKpis.sectors.energy",
        emissionShare: 0,
        measureCount: 1,
      },
      {
        sectorId: "waste",
        labelKey: "detailPage.sectors.waste",
        emissionShare: 0.043,
        measureCount: 0,
      },
    ],
    actionsFound: 3,
    exactTefCount: 3,
  },
  {
    name: "Skellefteå",
    region: "Västerbottens län",
    planActionDetail: 55,
    provisional: true,
    slotPoints: { who: 10, what: 35, when: 10, how: 0 },
    biggestSourceFit: "miss",
    biggestSourceMapValue: 0,
    sectorRows: [
      {
        sectorId: "transport",
        labelKey: "detailPage.sectors.transport",
        emissionShare: 0.35,
        measureCount: 1,
      },
      {
        sectorId: "industry",
        labelKey: "detailPage.sectors.industry",
        emissionShare: 0.573,
        measureCount: 0,
      },
      {
        sectorId: "afolu",
        labelKey: "municipalityDetailPage.climatePlanWebsiteKpis.sectors.afolu",
        emissionShare: 0.076,
        measureCount: 0,
      },
      {
        sectorId: "buildings",
        labelKey:
          "municipalityDetailPage.climatePlanWebsiteKpis.sectors.buildings",
        emissionShare: 0,
        measureCount: 0,
      },
      {
        sectorId: "energy",
        labelKey:
          "municipalityDetailPage.climatePlanWebsiteKpis.sectors.energy",
        emissionShare: 0,
        measureCount: 1,
      },
      {
        sectorId: "waste",
        labelKey: "detailPage.sectors.waste",
        emissionShare: 0,
        measureCount: 0,
      },
    ],
    actionsFound: 2,
    exactTefCount: 0,
  },
  {
    name: "Lycksele",
    region: "Västerbottens län",
    planActionDetail: 100,
    provisional: false,
    slotPoints: { who: 20, what: 35, when: 20, how: 25 },
    biggestSourceFit: "miss",
    biggestSourceMapValue: 0,
    sectorRows: [
      {
        sectorId: "transport",
        labelKey: "detailPage.sectors.transport",
        emissionShare: 0.45,
        measureCount: 0,
      },
      {
        sectorId: "industry",
        labelKey: "detailPage.sectors.industry",
        emissionShare: 0,
        measureCount: 0,
      },
      {
        sectorId: "afolu",
        labelKey: "municipalityDetailPage.climatePlanWebsiteKpis.sectors.afolu",
        emissionShare: 0.55,
        measureCount: 0,
      },
      {
        sectorId: "buildings",
        labelKey:
          "municipalityDetailPage.climatePlanWebsiteKpis.sectors.buildings",
        emissionShare: 0,
        measureCount: 0,
      },
      {
        sectorId: "energy",
        labelKey:
          "municipalityDetailPage.climatePlanWebsiteKpis.sectors.energy",
        emissionShare: 0,
        measureCount: 0,
      },
      {
        sectorId: "waste",
        labelKey: "detailPage.sectors.waste",
        emissionShare: 0,
        measureCount: 0,
      },
    ],
    actionsFound: 1,
    exactTefCount: 0,
  },
];

const byName = new Map(
  CLIMATE_PLAN_WEBSITE_KPI_PLACES.map((place) => [place.name, place]),
);

export function getClimatePlanWebsiteKpiPlace(
  name: string | undefined | null,
): ClimatePlanWebsiteKpiPlace | null {
  if (!name) return null;
  return byName.get(name) ?? null;
}
