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
  groupCatalogueMeasuresBySector,
  slotFilled,
} from "./content";
export type { CatalogueSectorId, ClimatePlanCatalogueMeasure } from "./content";
export { climatePlanWebsiteKpiOverview } from "./rollup";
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
