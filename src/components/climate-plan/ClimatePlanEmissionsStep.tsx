import { OverviewStat } from "@/components/companies/detail/overview/OverviewStat";
import {
  detailStatItemClassName,
  detailStatsRowClassName,
} from "@/components/detail/detailStatsLayout";
import { cn } from "@/lib/utils";
import type { ClimatePlanFigures } from "./climatePlanFigures";

export function EmissionsStep({
  figures,
  sectorsLoading,
  sectorsFailed,
}: {
  figures: ClimatePlanFigures | null;
  sectorsLoading: boolean;
  sectorsFailed: boolean;
}) {
  if (!figures) {
    return (
      <p className="text-base text-grey">
        Välj en kommun i första steget. Då visas utsläppen här.
      </p>
    );
  }

  return (
    <div>
      <div className={cn("mt-4", detailStatsRowClassName)}>
        {figures.stats.map((stat) => (
          <div key={stat.label} className={detailStatItemClassName}>
            <OverviewStat
              variant="detail"
              label={stat.label}
              value={stat.value}
              unit={stat.unit}
              caption={stat.caption}
              valueClassName={stat.valueClassName}
              useFlex1={false}
            />
          </div>
        ))}
      </div>
      <div className="mt-6">
        <p className="mb-3 text-base text-grey">Fördelning per sektor</p>
        {sectorsLoading ? (
          <p className="text-base text-grey">Hämtar sektorer…</p>
        ) : sectorsFailed ? (
          <p className="text-base text-grey">Kunde inte hämta sektorerna.</p>
        ) : figures.sectors.length === 0 ? (
          <p className="text-base text-grey">Ingen sektorfördelning finns.</p>
        ) : (
          <>
            <div className="flex h-3 overflow-hidden rounded-full">
              {figures.sectors.map((sector, index) => (
                <div
                  key={`${sector.label}-${index}`}
                  style={{
                    width: `${sector.share}%`,
                    background: sector.color,
                  }}
                />
              ))}
            </div>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
              {figures.sectors.map((sector, index) => (
                <li
                  key={`${sector.label}-${index}`}
                  className="flex items-start gap-2 text-base"
                >
                  <span
                    className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ background: sector.color }}
                  />
                  <span>
                    {sector.label}{" "}
                    <span className="text-grey">{sector.share} %</span>
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <div className="mt-6">
        <p className="mb-3 text-base text-grey">
          Redan kartlagt i Klimatkollen
        </p>
        <dl className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 md:grid-cols-3">
          {figures.knownFacts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-base text-grey">{fact.label}</dt>
              <dd className="mt-1 text-lg text-white">
                {fact.value}
                {fact.unit && (
                  <span className="ml-1 text-base text-grey">{fact.unit}</span>
                )}
              </dd>
              {fact.caption && (
                <dd className="text-sm text-grey">{fact.caption}</dd>
              )}
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
