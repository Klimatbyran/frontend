import type { DataPoint } from "@/types/emissions";
import type { ClimatePlanTargets } from "./types";

type TargetBoundary = NonNullable<ClimatePlanTargets["by2030"]>["boundary"];

export type PlanTargetMarkers = {
  /** 2030 % target turned into tonnes from the base year's reported total. */
  by2030: {
    year: 2030;
    value: number;
    reductionPercent: number;
    baseYear: number;
  } | null;
  netZero: {
    year: number;
    type: "NET_ZERO" | "CLIMATE_NEUTRAL";
  } | null;
};

/** Only targets that speak about the whole area's territorial emissions fit the chart. */
function fitsTerritorialChart(boundary: TargetBoundary): boolean {
  return boundary !== "MUNICIPAL_ORGANISATION" && boundary !== "CONSUMPTION";
}

/**
 * Markers for the plan's direct targets on the emissions development chart.
 * Enabling targets and targets for the municipality's own operations or for
 * consumption-based emissions are left out, since the chart shows territorial
 * emissions. A 2030 target is only placed when its base year has a reported
 * total to scale from.
 */
export function planTargetMarkers(
  targets: ClimatePlanTargets | null | undefined,
  emissions: DataPoint[],
): PlanTargetMarkers {
  const empty: PlanTargetMarkers = { by2030: null, netZero: null };
  if (!targets) return empty;

  let by2030: PlanTargetMarkers["by2030"] = null;
  const target2030 = targets.by2030;
  if (
    target2030 &&
    target2030.baseYear != null &&
    fitsTerritorialChart(target2030.boundary)
  ) {
    const baseTotal = emissions.find(
      (point) => point.year === target2030.baseYear,
    )?.total;
    if (baseTotal != null && baseTotal > 0) {
      by2030 = {
        year: 2030,
        value: baseTotal * (1 - target2030.reductionPercent / 100),
        reductionPercent: target2030.reductionPercent,
        baseYear: target2030.baseYear,
      };
    }
  }

  const targetNetZero = targets.netZero;
  const netZero =
    targetNetZero && fitsTerritorialChart(targetNetZero.boundary)
      ? { year: targetNetZero.year, type: targetNetZero.type }
      : null;

  return { by2030, netZero };
}
