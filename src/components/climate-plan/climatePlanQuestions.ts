export type ClimatePlanExample = {
  text: string;
  municipality: string;
};

export type ClimatePlanField = {
  id: string;
  label: string;
  hint?: string;
  tip?: string;
  kind: "input" | "textarea";
  unit?: string;
  placeholder?: string;
  /** Only shown, and exported, when the user picks it as a tillval. */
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
  /** Shown on the section's shared steps: single-step sections and inputs. */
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

export const CLIMATE_PLAN_PARTS: ClimatePlanPart[] = [
  {
    kicker: "Del 1",
    sections: [
      {
        title: "Introduktion",
        fields: [
          textArea(
            "introduction",
            "Introduktion",
            "Övergripande text om exempelvis syfte med planen, långsiktig vision och löfte till medborgarna",
            PLACEHOLDER_EXAMPLE,
          ),
        ],
      },
      {
        title: "Utsläppsmål",
        example: PLACEHOLDER_EXAMPLE,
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
        title: "Åtgärder",
        fields: [
          withSpecificityTip(
            textArea(
              "transport-actions",
              "Transporter och mobilitet",
              "Gång och cykel, kollektivtrafik, laddinfrastruktur med mera",
              PLACEHOLDER_EXAMPLE,
            ),
          ),
          withSpecificityTip(
            textArea(
              "energy-actions",
              "Energi och byggande",
              "Egna lokaler, energiproduktion, nybyggnation med mera",
              PLACEHOLDER_EXAMPLE,
            ),
          ),
          optional(
            withSpecificityTip(
              textArea(
                "food-actions",
                "Mat och konsumtion",
                "Matsvinn, klimatsmart mat i offentliga kök, återbruk och delning.",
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
            "collaboration",
            "Samverkan och medborgarengagemang",
            "Dialog med näringsliv, organisationer och invånare",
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
            "Uppföljning och revidering",
            "Hur mål och åtgärder följs upp, när och hur förvaltning, beslutsfattare och invånare involveras och hur revideringar sker",
            PLACEHOLDER_EXAMPLE,
          ),
        ],
      },
      {
        title: "Egna nyckeltal",
        intro: "Här kompletteras nulägesbilden med fler nyckeltal",
        groups: [
          {
            title: "Nyckeltal Energi",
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
                  "Andel miljöbilar, fossilfria tjänsteresor med mera",
                ),
              ),
            ],
          },
        ],
      },
    ],
  },
];
