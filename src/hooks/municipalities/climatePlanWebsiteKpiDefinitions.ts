import type { TFunction } from "i18next";
import { KPIValue } from "@/types/rankings";
import type { Municipality } from "@/types/municipality";
import type { Region } from "@/types/region";

const SOURCE_URL = "https://validate.klimatkollen.se/";

export function buildClimatePlanWebsiteMunicipalityKpis(
  t: TFunction,
): KPIValue<Municipality>[] {
  return [
    {
      label: t("municipalities.list.kpis.planActionDetail.label"),
      key: "planActionDetail",
      unit: "/100",
      source: "municipalities.list.kpis.planActionDetail.source",
      sourceUrls: [SOURCE_URL],
      description: t("municipalities.list.kpis.planActionDetail.description"),
      detailedDescription: t(
        "municipalities.list.kpis.planActionDetail.detailedDescription",
      ),
      nullValues: t("municipalities.list.kpis.planActionDetail.nullValues"),
      higherIsBetter: true,
    },
    {
      label: t("municipalities.list.kpis.emissionsCoverage.label"),
      key: "emissionsCoverage",
      unit: "%",
      source: "municipalities.list.kpis.emissionsCoverage.source",
      sourceUrls: [SOURCE_URL],
      description: t("municipalities.list.kpis.emissionsCoverage.description"),
      detailedDescription: t(
        "municipalities.list.kpis.emissionsCoverage.detailedDescription",
      ),
      nullValues: t("municipalities.list.kpis.emissionsCoverage.nullValues"),
      higherIsBetter: true,
    },
    {
      label: t("municipalities.list.kpis.actionsFound.label"),
      key: "actionsFound",
      unit: "",
      source: "municipalities.list.kpis.actionsFound.source",
      sourceUrls: [SOURCE_URL],
      description: t("municipalities.list.kpis.actionsFound.description"),
      detailedDescription: t(
        "municipalities.list.kpis.actionsFound.detailedDescription",
      ),
      nullValues: t("municipalities.list.kpis.actionsFound.nullValues"),
      higherIsBetter: true,
      volumeOnly: true,
    },
  ];
}

export function buildClimatePlanWebsiteRegionKpis(
  t: TFunction,
): KPIValue<Region>[] {
  return [
    {
      label: t("regions.list.kpis.planActionDetail.label"),
      key: "planActionDetail",
      unit: "/100",
      source: "regions.list.kpis.planActionDetail.source",
      sourceUrls: [SOURCE_URL],
      description: t("regions.list.kpis.planActionDetail.description"),
      detailedDescription: t(
        "regions.list.kpis.planActionDetail.detailedDescription",
      ),
      nullValues: t("regions.list.kpis.planActionDetail.nullValues"),
      higherIsBetter: true,
    },
    {
      label: t("regions.list.kpis.emissionsCoverage.label"),
      key: "emissionsCoverage",
      unit: "%",
      source: "regions.list.kpis.emissionsCoverage.source",
      sourceUrls: [SOURCE_URL],
      description: t("regions.list.kpis.emissionsCoverage.description"),
      detailedDescription: t(
        "regions.list.kpis.emissionsCoverage.detailedDescription",
      ),
      nullValues: t("regions.list.kpis.emissionsCoverage.nullValues"),
      higherIsBetter: true,
    },
    {
      label: t("regions.list.kpis.actionsFound.label"),
      key: "actionsFound",
      unit: "",
      source: "regions.list.kpis.actionsFound.source",
      sourceUrls: [SOURCE_URL],
      description: t("regions.list.kpis.actionsFound.description"),
      detailedDescription: t(
        "regions.list.kpis.actionsFound.detailedDescription",
      ),
      nullValues: t("regions.list.kpis.actionsFound.nullValues"),
      higherIsBetter: true,
      volumeOnly: true,
    },
  ];
}
