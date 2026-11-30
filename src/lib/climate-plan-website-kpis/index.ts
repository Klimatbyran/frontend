export type {
  ClimatePlanContent,
  ClimatePlanSectorId,
  ClimatePlanSectorRow,
  ClimatePlanWebsiteKpiOverview,
  ClimatePlanWebsiteKpiPlace,
  FocusMatchVerdict,
} from "./types";
export {
  climatePlanSectorLabelKey,
  climatePlanWebsiteKpiPlaceFromContent,
} from "./content";
export {
  buildRegionClimatePlanWebsiteKpis,
  climatePlanWebsiteKpiOverview,
} from "./rollup";
export type { MunicipalityClimatePlanOverviewRow } from "./rollup";
export {
  VOLUME_AXIS_FULL_AT,
  buildStrengthTriangleModel,
  focusMatchMapValue,
  guideRingPoints,
  labelLines,
  normalizeActionDetailStrength,
  normalizeActionsFoundStrength,
  normalizeBiggestSourceStrength,
  strengthPolygonPoints,
  TRIANGLE_CENTER,
  TRIANGLE_VERTICES,
} from "./strengthTriangle";
export type {
  StrengthTriangleAxis,
  StrengthTriangleAxisId,
  StrengthTriangleModel,
} from "./strengthTriangle";
