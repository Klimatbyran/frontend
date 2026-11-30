import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import type { ClimatePlanContent } from "@/lib/climate-plan-website-kpis";
import { ClimatePlanWebsiteKpisSection } from "./ClimatePlanWebsiteKpisSection";

const UMEA_CONTENT: ClimatePlanContent = {
  planActionDetail: 85,
  provisional: false,
  slotPoints: { who: 20, what: 35, when: 13.3, how: 16.7 },
  biggestSourceFit: "match",
  biggestSourceMapValue: 1,
  sectorRows: [
    { sectorId: "transport", emissionShare: 0.645, measureCount: 2 },
    { sectorId: "industry", emissionShare: 0.134, measureCount: 0 },
    { sectorId: "afolu", emissionShare: 0.081, measureCount: 0 },
    { sectorId: "buildings", emissionShare: 0.097, measureCount: 0 },
    { sectorId: "energy", emissionShare: 0, measureCount: 1 },
    { sectorId: "waste", emissionShare: 0.043, measureCount: 0 },
  ],
  actionsFound: 3,
  exactTefCount: 3,
  methodVersion: "website-visuals-v2",
};

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, options?: { count?: number }) => {
      if (options?.count != null) return `${key}:${options.count}`;
      return key;
    },
  }),
}));

vi.mock("@/components/LocalizedLink", () => ({
  LocalizedLink: ({
    to,
    children,
  }: {
    to: string;
    children: React.ReactNode;
  }) => <a href={to}>{children}</a>,
}));

describe("ClimatePlanWebsiteKpisSection", () => {
  it("shows the action-detail score from API content", () => {
    const { container } = render(
      <MemoryRouter>
        <ClimatePlanWebsiteKpisSection content={UMEA_CONTENT} />
      </MemoryRouter>,
    );

    expect(
      screen.getByText("municipalityDetailPage.climatePlanWebsiteKpis.title"),
    ).toBeInTheDocument();
    expect(screen.getByText("85")).toBeInTheDocument();
    expect(
      screen.getAllByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.focus.match",
      ).length,
    ).toBeGreaterThan(0);
    // Triangle corners show axis names only (values live in the side bars).
    expect(container.querySelector("svg text")).toHaveTextContent(
      "municipalityDetailPage.climatePlanWebsiteKpis.axes.actionDetail",
    );
    expect(container.querySelector("svg")?.textContent).not.toMatch(/\/100/);
    expect(container.textContent).toContain(
      "municipalityDetailPage.climatePlanWebsiteKpis.actionsCount:2",
    );
    expect(container.textContent).toContain(
      "municipalityDetailPage.climatePlanWebsiteKpis.actionsFoundLead:3",
    );
    expect(
      screen.getByText("detailPage.sectors.transport"),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.sectors.afolu",
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.earlyEstimate",
      ),
    ).not.toBeInTheDocument();
  });

  it("flags provisional content as an early estimate", () => {
    render(
      <MemoryRouter>
        <ClimatePlanWebsiteKpisSection
          content={{ ...UMEA_CONTENT, provisional: true }}
        />
      </MemoryRouter>,
    );

    expect(
      screen.getByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.earlyEstimate",
      ),
    ).toBeInTheDocument();
  });

  it.each([null, undefined])("renders nothing when content is %s", (value) => {
    const { container } = render(
      <MemoryRouter>
        <ClimatePlanWebsiteKpisSection content={value} />
      </MemoryRouter>,
    );

    expect(container).toBeEmptyDOMElement();
  });
});
