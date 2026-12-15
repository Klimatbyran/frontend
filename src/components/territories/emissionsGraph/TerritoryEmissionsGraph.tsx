import { FC } from "react";
import { useTranslation } from "react-i18next";
import { DataPoint, SectorEmissions } from "@/types/emissions";
import { OverviewChart } from "@/components/territories/emissionsGraph/OverviewChart";
import { SectorsChart } from "@/components/territories/emissionsGraph/SectorsChart";
import type { PlanTargetMarkers } from "@/lib/climate-plan-website-kpis";

type DataView = "overview" | "sectors";

interface TerritoryEmissionsGraphProps {
  projectedData: DataPoint[];
  sectorEmissions?: SectorEmissions;
  dataView: DataView;
  hiddenSectors: Set<string>;
  setHiddenSectors: (sectors: Set<string>) => void;
  planTargets?: PlanTargetMarkers | null;
}

export const TerritoryEmissionsGraph: FC<TerritoryEmissionsGraphProps> = ({
  projectedData,
  sectorEmissions,
  dataView,
  hiddenSectors,
  setHiddenSectors,
  planTargets,
}) => {
  const { t } = useTranslation();

  if (!projectedData || projectedData.length === 0) {
    return <div>{t("detailPage.graph.noData")}</div>;
  }

  return (
    <div className={dataView === "overview" ? "h-auto" : "h-full"}>
      {dataView === "overview" ? (
        <OverviewChart
          projectedData={projectedData}
          planTargets={planTargets}
        />
      ) : (
        <SectorsChart
          sectorEmissions={sectorEmissions || null}
          hiddenSectors={hiddenSectors}
          setHiddenSectors={setHiddenSectors}
        />
      )}
    </div>
  );
};
