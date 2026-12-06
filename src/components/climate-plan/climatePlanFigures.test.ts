import { Packer } from "docx";
import { describe, expect, it } from "vitest";
import { formatEmissionsAbsolute } from "@/utils/formatting/localization";
import {
  buildClimatePlanDocument,
  climatePlanDocumentLines,
} from "./climatePlanDocument";
import {
  CLIMATE_PLAN_STEPS,
  climatePlanWizardSteps,
  includedClimatePlanSteps,
} from "./climatePlanContent";
import {
  buildClimatePlanFigures,
  type ClimatePlanMunicipality,
} from "./climatePlanFigures";

const municipality: ClimatePlanMunicipality = {
  name: "Uppsala",
  historicalEmissionChangePercent: -18,
  electricCarChangePercent: 24,
  climatePlanYear: 2022,
  bicycleMetrePerCapita: 3.4,
  electricVehiclePerChargePoints: 8,
  procurementScore: 2,
  emissions: [
    { year: 2015, value: 500000 },
    { year: 2023, value: 480000 },
  ],
};

const fact = (
  figures: ReturnType<typeof buildClimatePlanFigures>,
  label: string,
) => figures.knownFacts.find((item) => item.label === label)?.value;

describe("buildClimatePlanFigures", () => {
  it("fills Klimatkollen figures from the municipality", () => {
    const figures = buildClimatePlanFigures(municipality, {
      "2023": {
        Transporter: 42,
        Jordbruk: 18,
        "El och fjärrvärme": 40,
        "Biogena utsläpp": 500,
      },
    });

    expect(figures.stats[0]?.caption).toBe("2023, inom kommungränsen");
    expect(figures.stats[0]?.value).toBe(formatEmissionsAbsolute(480000, "sv"));
    expect(figures.stats.map((stat) => stat.label)).toEqual([
      "Totala utsläpp",
      "Årlig förändring",
    ]);
    expect(figures.stats[1]?.caption).toBe("genomsnitt per år sedan 2015");
    const electricCars = figures.knownFacts.find(
      (item) => item.label === "Förändring av andel elbilar",
    );
    expect(electricCars).toMatchObject({
      value: "+24",
      unit: "procentenheter",
      caption: "per år, bland nyregistrerade bilar",
    });
    expect(fact(figures, "Klimatplan")).toBe("Antagen 2022");
    expect(fact(figures, "Klimatkrav i upphandlingar")).toBe("Ja");
    expect(fact(figures, "Elbilar per laddpunkt")).toBe("8");
    expect(fact(figures, "Transporternas andel av utsläppen")).toBe("42");
    expect(figures.sectors.map((sector) => sector.label)).toEqual([
      "Transporter",
      "El och fjärrvärme",
      "Jordbruk",
    ]);
    expect(figures.sectors.reduce((sum, sector) => sum + sector.share, 0)).toBe(
      100,
    );
  });

  it("says when a climate plan or charge points are missing", () => {
    const figures = buildClimatePlanFigures(
      {
        ...municipality,
        climatePlanYear: null,
        climatePlanLink: null,
        electricVehiclePerChargePoints: null,
        procurementScore: 0,
      },
      undefined,
    );

    expect(fact(figures, "Klimatplan")).toBe("Saknar klimatplan");
    expect(fact(figures, "Elbilar per laddpunkt")).toBe("Saknar laddpunkter");
    expect(fact(figures, "Klimatkrav i upphandlingar")).toBe("Nej");
    expect(fact(figures, "Transporternas andel av utsläppen")).toBeUndefined();
    expect(figures.sectors).toEqual([]);
  });

  it("says plan without year when a link exists but year is missing", () => {
    const figures = buildClimatePlanFigures(
      {
        ...municipality,
        climatePlanYear: null,
        climatePlanLink: "https://example.test/plan.pdf",
      },
      undefined,
    );

    expect(fact(figures, "Klimatplan")).toBe("Plan utan angivet år");
  });

  it("ignores an emissions year that is not a number", () => {
    const figures = buildClimatePlanFigures(
      {
        ...municipality,
        emissions: [{ year: "okänt", value: 10 }],
      },
      undefined,
    );

    expect(figures.stats[0]?.caption).toBe("Inom kommungränsen");
    expect(figures.stats[0]?.value).not.toContain("NaN");
  });
});

describe("climate plan steps", () => {
  it("gives every step and field its own id", () => {
    const stepIds = CLIMATE_PLAN_STEPS.map((step) => step.id);
    const fieldIds = CLIMATE_PLAN_STEPS.flatMap((step) =>
      step.fields.map((field) => field.id),
    );
    expect(new Set(stepIds).size).toBe(stepIds.length);
    expect(new Set(fieldIds).size).toBe(fieldIds.length);
  });

  it("gives every form step an example with a municipality", () => {
    const fieldSteps = CLIMATE_PLAN_STEPS.filter(
      (step) => step.kind === "fields",
    );
    for (const step of fieldSteps) {
      expect(step.example?.text, step.id).toBeTruthy();
      expect(step.example?.municipality, step.id).toBeTruthy();
    }
  });

  it("keeps tillval out until they are picked", () => {
    const core = includedClimatePlanSteps({}).map((step) => step.id);
    expect(core).not.toContain("food-actions");
    expect(
      includedClimatePlanSteps({ "food-actions": true }).map((step) => step.id),
    ).toContain("food-actions");
  });

  it("puts picked tillval after the picker in the wizard but in their part in the export", () => {
    const included = { "food-actions": true, "food-emissions": true };
    const wizard = climatePlanWizardSteps(included).map((step) => step.id);
    expect(wizard.slice(-4)).toEqual([
      "sections",
      "food-actions",
      "food-emissions",
      "download",
    ]);
    const exported = includedClimatePlanSteps(included).map((step) => step.id);
    expect(exported.indexOf("food-actions")).toBe(
      exported.indexOf("energy-actions") + 1,
    );
  });

  it("gives every own KPI input a unit", () => {
    const kpiStep = (id: string) =>
      CLIMATE_PLAN_STEPS.find((step) =>
        step.fields.some((field) => field.id === id),
      );
    for (const id of [
      "food-emissions",
      "food-waste",
      "municipal-fleet",
      "business-travel",
    ]) {
      const field = kpiStep(id)?.fields.find((item) => item.id === id);
      expect(field?.unit, id).toBeTruthy();
    }
  });

  it("leaves out the removed adaptation, justice and communication steps", () => {
    const fieldIds = CLIMATE_PLAN_STEPS.flatMap((step) =>
      step.fields.map((field) => field.id),
    );
    for (const removed of [
      "climate-risk",
      "adaptation-goals",
      "justice-goals",
      "open-reporting",
      "yearly-cycle",
      "reporting",
    ]) {
      expect(fieldIds).not.toContain(removed);
    }
  });
});

describe("climatePlanDocumentLines", () => {
  it("includes the municipality, emissions, and written answers", () => {
    const figures = buildClimatePlanFigures(municipality, undefined);
    const lines = climatePlanDocumentLines({
      municipalityName: "Uppsala",
      figures,
      answers: {
        pledge:
          "Kommunstyrelsen, 2030, halvera resorna med bil, via klimatkontrakt",
      },
      checks: { "check-companies": true },
      included: { "food-actions": true },
      createdAt: new Date("2026-11-17T12:00:00Z"),
    });

    expect(lines[0]).toBe("Klimatplan för Uppsala");
    const pledge =
      "Kommunstyrelsen, 2030, halvera resorna med bil, via klimatkontrakt";
    expect(lines).toContain("Offentligt åtagande");
    expect(lines).toContain(pledge);
    expect(lines).not.toContain(`Offentligt åtagande: ${pledge}`);
    expect(
      lines.filter((line) => line.includes("Offentligt åtagande")),
    ).toEqual(["Offentligt åtagande"]);
    expect(lines).toContain("Visionen");
    expect(lines).toContain("Ej ifyllt");
    expect(lines).not.toContain("Visionen: Ej ifyllt");
    expect(lines).toContain("Bolagsstyrning: Ja");
    expect(lines).toContain("Byggande: Ej ifyllt");
    expect(lines).not.toContain("Sektorfördelningen kunde inte hämtas.");
    const vision = "Politiskt löfte och vision";
    expect(lines.filter((line) => line.includes(vision))).toEqual([
      `Del 1 · ${vision}`,
    ]);
    expect(lines.some((line) => line.startsWith("Totala utsläpp:"))).toBe(true);
    expect(lines).toContain("Klimatplan: Antagen 2022");
    expect(lines.some((line) => /konsumtionsutsläpp|biogen/i.test(line))).toBe(
      false,
    );
    expect(lines).toContain("Mat och konsumtion");
    expect(lines).not.toContain("Natur och kolsänkor");
  });

  it("writes Nej only for a checkbox the user unticked", () => {
    const lines = climatePlanDocumentLines({
      municipalityName: "Uppsala",
      figures: buildClimatePlanFigures(municipality, undefined),
      answers: {},
      checks: { "check-finance": false },
    });

    expect(lines).toContain("Finans: Nej");
    expect(lines).toContain("Upphandling: Ej ifyllt");
  });

  it("notes when the sector split could not be loaded", () => {
    const lines = climatePlanDocumentLines({
      municipalityName: "Uppsala",
      figures: buildClimatePlanFigures(municipality, undefined),
      sectorsFailed: true,
      answers: {},
      checks: {},
    });

    const heading = lines.indexOf("Fördelning per sektor");
    expect(heading).toBeGreaterThan(-1);
    expect(lines[heading + 1]).toBe("Sektorfördelningen kunde inte hämtas.");
  });

  it("builds a docx file", async () => {
    const figures = buildClimatePlanFigures(municipality, undefined);
    const buffer = await Packer.toBuffer(
      buildClimatePlanDocument({
        municipalityName: "Uppsala",
        figures,
        answers: {},
        checks: {},
        createdAt: new Date("2026-11-17T12:00:00Z"),
      }),
    );

    expect(buffer.subarray(0, 2).toString()).toBe("PK");
  });
});
