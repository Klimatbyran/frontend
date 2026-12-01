import type { paths } from "@/lib/api-types";

/** `climatePlanContent` on Unearth API municipality responses (Website visuals v2). */
export type ClimatePlanContent = NonNullable<
  paths["/municipalities/{name}"]["get"]["responses"][200]["content"]["application/json"]["climatePlanContent"]
>;

/** Focus match verdict for biggest-source fit. */
export type FocusMatchVerdict = ClimatePlanContent["biggestSourceFit"];

export type ClimatePlanSectorId =
  ClimatePlanContent["sectorRows"][number]["sectorId"];

export type ClimatePlanSectorRow = ClimatePlanContent["sectorRows"][number] & {
  labelKey: string;
};

/** UI shape for the municipality detail section: API content plus sector labels. */
export type ClimatePlanWebsiteKpiPlace = Omit<
  ClimatePlanContent,
  "sectorRows" | "catalogueMeasures"
> & {
  sectorRows: ClimatePlanSectorRow[];
  catalogueMeasures: NonNullable<ClimatePlanContent["catalogueMeasures"]>;
};

export type ClimatePlanWebsiteKpiOverview = {
  planActionDetail: number | null;
  /** Choropleth encoding: match=1, partial=0.5, miss=0, else null. */
  biggestSourceFit: number | null;
  actionsFound: number | null;
};
