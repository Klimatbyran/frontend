import type { paths } from "@/lib/api-types";

/** `climatePlanContent` on Unearth API municipality responses (Website visuals v2). */
export type ClimatePlanContent = NonNullable<
  paths["/municipalities/{name}"]["get"]["responses"][200]["content"]["application/json"]["climatePlanContent"]
>;

export type ClimatePlanSectorId =
  ClimatePlanContent["sectorRows"][number]["sectorId"];

export type ClimatePlanSectorRow = ClimatePlanContent["sectorRows"][number] & {
  labelKey: string;
};

export type ClimatePlanTargets = NonNullable<
  ClimatePlanContent["climateTargets"]
>;

export type ClimatePlanClarityTransition =
  ClimatePlanContent["clarityTransitions"][number];

/** UI shape for the municipality detail section: API content plus sector labels. */
export type ClimatePlanWebsiteKpiPlace = Omit<
  ClimatePlanContent,
  "sectorRows" | "catalogueMeasures" | "clarityTransitions" | "climateTargets"
> & {
  sectorRows: ClimatePlanSectorRow[];
  catalogueMeasures: NonNullable<ClimatePlanContent["catalogueMeasures"]>;
  clarityTransitions: ClimatePlanClarityTransition[];
  /** null until the plan's commitments have been checked for targets. */
  climateTargets: ClimatePlanTargets | null;
};

/** One sector in the emissions-vs-actions comparison (shares are 0–1). */
export type EmissionsVsActionsRow = ClimatePlanSectorRow & {
  actionShare: number;
};

export type ClimatePlanWebsiteKpiOverview = {
  planActionDetail: number | null;
  /** Emissions covered by specific actions, as a whole percentage (0–100). */
  emissionsCoverage: number | null;
  actionsFound: number | null;
};
