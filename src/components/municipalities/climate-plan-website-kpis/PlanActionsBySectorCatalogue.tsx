import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import {
  groupCatalogueMeasuresBySector,
  slotFilled,
  type CatalogueSectorId,
  type ClimatePlanCatalogueMeasure,
  type ClimatePlanWebsiteKpiPlace,
} from "@/lib/climate-plan-website-kpis";

function defaultCatalogueSector(
  groups: Array<{ sectorId: CatalogueSectorId }>,
): CatalogueSectorId | null {
  if (groups.length === 0) return null;
  return (
    groups.find((group) => group.sectorId === "transport")?.sectorId ??
    groups[0]!.sectorId
  );
}

function MeasureTile({ measure }: { measure: ClimatePlanCatalogueMeasure }) {
  const { t } = useTranslation();
  const slots = [
    {
      key: "who",
      label: t("municipalityDetailPage.climatePlanWebsiteKpis.slots.who"),
      value: measure.who,
    },
    {
      key: "what",
      label: t("municipalityDetailPage.climatePlanWebsiteKpis.slots.what"),
      value: measure.what,
    },
    {
      key: "when",
      label: t("municipalityDetailPage.climatePlanWebsiteKpis.slots.when"),
      value: measure.when,
    },
    {
      key: "how",
      label: t("municipalityDetailPage.climatePlanWebsiteKpis.slots.how"),
      value: measure.how,
    },
  ] as const;
  const shiftChips = measure.activityShifts.slice(0, 3);
  const extraShifts = measure.activityShifts.length - shiftChips.length;

  return (
    <article className="space-y-2 rounded-level-2 border border-black-1 bg-black-1/50 px-3.5 py-3">
      <p className="text-sm leading-snug text-white">{measure.text}</p>
      <div className="flex flex-wrap gap-1.5">
        {slots.map((slot) => {
          const filled = slotFilled(slot.value);
          return (
            <span
              key={slot.key}
              className={cn(
                "rounded-md border px-2 py-0.5 text-[10px] uppercase tracking-wide",
                filled
                  ? "border-blue-3/40 bg-blue-3/10 text-blue-3"
                  : "border-black-1 text-grey",
              )}
              title={
                filled
                  ? slot.value
                  : t(
                      "municipalityDetailPage.climatePlanWebsiteKpis.slotMissing",
                    )
              }
            >
              {slot.label}
              {filled ? " ·" : ""}
            </span>
          );
        })}
      </div>
      {shiftChips.length > 0 ? (
        <div className="space-y-1">
          <div className="text-[10px] uppercase tracking-wide text-grey">
            {t(
              "municipalityDetailPage.climatePlanWebsiteKpis.activityShiftLabel",
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {shiftChips.map((shift) => (
              <span
                key={shift}
                className="rounded-md border border-orange-2/40 bg-orange-2/10 px-2 py-0.5 text-[11px] text-orange-2"
              >
                {shift}
              </span>
            ))}
            {extraShifts > 0 ? (
              <span className="text-[11px] text-grey">+{extraShifts}</span>
            ) : null}
          </div>
        </div>
      ) : null}
    </article>
  );
}

/** Collapsed “See what's in the plan” — sector pills + cards for the selected sector. */
export function PlanActionsBySectorCatalogue({
  place,
}: {
  place: ClimatePlanWebsiteKpiPlace;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const sectorGroups = useMemo(
    () => groupCatalogueMeasuresBySector(place.catalogueMeasures),
    [place.catalogueMeasures],
  );
  const [selectedSector, setSelectedSector] =
    useState<CatalogueSectorId | null>(() =>
      defaultCatalogueSector(sectorGroups),
    );

  useEffect(() => {
    setSelectedSector((current) => {
      if (current && sectorGroups.some((group) => group.sectorId === current)) {
        return current;
      }
      return defaultCatalogueSector(sectorGroups);
    });
  }, [sectorGroups]);

  const selectedGroup =
    sectorGroups.find((group) => group.sectorId === selectedSector) ??
    sectorGroups[0] ??
    null;

  return (
    <section className="overflow-hidden rounded-level-2 bg-black-2">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-4 text-left transition-colors hover:bg-black-1/40 sm:px-5 md:px-7"
      >
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wide text-orange-2">
            {t(
              "municipalityDetailPage.climatePlanWebsiteKpis.catalogueEyebrow",
            )}
          </p>
          <h3 className="mt-0.5 text-lg font-medium text-white">
            {t("municipalityDetailPage.climatePlanWebsiteKpis.catalogueTitle")}
          </h3>
          <p className="mt-1 text-sm text-grey">
            {t(
              "municipalityDetailPage.climatePlanWebsiteKpis.catalogueSummary",
              {
                actions: place.actionsFound,
                themes: place.exactTefCount,
              },
            )}
          </p>
        </div>
        <span className="shrink-0 text-sm text-blue-3">
          {open
            ? t("municipalityDetailPage.climatePlanWebsiteKpis.catalogueHide")
            : t("municipalityDetailPage.climatePlanWebsiteKpis.catalogueShow")}
        </span>
      </button>

      {open ? (
        <div className="space-y-4 border-t border-black-1 px-4 py-4 sm:px-5 md:px-7">
          <p className="text-xs uppercase tracking-wide text-grey">
            {t(
              "municipalityDetailPage.climatePlanWebsiteKpis.catalogueBySector",
            )}
          </p>
          {sectorGroups.length === 0 || !selectedGroup ? (
            <p className="text-sm text-grey">
              {t(
                "municipalityDetailPage.climatePlanWebsiteKpis.catalogueEmpty",
              )}
            </p>
          ) : (
            <div className="space-y-4">
              <div
                className="flex flex-wrap gap-2"
                role="tablist"
                aria-label={t(
                  "municipalityDetailPage.climatePlanWebsiteKpis.catalogueBySector",
                )}
              >
                {sectorGroups.map((group) => {
                  const selected = group.sectorId === selectedGroup.sectorId;
                  return (
                    <button
                      key={group.sectorId}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setSelectedSector(group.sectorId)}
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-sm transition-colors",
                        selected
                          ? "border-blue-3/40 bg-blue-3/20 text-blue-3"
                          : "border-transparent bg-black-1 text-grey hover:text-white",
                      )}
                    >
                      <span>{t(group.labelKey)}</span>
                      <span className="ml-1.5 tabular-nums opacity-80">
                        ({group.measures.length})
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2" role="tabpanel">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <h4 className="text-sm font-medium text-white">
                    {t(selectedGroup.labelKey)}
                  </h4>
                  <span className="text-xs tabular-nums text-grey">
                    {t(
                      "municipalityDetailPage.climatePlanWebsiteKpis.actionsCount",
                      { count: selectedGroup.measures.length },
                    )}
                  </span>
                </div>
                <div className="h-1 w-16 rounded-full bg-gradient-to-r from-blue-3 via-orange-2 to-pink-3/80" />
                <ul className="grid gap-2 sm:grid-cols-2">
                  {selectedGroup.measures.map((measure) => (
                    <li key={`${selectedGroup.sectorId}-${measure.text}`}>
                      <MeasureTile measure={measure} />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}
