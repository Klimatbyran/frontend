export type Region = {
  id: string;
  name: string;
  emissions: number | null;
  historicalEmissionChangePercent: number | null;
  meetsParis: boolean | null;
  /** Stage-only climate-plan content KPIs (Website visuals v2). */
  planActionDetail?: number | null;
  emissionsCoverage?: number | null;
  actionsFound?: number | null;
};
