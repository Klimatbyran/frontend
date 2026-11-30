import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import {
  TRIANGLE_VERTICES,
  buildStrengthTriangleModel,
  guideRingPoints,
  strengthPolygonPoints,
  type FocusMatchVerdict,
  type StrengthTriangleModel,
} from "@/lib/climate-plan-website-kpis";

const AXIS_COLORS = ["text-blue-3", "text-green-3", "text-orange-2"] as const;

const LABEL_ANCHORS = [
  { x: 50, y: 2, anchor: "middle" as const },
  { x: 98, y: 96, anchor: "end" as const },
  { x: 2, y: 96, anchor: "start" as const },
];

function TriangleSvg({ model }: { model: StrengthTriangleModel }) {
  const { t } = useTranslation();
  const strengths = model.axes.map((axis) => axis.strength) as [
    number | null,
    number | null,
    number | null,
  ];
  const polygon = strengthPolygonPoints(strengths);

  return (
    <svg
      viewBox="-8 -6 116 112"
      className="mx-auto aspect-square w-full max-w-[300px]"
      role="img"
      aria-label={t(
        "municipalityDetailPage.climatePlanWebsiteKpis.triangleAria",
      )}
    >
      {[0.33, 0.66, 1].map((fraction) => (
        <polygon
          key={fraction}
          points={guideRingPoints(fraction)}
          fill="none"
          className="stroke-black-1"
          strokeWidth={0.6}
        />
      ))}
      {TRIANGLE_VERTICES.map((vertex, index) => (
        <line
          key={`spoke-${index}`}
          x1={50}
          y1={61.333}
          x2={vertex.x}
          y2={vertex.y}
          className="stroke-black-1"
          strokeWidth={0.5}
        />
      ))}
      <polygon
        points={polygon}
        className="fill-blue-3/25 stroke-blue-3"
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
      {LABEL_ANCHORS.map((anchor, index) => {
        const axis = model.axes[index]!;
        return (
          <text
            key={axis.id}
            x={anchor.x}
            y={anchor.y}
            textAnchor={anchor.anchor}
            className={cn("fill-current text-[4.2px]", AXIS_COLORS[index])}
          >
            <tspan x={anchor.x} dy="0" className="font-medium">
              {t(axis.labelKey)}
            </tspan>
            <tspan x={anchor.x} dy="5.2" className="fill-grey text-[3.6px]">
              {axis.display}
              {axis.volumeOnly
                ? ` · ${t("municipalityDetailPage.climatePlanWebsiteKpis.volume")}`
                : ""}
            </tspan>
          </text>
        );
      })}
    </svg>
  );
}

export function ClimatePlanStrengthTriangle({
  concretenessScore,
  focusVerdict,
  focusShortLabel,
  uniqueMeasureCount,
  className,
}: {
  concretenessScore: number | null;
  focusVerdict: FocusMatchVerdict;
  focusShortLabel: string;
  uniqueMeasureCount: number;
  className?: string;
}) {
  const { t } = useTranslation();
  const model = buildStrengthTriangleModel({
    concretenessScore,
    focusVerdict,
    focusShortLabel,
    uniqueMeasureCount,
  });

  return (
    <section
      className={cn(
        "space-y-4 rounded-level-2 bg-black-2 px-5 py-5 md:px-7",
        className,
      )}
    >
      <div className="max-w-2xl">
        <p className="text-xs uppercase tracking-wide text-grey">
          {t("municipalityDetailPage.climatePlanWebsiteKpis.strengthEyebrow")}
        </p>
        <h3 className="mt-1 text-lg font-medium text-white">
          {t("municipalityDetailPage.climatePlanWebsiteKpis.strengthTitle")}
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-grey">
          {t("municipalityDetailPage.climatePlanWebsiteKpis.strengthLead")}
        </p>
      </div>

      <div className="grid items-center gap-5 lg:grid-cols-[minmax(0,280px)_1fr]">
        <TriangleSvg model={model} />
        <ul className="space-y-3">
          {model.axes.map((axis, index) => (
            <li
              key={axis.id}
              className="rounded-level-2 bg-black-1/60 px-3.5 py-3"
            >
              <div className="flex items-baseline justify-between gap-3">
                <span
                  className={cn(
                    "text-sm font-medium",
                    AXIS_COLORS[index] ?? "text-white",
                  )}
                >
                  {t(axis.labelKey)}
                </span>
                <span className="text-sm tabular-nums text-white">
                  {axis.display}
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-black-1">
                <div
                  className={cn(
                    "h-full rounded-full",
                    index === 0
                      ? "bg-blue-3/80"
                      : index === 1
                        ? "bg-green-3/80"
                        : "bg-orange-2/80",
                    axis.strength == null && "bg-grey",
                  )}
                  style={{
                    width: `${Math.round((axis.strength ?? 0) * 100)}%`,
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
