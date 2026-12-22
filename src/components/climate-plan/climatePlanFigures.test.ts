import { Packer } from "docx";
import { describe, expect, it } from "vitest";
import { formatEmissionsAbsolute } from "@/utils/formatting/localization";
import {
  buildClimatePlanDocument,
  climatePlanDocumentLines,
} from "./climatePlanDocument";
import {
  CLIMATE_PLAN_STEPS,
  climatePlanWizardProgress,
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
      "Förändring",
    ]);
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
    for (const step of CLIMATE_PLAN_STEPS) {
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
    const included = { "food-actions": true, "renewable-share": true };
    const wizard = climatePlanWizardSteps(included).map((step) => step.id);
    expect(wizard.slice(-4)).toEqual([
      "sections",
      "food-actions",
      "renewable-share",
      "download",
    ]);
    const exported = includedClimatePlanSteps(included).map((step) => step.id);
    expect(exported.indexOf("food-actions")).toBe(
      exported.indexOf("energy-actions") + 1,
    );
  });

  it("builds the wizard from the field steps, with each step once", () => {
    const included = { "food-actions": true, "nature-actions": true };
    const wizard = climatePlanWizardSteps(included);
    const ids = wizard.map((step) => step.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.slice(0, 2)).toEqual(["municipality", "emissions"]);
    expect(
      wizard.filter((step) => step.kind === "fields").map((step) => step.id),
    ).toEqual(
      expect.arrayContaining(
        includedClimatePlanSteps(included).map((step) => step.id),
      ),
    );
    expect(
      includedClimatePlanSteps(included).every(
        (step) => step.kind === "fields",
      ),
    ).toBe(true);
  });

  it("labels picked tillval as Tillval in the wizard but keeps their part in the export", () => {
    const included = { "food-actions": true };
    const wizardStep = climatePlanWizardSteps(included).find(
      (step) => step.id === "food-actions",
    );
    expect(wizardStep?.kicker).toBe("Tillval · Åtgärder");
    const exported = includedClimatePlanSteps(included).find(
      (step) => step.id === "food-actions",
    );
    expect(exported?.kicker).toBe("Del 2 · Åtgärder");
  });

  it("never moves the progress bar backwards when tillval are picked", () => {
    const core = climatePlanWizardSteps({});
    const picked = climatePlanWizardSteps({
      "food-actions": true,
      "renewable-share": true,
      "nature-actions": true,
    });
    const picker = core.findIndex((step) => step.kind === "sections");
    expect(picked.findIndex((step) => step.kind === "sections")).toBe(picker);

    for (let index = 0; index <= picker; index += 1) {
      expect(climatePlanWizardProgress(picked, index)).toBe(
        climatePlanWizardProgress(core, index),
      );
    }

    const progress = picked.map((_, index) =>
      climatePlanWizardProgress(picked, index),
    );
    for (let index = 1; index < progress.length; index += 1) {
      expect(progress[index]).toBeGreaterThan(progress[index - 1]);
    }
    expect(progress.at(-1)).toBe(1);
    expect(climatePlanWizardProgress(core, core.length - 1)).toBe(1);
  });

  it("leaves out the removed adaptation, justice, communication, pledge, vision and mainstreaming steps", () => {
    const fieldIds = CLIMATE_PLAN_STEPS.flatMap((step) =>
      step.fields.map((field) => field.id),
    );
    for (const removed of [
      "climate-risk",
      "adaptation-goals",
      "justice-goals",
      "food-emissions",
      "food-waste",
      "recycling",
      "check-companies",
      "check-procurement",
      "open-reporting",
      "yearly-cycle",
      "reporting",
      "pledge",
      "vision",
      "mainstreaming",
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
        introduction:
          "Kommunstyrelsen, 2030, halvera resorna med bil, via klimatkontrakt",
      },
      included: { "food-actions": true, "renewable-share": true },
      createdAt: new Date("2026-11-17T12:00:00Z"),
    });

    expect(lines[0]).toBe("Klimatplan för Uppsala");
    const introduction =
      "Kommunstyrelsen, 2030, halvera resorna med bil, via klimatkontrakt";
    expect(lines).toContain(introduction);
    expect(lines.filter((line) => line.includes("Introduktion"))).toEqual([
      "Del 1 · Introduktion",
    ]);
    expect(lines).toContain("Del 1 · Utsläppsmål");
    expect(lines).toContain("Del 2 · Åtgärder");
    expect(lines).toContain("Energi och byggande");
    expect(lines).toContain("Uppföljning och revidering");
    expect(lines).toContain("Ej ifyllt");
    expect(
      lines.some((line) =>
        /Offentligt åtagande|Visionen|Klimatintegrering|Årshjulet|Redan kartlagt/.test(
          line,
        ),
      ),
    ).toBe(false);
    expect(lines.some((line) => line.startsWith("Totala utsläpp:"))).toBe(true);
    expect(lines).toContain("Klimatplan: Antagen 2022");
    expect(lines.some((line) => /konsumtionsutsläpp|biogen/i.test(line))).toBe(
      false,
    );
    expect(lines).toContain("Mat och konsumtion");
    expect(lines).not.toContain("Natur och kolsänkor");
    expect(lines).toContain("Nyckeltal Energi");
    expect(lines).not.toContain("Kvalitativa åtgärdsnyckeltal");
  });

  it("builds a docx file", async () => {
    const figures = buildClimatePlanFigures(municipality, undefined);
    const buffer = await Packer.toBuffer(
      buildClimatePlanDocument({
        municipalityName: "Uppsala",
        figures,
        answers: {},
        createdAt: new Date("2026-11-17T12:00:00Z"),
      }),
    );

    expect(buffer.subarray(0, 2).toString()).toBe("PK");
  });
});
