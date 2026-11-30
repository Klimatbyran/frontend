import { describe, expect, it, vi, afterEach } from "vitest";
import { buildClimatePlanWebsiteMunicipalityKpis } from "./climatePlanWebsiteKpiDefinitions";
import { useMunicipalityKPIDefinitions } from "./useMunicipalityKPIs";
import { renderHook } from "@testing-library/react";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

vi.mock("@/utils/ui/featureFlags", () => ({
  stagingFeatureFlagEnabled: vi.fn(),
}));

import { stagingFeatureFlagEnabled } from "@/utils/ui/featureFlags";

const stagingMock = vi.mocked(stagingFeatureFlagEnabled);

afterEach(() => {
  stagingMock.mockReset();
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
      "biggestSourceFit",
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
