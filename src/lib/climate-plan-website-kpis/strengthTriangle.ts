import type { FocusMatchVerdict } from "./types";

/** Soft cap: this many unique actions maps to a full volume axis. */
export const VOLUME_AXIS_FULL_AT = 20;

export type StrengthTriangleAxisId =
  | "actionDetail"
  | "biggestSource"
  | "actionsFound";

export type StrengthTriangleAxis = {
  id: StrengthTriangleAxisId;
  labelKey: string;
  display: string;
  strength: number | null;
};

export type StrengthTriangleModel = {
  axes: [StrengthTriangleAxis, StrengthTriangleAxis, StrengthTriangleAxis];
};

export function focusMatchMapValue(verdict: FocusMatchVerdict): number | null {
  switch (verdict) {
    case "match":
      return 1;
    case "partial":
      return 0.5;
    case "miss":
      return 0;
    case "not-assessable":
      return null;
  }
}

export function normalizeActionDetailStrength(
  score: number | null | undefined,
): number | null {
  if (score == null || Number.isNaN(score)) return null;
  return Math.min(1, Math.max(0, score / 100));
}

export function normalizeBiggestSourceStrength(
  verdict: FocusMatchVerdict,
): number | null {
  return focusMatchMapValue(verdict);
}

export function normalizeActionsFoundStrength(
  uniqueMeasureCount: number,
  fullAt = VOLUME_AXIS_FULL_AT,
): number {
  if (uniqueMeasureCount <= 0 || fullAt <= 0) return 0;
  return Math.min(1, uniqueMeasureCount / fullAt);
}

export function buildStrengthTriangleModel(input: {
  concretenessScore: number | null;
  focusVerdict: FocusMatchVerdict;
  focusShortLabel: string;
  uniqueMeasureCount: number;
}): StrengthTriangleModel {
  const actionDetail = normalizeActionDetailStrength(input.concretenessScore);
  const biggestSource = normalizeBiggestSourceStrength(input.focusVerdict);
  const actionsFound = normalizeActionsFoundStrength(input.uniqueMeasureCount);

  const axes: StrengthTriangleModel["axes"] = [
    {
      id: "actionDetail",
      labelKey:
        "municipalityDetailPage.climatePlanWebsiteKpis.axes.actionDetail",
      display:
        actionDetail == null ? "—" : `${Math.round(actionDetail * 100)}/100`,
      strength: actionDetail,
    },
    {
      id: "biggestSource",
      labelKey:
        "municipalityDetailPage.climatePlanWebsiteKpis.axes.biggestSource",
      display: input.focusShortLabel,
      strength: biggestSource,
    },
    {
      id: "actionsFound",
      labelKey:
        "municipalityDetailPage.climatePlanWebsiteKpis.axes.actionsFound",
      display: String(input.uniqueMeasureCount),
      strength: actionsFound,
    },
  ];

  return { axes };
}

/** Split long corner labels so they stay readable in the SVG. */
export function labelLines(label: string): string[] {
  const words = label.trim().split(/\s+/);
  if (words.length <= 1 || label.length <= 14) return [label];
  if (words.length === 2) return words;
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
}

export const TRIANGLE_VERTICES = [
  { x: 50, y: 8 },
  { x: 92, y: 88 },
  { x: 8, y: 88 },
] as const;

export const TRIANGLE_CENTER = { x: 50, y: 61.333 } as const;

export function pointOnSpoke(
  vertexIndex: 0 | 1 | 2,
  strength: number,
  center: { x: number; y: number } = TRIANGLE_CENTER,
): { x: number; y: number } {
  const t = Math.min(1, Math.max(0, strength));
  const vertex = TRIANGLE_VERTICES[vertexIndex];
  return {
    x: center.x + (vertex.x - center.x) * t,
    y: center.y + (vertex.y - center.y) * t,
  };
}

export function strengthPolygonPoints(
  strengths: [number | null, number | null, number | null],
): string {
  return strengths
    .map((strength, index) => {
      const point = pointOnSpoke(index as 0 | 1 | 2, strength ?? 0);
      return `${point.x.toFixed(2)},${point.y.toFixed(2)}`;
    })
    .join(" ");
}

export function guideRingPoints(fraction: number): string {
  const f = Math.min(1, Math.max(0, fraction));
  return ([0, 1, 2] as const)
    .map((index) => {
      const point = pointOnSpoke(index, f);
      return `${point.x.toFixed(2)},${point.y.toFixed(2)}`;
    })
    .join(" ");
}
