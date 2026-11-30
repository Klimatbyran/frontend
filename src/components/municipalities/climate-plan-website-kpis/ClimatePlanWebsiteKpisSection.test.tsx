import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { ClimatePlanWebsiteKpisSection } from "./ClimatePlanWebsiteKpisSection";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, options?: { themes?: number }) =>
      options?.themes != null ? `${key}:${options.themes}` : key,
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
    render(
      <MemoryRouter>
        <ClimatePlanWebsiteKpisSection municipalityName="Umeå" />
      </MemoryRouter>,
    );

    expect(
      screen.getByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.title",
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("85")).toBeInTheDocument();
    expect(
      screen.getAllByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.focus.match",
      ).length,
    ).toBeGreaterThan(0);
  });

  it("shows an empty state when no extract exists", () => {
    render(
      <MemoryRouter>
        <ClimatePlanWebsiteKpisSection municipalityName="Stockholm" />
      </MemoryRouter>,
    );

    expect(
      screen.getByText(
        "municipalityDetailPage.climatePlanWebsiteKpis.noData",
      ),
    ).toBeInTheDocument();
  });
});
