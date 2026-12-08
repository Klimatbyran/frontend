import type { ClimatePlanWebsiteKpiOverview } from "./types";

/** Map/list KPI values; the API sends emissions coverage as a 0–1 share. */
export function climatePlanWebsiteKpiOverview(row: {
  planActionDetail?: number | null;
  emissionsCoverage?: number | null;
  actionsFound?: number | null;
}): ClimatePlanWebsiteKpiOverview {
  return {
    planActionDetail: row.planActionDetail ?? null,
    emissionsCoverage:
      row.emissionsCoverage == null
        ? null
        : Math.round(row.emissionsCoverage * 100),
    actionsFound: row.actionsFound ?? null,
  };
}
