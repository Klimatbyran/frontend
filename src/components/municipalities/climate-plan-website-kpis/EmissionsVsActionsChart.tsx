import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import {
  emissionsVsActionsRows,
  type ClimatePlanSectorRow,
} from "@/lib/climate-plan-website-kpis";

const KPI_BASE = "municipalityDetailPage.climatePlanWebsiteKpis";

const pct = (share: number) => Math.round(share * 100);

/**
 * Diverging bars around a centre line: share of local emissions to the left,
 * share of the plan's actions to the right, sectors covered by specific
 * shifts highlighted, and how much of local emissions no sector counts.
 */
export function EmissionsVsActionsChart({
  rows: sectorRows,
  coverage,
  uncountedShare,
}: {
  rows: ClimatePlanSectorRow[];
  coverage: number | null;
  /** Work machinery + product use as a share (0–1) of local emissions. */
  uncountedShare: number | null;
}) {
  const { t } = useTranslation();
  const rows = emissionsVsActionsRows(sectorRows);
  const coveredLabels = rows
    .filter((row) => row.covered)
    .map((row) => t(row.labelKey));
  const hasActions = rows.some((row) => row.measureCount > 0);
  const scaleMax = Math.max(
    0.0001,
    ...rows.flatMap((row) => [row.emissionShare, row.actionShare]),
  );

  if (rows.length === 0) {
    return <p className="text-sm text-grey">{t(`${KPI_BASE}.chartNoData`)}</p>;
  }

  return (
    <div className="space-y-4">
      {!hasActions ? (
        <p className="text-sm leading-relaxed text-white">
          {t(`${KPI_BASE}.chartTakeawayNoActions`)}
        </p>
      ) : coverage != null ? (
        <p className="text-sm leading-relaxed text-white">
          {coveredLabels.length > 0
            ? t(`${KPI_BASE}.chartTakeaway`, {
                coverage: pct(coverage),
                sectors: coveredLabels.join(", "),
              })
            : t(`${KPI_BASE}.chartTakeawayNoneCovered`)}
        </p>
      ) : null}

      <div
        role="group"
        aria-label={t(`${KPI_BASE}.chartAria`)}
        className="space-y-2"
      >
        <div className="grid grid-cols-2 text-[11px] uppercase tracking-wide">
          <span className="pr-3 text-right text-grey">
            ← {t(`${KPI_BASE}.chartEmissionsSide`)}
          </span>
          <span className="pl-3 text-blue-3">
            {t(`${KPI_BASE}.chartActionsSide`)} →
          </span>
        </div>

        {rows.map((row) => (
          <div
            key={row.sectorId}
            className={cn(
              "rounded-md px-2 py-1.5",
              row.covered && "bg-black-1/70",
            )}
          >
            <div className="mb-1 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-xs">
              <span className={row.covered ? "text-white" : "text-grey"}>
                {t(row.labelKey)}
              </span>
              {row.covered ? (
                <span className="rounded-full border border-blue-3/40 px-1.5 py-px text-[10px] uppercase tracking-wide text-blue-3">
                  {t(`${KPI_BASE}.coveredBadge`)}
                </span>
              ) : null}
              {row.specificShiftCount ? (
                <span className="text-[11px] text-grey">
                  {t(`${KPI_BASE}.specificShifts`, {
                    count: row.specificShiftCount,
                  })}
                </span>
              ) : null}
            </div>
            <div className="grid grid-cols-2 items-center">
              <div className="flex items-center justify-end gap-2 border-r border-grey/60 pr-2">
                <span className="text-xs tabular-nums text-grey">
                  {pct(row.emissionShare)}%
                </span>
                <div
                  aria-hidden
                  className="h-3 rounded-l-sm bg-grey/50"
                  style={{ width: `${(row.emissionShare / scaleMax) * 85}%` }}
                />
              </div>
              <div className="flex items-center gap-2 pl-2">
                <div
                  aria-hidden
                  className="h-3 rounded-r-sm bg-blue-3/80"
                  style={{ width: `${(row.actionShare / scaleMax) * 85}%` }}
                />
                <span
                  className={cn(
                    "text-xs tabular-nums",
                    row.measureCount > 0 ? "text-blue-3" : "text-pink-3",
                  )}
                  title={t(`${KPI_BASE}.actionsCount`, {
                    count: row.measureCount,
                  })}
                >
                  {row.measureCount > 0
                    ? `${pct(row.actionShare)}%`
                    : t(`${KPI_BASE}.noneFound`)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {uncountedShare != null ? (
        <p className="border-t border-grey/40 pt-2 text-xs leading-relaxed text-grey">
          {t(`${KPI_BASE}.chartUncounted`, {
            percent: pct(uncountedShare),
          })}
        </p>
      ) : null}

      <p className="text-xs leading-relaxed text-grey">
        {t(`${KPI_BASE}.chartFootnote`)}
      </p>
    </div>
  );
}
