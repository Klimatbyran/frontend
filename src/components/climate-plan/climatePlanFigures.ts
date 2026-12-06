import type { SectorEmissionsByYear } from "@/types/emissions";
import { climatePlanStatusLabel } from "@/lib/climatePlanStatus";
import { getTranslation } from "@/seo/routes/translation";
import { getProcurementRequirementsText } from "@/utils/municipality/procurement";
import {
  formatEmissionsAbsolute,
  formatPercentChange,
} from "@/utils/formatting/localization";

export type ClimatePlanMunicipality = {
  name: string;
  historicalEmissionChangePercent: number;
  electricCarChangePercent: number;
  climatePlanYear: number | null;
  /** When set without a year, KPI text is “plan without year”, not missing. */
  climatePlanLink?: string | null;
  bicycleMetrePerCapita: number;
  electricVehiclePerChargePoints: number | null;
  procurementScore: number;
  emissions: ({ year: string | number; value: number } | null)[];
};

export type ClimatePlanStat = {
  label: string;
  value: string;
  unit?: string;
  caption?: string;
  valueClassName?: string;
};

export type ClimatePlanSectorShare = {
  label: string;
  share: number;
  color: string;
};

export type ClimatePlanFigures = {
  stats: ClimatePlanStat[];
  sectors: ClimatePlanSectorShare[];
  /** Key figures Klimatkollen already has, so the form does not ask for them. */
  knownFacts: ClimatePlanStat[];
};

/** Industri, Transporter and Produktanvändning sit in separate color families so they stay apart in the bar. */
const SECTOR_PRESENTATION: Record<string, { label: string; color: string }> = {
  Transporter: { label: "Transporter", color: "var(--orange-3)" },
  "Utrikes transporter": {
    label: "Utrikes transporter",
    color: "var(--orange-1)",
  },
  "Industri (energi + processer)": {
    label: "Industri",
    color: "var(--blue-3)",
  },
  "El och fjärrvärme": { label: "El och fjärrvärme", color: "var(--blue-1)" },
  Arbetsmaskiner: { label: "Arbetsmaskiner", color: "var(--blue-4)" },
  "Produktanvändning (inkl. lösningsmedel)": {
    label: "Produktanvändning",
    color: "var(--green-2)",
  },
  Jordbruk: { label: "Jordbruk", color: "var(--green-4)" },
  "Avfall (inkl.avlopp)": { label: "Avfall", color: "var(--pink-2)" },
  "Egen uppvärmning av bostäder och lokaler": {
    label: "Uppvärmning av byggnader",
    color: "var(--pink-4)",
  },
};

/** The plan is written in Swedish whatever the site language. */
const swedish = (key: string) => getTranslation(key, "sv");

function latestEmission(emissions: ClimatePlanMunicipality["emissions"]) {
  const points = emissions.filter(
    (point): point is { year: string | number; value: number } =>
      point != null && Number.isFinite(point.value),
  );
  points.sort((a, b) => Number(a.year) - Number(b.year));
  return points.at(-1) ?? null;
}

function signedNumber(value: number): string {
  return new Intl.NumberFormat("sv-SE", {
    maximumFractionDigits: 1,
    signDisplay: "exceptZero",
  }).format(value);
}

function oneDecimal(value: number): string {
  return new Intl.NumberFormat("sv-SE", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  }).format(value);
}

function latestSectorYear(
  sectorsByYear: SectorEmissionsByYear | undefined,
): number | null {
  if (!sectorsByYear || typeof sectorsByYear !== "object") return null;
  const years = Object.keys(sectorsByYear)
    .map(Number)
    .filter((year) => Number.isFinite(year))
    .sort((a, b) => b - a);
  return years[0] ?? null;
}

function sectorShares(
  sectorsByYear: SectorEmissionsByYear | undefined,
  year: number | null,
): ClimatePlanSectorShare[] {
  if (!sectorsByYear || year == null) return [];
  // Biogenic emissions are out of scope for the plan, even if the API adds them as a sector.
  const entries = Object.entries(sectorsByYear[String(year)] ?? {}).filter(
    ([name, value]) =>
      !/biogen/i.test(name) && Number.isFinite(value) && value > 0,
  );
  const total = entries.reduce((sum, [, value]) => sum + value, 0);
  if (total <= 0) return [];

  const shares = entries
    .map(([name, value]) => {
      const presentation = SECTOR_PRESENTATION[name];
      return {
        label: presentation?.label ?? name,
        color: presentation?.color ?? "var(--grey)",
        share: Math.round((value / total) * 100),
      };
    })
    .sort((a, b) => b.share - a.share);

  const drift = shares.reduce((sum, sector) => sum + sector.share, 0) - 100;
  if (shares[0] && drift !== 0) {
    shares[0] = { ...shares[0], share: shares[0].share - drift };
  }
  return shares.filter((sector) => sector.share > 0);
}

export function buildClimatePlanFigures(
  municipality: ClimatePlanMunicipality,
  sectorsByYear: SectorEmissionsByYear | undefined,
): ClimatePlanFigures {
  const latest = latestEmission(municipality.emissions);
  const parsedYear = latest ? Number(latest.year) : NaN;
  const year = Number.isFinite(parsedYear) ? parsedYear : null;
  const increased = municipality.historicalEmissionChangePercent > 0;

  const stats: ClimatePlanStat[] = [
    {
      label: "Totala utsläpp",
      value: latest ? formatEmissionsAbsolute(latest.value, "sv") : "–",
      unit: "tCO₂e",
      caption: year ? `${year}, inom kommungränsen` : "Inom kommungränsen",
    },
    {
      label: "Förändring",
      value: formatPercentChange(
        municipality.historicalEmissionChangePercent,
        "sv",
      ),
      caption: "sedan 2015",
      valueClassName: increased ? "text-pink-3" : "text-orange-2",
    },
  ];

  const sectorYear = latestSectorYear(sectorsByYear);
  const sectors = sectorShares(sectorsByYear, sectorYear);
  const transport = sectors.find((sector) => sector.label === "Transporter");

  const knownFacts: ClimatePlanStat[] = [
    ...(transport
      ? [
          {
            label: "Transporternas andel av utsläppen",
            value: String(transport.share),
            unit: "%",
            caption: `${sectorYear}, exklusive utrikes transporter`,
          },
        ]
      : []),
    {
      label: "Ökning av andel elbilar",
      value: signedNumber(municipality.electricCarChangePercent),
      unit: "%",
      caption: "Per år, bland nyregistrerade bilar",
    },
    {
      label: "Elbilar per laddpunkt",
      value:
        municipality.electricVehiclePerChargePoints == null
          ? swedish("municipalityDetailPage.noChargePoints")
          : oneDecimal(municipality.electricVehiclePerChargePoints),
    },
    {
      label: "Cykelväg per invånare",
      value: oneDecimal(municipality.bicycleMetrePerCapita),
      unit: "m",
    },
    {
      label: "Klimatplan",
      value: climatePlanStatusLabel({
        year: municipality.climatePlanYear,
        link: municipality.climatePlanLink,
        adopted: (year) => `Antagen ${year}`,
        noYear: "Plan utan angivet år",
        missing: "Saknar klimatplan",
      }),
    },
    {
      label: "Klimatkrav i upphandlingar",
      value: getProcurementRequirementsText(
        municipality.procurementScore,
        swedish,
      ),
    },
  ];

  return { stats, sectors, knownFacts };
}
