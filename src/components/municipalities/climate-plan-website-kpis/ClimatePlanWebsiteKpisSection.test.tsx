import { fireEvent, render, screen } from "@testing-library/react";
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
  catalogueMeasures: [
    {
      text: "Buy electric buses",
      who: "Tekniska förvaltningen",
      what: "fleet replacement",
      when: "2027",
      how: "procurement",
      sectors: ["transport"],
      activityShifts: ["diesel bus → electric bus"],
    },
    {
      text: "Promote cycling",
      who: "none",
      what: "cycling",
      when: "none",
      how: "none",
      sectors: ["transport"],
      activityShifts: ["car → bike"],
    },
    {
      text: "Expand district heating",
      who: "municipality",
      what: "district heating",
      when: "2030",
      how: "investment",
      sectors: ["energy"],
      activityShifts: ["oil → district heat"],
    },
  ],
  clarityTransitions: [
    {
      transition: "diesel bus → electric bus",
      measureCount: 1,
      score: 100,
      measureText: "Buy electric buses",
      slots: { who: true, what: true, when: true, how: true },
    },
    {
      transition: "car → bike",
      measureCount: 2,
      score: 35,
      measureText: "Promote cycling",
      slots: { who: false, what: true, when: false, how: false },
    },
  ],
  climateTargets: {
    netZero: {
      year: 2040,
      type: "NET_ZERO",
      boundary: "TERRITORIAL",
      enabling: false,
      text: "Umeå ska vara klimatneutralt 2040",
    },
    by2030: {
      reductionPercent: 63,
      baseYear: 1990,
      boundary: "MUNICIPAL_ORGANISATION",
      enabling: false,
      text: "Minska utsläppen med 63 % till 2030",
    },
  },
  methodVersion: "v3-transition-best-2026-12",
};

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (
      key: string,
      options?: {
        count?: number;
        actions?: number;
        themes?: number;
        year?: number;
        percent?: number;
        sector?: string;
        emissionShare?: number;
        actionShare?: number;
      },
    ) => {
      if (options?.count != null) return `${key}:${options.count}`;
      if (options?.year != null) return `${key}:${options.year}`;
      if (options?.percent != null) return `${key}:${options.percent}`;
      if (options?.sector != null) {
        return `${key}:${options.sector}:${options.emissionShare}:${options.actionShare}`;
      }
      if (options?.actions != null || options?.themes != null) {
        return `${key}:${options.actions ?? 0}:${options.themes ?? 0}`;
      }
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
      screen.getByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.actionDetailQuestion",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.actionDetailCaveat",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.biggestSourceQuestion",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.actionDetailLearnMore",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.focus.match",
      ).length,
    ).toBeGreaterThan(0);
    expect(container.querySelector("svg")).toBeNull();
    expect(container.textContent).toContain(
      "municipalityDetailPage.climatePlanWebsiteKpis.noneFound",
    );
    expect(
      screen.getAllByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.sectors.transport",
      ).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.sectors.afolu",
      ).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.catalogueTitle",
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.catalogueBySector",
      ),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.earlyEstimate",
      ),
    ).not.toBeInTheDocument();
  });

  it("hides a legacy per-action score that comes without shifts", () => {
    render(
      <MemoryRouter>
        <ClimatePlanWebsiteKpisSection
          content={{ ...UMEA_CONTENT, clarityTransitions: [] }}
        />
      </MemoryRouter>,
    );
    expect(screen.queryByText("85")).not.toBeInTheDocument();
  });

  it("shows targets and the action count above the KPI panels", () => {
    const { container } = render(
      <MemoryRouter>
        <ClimatePlanWebsiteKpisSection content={UMEA_CONTENT} />
      </MemoryRouter>,
    );

    const text = container.textContent ?? "";
    expect(text).toContain(
      "municipalityDetailPage.climatePlanWebsiteKpis.netZeroBy:2040",
    );
    expect(text).toContain(
      "municipalityDetailPage.climatePlanWebsiteKpis.by2030Value:63",
    );
    expect(text).toContain(
      "municipalityDetailPage.climatePlanWebsiteKpis.by2030Base:1990",
    );
    expect(text).toContain(
      "municipalityDetailPage.climatePlanWebsiteKpis.scopeOrganisation",
    );
    expect(text.indexOf("targetsTitle")).toBeLessThan(
      text.indexOf("biggestSourceTitle"),
    );
    expect(text.indexOf("actionsFoundTitle")).toBeLessThan(
      text.indexOf("biggestSourceTitle"),
    );
  });

  it("says when no targets were found vs not checked yet", () => {
    const { container, rerender } = render(
      <MemoryRouter>
        <ClimatePlanWebsiteKpisSection
          content={{
            ...UMEA_CONTENT,
            climateTargets: { netZero: null, by2030: null },
          }}
        />
      </MemoryRouter>,
    );
    expect(container.textContent).toContain(
      "municipalityDetailPage.climatePlanWebsiteKpis.netZeroNone",
    );
    expect(container.textContent).toContain(
      "municipalityDetailPage.climatePlanWebsiteKpis.by2030None",
    );

    rerender(
      <MemoryRouter>
        <ClimatePlanWebsiteKpisSection
          content={{ ...UMEA_CONTENT, climateTargets: null }}
        />
      </MemoryRouter>,
    );
    expect(
      screen.getAllByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.targetNotAssessed",
      ),
    ).toHaveLength(2);
  });

  it("states the largest-source takeaway and lists the best action per shift", () => {
    const { container } = render(
      <MemoryRouter>
        <ClimatePlanWebsiteKpisSection content={UMEA_CONTENT} />
      </MemoryRouter>,
    );

    // transport: 64.5% of emissions, 2 of 3 sector-tagged actions.
    expect(container.textContent).toContain(
      "municipalityDetailPage.climatePlanWebsiteKpis.chartTakeaway:municipalityDetailPage.climatePlanWebsiteKpis.sectors.transport:65:67",
    );
    expect(container.textContent).toContain(
      "municipalityDetailPage.climatePlanWebsiteKpis.transitionsSummary:2",
    );
    expect(screen.getByText("car → bike")).toBeInTheDocument();
    expect(container.textContent).toContain(
      "municipalityDetailPage.climatePlanWebsiteKpis.transitionGroupSize:2",
    );
  });

  it("expands the plan catalogue with transport selected by default", () => {
    render(
      <MemoryRouter>
        <ClimatePlanWebsiteKpisSection content={UMEA_CONTENT} />
      </MemoryRouter>,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /municipalityDetailPage.climatePlanWebsiteKpis.catalogueTitle/,
      }),
    );

    expect(
      screen.getByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.catalogueBySector",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("tab", {
        name: /municipalityDetailPage.climatePlanWebsiteKpis.sectors.transport/,
      }),
    ).toHaveAttribute("aria-selected", "true");
    expect(screen.getAllByText("Buy electric buses").length).toBeGreaterThan(1);
    expect(
      screen.getAllByText("diesel bus → electric bus").length,
    ).toBeGreaterThan(1);
    expect(screen.getAllByText("Promote cycling").length).toBeGreaterThan(1);
    expect(screen.getAllByText("car → bike").length).toBeGreaterThan(1);
    expect(
      screen.queryByText("Expand district heating"),
    ).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("tab", {
        name: /municipalityDetailPage.climatePlanWebsiteKpis.sectors.energy/,
      }),
    );

    expect(screen.getByText("Expand district heating")).toBeInTheDocument();
    expect(screen.getByText("oil → district heat")).toBeInTheDocument();
    expect(screen.getAllByText("Buy electric buses")).toHaveLength(1);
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
