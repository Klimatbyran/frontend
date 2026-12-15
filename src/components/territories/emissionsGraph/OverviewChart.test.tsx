import { render, screen } from "@testing-library/react";
import { cloneElement, isValidElement, type ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { OverviewChart } from "./OverviewChart";
import type { DataPoint } from "@/types/emissions";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  Trans: ({ i18nKey }: { i18nKey: string }) => i18nKey,
}));

vi.mock("@/components/LanguageProvider", () => ({
  useLanguage: () => ({ currentLanguage: "en" }),
}));

vi.mock("recharts", async () => {
  const actual = await vi.importActual<typeof import("recharts")>("recharts");
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: ReactElement }) =>
      isValidElement(children)
        ? cloneElement(children, { width: 800, height: 360 })
        : children,
  };
});

const currentYear = new Date().getFullYear();

const projectedData: DataPoint[] = [
  {
    year: 2020,
    total: 100,
    isAIGenerated: true,
    trend: undefined,
    approximated: undefined,
    carbonLaw: undefined,
  },
  {
    year: 2022,
    total: 90,
    isAIGenerated: false,
    trend: undefined,
    approximated: undefined,
    carbonLaw: undefined,
  },
  {
    year: currentYear,
    total: undefined,
    approximated: 80,
    trend: 80,
    carbonLaw: 70,
  },
  {
    year: currentYear + 1,
    total: undefined,
    approximated: undefined,
    trend: 75,
    carbonLaw: 60,
  },
];

describe("territory OverviewChart", () => {
  it("keeps AI marks out of the graph and labels the modelled tail", () => {
    const { container } = render(
      <OverviewChart projectedData={projectedData} />,
    );

    expect(screen.queryByText("detailPage.graph.aiGenerated")).toBeNull();
    expect(screen.getByText("detailPage.graph.estimated")).toBeInTheDocument();
    expect(
      [...container.querySelectorAll("svg")].some((node) =>
        node.innerHTML.includes(">AI<"),
      ),
    ).toBe(false);
  });

  it("marks the plan's 2030 and net-zero targets when the chart reaches them", () => {
    const longData: DataPoint[] = Array.from(
      { length: 2050 - 1990 + 1 },
      (_, index) => {
        const year = 1990 + index;
        return {
          year,
          total: year <= 2022 ? 1000 - index * 5 : undefined,
          approximated: undefined,
          trend: year >= currentYear ? 800 : undefined,
          carbonLaw: year >= currentYear ? 500 : undefined,
        };
      },
    );
    render(
      <OverviewChart
        projectedData={longData}
        planTargets={{
          by2030: {
            year: 2030,
            value: 370,
            reductionPercent: 63,
            baseYear: 1990,
          },
          netZero: { year: 2045, type: "NET_ZERO" },
        }}
      />,
    );
    expect(
      screen.getByText("detailPage.graph.planTarget2030"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("detailPage.graph.planTargetNetZero"),
    ).toBeInTheDocument();
  });

  it("leaves target markers out when their year is not on the chart", () => {
    render(
      <OverviewChart
        projectedData={projectedData}
        planTargets={{
          by2030: {
            year: 2030,
            value: 37,
            reductionPercent: 63,
            baseYear: 2020,
          },
          netZero: { year: 2045, type: "NET_ZERO" },
        }}
      />,
    );
    expect(screen.queryByText("detailPage.graph.planTarget2030")).toBeNull();
    expect(screen.queryByText("detailPage.graph.planTargetNetZero")).toBeNull();
  });
});
