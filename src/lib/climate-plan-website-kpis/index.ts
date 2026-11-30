export type {
  ClimatePlanSectorRow,
  ClimatePlanWebsiteKpiOverview,
  ClimatePlanWebsiteKpiPlace,
  FocusMatchVerdict,
} from "./types";
export {
  CLIMATE_PLAN_WEBSITE_KPI_PLACES,
  getClimatePlanWebsiteKpiPlace,
} from "./fixture";
export {
  buildRegionClimatePlanWebsiteKpis,
  municipalityOverviewFromPlace,
} from "./rollup";
export {
  VOLUME_AXIS_FULL_AT,
  buildStrengthTriangleModel,
  focusMatchMapValue,
  guideRingPoints,
  normalizeActionDetailStrength,
  normalizeActionsFoundStrength,
  normalizeBiggestSourceStrength,
  strengthPolygonPoints,
  TRIANGLE_VERTICES,
} from "./strengthTriangle";
export type {
  StrengthTriangleAxis,
  StrengthTriangleAxisId,
  StrengthTriangleModel,
} from "./strengthTriangle";

export const CLIMATE_PLAN_WEBSITE_KPI_KEYS = [
  "planActionDetail",
  "biggestSourceFit",
  "actionsFound",
] as const;

export type ClimatePlanWebsiteKpiKey =
  (typeof CLIMATE_PLAN_WEBSITE_KPI_KEYS)[number];

export function isClimatePlanWebsiteKpiKey(
  key: string,
): key is ClimatePlanWebsiteKpiKey {
  return (CLIMATE_PLAN_WEBSITE_KPI_KEYS as readonly string[]).includes(key);
}
