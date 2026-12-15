import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import {
  emissionsVsActionsRows,
  type ClimatePlanSectorId,
  type ClimatePlanSectorRow,
} from "@/lib/climate-plan-website-kpis";
import { SECTOR_COLORS } from "@/hooks/territories/useSectors";

const KPI_BASE = "municipalityDetailPage.climatePlanWebsiteKpis";

const pct = (share: number) => Math.round(share * 100);

/**
 * Same colours as the sector pie and line charts above: each plan sector
 * takes the colour of the SMHI sector its emissions come from.
 */
export const CLIMATE_PLAN_SECTOR_COLORS: Record<ClimatePlanSectorId, string> = {
  transport: SECTOR_COLORS.transport,
  industry: SECTOR_COLORS.industry,
  afolu: SECTOR_COLORS.agriculture,
  buildings: SECTOR_COLORS.ownHeating,
  energy: SECTOR_COLORS.electricityAndHeating,
  waste: SECTOR_COLORS.waste,
};

/** Emissions bars are a faded version of the sector colour, action bars full. */
const EMISSIONS_BAR_OPACITY = 0.4;

function sectorColor(sectorId: ClimatePlanSectorId): string {
  return CLIMATE_PLAN_SECTOR_COLORS[sectorId] ?? "var(--grey)";
}

/**
 * Diverging bars around a centre line in each sector's colour: share of
 * local emissions to the left (faded), share of the plan's actions to the
 * right (full colour), sectors covered by specific shifts highlighted, and
 * how much of local emissions no sector counts.
 */
export function EmissionsVsActionsChart({
  rows: sectorRows,
  uncountedShare,
}: {
  rows: ClimatePlanSectorRow[];
  /** Work machinery + product use as a share (0–1) of local emissions. */
  uncountedShare: number | null;
}) {
  const { t } = useTranslation();
  const rows = emissionsVsActionsRows(sectorRows);
  const scaleMax = Math.max(
    0.0001,
    ...rows.flatMap((row) => [row.emissionShare, row.actionShare]),
  );

  if (rows.length === 0) {
    return <p className="text-sm text-grey">{t(`${KPI_BASE}.chartNoData`)}</p>;
  }

  return (
    <div className="space-y-4">
      <div
        role="group"
        aria-label={t(`${KPI_BASE}.chartAria`)}
        className="space-y-2"
      >
        <div className="grid grid-cols-2 text-[11px] uppercase tracking-wide">
          <span className="pr-3 text-right text-grey">
            ← {t(`${KPI_BASE}.chartEmissionsSide`)}
          </span>
          <span className="pl-3 text-white">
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
                  className="h-3 rounded-l-sm"
                  style={{
                    width: `${(row.emissionShare / scaleMax) * 85}%`,
                    backgroundColor: sectorColor(row.sectorId),
                    opacity: EMISSIONS_BAR_OPACITY,
                  }}
                />
              </div>
              <div className="flex items-center gap-2 pl-2">
                <div
                  aria-hidden
                  className="h-3 rounded-r-sm"
                  style={{
                    width: `${(row.actionShare / scaleMax) * 85}%`,
                    backgroundColor: sectorColor(row.sectorId),
                  }}
                />
                <span
                  className={cn(
                    "text-xs tabular-nums",
                    row.measureCount > 0 ? "text-white" : "text-pink-3",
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
    </div>
  );
}
