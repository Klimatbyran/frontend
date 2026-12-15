import { FC, useMemo, useState } from "react";
import {
  Area,
  ComposedChart,
  Line,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useTranslation } from "react-i18next";
import { DataPoint } from "@/types/emissions";
import type { LegendItem } from "@/types/charts";
import type { PlanTargetMarkers } from "@/lib/climate-plan-website-kpis";
import { useScreenSize } from "@/hooks/useScreenSize";
import {
  ChartArea,
  ChartFooter,
  ChartWrapper,
  ChartYearControls,
  EnhancedLegend,
  getChartContainerProps,
  getXAxisProps,
} from "@/components/charts";
import { useLanguage } from "@/components/LanguageProvider";
import {
  buildTwoFuturesRows,
  compareFuturePathTotals,
  historyMarkerFlags,
} from "@/components/territories/emissionsGraph/twoFuturesChartData";
import { FutureTotalsCaption } from "@/components/charts/twoFutures/FutureTotalsCaption";
import { createTwoFuturesLegendItems } from "@/components/charts/twoFutures/createTwoFuturesLegendItems";
import { getTodayReferenceLineProps } from "@/components/charts/twoFutures/getTodayReferenceLineProps";
import { HistoryLines } from "@/components/charts/twoFutures/HistoryLines";
import {
  FUTURE_LINE_DASH,
  TwoFuturesTooltip,
} from "@/components/charts/twoFutures/TwoFuturesTooltip";
import {
  getTwoFuturesChartMargin,
  getTwoFuturesYAxisProps,
} from "@/components/charts/twoFutures/twoFuturesChartAxis";

const PLAN_TARGET_COLOR = "var(--blue-3)";

interface OverviewChartProps {
  projectedData: DataPoint[];
  /** The climate plan's 2030 and net-zero targets, drawn as markers. */
  planTargets?: PlanTargetMarkers | null;
}

export const OverviewChart: FC<OverviewChartProps> = ({
  projectedData,
  planTargets,
}) => {
  const { t } = useTranslation();
  const { currentLanguage } = useLanguage();
  const { isMobile } = useScreenSize();
  const currentYear = new Date().getFullYear();

  const [chartEndYear, setChartEndYear] = useState(2050);

  const rows = useMemo(
    () => buildTwoFuturesRows(projectedData, currentYear),
    [projectedData, currentYear],
  );

  const filteredRows = useMemo(
    () => rows.filter((point) => point.year <= chartEndYear),
    [rows, chartEndYear],
  );

  const markers = useMemo(
    () => historyMarkerFlags(filteredRows),
    [filteredRows],
  );

  // The x axis is categorical, so a marker needs its year among the rows.
  const chartYears = useMemo(
    () => new Set(filteredRows.map((row) => row.year)),
    [filteredRows],
  );
  const target2030 =
    planTargets?.by2030 && chartYears.has(planTargets.by2030.year)
      ? planTargets.by2030
      : null;
  const targetNetZero =
    planTargets?.netZero && chartYears.has(planTargets.netZero.year)
      ? planTargets.netZero
      : null;

  const target2030Label = target2030
    ? t("detailPage.graph.planTarget2030", {
        percent: Math.round(target2030.reductionPercent),
        baseYear: target2030.baseYear,
      })
    : null;
  const targetNetZeroLabel = targetNetZero
    ? t(
        targetNetZero.type === "CLIMATE_NEUTRAL"
          ? "detailPage.graph.planTargetClimateNeutral"
          : "detailPage.graph.planTargetNetZero",
        { year: targetNetZero.year },
      )
    : null;

  const legendItems = useMemo(() => {
    const items: LegendItem[] = createTwoFuturesLegendItems(
      t,
      "detailPage.graph",
      true,
      markers,
    );
    const targetItems = [
      { name: target2030Label, isDashed: false },
      { name: targetNetZeroLabel, isDashed: true },
    ];
    for (const { name, isDashed } of targetItems) {
      if (!name) continue;
      items.push({
        name,
        color: PLAN_TARGET_COLOR,
        isClickable: false,
        isHidden: false,
        isDashed,
      });
    }
    return items;
  }, [t, markers, target2030Label, targetNetZeroLabel]);

  const pathComparison = useMemo(
    () => compareFuturePathTotals(projectedData, currentYear, chartEndYear),
    [projectedData, currentYear, chartEndYear],
  );

  const tooltipLabels = useMemo(
    () => ({
      history: t("detailPage.graph.pastPath"),
      historyEstimated: t("detailPage.graph.estimated"),
      trend: t("detailPage.graph.trendPath"),
      paris: t("detailPage.graph.parisPath"),
    }),
    [t],
  );

  return (
    <ChartWrapper className="h-auto">
      <ChartArea className="h-[300px] min-h-0 flex-none sm:h-[380px]">
        <ResponsiveContainer {...getChartContainerProps()}>
          <ComposedChart
            data={filteredRows}
            margin={getTwoFuturesChartMargin(isMobile)}
          >
            <XAxis
              {...getXAxisProps(
                "year",
                [1990, 2050],
                [1990, 2015, 2020, currentYear, 2030, 2040, 2050],
              )}
              allowDuplicatedCategory
              tickFormatter={(year) => String(year)}
            />
            <YAxis {...getTwoFuturesYAxisProps(currentLanguage, isMobile)} />

            <Tooltip
              content={<TwoFuturesTooltip labels={tooltipLabels} />}
              wrapperStyle={{ outline: "none", zIndex: 60 }}
            />

            <ReferenceLine
              {...getTodayReferenceLineProps(
                currentYear,
                t("detailPage.graph.todayMarker"),
              )}
            />

            <Area
              dataKey="parisBase"
              stackId="overshoot"
              stroke="none"
              fill="transparent"
              isAnimationActive={false}
              legendType="none"
            />
            <Area
              dataKey="gap"
              stackId="overshoot"
              stroke="none"
              fill="var(--pink-3)"
              fillOpacity={0.22}
              isAnimationActive={false}
              legendType="none"
            />

            <HistoryLines
              historyName={tooltipLabels.history}
              estimatedName={tooltipLabels.historyEstimated}
              showEstimated={markers.estimated}
            />
            <Line
              type="monotone"
              dataKey="trend"
              stroke="var(--pink-3)"
              strokeWidth={2.5}
              strokeDasharray={FUTURE_LINE_DASH}
              dot={false}
              connectNulls={false}
              isAnimationActive={false}
              name={tooltipLabels.trend}
            />
            <Line
              type="monotone"
              dataKey="paris"
              stroke="var(--green-2)"
              strokeWidth={2.5}
              strokeDasharray={FUTURE_LINE_DASH}
              dot={false}
              connectNulls={false}
              isAnimationActive={false}
              name={tooltipLabels.paris}
            />

            {targetNetZero ? (
              <ReferenceLine
                x={targetNetZero.year}
                stroke={PLAN_TARGET_COLOR}
                strokeWidth={1}
                strokeDasharray="4 4"
                ifOverflow="extendDomain"
              />
            ) : null}
            {targetNetZero ? (
              <ReferenceDot
                x={targetNetZero.year}
                y={0}
                r={5}
                fill={PLAN_TARGET_COLOR}
                stroke="var(--black-2)"
                strokeWidth={2}
                ifOverflow="extendDomain"
              />
            ) : null}
            {target2030 ? (
              <ReferenceDot
                x={target2030.year}
                y={target2030.value}
                r={5}
                fill={PLAN_TARGET_COLOR}
                stroke="var(--black-2)"
                strokeWidth={2}
                ifOverflow="extendDomain"
              />
            ) : null}
          </ComposedChart>
        </ResponsiveContainer>
      </ChartArea>

      <ChartFooter className="mb-0 space-y-2 md:space-y-2.5">
        <EnhancedLegend items={legendItems} />
        <FutureTotalsCaption
          year={chartEndYear}
          trend={pathComparison.endTrend}
          paris={pathComparison.endParis}
          translationPrefix="detailPage.graph"
        />
        <ChartYearControls
          chartEndYear={chartEndYear}
          setChartEndYear={setChartEndYear}
          className="!mt-0"
        />
      </ChartFooter>
    </ChartWrapper>
  );
};
