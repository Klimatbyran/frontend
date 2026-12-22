import { useTranslation } from "react-i18next";
import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";
import {
  climatePlanWebsiteKpiPlaceFromContent,
  type ClimatePlanContent,
  type ClimatePlanWebsiteKpiPlace,
} from "@/lib/climate-plan-website-kpis";
import { LocalizedLink } from "@/components/LocalizedLink";
import { ClarityTransitionList } from "./ClarityTransitionList";
import { ClimatePlanTargetsSummary } from "./ClimatePlanTargetsSummary";
import { EmissionsVsActionsChart } from "./EmissionsVsActionsChart";
import { KpiExpander } from "./KpiExpander";
import { PlanActionsBySectorCatalogue } from "./PlanActionsBySectorCatalogue";

function ClarityScore({ score }: { score: number | null }) {
  return (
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
  const points = ["emissionsCoverage", "actionDetail", "actionsFound"] as const;
  return (
    <section className="rounded-level-2 bg-black-2 px-4 py-4 sm:px-5 md:px-7">
      <KpiExpander
        title={
          <>
            {t("municipalityDetailPage.climatePlanWebsiteKpis.guideEyebrow")}
            <span className="ml-2 normal-case tracking-normal text-white">
              {t("municipalityDetailPage.climatePlanWebsiteKpis.guideTitle")}
            </span>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-grey">
          {t("municipalityDetailPage.climatePlanWebsiteKpis.guideLead")}
        </p>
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
      </KpiExpander>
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

export function ClimatePlanWebsiteKpisSection({
  content,
}: {
  content: ClimatePlanContent | null | undefined;
}) {
  const { t } = useTranslation();

  if (!content) return null;

  const place = climatePlanWebsiteKpiPlaceFromContent(content);

  return (
    <div className="space-y-6">
      <div>
        <Text variant="h3">
          {t("municipalityDetailPage.climatePlanWebsiteKpis.title")}
        </Text>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-grey">
          {t("municipalityDetailPage.climatePlanWebsiteKpis.lead")}{" "}
          <LocalizedLink
            to="/methodology?view=climatePlanContentKpis"
            className="text-blue-3 underline-offset-2 hover:underline"
          >
            {t("municipalityDetailPage.climatePlanWebsiteKpis.methodLink")}
          </LocalizedLink>
        </p>
        {place.provisional ? (
          <p className="mt-2 text-xs uppercase tracking-wide text-orange-2">
            {t("municipalityDetailPage.climatePlanWebsiteKpis.earlyEstimate")}
          </p>
        ) : null}
      </div>

      <ReadingGuide />

      <ClimatePlanTargetsSummary
        targets={place.climateTargets}
        actionsFound={place.actionsFound}
      />

      <div className="grid gap-6 md:grid-cols-2">
        <section className="min-w-0 space-y-4 rounded-level-2 bg-black-2 px-4 py-5 sm:px-5 md:px-7">
          <h3 className="text-lg font-medium text-white">
            {t("municipalityDetailPage.climatePlanWebsiteKpis.coverageTitle")}
          </h3>
          <EmissionsVsActionsChart
            rows={place.sectorRows}
            uncountedShare={place.uncountedEmissionsShare}
          />
          <KpiLearnMore
            summaryKey="municipalityDetailPage.climatePlanWebsiteKpis.coverageLearnMore"
            bodyKeys={[
              "municipalityDetailPage.climatePlanWebsiteKpis.coverageLearnMoreBody1",
              "municipalityDetailPage.climatePlanWebsiteKpis.coverageLearnMoreChart",
              "municipalityDetailPage.climatePlanWebsiteKpis.coverageLearnMoreBody2",
              "municipalityDetailPage.climatePlanWebsiteKpis.coverageLearnMoreBody3",
            ]}
          />
        </section>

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
          <ClarityScore score={place.planActionDetail} />
          {place.clarityTransitions.length > 0 ? (
            <p className="text-xs text-grey">
              {t(
                "municipalityDetailPage.climatePlanWebsiteKpis.transitionsSummary",
                { count: place.clarityTransitions.length },
              )}
            </p>
          ) : null}
          <KpiExpander
            title={t(
              "municipalityDetailPage.climatePlanWebsiteKpis.slotBreakdownTitle",
            )}
          >
            <SlotBars place={place} />
          </KpiExpander>
          <ClarityTransitionList transitions={place.clarityTransitions} />
          <KpiLearnMore
            summaryKey="municipalityDetailPage.climatePlanWebsiteKpis.actionDetailLearnMore"
            bodyKeys={[
              "municipalityDetailPage.climatePlanWebsiteKpis.actionDetailLearnMoreBody1",
              "municipalityDetailPage.climatePlanWebsiteKpis.actionDetailLearnMoreBody2",
              "municipalityDetailPage.climatePlanWebsiteKpis.actionDetailLearnMoreBody3",
            ]}
          />
        </section>
      </div>

      <PlanActionsBySectorCatalogue place={place} />
    </div>
  );
}
