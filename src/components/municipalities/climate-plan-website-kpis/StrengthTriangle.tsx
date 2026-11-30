import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import {
  TRIANGLE_CENTER,
  TRIANGLE_VERTICES,
  buildStrengthTriangleModel,
  guideRingPoints,
  labelLines,
  strengthPolygonPoints,
  type FocusMatchVerdict,
  type StrengthTriangleAxisId,
  type StrengthTriangleModel,
} from "@/lib/climate-plan-website-kpis";

const AXIS_STYLE: Record<
  StrengthTriangleAxisId,
  { text: string; bar: string }
> = {
  actionDetail: { text: "text-blue-3", bar: "bg-blue-3/80" },
  biggestSource: { text: "text-green-3", bar: "bg-green-3/80" },
  actionsFound: { text: "text-orange-2", bar: "bg-orange-2/80" },
};

const LABEL_ANCHORS = [
  { x: 50, y: 2, anchor: "middle" as const },
  { x: 98, y: 104, anchor: "end" as const },
  { x: 2, y: 104, anchor: "start" as const },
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
      viewBox="0 -8 100 120"
      className="mx-auto w-full max-w-[260px] sm:max-w-[300px]"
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
          x1={TRIANGLE_CENTER.x}
          y1={TRIANGLE_CENTER.y}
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
        const lines = labelLines(t(axis.labelKey));
        const startY = lines.length > 1 ? anchor.y - 2.2 : anchor.y;
        return (
          <text
            key={axis.id}
            x={anchor.x}
            y={startY}
            textAnchor={anchor.anchor}
            className={cn(
              "fill-current text-[4.8px] font-medium",
              AXIS_STYLE[axis.id].text,
            )}
          >
            {lines.map((line, lineIndex) => (
              <tspan
                key={`${axis.id}-${lineIndex}`}
                x={anchor.x}
                dy={lineIndex === 0 ? 0 : 5.2}
              >
                {line}
              </tspan>
            ))}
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
        "space-y-4 rounded-level-2 bg-black-2 px-4 py-5 sm:px-5 md:px-7",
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

      <div className="grid items-center gap-5 md:grid-cols-[minmax(0,280px)_1fr]">
        <TriangleSvg model={model} />
        <ul className="w-full min-w-0 space-y-3">
          {model.axes.map((axis) => (
            <li
              key={axis.id}
              className="rounded-level-2 bg-black-1/60 px-3.5 py-3"
            >
              <div className="flex items-baseline justify-between gap-3">
                <span
                  className={cn(
                    "min-w-0 text-sm font-medium",
                    AXIS_STYLE[axis.id].text,
                  )}
                >
                  {t(axis.labelKey)}
                  {axis.id === "actionsFound" ? (
                    <span className="ml-1.5 text-xs font-normal text-grey">
                      {t(
                        "municipalityDetailPage.climatePlanWebsiteKpis.volumeCaption",
                      )}
                    </span>
                  ) : null}
                </span>
                <span className="shrink-0 text-sm tabular-nums text-white">
                  {axis.display}
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-black-1">
                <div
                  className={cn(
                    "h-full rounded-full",
                    AXIS_STYLE[axis.id].bar,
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
