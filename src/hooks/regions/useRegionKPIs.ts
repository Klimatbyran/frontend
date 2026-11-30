import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { getRegionsKPIs } from "@/lib/api";
import { KPIValue } from "@/types/rankings";
import { Region } from "@/types/region";
import { stagingFeatureFlagEnabled } from "@/utils/ui/featureFlags";
import { buildClimatePlanWebsiteRegionKpis } from "@/hooks/municipalities/climatePlanWebsiteKpiDefinitions";
import { buildRegionClimatePlanWebsiteKpis } from "@/lib/climate-plan-website-kpis";

type ApiRegionKPI = {
  region: string;
  meetsParis: boolean;
  historicalEmissionChangePercent: number;
};

export type RegionKPIData = {
  name: string;
  historicalEmissionChangePercent: number | null;
  meetsParis: boolean | null;
  planActionDetail?: number | null;
  biggestSourceFit?: number | null;
  actionsFound?: number | null;
};

const normalizeRegion = (
  region: ApiRegionKPI,
  overlay: ReturnType<typeof buildRegionClimatePlanWebsiteKpis>,
  includeWebsiteKpis: boolean,
): RegionKPIData => {
  const base: RegionKPIData = {
    name: region.region,
    historicalEmissionChangePercent: region.historicalEmissionChangePercent,
    meetsParis: region.meetsParis,
  };
  if (!includeWebsiteKpis) return base;
  const extra = overlay.get(region.region);
  return {
    ...base,
    planActionDetail: extra?.planActionDetail ?? null,
    biggestSourceFit: extra?.biggestSourceFit ?? null,
    actionsFound: extra?.actionsFound ?? null,
  };
};

/** Fetches region KPIs from `/regions/kpis` (overview / landing). */
export function useRegionsKPIs(options?: { enabled?: boolean }) {
  const {
    data: regionsKPI = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["regions-kpis"],
    queryFn: getRegionsKPIs,
    enabled: options?.enabled ?? true,
  });

  const normalizedRegions = useMemo(() => {
    const includeWebsiteKpis = stagingFeatureFlagEnabled();
    const overlay = includeWebsiteKpis
      ? buildRegionClimatePlanWebsiteKpis()
      : new Map();
    return (regionsKPI as ApiRegionKPI[]).map((region) =>
      normalizeRegion(region, overlay, includeWebsiteKpis),
    );
  }, [regionsKPI]);

  return {
    regions: normalizedRegions.map((region) => region.name),
    regionsData: normalizedRegions,
    loading: isLoading,
    error,
  };
}

export const useRegionalKPIs = (): KPIValue<Region>[] => {
  const { t } = useTranslation();

  return useMemo(() => {
    const base: KPIValue<Region>[] = [
      {
        label: t("regions.list.kpis.historicalEmissionChangePercent.label"),
        key: "historicalEmissionChangePercent",
        unit: "%",
        description: t(
          "regions.list.kpis.historicalEmissionChangePercent.description",
        ),
        detailedDescription: t(
          "regions.list.kpis.historicalEmissionChangePercent.detailedDescription",
        ),
        higherIsBetter: false,
        source: "regions.list.kpis.historicalEmissionChangePercent.source",
        sourceUrls: ["https://nationellaemissionsdatabasen.smhi.se/"],
      },
      {
        label: t("regions.list.kpis.meetsParis.label"),
        key: "meetsParis",
        unit: "",
        description: t("regions.list.kpis.meetsParis.description"),
        detailedDescription: t(
          "regions.list.kpis.meetsParis.detailedDescription",
        ),
        higherIsBetter: true,
        isBoolean: true,
        booleanLabels: {
          true: t("regions.list.kpis.meetsParis.booleanLabels.true"),
          false: t("regions.list.kpis.meetsParis.booleanLabels.false"),
        },
        belowString: t("regions.list.kpis.meetsParis.belowString"),
        aboveString: t("regions.list.kpis.meetsParis.aboveString"),
        source: "regions.list.kpis.meetsParis.source",
        sourceUrls: ["https://nationellaemissionsdatabasen.smhi.se/"],
      },
    ];
    if (!stagingFeatureFlagEnabled()) return base;
    return [...base, ...buildClimatePlanWebsiteRegionKpis(t)];
  }, [t]);
};
