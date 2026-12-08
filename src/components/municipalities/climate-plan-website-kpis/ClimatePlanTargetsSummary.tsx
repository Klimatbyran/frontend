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

function TargetCard({
  label,
  value,
  found,
  detail,
  quote,
}: {
  label: string;
  value: string;
  found: boolean;
  detail?: string | null;
  quote?: string | null;
}) {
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
      {detail ? <p className="text-sm text-grey">{detail}</p> : null}
      {quote ? (
        <p className="line-clamp-2 text-xs italic text-grey" title={quote}>
          “{quote}”
        </p>
      ) : null}
    </div>
  );
}

/** Net-zero and 2030 targets plus the unique action count, at the top of the plan section. */
export function ClimatePlanTargetsSummary({
  targets,
  actionsFound,
}: {
  targets: ClimatePlanTargets | null;
  actionsFound: number;
}) {
  const { t } = useTranslation();
  const netZero = targets?.netZero ?? null;
  const by2030 = targets?.by2030 ?? null;
  const notAssessed = t(`${KPI_BASE}.targetNotAssessed`);

  const netZeroScope = netZero ? scopeKey(netZero.boundary) : null;
  const by2030Scope = by2030 ? scopeKey(by2030.boundary) : null;
  const by2030Base = by2030
    ? by2030.baseYear != null
      ? t(`${KPI_BASE}.by2030Base`, { year: by2030.baseYear })
      : t(`${KPI_BASE}.by2030BaseUnknown`)
    : null;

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
              ? t(
                  netZero.type === "CLIMATE_NEUTRAL"
                    ? `${KPI_BASE}.climateNeutralBy`
                    : `${KPI_BASE}.netZeroBy`,
                  { year: netZero.year },
                )
              : targets
                ? t(`${KPI_BASE}.netZeroNone`)
                : notAssessed
          }
          detail={netZeroScope ? t(netZeroScope) : null}
          quote={netZero?.text}
        />
        <TargetCard
          label={t(`${KPI_BASE}.by2030Label`)}
          found={by2030 != null}
          value={
            by2030
              ? t(`${KPI_BASE}.by2030Value`, {
                  percent: Math.round(by2030.reductionPercent),
                })
              : targets
                ? t(`${KPI_BASE}.by2030None`)
                : notAssessed
          }
          detail={
            by2030
              ? [by2030Base, by2030Scope ? t(by2030Scope) : null]
                  .filter(Boolean)
                  .join(" · ")
              : null
          }
          quote={by2030?.text}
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
