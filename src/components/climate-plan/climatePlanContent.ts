import {
  CLIMATE_PLAN_PARTS,
  type ClimatePlanExample,
  type ClimatePlanField,
} from "./climatePlanQuestions";

type WizardStepKind =
  | "municipality"
  | "emissions"
  | "sections"
  | "fields"
  | "download";

export type WizardStep = {
  id: string;
  kicker: string;
  title: string;
  intro?: string;
  tip?: string;
  kind: WizardStepKind;
  fields: ClimatePlanField[];
  /** A single text area grows to fill the step. */
  grow?: boolean;
  /** Only shown, and exported, when the user picks it as a tillval. */
  optional?: boolean;
  example?: ClimatePlanExample;
};

function fieldStep(
  kicker: string,
  title: string,
  intro: string | undefined,
  tip: string | undefined,
  fields: ClimatePlanField[],
  { grow, example }: { grow?: boolean; example?: ClimatePlanExample } = {},
): WizardStep {
  return {
    id: fields[0].id,
    kicker,
    title,
    intro,
    tip,
    kind: "fields",
    fields,
    grow,
    optional: fields.every((field) => field.optional),
    example,
  };
}

function pushFieldSteps(
  steps: WizardStep[],
  kicker: string,
  title: string,
  intro: string | undefined,
  sectionTip: string | undefined,
  fields: ClimatePlanField[],
  example: ClimatePlanExample | undefined,
) {
  const textAreas = fields.filter((field) => field.kind === "textarea");
  const inputs = fields.filter((field) => field.kind === "input");
  const checks = fields.filter((field) => field.kind === "checkbox");

  if (inputs.length > 0) {
    const single = inputs.length === 1;
    steps.push(
      fieldStep(
        kicker,
        single ? inputs[0].label : title,
        single ? inputs[0].hint : intro,
        sectionTip,
        inputs,
        { example },
      ),
    );
  }

  for (const field of textAreas) {
    steps.push(
      fieldStep(
        kicker,
        field.label,
        field.hint,
        sectionTip ?? field.tip,
        [field],
        { grow: true, example: field.example },
      ),
    );
  }

  if (checks.length > 0) {
    steps.push(
      fieldStep(kicker, title, intro, sectionTip, checks, { example }),
    );
  }
}

/** Field steps in thematic order, as in the Word file. Tillval are marked `optional`. */
function buildFieldSteps(): WizardStep[] {
  const steps: WizardStep[] = [];

  for (const part of CLIMATE_PLAN_PARTS) {
    for (const section of part.sections) {
      const kicker = `${part.kicker} · ${section.title}`;
      if (section.fields && section.singleStep) {
        steps.push(
          fieldStep(
            kicker,
            section.title,
            section.intro,
            section.tip,
            section.fields,
            { example: section.example },
          ),
        );
      } else if (section.fields) {
        pushFieldSteps(
          steps,
          kicker,
          section.title,
          section.intro,
          section.tip,
          section.fields,
          section.example,
        );
      }
      section.groups?.forEach((group, index) => {
        pushFieldSteps(
          steps,
          kicker,
          group.title,
          index === 0 ? section.intro : undefined,
          section.tip,
          group.fields,
          group.example,
        );
      });
    }
  }

  return steps;
}

export const CLIMATE_PLAN_STEPS = buildFieldSteps();

export const OPTIONAL_STEPS = CLIMATE_PLAN_STEPS.filter(
  (step) => step.optional,
);

const CORE_STEPS = CLIMATE_PLAN_STEPS.filter((step) => !step.optional);

const MUNICIPALITY_STEP: WizardStep = {
  id: "municipality",
  kicker: "Start",
  title: "Välj kommun",
  intro: "Utsläpp och nyckeltal hämtas från Klimatkollen.",
  kind: "municipality",
  fields: [],
};

const EMISSIONS_STEP: WizardStep = {
  id: "emissions",
  kicker: "Nuläge",
  title: "Utsläpp i kommunen",
  intro: "Fylls i automatiskt från Klimatkollen.",
  kind: "emissions",
  fields: [],
};

export const PICKER_STEP: WizardStep = {
  id: "sections",
  kicker: "Tillval",
  title: "Välj tillval",
  intro:
    "Kärnan i planen är klar. Välj tillval att lägga till. De fylls i härnäst och hamnar under sin del i Word-filen.",
  kind: "sections",
  fields: [],
};

const DOWNLOAD_STEP: WizardStep = {
  id: "download",
  kicker: "Klar",
  title: "Ladda ner klimatplanen",
  intro: "Word-filen fylls med kommunens siffror och dina svar.",
  kind: "download",
  fields: [],
};

/** Core steps and picked tillval in thematic order, as in the Word file. */
export function includedClimatePlanSteps(
  included: Record<string, boolean>,
): WizardStep[] {
  return CLIMATE_PLAN_STEPS.filter(
    (step) => !step.optional || included[step.id],
  );
}

/** Wizard order: core steps and the tillval picker first, then the picked tillval, then download. */
export function climatePlanWizardSteps(
  included: Record<string, boolean>,
): WizardStep[] {
  const picked = OPTIONAL_STEPS.filter((step) => included[step.id]).map(
    (step) => ({ ...step, kicker: `Tillval · ${stepSectionName(step)}` }),
  );
  return [
    MUNICIPALITY_STEP,
    EMISSIONS_STEP,
    ...CORE_STEPS,
    PICKER_STEP,
    ...picked,
    DOWNLOAD_STEP,
  ];
}

/**
 * Share of the wizard done at `index`, from 0 to 1. Picked tillval share the
 * segment between the picker and download, so picking them never moves the
 * bar backwards.
 */
export function climatePlanWizardProgress(
  steps: WizardStep[],
  index: number,
): number {
  const picker = steps.findIndex((step) => step.kind === "sections");
  const picked = steps.filter((step) => step.optional).length;
  const segments = steps.length - picked;
  if (segments === 0) return 0;
  if (picker === -1 || index <= picker) return (index + 1) / segments;
  const intoTillval = Math.min(index - picker, picked + 1) / (picked + 1);
  return (picker + 1 + intoTillval) / segments;
}

/** Section name from the kicker, such as "Åtgärdspaket" from "Del 2 · Åtgärdspaket". */
export function stepSectionName(step: WizardStep): string {
  return step.kicker.split(" · ").at(-1) ?? step.kicker;
}

export function initialAnswers(): Record<string, string> {
  const answers: Record<string, string> = {};
  for (const step of CLIMATE_PLAN_STEPS) {
    for (const field of step.fields) {
      if (field.kind !== "checkbox") answers[field.id] = "";
    }
  }
  return answers;
}
