import { describe, expect, it, vi, afterEach } from "vitest";
import { createElement, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { buildClimatePlanWebsiteMunicipalityKpis } from "./climatePlanWebsiteKpiDefinitions";
import {
  useMunicipalityKPIDefinitions,
  useMunicipalityKPIs,
} from "./useMunicipalityKPIs";
import { useRegionsKPIs } from "@/hooks/regions/useRegionKPIs";
import { renderHook, waitFor } from "@testing-library/react";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

vi.mock("@/utils/ui/featureFlags", () => ({
  stagingFeatureFlagEnabled: vi.fn(),
}));

const { getMunicipalitiesKPIs, getRegionsKPIs } = vi.hoisted(() => ({
  getMunicipalitiesKPIs: vi.fn(),
  getRegionsKPIs: vi.fn(),
}));

vi.mock("@/lib/api", () => ({ getMunicipalitiesKPIs, getRegionsKPIs }));

import { stagingFeatureFlagEnabled } from "@/utils/ui/featureFlags";

const stagingMock = vi.mocked(stagingFeatureFlagEnabled);

const MUNICIPALITY_BASE = {
  meetsParis: false,
  historicalEmissionChangePercent: -2,
  electricVehiclePerChargePoints: 10,
  bicycleMetrePerCapita: 3,
  totalConsumptionEmission: 6,
  electricCarChangePercent: 0.1,
  climatePlan: true,
};

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return createElement(QueryClientProvider, { client }, children);
}

afterEach(() => {
  stagingMock.mockReset();
  getMunicipalitiesKPIs.mockReset();
  getRegionsKPIs.mockReset();
});

describe("climate plan website KPI definitions", () => {
  it("defines the three Website visuals v2 map keys", () => {
    const t = ((key: string) => key) as unknown as Parameters<
      typeof buildClimatePlanWebsiteMunicipalityKpis
    >[0];
    const keys = buildClimatePlanWebsiteMunicipalityKpis(t).map(
      (kpi) => kpi.key,
    );
    expect(keys).toEqual([
      "planActionDetail",
      "emissionsCoverage",
      "actionsFound",
    ]);
    const actions = buildClimatePlanWebsiteMunicipalityKpis(t).find(
      (kpi) => kpi.key === "actionsFound",
    );
    expect(actions?.volumeOnly).toBe(true);
  });

  it("appends stage KPIs only when the staging flag is on", () => {
    stagingMock.mockReturnValue(false);
    const { result: prod } = renderHook(() => useMunicipalityKPIDefinitions());
    expect(prod.current.some((kpi) => kpi.key === "planActionDetail")).toBe(
      false,
    );

    stagingMock.mockReturnValue(true);
    const { result: stage } = renderHook(() => useMunicipalityKPIDefinitions());
    expect(stage.current.some((kpi) => kpi.key === "planActionDetail")).toBe(
      true,
    );
  });
});

describe("climate plan website KPI data from the API", () => {
  const municipalityRows = [
    {
      ...MUNICIPALITY_BASE,
      name: "Umeå",
      planActionDetail: 85,
      emissionsCoverage: 0.784,
      actionsFound: 3,
    },
    { ...MUNICIPALITY_BASE, name: "Stockholm" },
  ];

  it("maps municipality KPI fields when the staging flag is on", async () => {
    stagingMock.mockReturnValue(true);
    getMunicipalitiesKPIs.mockResolvedValue(municipalityRows);
    const { result } = renderHook(() => useMunicipalityKPIs(), { wrapper });

    await waitFor(() =>
      expect(result.current.municipalitiesData).toHaveLength(2),
    );
    const [umea, stockholm] = result.current.municipalitiesData;
    expect(umea).toMatchObject({
      planActionDetail: 85,
      emissionsCoverage: 78,
      actionsFound: 3,
    });
    expect(stockholm).toMatchObject({
      planActionDetail: null,
      emissionsCoverage: null,
      actionsFound: null,
    });
  });

  it("omits municipality KPI fields when the staging flag is off", async () => {
    stagingMock.mockReturnValue(false);
    getMunicipalitiesKPIs.mockResolvedValue(municipalityRows);
    const { result } = renderHook(() => useMunicipalityKPIs(), { wrapper });

    await waitFor(() =>
      expect(result.current.municipalitiesData).toHaveLength(2),
    );
    for (const row of result.current.municipalitiesData) {
      expect(row).not.toHaveProperty("planActionDetail");
      expect(row).not.toHaveProperty("emissionsCoverage");
      expect(row).not.toHaveProperty("actionsFound");
    }
    expect(result.current.municipalitiesData[0]?.climatePlan).toBe(true);
  });

  const regionRows = [
    {
      region: "Västerbottens län",
      meetsParis: false,
      historicalEmissionChangePercent: -3,
      planActionDetail: 70,
      emissionsCoverage: 0.5,
      actionsFound: 4,
    },
    {
      region: "Stockholms län",
      meetsParis: false,
      historicalEmissionChangePercent: -1,
    },
  ];

  it("reads region KPI fields from /regions/kpis when the staging flag is on", async () => {
    stagingMock.mockReturnValue(true);
    getRegionsKPIs.mockResolvedValue(regionRows);
    const { result } = renderHook(() => useRegionsKPIs(), { wrapper });

    await waitFor(() => expect(result.current.regionsData).toHaveLength(2));
    expect(result.current.regionsData).toEqual([
      {
        name: "Västerbottens län",
        meetsParis: false,
        historicalEmissionChangePercent: -3,
        planActionDetail: 70,
        emissionsCoverage: 50,
        actionsFound: 4,
      },
      {
        name: "Stockholms län",
        meetsParis: false,
        historicalEmissionChangePercent: -1,
        planActionDetail: null,
        emissionsCoverage: null,
        actionsFound: null,
      },
    ]);
  });

  it("omits region KPI fields when the staging flag is off", async () => {
    stagingMock.mockReturnValue(false);
    getRegionsKPIs.mockResolvedValue(regionRows);
    const { result } = renderHook(() => useRegionsKPIs(), { wrapper });

    await waitFor(() => expect(result.current.regionsData).toHaveLength(2));
    expect(result.current.regionsData[0]).toEqual({
      name: "Västerbottens län",
      meetsParis: false,
      historicalEmissionChangePercent: -3,
    });
  });
});
