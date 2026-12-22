import type {
  ClimatePlanContent,
  ClimatePlanSectorRow,
  ClimatePlanWebsiteKpiPlace,
  EmissionsVsActionsRow,
} from "./types";

export type CatalogueSectorId =
  ClimatePlanContent["catalogueMeasures"][number]["sectors"][number];

export type ClimatePlanCatalogueMeasure =
  ClimatePlanContent["catalogueMeasures"][number];

const SECTOR_LABEL_KEYS: Record<CatalogueSectorId, string> = {
  transport: "municipalityDetailPage.climatePlanWebsiteKpis.sectors.transport",
  industry: "municipalityDetailPage.climatePlanWebsiteKpis.sectors.industry",
  afolu: "municipalityDetailPage.climatePlanWebsiteKpis.sectors.afolu",
  buildings: "municipalityDetailPage.climatePlanWebsiteKpis.sectors.buildings",
  energy: "municipalityDetailPage.climatePlanWebsiteKpis.sectors.energy",
  waste: "municipalityDetailPage.climatePlanWebsiteKpis.sectors.waste",
  other: "municipalityDetailPage.climatePlanWebsiteKpis.sectors.other",
};

const SECTOR_ORDER: CatalogueSectorId[] = [
  "transport",
  "industry",
  "afolu",
  "buildings",
  "energy",
  "waste",
  "other",
];

export function climatePlanSectorLabelKey(sectorId: CatalogueSectorId) {
  return SECTOR_LABEL_KEYS[sectorId];
}

export function climatePlanWebsiteKpiPlaceFromContent(
  content: ClimatePlanContent,
): ClimatePlanWebsiteKpiPlace {
  const clarityTransitions = content.clarityTransitions ?? [];
  // Per-shift scores always come with their shifts; a score without them is
  // from the older per-action method, so it is not shown.
  const hasShiftScore = clarityTransitions.length > 0;
  return {
    ...content,
    catalogueMeasures: (content.catalogueMeasures ?? []).map((measure) => ({
      ...measure,
      shiftCategories: measure.shiftCategories ?? [],
    })),
    planActionDetail: hasShiftScore ? content.planActionDetail : null,
    slotPoints: hasShiftScore
      ? content.slotPoints
      : { who: null, what: null, when: null, how: null },
    clarityTransitions,
    climateTargets: content.climateTargets
      ? {
          ...content.climateTargets,
          netZeroEnabling: content.climateTargets.netZeroEnabling ?? null,
          by2030Enabling: content.climateTargets.by2030Enabling ?? null,
        }
      : null,
    emissionsCoverage: content.emissionsCoverage ?? null,
    uncountedEmissionsShare: content.uncountedEmissionsShare ?? null,
    sectorRows: content.sectorRows.map((row) => ({
      ...row,
      specificShiftCount: row.specificShiftCount ?? null,
      covered: row.covered ?? false,
      labelKey: climatePlanSectorLabelKey(row.sectorId),
    })),
  };
}

/**
 * Sectors ordered by emission share, each with its share of the plan's
 * sector-tagged actions. An action tagged to two sectors counts in both, so
 * action shares are of sector tags, not of unique actions. Sectors with no
 * emissions and no actions are dropped; no rows without emissions data.
 */
export function emissionsVsActionsRows(
  sectorRows: ClimatePlanSectorRow[],
): EmissionsVsActionsRow[] {
  if (!sectorRows.some((row) => row.emissionShare > 0)) return [];
  const taggedActions = sectorRows.reduce(
    (sum, row) => sum + row.measureCount,
    0,
  );
  return sectorRows
    .filter((row) => row.emissionShare > 0 || row.measureCount > 0)
    .map((row) => ({
      ...row,
      actionShare: taggedActions > 0 ? row.measureCount / taggedActions : 0,
    }))
    .sort((a, b) => b.emissionShare - a.emissionShare);
}

/** Group catalogue cards by primary sector (Validate `groupMeasuresBySector`). */
export function groupCatalogueMeasuresBySector(
  measures: ClimatePlanCatalogueMeasure[],
): Array<{
  sectorId: CatalogueSectorId;
  labelKey: string;
  measures: ClimatePlanCatalogueMeasure[];
}> {
  const buckets = new Map<CatalogueSectorId, ClimatePlanCatalogueMeasure[]>();
  for (const measure of measures) {
    const sectorId = measure.sectors[0] ?? "other";
    const list = buckets.get(sectorId) ?? [];
    list.push(measure);
    buckets.set(sectorId, list);
  }
  return SECTOR_ORDER.filter((id) => (buckets.get(id)?.length ?? 0) > 0).map(
    (sectorId) => ({
      sectorId,
      labelKey: climatePlanSectorLabelKey(sectorId),
      measures: buckets.get(sectorId) ?? [],
    }),
  );
}

export function slotFilled(value: string | null | undefined) {
  return Boolean(value?.trim() && value.trim().toLowerCase() !== "none");
}
