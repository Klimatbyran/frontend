import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { Check, ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  emissionsVsActionsRows,
  type ClimatePlanSectorId,
  type ClimatePlanSectorRow,
  type EmissionsVsActionsRow,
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

/** Bars on the left, check / cross column on the right. */
const ROW_GRID = "grid grid-cols-[minmax(0,1fr)_1.5rem] items-center gap-2";

function SectorRow({
  row,
  scaleMax,
  open,
  onToggle,
}: {
  row: EmissionsVsActionsRow;
  scaleMax: number;
  open: boolean;
  onToggle: () => void;
}) {
  const { t } = useTranslation();
  const detailsId = useId();
  const color = sectorColor(row.sectorId);
  const status = row.covered
    ? t(`${KPI_BASE}.coveredBadge`)
    : t(`${KPI_BASE}.notCoveredBadge`);

  return (
    <div
      className={cn(
        "rounded-md transition-colors",
        open ? "bg-black-1/70" : "hover:bg-black-1/40",
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={detailsId}
        className={cn(
          ROW_GRID,
          "group w-full rounded-md px-2 py-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-3",
        )}
      >
        <span className="block">
          <span className="mb-1 flex items-center justify-center gap-1 text-xs text-white">
            {t(row.labelKey)}
            <ChevronDown
              aria-hidden
              className={cn(
                "h-3 w-3 text-grey transition-transform",
                open
                  ? "rotate-180 opacity-100"
                  : "opacity-40 group-hover:opacity-100 group-focus-visible:opacity-100",
              )}
            />
          </span>
          <span className="grid grid-cols-2 items-center">
            <span className="flex items-center justify-end gap-2 border-r border-grey/60 pr-2">
              <span className="text-xs tabular-nums text-grey">
                {pct(row.emissionShare)}%
              </span>
              <span
                aria-hidden
                className="block h-3 rounded-l-sm"
                style={{
                  width: `${(row.emissionShare / scaleMax) * 85}%`,
                  backgroundColor: color,
                  opacity: EMISSIONS_BAR_OPACITY,
                }}
              />
            </span>
            <span className="flex items-center gap-2 pl-2">
              <span
                aria-hidden
                className="block h-3 rounded-r-sm"
                style={{
                  width: `${(row.actionShare / scaleMax) * 85}%`,
                  backgroundColor: color,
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
            </span>
          </span>
        </span>
        <span className="flex justify-center" title={status}>
          {row.covered ? (
            <Check aria-hidden className="h-4 w-4 text-blue-3" />
          ) : (
            <X aria-hidden className="h-4 w-4 text-grey" />
          )}
          <span className="sr-only">{status}</span>
        </span>
      </button>

      {open ? (
        <dl
          id={detailsId}
          className="space-y-1 border-t border-grey/30 px-3 pb-2.5 pt-2 text-xs leading-relaxed"
        >
          <div className="flex flex-wrap gap-x-1.5">
            <dt className="sr-only">{t(`${KPI_BASE}.coveredColumn`)}</dt>
            <dd className={row.covered ? "text-blue-3" : "text-white"}>
              {status}
            </dd>
            <dd className="text-grey before:mr-1.5 before:content-['·']">
              {row.specificShiftCount
                ? t(`${KPI_BASE}.specificShifts`, {
                    count: row.specificShiftCount,
                  })
                : t(`${KPI_BASE}.noSpecificShifts`)}
            </dd>
          </div>
          <div className="flex flex-wrap gap-x-1.5">
            <dt className="text-grey">
              {t(`${KPI_BASE}.chartEmissionsSide`)}:
            </dt>
            <dd className="tabular-nums text-white">
              {pct(row.emissionShare)}%
            </dd>
          </div>
          <div className="flex flex-wrap gap-x-1.5">
            <dt className="text-grey">{t(`${KPI_BASE}.chartActionsSide`)}:</dt>
            <dd className="tabular-nums text-white">
              {pct(row.actionShare)}% ·{" "}
              {t(`${KPI_BASE}.actionsCount`, { count: row.measureCount })}
            </dd>
          </div>
          <p className="pt-0.5 text-grey">{t(`${KPI_BASE}.coveredRule`)}</p>
        </dl>
      ) : null}
    </div>
  );
}

/**
 * Diverging bars around a centre line in each sector's colour: share of
 * local emissions to the left (faded), share of the plan's actions to the
 * right (full colour), a check or cross per sector for whether specific
 * shifts cover it, and how much of local emissions no sector counts. Each
 * row opens on click / tap / Enter to show its shift and action counts.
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
  const [openSector, setOpenSector] = useState<ClimatePlanSectorId | null>(
    null,
  );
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
        <div
          className={cn(ROW_GRID, "px-2 text-[11px] uppercase tracking-wide")}
        >
          <span className="grid grid-cols-2">
            <span className="pr-3 text-right text-grey">
              ← {t(`${KPI_BASE}.chartEmissionsSide`)}
            </span>
            <span className="pl-3 text-white">
              {t(`${KPI_BASE}.chartActionsSide`)} →
            </span>
          </span>
          <span className="sr-only">{t(`${KPI_BASE}.coveredColumn`)}</span>
        </div>

        {rows.map((row) => (
          <SectorRow
            key={row.sectorId}
            row={row}
            scaleMax={scaleMax}
            open={openSector === row.sectorId}
            onToggle={() =>
              setOpenSector((current) =>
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
