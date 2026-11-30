import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { KPIValue } from "@/types/rankings";
import type { Municipality } from "@/types/municipality";
import { getMunicipalitiesKPIs } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { buildMunicipalityKpiDefinitions } from "./municipalityKpiDefinitions";
import { buildClimatePlanWebsiteMunicipalityKpis } from "./climatePlanWebsiteKpiDefinitions";
import { stagingFeatureFlagEnabled } from "@/utils/ui/featureFlags";
import {
  CLIMATE_PLAN_WEBSITE_KPI_PLACES,
  municipalityOverviewFromPlace,
} from "@/lib/climate-plan-website-kpis";

export type MunicipalityData = Awaited<
  ReturnType<typeof getMunicipalitiesKPIs>
>[number] & {
  planActionDetail?: number | null;
  biggestSourceFit?: number | null;
  actionsFound?: number | null;
};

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
      return municipalitiesKPI as MunicipalityData[];
    }

    const overlay = new Map(
      CLIMATE_PLAN_WEBSITE_KPI_PLACES.map((place) => [
        place.name,
        municipalityOverviewFromPlace(place),
      ]),
    );

    return (municipalitiesKPI as MunicipalityData[]).map((municipality) => {
      const extra = overlay.get(municipality.name);
      if (!extra) {
        return {
          ...municipality,
          planActionDetail: null,
          biggestSourceFit: null,
          actionsFound: null,
        };
      }
      return { ...municipality, ...extra };
    });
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
