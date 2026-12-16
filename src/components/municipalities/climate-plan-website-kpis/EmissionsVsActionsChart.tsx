import { useState } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import {
  emissionsVsActionsRows,
  type ClimatePlanSectorId,
  type ClimatePlanSectorRow,
} from "@/lib/climate-plan-website-kpis";
import { SECTOR_COLORS } from "@/hooks/territories/useSectors";
import { useLanguage } from "@/components/LanguageProvider";
import { formatPercent } from "@/utils/formatting/localization";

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
 * right (full colour), a check or cross on the right for whether specific
 * shifts cover the sector, and how much of local emissions no sector counts.
 * Each row expands on click to show the counts behind it.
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
  const [expandedSector, setExpandedSector] =
    useState<ClimatePlanSectorId | null>(null);
  // The API gives each sector's share of the emissions the six sectors
  // count. Scale it to a share of all local emissions, so the numbers match
  // the sector pie chart above; the bars then add up to 100% minus the
  // uncounted work machinery and product use.
  const countedShare = uncountedShare == null ? 1 : 1 - uncountedShare;
  const rows = emissionsVsActionsRows(sectorRows).map((row) => ({
    ...row,
    emissionShare: row.emissionShare * countedShare,
  }));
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
        <div className="flex items-center gap-2 px-2">
          <div className="grid flex-1 grid-cols-2 text-[11px] uppercase tracking-wide">
            <span className="pr-3 text-right text-grey">
              ← {t(`${KPI_BASE}.chartEmissionsSide`)}
            </span>
            <span className="pl-3 text-white">
              {t(`${KPI_BASE}.chartActionsSide`)} →
            </span>
          </div>
          <span
            className="w-5 shrink-0 text-center text-[11px] uppercase tracking-wide text-grey"
            title={t(`${KPI_BASE}.coverageMarkHint`)}
          >
            {t(`${KPI_BASE}.coverageMarkHeader`)}
          </span>
        </div>

        {rows.map((row) => (
          <SectorRow
            key={row.sectorId}
            row={row}
            scaleMax={scaleMax}
            expanded={expandedSector === row.sectorId}
            onToggle={() =>
              setExpandedSector((current) =>
                current === row.sectorId ? null : row.sectorId,
              )
            }
          />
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

type ChartRow = ReturnType<typeof emissionsVsActionsRows>[number];

/** Same format as the sector pie legend (up to one decimal, localised). */
function useEmissionPercent() {
  const { currentLanguage } = useLanguage();
  return (share: number) => formatPercent(share, currentLanguage);
}

function SectorRow({
  row,
  scaleMax,
  expanded,
  onToggle,
}: {
  row: ChartRow;
  scaleMax: number;
  expanded: boolean;
  onToggle: () => void;
}) {
  const { t } = useTranslation();
  const emissionPercent = useEmissionPercent();
  const hasShiftData = row.specificShiftCount != null;
  const shiftCount = row.specificShiftCount ?? 0;
  const coverageText = !hasShiftData
    ? t(`${KPI_BASE}.coverageUnknown`)
    : row.covered
      ? t(`${KPI_BASE}.coverageDetailCovered`, { count: shiftCount })
      : t(`${KPI_BASE}.coverageDetailNotCovered`, { count: shiftCount });
  const detailsId = `coverage-details-${row.sectorId}`;

  return (
    <div className={cn("rounded-md", expanded && "bg-black-1/70")}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls={detailsId}
        title={coverageText}
        className="w-full rounded-md px-2 py-1.5 text-left transition-colors hover:bg-black-1/40 focus-visible:outline focus-visible:outline-1 focus-visible:outline-blue-3"
      >
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center justify-center gap-1 text-xs">
              <span className="text-white">{t(row.labelKey)}</span>
              <span
                aria-hidden
                className={cn(
                  "text-[10px] text-grey transition-transform",
                  expanded && "rotate-180",
                )}
              >
                ▾
              </span>
            </div>
            <div className="grid grid-cols-2 items-center">
              <div className="flex items-center justify-end gap-2 border-r border-grey/60 pr-2">
                <span className="text-xs tabular-nums text-grey">
                  {emissionPercent(row.emissionShare)}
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
                >
                  {row.measureCount > 0
                    ? `${pct(row.actionShare)}%`
                    : t(`${KPI_BASE}.noneFound`)}
                </span>
              </div>
            </div>
          </div>
          <CoverageMark covered={row.covered} known={hasShiftData} />
        </div>
      </button>

      {expanded ? (
        <dl
          id={detailsId}
          className="mx-2 mb-2 grid gap-x-3 gap-y-1 border-t border-grey/30 pt-2 text-xs sm:grid-cols-[max-content_1fr]"
        >
          <dt className="text-grey">{t(`${KPI_BASE}.chartEmissionsSide`)}</dt>
          <dd className="text-white">
            {t(`${KPI_BASE}.coverageDetailEmissions`, {
              percent: emissionPercent(row.emissionShare),
            })}
          </dd>
          <dt className="text-grey">{t(`${KPI_BASE}.chartActionsSide`)}</dt>
          <dd className="text-white">
            {row.measureCount > 0
              ? t(`${KPI_BASE}.coverageDetailActions`, {
                  count: row.measureCount,
                  percent: pct(row.actionShare),
                })
              : t(`${KPI_BASE}.noneFound`)}
          </dd>
          <dt className="text-grey">{t(`${KPI_BASE}.coverageMarkHint`)}</dt>
          <dd className="text-white">{coverageText}</dd>
        </dl>
      ) : null}
    </div>
  );
}

/** Check for a covered sector, cross for one that is not, dash without data. */
function CoverageMark({
  covered,
  known,
}: {
  covered: boolean;
  known: boolean;
}) {
  const { t } = useTranslation();
  const label = !known
    ? t(`${KPI_BASE}.coverageUnknownShort`)
    : covered
      ? t(`${KPI_BASE}.coveredBadge`)
      : t(`${KPI_BASE}.notCoveredBadge`);
  return (
    <span className="flex w-5 shrink-0 justify-center self-end pb-0.5">
      <span
        aria-hidden
        className={cn(
          "text-sm font-semibold leading-none",
          !known ? "text-grey" : covered ? "text-green-3" : "text-pink-3",
        )}
      >
        {!known ? "–" : covered ? "✓" : "✕"}
      </span>
      <span className="sr-only">{label}</span>
    </span>
  );
}
