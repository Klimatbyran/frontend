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
import { PlanActionsBySectorCatalogue } from "./PlanActionsBySectorCatalogue";

function coverageValueClass(coverage: number | null): string {
  if (coverage == null) return "text-grey";
  if (coverage >= 0.7) return "text-blue-3";
  if (coverage >= 0.35) return "text-orange-2";
  return "text-pink-3";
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
  const points = ["emissionsCoverage", "actionDetail", "actionsFound"] as const;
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

export function ClimatePlanWebsiteKpisSection({
  content,
}: {
  content: ClimatePlanContent | null | undefined;
}) {
  const { t } = useTranslation();

  if (!content) return null;

  const place = climatePlanWebsiteKpiPlaceFromContent(content);
  const coverage = place.emissionsCoverage;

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

      <ClimatePlanTargetsSummary
        targets={place.climateTargets}
        actionsFound={place.actionsFound}
      />

      <div className="grid gap-6 md:grid-cols-2">
        <section className="min-w-0 space-y-4 rounded-level-2 bg-black-2 px-4 py-5 sm:px-5 md:px-7">
          <div>
            <h3 className="text-lg font-medium text-white">
              {t("municipalityDetailPage.climatePlanWebsiteKpis.coverageTitle")}
            </h3>
            <p className="mt-1 text-sm text-white">
              {t(
                "municipalityDetailPage.climatePlanWebsiteKpis.coverageQuestion",
              )}
            </p>
            <p
              className={cn(
                "mt-2 text-2xl font-medium tabular-nums sm:text-3xl",
                coverageValueClass(coverage),
              )}
            >
              {coverage == null
                ? t(
                    "municipalityDetailPage.climatePlanWebsiteKpis.coverageNotAssessable",
                  )
                : `${Math.round(coverage * 100)}%`}
            </p>
            {coverage != null ? (
              <p className="mt-1 text-sm text-grey">
                {t(
                  "municipalityDetailPage.climatePlanWebsiteKpis.coverageValueLabel",
                )}
              </p>
            ) : null}
          </div>
          <EmissionsVsActionsChart
            rows={place.sectorRows}
            coverage={coverage}
            uncountedShare={place.uncountedEmissionsShare}
          />
          <KpiLearnMore
            summaryKey="municipalityDetailPage.climatePlanWebsiteKpis.coverageLearnMore"
            bodyKeys={[
              "municipalityDetailPage.climatePlanWebsiteKpis.coverageLearnMoreBody1",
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
          <Meter score={place.planActionDetail} />
          {place.clarityTransitions.length > 0 ? (
            <p className="text-xs text-grey">
              {t(
                "municipalityDetailPage.climatePlanWebsiteKpis.transitionsSummary",
                { count: place.clarityTransitions.length },
              )}
            </p>
          ) : null}
          <SlotBars place={place} />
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

      <ReadingGuide />

      <PlanActionsBySectorCatalogue place={place} />
    </div>
  );
}
