import type {
  ClimatePlanContent,
  ClimatePlanSectorId,
  ClimatePlanWebsiteKpiPlace,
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
  return {
    ...content,
    catalogueMeasures: content.catalogueMeasures ?? [],
    sectorRows: content.sectorRows.map((row) => ({
      ...row,
      labelKey: climatePlanSectorLabelKey(row.sectorId),
    })),
  };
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
