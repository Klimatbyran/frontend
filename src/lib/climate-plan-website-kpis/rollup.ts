import type { ClimatePlanWebsiteKpiOverview } from "./types";

export type MunicipalityClimatePlanOverviewRow = {
  region: string;
} & Partial<ClimatePlanWebsiteKpiOverview>;

function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function nonNull(values: Array<number | null | undefined>): number[] {
  return values.filter((value): value is number => value != null);
}

/**
 * Roll municipality overview KPIs up to regions, matching the API's
 * `/regions/kpis` rollup: mean of non-null scores, sum of actions (null when
 * no municipality in the region has a value).
 */
export function buildRegionClimatePlanWebsiteKpis(
  municipalities: MunicipalityClimatePlanOverviewRow[],
): Map<string, ClimatePlanWebsiteKpiOverview> {
  const byRegion = new Map<string, MunicipalityClimatePlanOverviewRow[]>();
  for (const municipality of municipalities) {
    const list = byRegion.get(municipality.region) ?? [];
    list.push(municipality);
    byRegion.set(municipality.region, list);
  }

  const out = new Map<string, ClimatePlanWebsiteKpiOverview>();
  for (const [region, rows] of byRegion) {
    const actions = nonNull(rows.map((row) => row.actionsFound));
    out.set(region, {
      planActionDetail: average(
        nonNull(rows.map((row) => row.planActionDetail)),
      ),
      biggestSourceFit: average(
        nonNull(rows.map((row) => row.biggestSourceFit)),
      ),
      actionsFound:
        actions.length === 0
          ? null
          : actions.reduce((sum, value) => sum + value, 0),
    });
  }
  return out;
}

export function climatePlanWebsiteKpiOverview(
  row: Partial<ClimatePlanWebsiteKpiOverview>,
): ClimatePlanWebsiteKpiOverview {
  return {
    planActionDetail: row.planActionDetail ?? null,
    biggestSourceFit: row.biggestSourceFit ?? null,
    actionsFound: row.actionsFound ?? null,
  };
}
