export type ClimatePlanExample = {
  text: string;
  municipality: string;
};

export type ClimatePlanField = {
  id: string;
  label: string;
  hint?: string;
  /** Shown when this answer is scored on how specific it is. */
  tip?: string;
  kind: "input" | "textarea" | "checkbox";
  unit?: string;
  placeholder?: string;
  /** Left out of the plan unless the user ticks it in. */
  optional?: boolean;
  /** What a municipality wrote here. Used when the field is its own step. */
  example?: ClimatePlanExample;
};

type FieldGroup = {
  title: string;
  example?: ClimatePlanExample;
  fields: ClimatePlanField[];
};

type ClimatePlanSection = {
  title: string;
  intro?: string;
  /** Shown on every step in the section. */
  tip?: string;
  /** All fields share one step instead of one step per text area. */
  singleStep?: boolean;
  /** Shown on the section's shared steps: single-step sections, inputs and checkboxes. */
  example?: ClimatePlanExample;
  fields?: ClimatePlanField[];
  groups?: FieldGroup[];
};

type ClimatePlanPart = {
  kicker: string;
  sections: ClimatePlanSection[];
};

/** Swap per section for a real quote from a municipality's climate plan. */
const PLACEHOLDER_EXAMPLE: ClimatePlanExample = {
  text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore.",
  municipality: "Exempel kommun",
};

const SPECIFICITY_TIP = "Ange vem som ansvarar, när, vad och hur.";

const withSpecificityTip = (field: ClimatePlanField): ClimatePlanField => ({
  ...field,
  tip: SPECIFICITY_TIP,
});

const optional = (field: ClimatePlanField): ClimatePlanField => ({
  ...field,
  optional: true,
});

const emptyInput = (
  id: string,
  label: string,
  unit?: string,
  hint?: string,
): ClimatePlanField => ({
  id,
  label,
  kind: "input",
  unit,
  hint,
  placeholder: "Fylls i av kommunen",
});

const textArea = (
  id: string,
  label: string,
  hint: string,
  example?: ClimatePlanExample,
): ClimatePlanField => ({
  id,
  label,
  kind: "textarea",
  hint,
  example,
  placeholder: "Fylls i av kommunen",
});

const check = (id: string, label: string, hint: string): ClimatePlanField => ({
  id,
  label,
  kind: "checkbox",
  hint,
});

const CLIMATE_PLAN_PARTS: ClimatePlanPart[] = [
  {
    kicker: "Del 1",
    sections: [
      {
        title: "Politiskt löfte och vision",
        fields: [
          withSpecificityTip(
            textArea(
              "pledge",
              "Offentligt åtagande",
              "Ledningens löfte om klimatåtgärder i linje med 1,5-gradersmålet.",
              PLACEHOLDER_EXAMPLE,
            ),
          ),
          textArea(
            "vision",
            "Visionen",
            "Hur kommunen ser ut som klimatneutral, och vad det betyder för invånarna.",
            PLACEHOLDER_EXAMPLE,
          ),
        ],
      },
      {
        title: "Målsättningar",
        example: PLACEHOLDER_EXAMPLE,
        tip: `Gäller alla mål: ${SPECIFICITY_TIP.toLowerCase()}`,
        singleStep: true,
        fields: [
          {
            ...emptyInput("net-zero-year", "År för nettonoll"),
            placeholder: "till exempel 2030",
          },
          textArea("milestones", "Etappmål", "Delmål på vägen mot nettonoll."),
        ],
      },
    ],
  },
  {
    kicker: "Del 2",
    sections: [
      {
        title: "Åtgärdspaket",
        fields: [
          withSpecificityTip(
            textArea(
              "transport-actions",
              "Transporter och mobilitet",
              "Cykel och gång, kollektivtrafik och laddinfrastruktur.",
              PLACEHOLDER_EXAMPLE,
            ),
          ),
          withSpecificityTip(
            textArea(
              "energy-actions",
              "Energi och bebyggelse",
              "Egna lokaler, lokal förnybar energi och klimatkrav vid nybyggnation.",
              PLACEHOLDER_EXAMPLE,
            ),
          ),
          optional(
            withSpecificityTip(
              textArea(
                "food-actions",
                "Mat och konsumtion",
                "Matsvinn, klimatsmart mat i skola och omsorg, återbruk och delning.",
                PLACEHOLDER_EXAMPLE,
              ),
            ),
          ),
          optional(
            withSpecificityTip(
              textArea(
                "nature-actions",
                "Natur och kolsänkor",
                "Träd, grönområden och biokol som binder koldioxid.",
                PLACEHOLDER_EXAMPLE,
              ),
            ),
          ),
        ],
      },
      {
        title: "Finansiering",
        fields: [
          textArea(
            "investment-plan",
            "Klimatinvesteringsplan",
            "Vad omställningen kostar och var pengarna kommer ifrån.",
            PLACEHOLDER_EXAMPLE,
          ),
          optional(
            textArea(
              "green-procurement",
              "Hållbara inköp",
              "Hur upphandlingen används för att ställa klimatkrav.",
              PLACEHOLDER_EXAMPLE,
            ),
          ),
        ],
      },
      {
        title: "Styrning och samverkan",
        fields: [
          textArea(
            "mainstreaming",
            "Klimatintegrering",
            "Klimat i besluten i alla förvaltningar.",
            PLACEHOLDER_EXAMPLE,
          ),
          textArea(
            "collaboration",
            "Samverkan och medborgarengagemang",
            "Klimatkontrakt med näringslivet och dialog med invånarna.",
            PLACEHOLDER_EXAMPLE,
          ),
        ],
      },
    ],
  },
  {
    kicker: "Del 3",
    sections: [
      {
        title: "Uppföljning",
        fields: [
          textArea(
            "follow-up",
            "Årshjulet och återrapportering",
            "Hur målen följs upp varje år, hur resultaten når fullmäktige och invånarna, och hur planen justeras när en åtgärd inte fungerar.",
            PLACEHOLDER_EXAMPLE,
          ),
        ],
      },
      {
        title: "Egna nyckeltal",
        intro: "Klimatkollens siffror finns redan med under Nuläge.",
        groups: [
          {
            title: "Energi och uppvärmning",
            example: PLACEHOLDER_EXAMPLE,
            fields: [
              emptyInput(
                "renewable-share",
                "Självförsörjningsgrad av lokal förnybar el",
                "%",
              ),
              emptyInput(
                "district-heating",
                "Klimatpåverkan från fjärrvärmen",
                "g CO₂e/kWh",
              ),
              emptyInput("solar", "Elproduktion från solceller", "MWh/år"),
              emptyInput("wind", "Elproduktion från vindkraft", "MWh/år"),
            ].map(optional),
          },
          {
            title: "Kommunens egna fordon",
            example: PLACEHOLDER_EXAMPLE,
            fields: [
              optional(
                emptyInput(
                  "municipal-fleet",
                  "Kommunorganisationens egna fordon",
                  undefined,
                  "Andel miljöbilar och tjänsteresor.",
                ),
              ),
            ],
          },
          {
            title: "Mat och avfall",
            example: PLACEHOLDER_EXAMPLE,
            fields: [
              emptyInput(
                "food-emissions",
                "Matens klimatpåverkan",
                undefined,
                "Per serverad portion eller kg inköpt livsmedel.",
              ),
              emptyInput(
                "food-waste",
                "Matsvinn",
                undefined,
                "Uppmätt svinn i skolor och äldreomsorg.",
              ),
              emptyInput(
                "recycling",
                "Materialåtervinning",
                "%",
                "Andel hushållsavfall som samlas in för återvinning.",
              ),
            ].map(optional),
          },
        ],
      },
      {
        title: "Kvalitativa åtgärdsnyckeltal",
        example: PLACEHOLDER_EXAMPLE,
        intro: "Finns processerna på plats för att driva omställningen?",
        fields: [
          check(
            "check-companies",
            "Bolagsstyrning",
            "Krav på klimatneutralitet i ägardirektiven till kommunala bolag?",
          ),
          check(
            "check-construction",
            "Byggande",
            "Krav på livscykelanalys och energieffektivisering vid nybyggnation?",
          ),
          check(
            "check-finance",
            "Finans",
            "Är pensionskapital och aktier fossilfria?",
          ),
          check(
            "check-procurement",
            "Upphandling",
            "Klimatkrav vid inköp av IT, möbler, entreprenader och transporter?",
          ),
        ],
      },
    ],
  },
];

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

const INPUTS_PER_STEP = 4;

function chunkFields(
  fields: ClimatePlanField[],
  size: number,
): ClimatePlanField[][] {
  const chunks: ClimatePlanField[][] = [];
  for (let index = 0; index < fields.length; index += size) {
    chunks.push(fields.slice(index, index + size));
  }
  return chunks;
}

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

  for (const [index, group] of chunkFields(inputs, INPUTS_PER_STEP).entries()) {
    const single = group.length === 1;
    steps.push(
      fieldStep(
        kicker,
        single
          ? group[0].label
          : index === 0
            ? title
            : `${title}, fortsättning`,
        single ? group[0].hint : index === 0 ? intro : undefined,
        sectionTip,
        group,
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
