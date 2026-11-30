import { CLIMATE_PLAN_WEBSITE_KPI_PLACES } from "./fixture";
import type { ClimatePlanWebsiteKpiOverview } from "./types";

function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

/** Roll municipality stage fixtures up to region overview KPIs. */
export function buildRegionClimatePlanWebsiteKpis(): Map<
  string,
  ClimatePlanWebsiteKpiOverview
> {
  const byRegion = new Map<string, typeof CLIMATE_PLAN_WEBSITE_KPI_PLACES>();

  for (const place of CLIMATE_PLAN_WEBSITE_KPI_PLACES) {
    const list = byRegion.get(place.region) ?? [];
    list.push(place);
    byRegion.set(place.region, list);
  }

  const out = new Map<string, ClimatePlanWebsiteKpiOverview>();
  for (const [region, places] of byRegion) {
    const details = places
      .map((place) => place.planActionDetail)
      .filter((value): value is number => value != null);
    const fits = places
      .map((place) => place.biggestSourceMapValue)
      .filter((value): value is number => value != null);
    const actions = places.map((place) => place.actionsFound);

    out.set(region, {
      planActionDetail: average(details),
      biggestSourceFit: average(fits),
      actionsFound: actions.reduce((sum, value) => sum + value, 0),
    });
  }
  return out;
}

export function municipalityOverviewFromPlace(place: {
  planActionDetail: number | null;
  biggestSourceMapValue: number | null;
  actionsFound: number;
}): ClimatePlanWebsiteKpiOverview {
  return {
    planActionDetail: place.planActionDetail,
    biggestSourceFit: place.biggestSourceMapValue,
    actionsFound: place.actionsFound,
  };
}
