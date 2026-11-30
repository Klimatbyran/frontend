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
    fullSpecShare: 0.667,
    directWordingShare: 0.667,
    biggestSourceFit: "match",
    biggestSourceMapValue: 1,
    gapShare: 0.355,
    largestSectorId: "transport",
    sectorRows: [
      {
        sectorId: "transport",
        labelKey: "detailPage.sectors.transport",
        emissionShare: 0.645,
        measureCount: 2,
        addressed: true,
      },
      {
        sectorId: "industry",
        labelKey: "detailPage.sectors.industry",
        emissionShare: 0.134,
        measureCount: 0,
        addressed: false,
      },
      {
        sectorId: "afolu",
        labelKey: "municipalityDetailPage.climatePlanWebsiteKpis.sectors.afolu",
        emissionShare: 0.081,
        measureCount: 0,
        addressed: false,
      },
      {
        sectorId: "buildings",
        labelKey:
          "municipalityDetailPage.climatePlanWebsiteKpis.sectors.buildings",
        emissionShare: 0.097,
        measureCount: 0,
        addressed: false,
      },
      {
        sectorId: "energy",
        labelKey:
          "municipalityDetailPage.climatePlanWebsiteKpis.sectors.energy",
        emissionShare: 0,
        measureCount: 1,
        addressed: true,
      },
      {
        sectorId: "waste",
        labelKey: "detailPage.sectors.waste",
        emissionShare: 0.043,
        measureCount: 0,
        addressed: false,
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
    fullSpecShare: 0,
    directWordingShare: 0,
    biggestSourceFit: "miss",
    biggestSourceMapValue: 0,
    gapShare: 0.65,
    largestSectorId: "industry",
    sectorRows: [
      {
        sectorId: "transport",
        labelKey: "detailPage.sectors.transport",
        emissionShare: 0.35,
        measureCount: 1,
        addressed: true,
      },
      {
        sectorId: "industry",
        labelKey: "detailPage.sectors.industry",
        emissionShare: 0.573,
        measureCount: 0,
        addressed: false,
      },
      {
        sectorId: "afolu",
        labelKey: "municipalityDetailPage.climatePlanWebsiteKpis.sectors.afolu",
        emissionShare: 0.076,
        measureCount: 0,
        addressed: false,
      },
      {
        sectorId: "buildings",
        labelKey:
          "municipalityDetailPage.climatePlanWebsiteKpis.sectors.buildings",
        emissionShare: 0,
        measureCount: 0,
        addressed: false,
      },
      {
        sectorId: "energy",
        labelKey:
          "municipalityDetailPage.climatePlanWebsiteKpis.sectors.energy",
        emissionShare: 0,
        measureCount: 1,
        addressed: true,
      },
      {
        sectorId: "waste",
        labelKey: "detailPage.sectors.waste",
        emissionShare: 0,
        measureCount: 0,
        addressed: false,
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
    fullSpecShare: 1,
    directWordingShare: null,
    biggestSourceFit: "miss",
    biggestSourceMapValue: 0,
    gapShare: 1,
    largestSectorId: "afolu",
    sectorRows: [
      {
        sectorId: "transport",
        labelKey: "detailPage.sectors.transport",
        emissionShare: 0.45,
        measureCount: 0,
        addressed: false,
      },
      {
        sectorId: "industry",
        labelKey: "detailPage.sectors.industry",
        emissionShare: 0,
        measureCount: 0,
        addressed: false,
      },
      {
        sectorId: "afolu",
        labelKey: "municipalityDetailPage.climatePlanWebsiteKpis.sectors.afolu",
        emissionShare: 0.55,
        measureCount: 0,
        addressed: false,
      },
      {
        sectorId: "buildings",
        labelKey:
          "municipalityDetailPage.climatePlanWebsiteKpis.sectors.buildings",
        emissionShare: 0,
        measureCount: 0,
        addressed: false,
      },
      {
        sectorId: "energy",
        labelKey:
          "municipalityDetailPage.climatePlanWebsiteKpis.sectors.energy",
        emissionShare: 0,
        measureCount: 0,
        addressed: false,
      },
      {
        sectorId: "waste",
        labelKey: "detailPage.sectors.waste",
        emissionShare: 0,
        measureCount: 0,
        addressed: false,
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
