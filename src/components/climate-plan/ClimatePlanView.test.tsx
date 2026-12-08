import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getMunicipalities } from "@/lib/api";
import { ClimatePlanView } from "./ClimatePlanView";
import { downloadClimatePlanDocx } from "./climatePlanDocument";
import { climatePlanWizardSteps } from "./climatePlanContent";

const CORE_STEPS = climatePlanWizardSteps({});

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
    fireEvent.click(await screen.findByRole("option", { name: "Uppsala" }));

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

    expect(screen.getByRole("button", { name: "Ladda ner" })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Ladda ner" }));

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

  it("asks for tillval after the core steps, walks the picked ones, and goes back to the picker from the last step", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ json: async () => ({ sectors: {} }) })),
    );

    renderWizard();
    fireEvent.focus(screen.getByRole("combobox"));
    fireEvent.click(await screen.findByRole("option", { name: "Uppsala" }));
    const pickerStep = CORE_STEPS.findIndex((step) => step.id === "sections");
    expect(pickerStep).toBe(CORE_STEPS.length - 2);
    for (let index = 0; index < pickerStep; index += 1) {
      fireEvent.click(screen.getByRole("button", { name: "Nästa" }));
    }
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "Lägg till fler åtgärder",
    );

    const bar = () => screen.getByRole("progressbar").firstElementChild;
    const pickerScale = `scaleX(${(pickerStep + 1) / CORE_STEPS.length})`;
    expect(bar()).toHaveStyle({ transform: pickerScale });

    expect(
      screen.getByText(
        "Självförsörjningsgrad av lokal förnybar el, klimatpåverkan från fjärrvärmen, elproduktion från solceller, elproduktion från vindkraft",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Andel miljöbilar, fossilfria tjänsteresor med mera"),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Mat och avfall/)).toBeNull();

    const food = screen.getByRole("button", { name: /Mat och konsumtion/ });
    expect(food).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(food);
    expect(food).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(
      screen.getByRole("button", { name: /Natur och kolsänkor/ }),
    );

    const picked = climatePlanWizardSteps({
      "food-actions": true,
      "nature-actions": true,
    });
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuemax",
      String(picked.length),
    );
    expect(bar()).toHaveStyle({ transform: pickerScale });

    fireEvent.click(screen.getByRole("button", { name: "Nästa" }));
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "Mat och konsumtion",
    );
    expect(screen.getByText("Tillval · Åtgärder")).toBeInTheDocument();
    expect(screen.queryByText(/^Del 2/)).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Nästa" }));
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "Natur och kolsänkor",
    );
    fireEvent.click(screen.getByRole("button", { name: "Nästa" }));
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "Ladda ner klimatplanen",
    );
    expect(screen.queryByRole("button", { name: "Nästa" })).toBeNull();
    expect(screen.getByRole("heading", { level: 2 })).toHaveFocus();
    expect(screen.getByText("Klar")).toHaveClass("text-4xl");
    expect(bar()).toHaveStyle({ transform: "scaleX(1)" });
    expect(screen.queryByRole("button", { name: "Hållbara inköp" })).toBeNull();

    fireEvent.click(
      screen.getByRole("button", { name: "Lägg till eller ta bort åtgärder" }),
    );
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "Lägg till fler åtgärder",
    );
    expect(screen.getByRole("heading", { level: 2 })).toHaveFocus();
    expect(
      screen.getByRole("button", { name: /Mat och konsumtion/ }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("picks the exact match on Enter and supports arrow keys and Escape", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ json: async () => ({ sectors: {} }) })),
    );
    vi.mocked(getMunicipalities).mockResolvedValueOnce(
      ["Hedemora", "Mora", "Malung-Sälen"].map((name) => ({
        ...uppsala,
        name,
      })),
    );

    renderWizard();
    const input = screen.getByRole("combobox");
    fireEvent.focus(input);
    await screen.findByRole("option", { name: "Mora" });

    fireEvent.keyDown(input, { key: "Enter" });
    expect(input).toHaveValue("");

    fireEvent.change(input, { target: { value: "mora" } });
    expect(
      screen.getAllByRole("option").map((option) => option.textContent),
    ).toEqual(["Mora", "Hedemora"]);
    expect(input).toHaveAttribute(
      "aria-activedescendant",
      screen.getByRole("option", { name: "Mora" }).id,
    );
    fireEvent.keyDown(input, { key: "Enter" });
    expect(input).toHaveValue("Mora");
    expect(screen.queryByRole("option")).toBeNull();

    fireEvent.change(input, { target: { value: "mora" } });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    const hedemora = screen.getByRole("option", { name: "Hedemora" });
    expect(hedemora).toHaveAttribute("aria-selected", "true");
    expect(input).toHaveAttribute("aria-activedescendant", hedemora.id);
    fireEvent.keyDown(input, { key: "ArrowUp" });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(input).toHaveValue("Hedemora");

    fireEvent.change(input, { target: { value: "m" } });
    expect(input).toHaveAttribute("aria-expanded", "true");
    fireEvent.keyDown(input, { key: "Escape" });
    expect(input).toHaveAttribute("aria-expanded", "false");
    expect(input).not.toHaveAttribute("aria-activedescendant");
    expect(screen.getByRole("listbox", { hidden: true })).toHaveAttribute(
      "id",
      input.getAttribute("aria-controls"),
    );
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(input).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByRole("option", { name: "Malung-Sälen" }),
    ).toHaveAttribute("aria-selected", "true");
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
    fireEvent.click(await screen.findByRole("option", { name: "Uppsala" }));
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "1",
    );

    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading).not.toHaveFocus();
    expect(heading.closest(".overflow-y-auto")).toBeNull();
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});

    fireEvent.click(screen.getByRole("button", { name: "Nästa" }));
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "2",
    );
    expect(scrollTo).toHaveBeenCalledWith({ top: 0 });
    scrollTo.mockRestore();
    expect(screen.getByRole("heading", { level: 2 })).toHaveFocus();
    expect(screen.getByRole("progressbar").firstElementChild).toHaveStyle({
      transform: `scaleX(${2 / CORE_STEPS.length})`,
    });

    const yearStep = CORE_STEPS.findIndex(
      (step) => step.id === "net-zero-target",
    );
    for (let index = 1; index < yearStep; index += 1) {
      fireEvent.click(screen.getByRole("button", { name: "Nästa" }));
    }
    expect(
      screen.getAllByText(
        "Långsiktigt mål för nettonoll utsläpp av växthusgaser",
      ),
    ).toHaveLength(1);
    expect(
      screen.getByText(/^Till exempel: "Senast år 2045 ska Uppsala ha/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Till exempel: "De territoriella utsläppen av växthusgaser inom Uppsala ska ha minskat med minst [X] procent till år 2030 jämfört med basåret [t.ex. 1990/2015]."',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Fylls i av kommunen/)).toBeNull();
    expect(screen.queryByText(/Delmål på vägen mot nettonoll/)).toBeNull();
    expect(screen.getByText("Del 1 · Utsläppsmål")).toBeInTheDocument();
    expect(screen.queryByText(/Tips/)).toBeNull();
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      String(yearStep + 1),
    );

    for (let index = 0; index < yearStep; index += 1) {
      fireEvent.click(screen.getByRole("button", { name: "Tillbaka" }));
    }
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "" } });
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "1",
    );
    expect(screen.getByRole("button", { name: "Nästa" })).toBeDisabled();
  });
});
