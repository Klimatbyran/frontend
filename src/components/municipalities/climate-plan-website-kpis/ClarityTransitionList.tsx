import { useState } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import type { ClimatePlanClarityTransition } from "@/lib/climate-plan-website-kpis";

const KPI_BASE = "municipalityDetailPage.climatePlanWebsiteKpis";
const COLLAPSED_COUNT = 4;
const SLOT_KEYS = ["who", "what", "when", "how"] as const;

/** Best-specified action for each from → to shift: the inputs to the clarity score. */
export function ClarityTransitionList({
  transitions,
}: {
  transitions: ClimatePlanClarityTransition[];
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);

  if (transitions.length === 0) {
    return (
      <p className="text-sm text-grey">{t(`${KPI_BASE}.transitionsEmpty`)}</p>
    );
  }

  const visible = showAll ? transitions : transitions.slice(0, COLLAPSED_COUNT);

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 text-left"
      >
        <span className="text-xs uppercase tracking-wide text-grey">
          {t(`${KPI_BASE}.transitionsTitle`)}{" "}
          <span className="tabular-nums">({transitions.length})</span>
        </span>
        <span className="shrink-0 text-sm text-blue-3">
          {open
            ? t(`${KPI_BASE}.transitionsHide`)
            : t(`${KPI_BASE}.transitionsShow`)}
        </span>
      </button>
      {open ? (
        <>
          <ul className="space-y-2">
            {visible.map((item) => (
              <li
                key={item.transition}
                className="rounded-level-2 border border-black-1 bg-black-1/50 px-3 py-2.5"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0 text-sm text-orange-2">
                    {item.transition}
                  </span>
                  <span className="shrink-0 text-sm tabular-nums text-white">
                    {Math.round(item.score)}
                    <span className="text-xs text-grey">/100</span>
                  </span>
                </div>
                <p
                  className="mt-1 line-clamp-2 text-xs text-grey"
                  title={item.measureText}
                >
                  {item.measureText}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  {SLOT_KEYS.map((slot) => (
                    <span
                      key={slot}
                      className={cn(
                        "rounded-md border px-1.5 py-px text-[10px] uppercase tracking-wide",
                        item.slots[slot]
                          ? "border-blue-3/40 bg-blue-3/10 text-blue-3"
                          : "border-black-1 text-grey line-through",
                      )}
                    >
                      {t(`${KPI_BASE}.slots.${slot}`)}
                      {item.slots[slot] ? null : (
                        <span className="sr-only">
                          {" "}
                          ({t(`${KPI_BASE}.slotMissing`)})
                        </span>
                      )}
                    </span>
                  ))}
                  {item.measureCount > 1 ? (
                    <span className="text-[11px] text-grey">
                      {t(`${KPI_BASE}.transitionGroupSize`, {
                        count: item.measureCount,
                      })}
                    </span>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
          {transitions.length > COLLAPSED_COUNT ? (
            <button
              type="button"
              onClick={() => setShowAll((value) => !value)}
              className="text-sm text-blue-3 hover:underline"
            >
              {showAll
                ? t(`${KPI_BASE}.transitionsShowFewer`)
                : t(`${KPI_BASE}.transitionsShowAll`, {
                    count: transitions.length,
                  })}
            </button>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
