import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import type { ClimatePlanContent } from "@/lib/climate-plan-website-kpis";
import { ClimatePlanWebsiteKpisSection } from "./ClimatePlanWebsiteKpisSection";

const row = (
  sectorId: ClimatePlanContent["sectorRows"][number]["sectorId"],
  emissionShare: number,
  measureCount: number,
  specificShiftCount: number,
) => ({
  sectorId,
  emissionShare,
  measureCount,
  specificShiftCount,
  covered: specificShiftCount >= 2,
});

const UMEA_CONTENT: ClimatePlanContent = {
  planActionDetail: 85,
  provisional: false,
  slotPoints: { who: 20, what: 35, when: 13.3, how: 16.7 },
  emissionsCoverage: 0.645,
  uncountedEmissionsShare: 0.14,
  biggestSourceFit: "match",
  biggestSourceMapValue: 1,
  sectorRows: [
    row("transport", 0.645, 2, 2),
    row("industry", 0.134, 0, 0),
    row("afolu", 0.081, 0, 0),
    row("buildings", 0.097, 0, 0),
    row("energy", 0, 1, 1),
    row("waste", 0.043, 0, 0),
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
      shiftCategories: ["TypeShift"],
    },
    {
      text: "Promote cycling",
      who: "none",
      what: "cycling",
      when: "none",
      how: "none",
      sectors: ["transport"],
      activityShifts: ["car → bike"],
      shiftCategories: ["TypeShift", "UtilisationShift"],
    },
    {
      text: "Expand district heating",
      who: "municipality",
      what: "district heating",
      when: "2030",
      how: "investment",
      sectors: ["energy"],
      activityShifts: ["oil → district heat"],
      shiftCategories: ["ResourceShift"],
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
    netZeroEnabling: {
      year: 2045,
      type: "CLIMATE_NEUTRAL",
      boundary: "CONSUMPTION",
      enabling: true,
      text: "Skapa förutsättningar för klimatneutral konsumtion 2045",
    },
    by2030Enabling: null,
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
        coverage?: number;
        sectors?: string;
      },
    ) => {
      if (options?.count != null) return `${key}:${options.count}`;
      if (options?.year != null) return `${key}:${options.year}`;
      if (options?.percent != null) return `${key}:${options.percent}`;
      if (options?.coverage != null) {
        return `${key}:${options.coverage}:${options.sectors}`;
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
        "municipalityDetailPage.climatePlanWebsiteKpis.coverageTitle",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.actionDetailLearnMore",
      ),
    ).toBeInTheDocument();
    expect(screen.getAllByText("65%").length).toBeGreaterThan(0);
    expect(
      screen.getByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.coveredBadge",
      ),
    ).toBeInTheDocument();
    expect(container.querySelector(".recharts-wrapper")).toBeNull();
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

  it("keeps shift counts out of the sector rows until a row is opened", () => {
    render(
      <MemoryRouter>
        <ClimatePlanWebsiteKpisSection content={UMEA_CONTENT} />
      </MemoryRouter>,
    );
    const KPI = "municipalityDetailPage.climatePlanWebsiteKpis";

    // One covered sector (transport), five not covered, marked per row.
    expect(screen.getAllByText(`${KPI}.coveredBadge`)).toHaveLength(1);
    expect(screen.getAllByText(`${KPI}.notCoveredBadge`)).toHaveLength(5);
    expect(screen.queryByText(`${KPI}.specificShifts:2`)).toBeNull();

    const transportToggle = screen
      .getAllByRole("button", { expanded: false })
      .find((button) =>
        button.textContent?.includes(`${KPI}.sectors.transport`),
      );
    expect(transportToggle).toBeDefined();
    fireEvent.click(transportToggle!);

    expect(transportToggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(`${KPI}.specificShifts:2`)).toBeInTheDocument();
    expect(screen.getByText(`${KPI}.coveredRule`)).toBeInTheDocument();

    fireEvent.click(transportToggle!);
    expect(screen.queryByText(`${KPI}.specificShifts:2`)).toBeNull();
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
      text.indexOf("coverageTitle"),
    );
    expect(text.indexOf("actionsFoundTitle")).toBeLessThan(
      text.indexOf("coverageTitle"),
    );
  });

  it("shows an enabling target under the direct one, or tagged when alone", () => {
    const { container, rerender } = render(
      <MemoryRouter>
        <ClimatePlanWebsiteKpisSection content={UMEA_CONTENT} />
      </MemoryRouter>,
    );
    const text = container.textContent ?? "";
    expect(text).toContain(
      "municipalityDetailPage.climatePlanWebsiteKpis.alsoEnabling",
    );
    expect(text).toContain(
      "municipalityDetailPage.climatePlanWebsiteKpis.climateNeutralBy:2045",
    );
    expect(text).toContain(
      "Skapa förutsättningar för klimatneutral konsumtion 2045",
    );
    expect(text).not.toContain(
      "municipalityDetailPage.climatePlanWebsiteKpis.enablingTag",
    );

    rerender(
      <MemoryRouter>
        <ClimatePlanWebsiteKpisSection
          content={{
            ...UMEA_CONTENT,
            climateTargets: {
              ...UMEA_CONTENT.climateTargets!,
              netZero: null,
            },
          }}
        />
      </MemoryRouter>,
    );
    const alone = container.textContent ?? "";
    expect(alone).toContain(
      "municipalityDetailPage.climatePlanWebsiteKpis.enablingTag",
    );
    expect(alone).not.toContain(
      "municipalityDetailPage.climatePlanWebsiteKpis.alsoEnabling",
    );
  });

  it("says when no targets were found vs not checked yet", () => {
    const { container, rerender } = render(
      <MemoryRouter>
        <ClimatePlanWebsiteKpisSection
          content={{
            ...UMEA_CONTENT,
            climateTargets: {
              netZero: null,
              netZeroEnabling: null,
              by2030: null,
              by2030Enabling: null,
            },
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

  it("shows no headline coverage figure, only the sector chart", () => {
    const { container } = render(
      <MemoryRouter>
        <ClimatePlanWebsiteKpisSection
          content={{ ...UMEA_CONTENT, emissionsCoverage: 0.97 }}
        />
      </MemoryRouter>,
    );
    expect(screen.queryByText("97%")).not.toBeInTheDocument();
    expect(container.textContent).not.toContain("chartTakeaway");
    expect(container.textContent).not.toContain("chartFootnote");
  });

  it("keeps the reading guide and the what/how/when/who breakdown collapsed", () => {
    render(
      <MemoryRouter>
        <ClimatePlanWebsiteKpisSection content={UMEA_CONTENT} />
      </MemoryRouter>,
    );
    const guideToggle = screen.getByRole("button", {
      name: /municipalityDetailPage.climatePlanWebsiteKpis.guideEyebrow/,
    });
    expect(guideToggle).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.guideLead",
      ),
    ).not.toBeInTheDocument();
    fireEvent.click(guideToggle);
    expect(
      screen.getByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.guideLead",
      ),
    ).toBeInTheDocument();

    const slotsToggle = screen.getByRole("button", {
      name: /municipalityDetailPage.climatePlanWebsiteKpis.slotBreakdownTitle/,
    });
    expect(
      screen.queryByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.slots.what",
      ),
    ).not.toBeInTheDocument();
    fireEvent.click(slotsToggle);
    expect(
      screen.getByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.slots.what",
      ),
    ).toBeInTheDocument();
  });

  it("notes uncounted emissions and lists the best action per shift", () => {
    const { container } = render(
      <MemoryRouter>
        <ClimatePlanWebsiteKpisSection content={UMEA_CONTENT} />
      </MemoryRouter>,
    );

    expect(container.textContent).toContain(
      "municipalityDetailPage.climatePlanWebsiteKpis.chartUncounted:14",
    );
    expect(container.textContent).toContain(
      "municipalityDetailPage.climatePlanWebsiteKpis.transitionsSummary:2",
    );
    const toggle = screen.getByRole("button", {
      name: /municipalityDetailPage.climatePlanWebsiteKpis.transitionsTitle/,
    });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("car → bike")).not.toBeInTheDocument();
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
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
    expect(screen.getByText("Buy electric buses")).toBeInTheDocument();
    expect(screen.getByText("Promote cycling")).toBeInTheDocument();
    expect(
      screen.getAllByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.shiftCategoryNames.TypeShift",
      ),
    ).toHaveLength(2);
    expect(
      screen.getByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.shiftCategoryNames.UtilisationShift",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText("car → bike")).not.toBeInTheDocument();
    expect(
      screen.queryByText("Expand district heating"),
    ).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("tab", {
        name: /municipalityDetailPage.climatePlanWebsiteKpis.sectors.energy/,
      }),
    );

    expect(screen.getByText("Expand district heating")).toBeInTheDocument();
    expect(
      screen.getByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.shiftCategoryNames.ResourceShift",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText("Buy electric buses")).not.toBeInTheDocument();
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
