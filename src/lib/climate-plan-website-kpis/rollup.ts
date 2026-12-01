import type { ClimatePlanWebsiteKpiOverview } from "./types";

export function climatePlanWebsiteKpiOverview(
  row: Partial<ClimatePlanWebsiteKpiOverview>,
): ClimatePlanWebsiteKpiOverview {
  return {
    planActionDetail: row.planActionDetail ?? null,
    biggestSourceFit: row.biggestSourceFit ?? null,
    actionsFound: row.actionsFound ?? null,
  };
}
