import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { ClimatePlanWebsiteKpisSection } from "./ClimatePlanWebsiteKpisSection";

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
  it("shows the Umeå fixture action-detail score", () => {
    const { container } = render(
      <MemoryRouter>
        <ClimatePlanWebsiteKpisSection municipalityName="Umeå" />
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
  });

  it("renders nothing when no extract exists", () => {
    const { container } = render(
      <MemoryRouter>
        <ClimatePlanWebsiteKpisSection municipalityName="Stockholm" />
      </MemoryRouter>,
    );

    expect(container).toBeEmptyDOMElement();
  });
});
