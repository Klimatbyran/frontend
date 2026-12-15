import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { KPIValue } from "@/types/rankings";
import type { Municipality } from "@/types/municipality";
import { getMunicipalitiesKPIs } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { buildMunicipalityKpiDefinitions } from "./municipalityKpiDefinitions";
import { buildClimatePlanWebsiteMunicipalityKpis } from "./climatePlanWebsiteKpiDefinitions";
import { stagingFeatureFlagEnabled } from "@/utils/ui/featureFlags";
import { climatePlanWebsiteKpiOverview } from "@/lib/climate-plan-website-kpis";

export type MunicipalityData = Awaited<
  ReturnType<typeof getMunicipalitiesKPIs>
>[number];

export function useMunicipalityKPIs(options?: { enabled?: boolean }) {
  const {
    data: municipalitiesKPI = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["municipalities-kpis"],
    queryFn: getMunicipalitiesKPIs,
    enabled: options?.enabled ?? true,
  });

  const municipalitiesData: MunicipalityData[] = useMemo(() => {
    if (!stagingFeatureFlagEnabled()) {
      return municipalitiesKPI.map(
        ({
          planActionDetail,
          emissionsCoverage,
          actionsFound,
          ...municipality
        }) => municipality,
      );
    }

    return municipalitiesKPI.map((municipality) => ({
      ...municipality,
      ...climatePlanWebsiteKpiOverview(municipality),
    }));
  }, [municipalitiesKPI]);

  return {
    municipalities: municipalitiesData.map((m) => m.name),
    municipalitiesData,
    loading: isLoading,
    error,
  };
}

export const useMunicipalityKPIDefinitions = (): KPIValue<Municipality>[] => {
  const { t } = useTranslation();
  return useMemo(() => {
    const base = buildMunicipalityKpiDefinitions(t);
    if (!stagingFeatureFlagEnabled()) return base;
    return [...base, ...buildClimatePlanWebsiteMunicipalityKpis(t)];
  }, [t]);
};
