import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";
import {
  climatePlanWebsiteKpiPlaceFromContent,
  groupCatalogueMeasuresBySector,
  slotFilled,
  type CatalogueSectorId,
  type ClimatePlanCatalogueMeasure,
  type ClimatePlanContent,
  type ClimatePlanSectorRow,
  type ClimatePlanWebsiteKpiPlace,
  type FocusMatchVerdict,
} from "@/lib/climate-plan-website-kpis";
import { ClimatePlanStrengthTriangle } from "./StrengthTriangle";
import { LocalizedLink } from "@/components/LocalizedLink";

function defaultCatalogueSector(
  groups: Array<{ sectorId: CatalogueSectorId }>,
): CatalogueSectorId | null {
  if (groups.length === 0) return null;
  return (
    groups.find((group) => group.sectorId === "transport")?.sectorId ??
    groups[0]!.sectorId
  );
}

function focusLabelKey(verdict: FocusMatchVerdict): string {
  return `municipalityDetailPage.climatePlanWebsiteKpis.focus.${verdict}`;
}

function focusValueClass(verdict: FocusMatchVerdict): string {
  switch (verdict) {
    case "match":
      return "text-blue-3";
    case "partial":
      return "text-orange-2";
    case "miss":
      return "text-pink-3";
    default:
      return "text-grey";
  }
}

function Meter({ score }: { score: number | null }) {
  const pct = score == null ? 0 : Math.min(100, Math.max(0, score));
  return (
    <div className="space-y-2">
      <div
        className={cn(
          "text-4xl font-medium tabular-nums leading-none sm:text-5xl md:text-6xl",
          score == null
            ? "text-grey"
            : score >= 70
              ? "text-blue-3"
              : score >= 35
                ? "text-orange-2"
                : "text-pink-3",
        )}
      >
        {score == null ? "—" : Math.round(score)}
        {score != null ? (
          <span className="text-lg font-normal text-grey sm:text-xl">/100</span>
        ) : null}
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-black-1">
        <div
          className={cn(
            "h-full rounded-full",
            score == null
              ? "bg-black-1"
              : score >= 70
                ? "bg-blue-3/80"
                : score >= 35
                  ? "bg-orange-2/80"
                  : "bg-pink-3/70",
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function SlotBars({ place }: { place: ClimatePlanWebsiteKpiPlace }) {
  const { t } = useTranslation();
  const rows = [
    {
      key: "what",
      label: t("municipalityDetailPage.climatePlanWebsiteKpis.slots.what"),
      points: place.slotPoints.what,
      max: 35,
    },
    {
      key: "how",
      label: t("municipalityDetailPage.climatePlanWebsiteKpis.slots.how"),
      points: place.slotPoints.how,
      max: 25,
    },
    {
      key: "who",
      label: t("municipalityDetailPage.climatePlanWebsiteKpis.slots.who"),
      points: place.slotPoints.who,
      max: 20,
    },
    {
      key: "when",
      label: t("municipalityDetailPage.climatePlanWebsiteKpis.slots.when"),
      points: place.slotPoints.when,
      max: 20,
    },
  ] as const;

  return (
    <div className="space-y-2">
      {rows.map((row) => {
        const pts = row.points ?? 0;
        return (
          <div
            key={row.key}
            className="flex items-center gap-2 text-sm sm:gap-3"
          >
            <div className="w-12 shrink-0 text-grey sm:w-14">{row.label}</div>
            <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-black-1">
              <div
                className="h-full rounded-full bg-blue-3/70"
                style={{ width: `${(pts / row.max) * 100}%` }}
              />
            </div>
            <div className="w-12 shrink-0 text-right text-xs tabular-nums text-grey sm:w-16">
              {row.points == null ? "—" : `${pts.toFixed(1)}`}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ReadingGuide() {
  const { t } = useTranslation();
  const points = ["actionDetail", "biggestSource", "actionsFound"] as const;
  return (
    <section className="space-y-3 rounded-level-2 bg-black-2 px-4 py-4 sm:px-5 md:px-7">
      <div>
        <p className="text-xs uppercase tracking-wide text-grey">
          {t("municipalityDetailPage.climatePlanWebsiteKpis.guideEyebrow")}
        </p>
        <h3 className="mt-0.5 text-base font-medium text-white">
          {t("municipalityDetailPage.climatePlanWebsiteKpis.guideTitle")}
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-grey">
          {t("municipalityDetailPage.climatePlanWebsiteKpis.guideLead")}
        </p>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {points.map((point) => (
          <div
            key={point}
            className="rounded-level-2 bg-black-1/60 px-3.5 py-3"
          >
            <div className="text-sm font-medium text-white">
              {t(
                `municipalityDetailPage.climatePlanWebsiteKpis.guide.${point}.label`,
              )}
            </div>
            <p className="mt-1 text-xs leading-snug text-grey">
              {t(
                `municipalityDetailPage.climatePlanWebsiteKpis.guide.${point}.body`,
              )}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function KpiLearnMore({
  summaryKey,
  bodyKeys,
}: {
  summaryKey: string;
  bodyKeys: readonly string[];
}) {
  const { t } = useTranslation();
  return (
    <details className="rounded-level-2 border border-black-1 bg-black-1/40 px-3.5 py-3">
      <summary className="cursor-pointer select-none text-sm text-white">
        {t(summaryKey)}
      </summary>
      <div className="mt-2 space-y-2 text-xs leading-relaxed text-grey">
        {bodyKeys.map((key) => (
          <p key={key}>{t(key)}</p>
        ))}
      </div>
    </details>
  );
}

/** Validate website-v2 emission bars + action counts; stacks cleanly on mobile. */
function SectorEmissionBars({ rows }: { rows: ClimatePlanSectorRow[] }) {
  const { t } = useTranslation();

  return (
    <div className="space-y-3">
      {rows.map((row) => {
        const addressed = row.measureCount > 0;
        const sharePct = Math.round(row.emissionShare * 100);
        const statusLabel = addressed
          ? t(
              "municipalityDetailPage.climatePlanWebsiteKpis.actionsFoundInSector",
              { count: row.measureCount },
            )
          : t("municipalityDetailPage.climatePlanWebsiteKpis.noneFound");

        return (
          <div key={row.sectorId} className="space-y-1.5 sm:space-y-0">
            <div className="flex items-baseline justify-between gap-3 sm:hidden">
              <span className="min-w-0 text-sm text-white">
                {t(row.labelKey)}
              </span>
              <span
                className={cn(
                  "shrink-0 text-xs",
                  addressed ? "text-blue-3" : "text-pink-3",
                )}
              >
                {statusLabel}
              </span>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <div
                className="hidden w-32 shrink-0 truncate text-sm text-white sm:block"
                title={t(row.labelKey)}
              >
                {t(row.labelKey)}
              </div>
              <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-black-1">
                <div
                  className={cn(
                    "h-full rounded-full",
                    addressed ? "bg-blue-3/80" : "bg-pink-3/70",
                  )}
                  style={{ width: `${sharePct}%` }}
                />
              </div>
              <div className="w-10 shrink-0 text-right text-sm tabular-nums text-grey">
                {sharePct}%
              </div>
              <div
                className={cn(
                  "hidden w-[7.5rem] shrink-0 text-right text-xs sm:block",
                  addressed ? "text-blue-3" : "text-pink-3",
                )}
                title={
                  addressed
                    ? t(
                        "municipalityDetailPage.climatePlanWebsiteKpis.actionsCount",
                        { count: row.measureCount },
                      )
                    : undefined
                }
              >
                {statusLabel}
              </div>
            </div>
          </div>
        );
      })}
    </div>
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
function PlanActionsBySectorCatalogue({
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

export function ClimatePlanWebsiteKpisSection({
  content,
}: {
  content: ClimatePlanContent | null | undefined;
}) {
  const { t } = useTranslation();

  if (!content) return null;

  const place = climatePlanWebsiteKpiPlaceFromContent(content);
  const focusLabel = t(focusLabelKey(place.biggestSourceFit));

  return (
    <div className="space-y-6">
      <div>
        <Text variant="h3">
          {t("municipalityDetailPage.climatePlanWebsiteKpis.title")}
        </Text>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-grey">
          {t("municipalityDetailPage.climatePlanWebsiteKpis.lead")}
        </p>
        {place.provisional ? (
          <p className="mt-2 text-xs uppercase tracking-wide text-orange-2">
            {t("municipalityDetailPage.climatePlanWebsiteKpis.earlyEstimate")}
          </p>
        ) : null}
      </div>

      <ClimatePlanStrengthTriangle
        concretenessScore={place.planActionDetail}
        focusVerdict={place.biggestSourceFit}
        focusShortLabel={focusLabel}
        uniqueMeasureCount={place.actionsFound}
      />

      <ReadingGuide />

      <div className="grid gap-6 md:grid-cols-2">
        <section className="min-w-0 space-y-4 rounded-level-2 bg-black-2 px-4 py-5 sm:px-5 md:px-7">
          <div>
            <h3 className="text-lg font-medium text-white">
              {t(
                "municipalityDetailPage.climatePlanWebsiteKpis.actionDetailTitle",
              )}
            </h3>
            <p className="mt-1 text-sm text-white">
              {t(
                "municipalityDetailPage.climatePlanWebsiteKpis.actionDetailQuestion",
              )}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-grey">
              {t(
                "municipalityDetailPage.climatePlanWebsiteKpis.actionDetailCaveat",
              )}
            </p>
          </div>
          <Meter score={place.planActionDetail} />
          <SlotBars place={place} />
          <KpiLearnMore
            summaryKey="municipalityDetailPage.climatePlanWebsiteKpis.actionDetailLearnMore"
            bodyKeys={[
              "municipalityDetailPage.climatePlanWebsiteKpis.actionDetailLearnMoreBody1",
              "municipalityDetailPage.climatePlanWebsiteKpis.actionDetailLearnMoreBody2",
              "municipalityDetailPage.climatePlanWebsiteKpis.actionDetailLearnMoreBody3",
            ]}
          />
        </section>

        <section className="min-w-0 space-y-4 rounded-level-2 bg-black-2 px-4 py-5 sm:px-5 md:px-7">
          <div>
            <h3 className="text-lg font-medium text-white">
              {t(
                "municipalityDetailPage.climatePlanWebsiteKpis.biggestSourceTitle",
              )}
            </h3>
            <p className="mt-1 text-sm text-white">
              {t(
                "municipalityDetailPage.climatePlanWebsiteKpis.biggestSourceQuestion",
              )}
            </p>
            <p
              className={cn(
                "mt-2 text-2xl font-medium sm:text-3xl",
                focusValueClass(place.biggestSourceFit),
              )}
            >
              {focusLabel}
            </p>
          </div>
          <SectorEmissionBars rows={place.sectorRows} />
          <KpiLearnMore
            summaryKey="municipalityDetailPage.climatePlanWebsiteKpis.biggestSourceLearnMore"
            bodyKeys={[
              "municipalityDetailPage.climatePlanWebsiteKpis.biggestSourceLearnMoreBody1",
              "municipalityDetailPage.climatePlanWebsiteKpis.biggestSourceLearnMoreBody2",
            ]}
          />
        </section>
      </div>

      <section className="rounded-level-2 bg-black-2 px-4 py-5 sm:px-5 md:px-7">
        <h3 className="text-lg font-medium text-white">
          {t("municipalityDetailPage.climatePlanWebsiteKpis.actionsFoundTitle")}
        </h3>
        <p className="mt-2 text-4xl font-medium tabular-nums text-orange-2 sm:text-5xl">
          {place.actionsFound}
        </p>
        <p className="mt-2 max-w-2xl text-sm text-grey">
          {t("municipalityDetailPage.climatePlanWebsiteKpis.actionsFoundLead", {
            count: place.exactTefCount,
          })}
        </p>
        <p className="mt-2 max-w-2xl text-sm text-grey">
          {t(
            "municipalityDetailPage.climatePlanWebsiteKpis.actionsFoundCaveat",
          )}
        </p>
        <p className="mt-3 text-sm text-grey">
          <LocalizedLink
            to="/methodology?view=climatePlanContentKpis"
            className="text-blue-3 underline-offset-2 hover:underline"
          >
            {t("municipalityDetailPage.climatePlanWebsiteKpis.methodLink")}
          </LocalizedLink>
        </p>
      </section>

      <PlanActionsBySectorCatalogue place={place} />
    </div>
  );
}
