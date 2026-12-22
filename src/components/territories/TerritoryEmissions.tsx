import { FC } from "react";
import { useTranslation } from "react-i18next";
import { DataPoint, SectorEmissions } from "@/types/emissions";
import {
  getDynamicChartHeight,
  useDataView,
  useHiddenItems,
  useMunicipalityViewOptions,
} from "@/components/charts";
import { CardHeader } from "@/components/layout/CardHeader";
import { SectionWithHelp } from "@/data-guide/SectionWithHelp";
import { TerritoryEmissionsGraph } from "./emissionsGraph/TerritoryEmissionsGraph";
import type { PlanTargetMarkers } from "@/lib/climate-plan-website-kpis";

type DataView = "overview" | "sectors";

interface TerritoryEmissionsProps {
  emissionsData: DataPoint[];
  sectorEmissions: SectorEmissions | null;
  className?: string;
  /** Climate plan targets to mark on the overview chart (municipalities). */
  planTargets?: PlanTargetMarkers | null;
}

export const TerritoryEmissions: FC<TerritoryEmissionsProps> = ({
  emissionsData,
  sectorEmissions,
  planTargets,
}) => {
  const { t } = useTranslation();

  const { dataView, setDataView } = useDataView<DataView>("overview", [
    "overview",
    "sectors",
  ]);
  const { hiddenItems: hiddenSectors, setHiddenItems: setHiddenSectors } =
    useHiddenItems<string>([]);

  const hasSectorData =
    !!sectorEmissions?.sectors &&
    Object.keys(sectorEmissions.sectors).length > 0;

  const dataViewOptions = useMunicipalityViewOptions(hasSectorData);

  return (
    <SectionWithHelp
      helpItems={[
        "parisAgreementLine",
        "municipalityImportanceOfEmissionSources",
      ]}
    >
      <CardHeader
        title={t("detailPage.emissionsDevelopment")}
        unit={t("detailPage.inTons")}
        dataView={dataView}
        setDataView={(value) => setDataView(value as "overview" | "sectors")}
        dataViewOptions={dataViewOptions}
        dataViewPlaceholder={t("municipalities.graph.selectView")}
      />
      <div
        className="mt-8"
        style={
          dataView === "overview"
            ? undefined
            : { height: getDynamicChartHeight(dataView, false) }
        }
      >
        <TerritoryEmissionsGraph
          projectedData={emissionsData}
          sectorEmissions={sectorEmissions || undefined}
          dataView={dataView}
          hiddenSectors={hiddenSectors}
          setHiddenSectors={setHiddenSectors}
          planTargets={planTargets}
        />
      </div>
    </SectionWithHelp>
  );
};
