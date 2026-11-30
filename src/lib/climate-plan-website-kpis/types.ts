/** Focus match verdict for biggest-source fit (Website visuals v2). */
export type FocusMatchVerdict = "match" | "partial" | "miss" | "not-assessable";

export type ClimatePlanSectorRow = {
  sectorId: string;
  labelKey: string;
  emissionShare: number;
  measureCount: number;
};

/** Per-municipality stage fixture for climate-plan content KPIs. */
export type ClimatePlanWebsiteKpiPlace = {
  name: string;
  /** Canonical Klimatkollen region name, e.g. "Västerbottens län". */
  region: string;
  /** Plan action detail (who/what/when/how average), 0–100. */
  planActionDetail: number | null;
  provisional: boolean;
  slotPoints: {
    who: number | null;
    what: number | null;
    when: number | null;
    how: number | null;
  };
  biggestSourceFit: FocusMatchVerdict;
  /** Choropleth encoding: match=1, partial=0.5, miss=0, else null. */
  biggestSourceMapValue: number | null;
  sectorRows: ClimatePlanSectorRow[];
  actionsFound: number;
  exactTefCount: number;
};

export type ClimatePlanWebsiteKpiOverview = {
  planActionDetail: number | null;
  biggestSourceFit: number | null;
  actionsFound: number | null;
};
