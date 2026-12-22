import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import type { ClimatePlanTargets } from "@/lib/climate-plan-website-kpis";

type Boundary = NonNullable<ClimatePlanTargets["netZero"]>["boundary"];

const KPI_BASE = "municipalityDetailPage.climatePlanWebsiteKpis";

function scopeKey(boundary: Boundary): string | null {
  if (boundary === "MUNICIPAL_ORGANISATION")
    return `${KPI_BASE}.scopeOrganisation`;
  if (boundary === "CONSUMPTION") return `${KPI_BASE}.scopeConsumption`;
  return null;
}

type NetZeroTarget = NonNullable<ClimatePlanTargets["netZero"]>;
type Target2030 = NonNullable<ClimatePlanTargets["by2030"]>;
type TFunction = ReturnType<typeof useTranslation>["t"];

function netZeroValue(t: TFunction, target: NetZeroTarget): string {
  return t(
    target.type === "CLIMATE_NEUTRAL"
      ? `${KPI_BASE}.climateNeutralBy`
      : `${KPI_BASE}.netZeroBy`,
    { year: target.year },
  );
}

function netZeroDetail(t: TFunction, target: NetZeroTarget): string | null {
  const scope = scopeKey(target.boundary);
  return scope ? t(scope) : null;
}

function target2030Value(t: TFunction, target: Target2030): string {
  return t(`${KPI_BASE}.by2030Value`, {
    percent: Math.round(target.reductionPercent),
  });
}

function target2030Detail(t: TFunction, target: Target2030): string {
  const scope = scopeKey(target.boundary);
  return [
    target.baseYear != null
      ? t(`${KPI_BASE}.by2030Base`, { year: target.baseYear })
      : t(`${KPI_BASE}.by2030BaseUnknown`),
    scope ? t(scope) : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

type SecondaryTarget = { value: string; detail: string | null; quote: string };

function TargetCard({
  label,
  value,
  found,
  detail,
  quote,
  enabling = false,
  alsoEnabling,
}: {
  label: string;
  value: string;
  found: boolean;
  detail?: string | null;
  quote?: string | null;
  /** The lead target only promises to create the conditions for the result. */
  enabling?: boolean;
  /** An enabling target shown under the direct one. */
  alsoEnabling?: SecondaryTarget | null;
}) {
  const { t } = useTranslation();
  return (
    <div className="flex min-w-0 flex-col gap-1.5 rounded-level-2 bg-black-2 px-4 py-4 sm:px-5">
      <p className="text-xs uppercase tracking-wide text-grey">{label}</p>
      <p
        className={cn(
          "text-2xl font-medium sm:text-3xl",
          found ? "text-blue-3" : "text-grey",
        )}
      >
        {value}
      </p>
      {enabling ? (
        <p className="text-sm text-grey">
          <span className="mr-1.5 rounded-full border border-orange-2/40 bg-orange-2/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-orange-2">
            {t(`${KPI_BASE}.enablingTag`)}
          </span>
          {t(`${KPI_BASE}.enablingHint`)}
        </p>
      ) : null}
      {detail ? <p className="text-sm text-grey">{detail}</p> : null}
      {quote ? (
        <p className="line-clamp-2 text-xs italic text-grey" title={quote}>
          “{quote}”
        </p>
      ) : null}
      {alsoEnabling ? (
        <div className="mt-1 flex flex-col gap-1 border-t border-black-1 pt-2">
          <p className="text-sm text-grey">
            <span className="text-white">{t(`${KPI_BASE}.alsoEnabling`)} </span>
            {alsoEnabling.value}
            {alsoEnabling.detail ? ` · ${alsoEnabling.detail}` : ""}
          </p>
          <p
            className="line-clamp-2 text-xs italic text-grey"
            title={alsoEnabling.quote}
          >
            “{alsoEnabling.quote}”
          </p>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Net-zero and 2030 targets plus the unique action count, at the top of the plan section.
 * Direct targets lead; an enabling target is shown under it, or tagged when it is the only one.
 */
export function ClimatePlanTargetsSummary({
  targets,
  actionsFound,
}: {
  targets: ClimatePlanTargets | null;
  actionsFound: number;
}) {
  const { t } = useTranslation();
  const netZero = targets?.netZero ?? targets?.netZeroEnabling ?? null;
  const netZeroAlso = targets?.netZero ? targets.netZeroEnabling : null;
  const by2030 = targets?.by2030 ?? targets?.by2030Enabling ?? null;
  const by2030Also = targets?.by2030 ? targets.by2030Enabling : null;
  const notAssessed = t(`${KPI_BASE}.targetNotAssessed`);

  return (
    <section aria-label={t(`${KPI_BASE}.targetsTitle`)}>
      <h3 className="mb-3 text-lg font-medium text-white">
        {t(`${KPI_BASE}.targetsTitle`)}
      </h3>
      <div className="grid gap-3 sm:grid-cols-3">
        <TargetCard
          label={t(`${KPI_BASE}.netZeroLabel`)}
          found={netZero != null}
          value={
            netZero
              ? netZeroValue(t, netZero)
              : targets
                ? t(`${KPI_BASE}.netZeroNone`)
                : notAssessed
          }
          detail={netZero ? netZeroDetail(t, netZero) : null}
          quote={netZero?.text}
          enabling={netZero?.enabling}
          alsoEnabling={
            netZeroAlso
              ? {
                  value: netZeroValue(t, netZeroAlso),
                  detail: netZeroDetail(t, netZeroAlso),
                  quote: netZeroAlso.text,
                }
              : null
          }
        />
        <TargetCard
          label={t(`${KPI_BASE}.by2030Label`)}
          found={by2030 != null}
          value={
            by2030
              ? target2030Value(t, by2030)
              : targets
                ? t(`${KPI_BASE}.by2030None`)
                : notAssessed
          }
          detail={by2030 ? target2030Detail(t, by2030) : null}
          quote={by2030?.text}
          enabling={by2030?.enabling}
          alsoEnabling={
            by2030Also
              ? {
                  value: target2030Value(t, by2030Also),
                  detail: target2030Detail(t, by2030Also),
                  quote: by2030Also.text,
                }
              : null
          }
        />
        <div className="flex min-w-0 flex-col gap-1.5 rounded-level-2 bg-black-2 px-4 py-4 sm:px-5">
          <p className="text-xs uppercase tracking-wide text-grey">
            {t(`${KPI_BASE}.actionsFoundTitle`)}
          </p>
          <p className="text-2xl font-medium tabular-nums text-orange-2 sm:text-3xl">
            {actionsFound}
          </p>
          <p className="text-sm text-grey">
            {t(`${KPI_BASE}.actionsFoundLead`)}
          </p>
        </div>
      </div>
    </section>
  );
}
