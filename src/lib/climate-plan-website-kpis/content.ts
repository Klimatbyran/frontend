import type {
  ClimatePlanContent,
  ClimatePlanSectorId,
  ClimatePlanWebsiteKpiPlace,
} from "./types";

const SECTOR_LABEL_KEYS: Record<ClimatePlanSectorId, string> = {
  transport: "detailPage.sectors.transport",
  industry: "detailPage.sectors.industry",
  afolu: "municipalityDetailPage.climatePlanWebsiteKpis.sectors.afolu",
  buildings: "municipalityDetailPage.climatePlanWebsiteKpis.sectors.buildings",
  energy: "municipalityDetailPage.climatePlanWebsiteKpis.sectors.energy",
  waste: "detailPage.sectors.waste",
};

export function climatePlanSectorLabelKey(sectorId: ClimatePlanSectorId) {
  return SECTOR_LABEL_KEYS[sectorId];
}

export function climatePlanWebsiteKpiPlaceFromContent(
  content: ClimatePlanContent,
): ClimatePlanWebsiteKpiPlace {
  return {
    ...content,
    sectorRows: content.sectorRows.map((row) => ({
      ...row,
      labelKey: climatePlanSectorLabelKey(row.sectorId),
    })),
  };
}
