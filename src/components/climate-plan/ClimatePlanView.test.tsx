import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ClimatePlanView } from "./ClimatePlanView";
import { downloadClimatePlanDocx } from "./climatePlanDocument";
import { visibleClimatePlanSteps } from "./climatePlanContent";

const CORE_STEPS = visibleClimatePlanSteps({});

const uppsala = {
  name: "Uppsala",
  region: "Uppsala län",
  logoUrl: null,
  totalTrend: 1,
  totalCarbonLaw: 1,
  historicalEmissionChangePercent: -18,
  electricCarChangePercent: 24,
  climatePlanLink: null,
  climatePlanYear: 2022,
  climatePlanComment: null,
  bicycleMetrePerCapita: 3.4,
  totalConsumptionEmission: 6.2,
  electricVehiclePerChargePoints: 8,
  procurementScore: 2,
  procurementLink: null,
  politicalRule: [],
  politicalKSO: "",
  emissions: [{ year: "2023", value: 480000 }],
  approximatedHistoricalEmission: [],
  trend: [],
};

vi.mock("@/lib/api", () => ({
  getMunicipalities: vi.fn(async () => [uppsala]),
}));

vi.mock("./climatePlanDocument", async () => {
  const actual = await vi.importActual<typeof import("./climatePlanDocument")>(
    "./climatePlanDocument",
  );
  return {
    ...actual,
    downloadClimatePlanDocx: vi.fn(async () => {}),
  };
});

afterEach(() => {
  cleanup();
});

function renderWizard() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <ClimatePlanView />
    </QueryClientProvider>,
  );
}

describe("ClimatePlanView", () => {
  it("loads a municipality, shows its emissions, and downloads the answers", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        json: async () => ({
          sectors: {
            "2023": { Transporter: 50, Jordbruk: 50 },
          },
        }),
      })),
    );

    renderWizard();

    const next = screen.getByRole("button", { name: "Nästa" });
    expect(next).toBeDisabled();

    fireEvent.focus(screen.getByRole("combobox"));
    fireEvent.click(await screen.findByRole("button", { name: "Uppsala" }));

    expect(next).toBeEnabled();
    fireEvent.click(next);

    expect(
      await screen.findByText((_, element) => {
        const text = element?.textContent?.replace(/\s/g, "") ?? "";
        return element?.tagName === "P" && text === "480000";
      }),
    ).toBeInTheDocument();
    expect(await screen.findByText("Transporter")).toBeInTheDocument();
    expect(screen.getByText("Jordbruk")).toBeInTheDocument();

    for (let index = 1; index < CORE_STEPS.length - 1; index += 1) {
      fireEvent.click(screen.getByRole("button", { name: "Nästa" }));
    }

    expect(
      screen.getByRole("button", { name: "Ladda ner Word" }),
    ).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Ladda ner Word" }));

    expect(downloadClimatePlanDocx).toHaveBeenCalledWith(
      expect.objectContaining({
        municipalityName: "Uppsala",
        figures: expect.objectContaining({
          knownFacts: expect.arrayContaining([
            expect.objectContaining({
              label: "Klimatplan",
              value: "Antagen 2022",
            }),
            expect.objectContaining({
              label: "Transporternas andel av utsläppen",
              value: "50",
            }),
          ]),
        }),
      }),
    );
  });

  it("walks only through the tillval picked early, and adds one from the last step", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ json: async () => ({ sectors: {} }) })),
    );

    renderWizard();
    fireEvent.focus(screen.getByRole("combobox"));
    fireEvent.click(await screen.findByRole("button", { name: "Uppsala" }));
    fireEvent.click(screen.getByRole("button", { name: "Nästa" }));
    fireEvent.click(screen.getByRole("button", { name: "Nästa" }));

    const food = screen.getByRole("button", { name: /Mat och konsumtion/ });
    expect(food).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(food);
    expect(food).toHaveAttribute("aria-pressed", "true");

    const withFood = visibleClimatePlanSteps({ "food-actions": true });
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuemax",
      String(withFood.length),
    );

    const seen: string[] = [];
    for (let index = 3; index < withFood.length; index += 1) {
      fireEvent.click(screen.getByRole("button", { name: "Nästa" }));
      seen.push(screen.getByRole("heading", { level: 2 }).textContent ?? "");
    }
    expect(seen).toContain("Mat och konsumtion");
    expect(seen).not.toContain("Natur och kolsänkor");
    expect(
      screen.queryByRole("checkbox", { name: "Ta med i planen" }),
    ).toBeNull();

    fireEvent.click(
      screen.getByRole("button", { name: "Natur och kolsänkor" }),
    );
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "Natur och kolsänkor",
    );
    expect(
      screen.getByRole("textbox", { name: "Natur och kolsänkor" }),
    ).toBeInTheDocument();
  });

  it("shows a one-field question once, and clears the figures when the municipality is removed", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        json: async () => ({ sectors: {} }),
      })),
    );

    renderWizard();
    fireEvent.focus(screen.getByRole("combobox"));
    fireEvent.click(await screen.findByRole("button", { name: "Uppsala" }));
    expect(screen.queryByText(/av \d+ ifyllda/)).not.toBeInTheDocument();
    expect(screen.queryByText(/^Steg \d+ av \d+$/)).not.toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "1",
    );

    fireEvent.click(screen.getByRole("button", { name: "Nästa" }));
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "2",
    );
    expect(screen.getByRole("progressbar").firstElementChild).toHaveStyle({
      transform: `scaleX(${2 / CORE_STEPS.length})`,
    });

    const yearStep = CORE_STEPS.findIndex(
      (step) => step.id === "net-zero-year",
    );
    for (let index = 1; index < yearStep; index += 1) {
      fireEvent.click(screen.getByRole("button", { name: "Nästa" }));
    }
    expect(screen.getAllByText("År för nettonoll")).toHaveLength(1);
    expect(screen.getByText(/Gäller alla mål/)).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      String(yearStep + 1),
    );

    for (let index = 0; index < yearStep; index += 1) {
      fireEvent.click(screen.getByRole("button", { name: "Tillbaka" }));
    }
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "" } });
    expect(screen.queryByText(/av \d+ ifyllda/)).not.toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "1",
    );
    expect(screen.getByRole("button", { name: "Nästa" })).toBeDisabled();
  });
});
