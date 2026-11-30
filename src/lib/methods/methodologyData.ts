// This file contains the structure of methodology sections and their relationships

export type MethodType = {
  id: string;
  relatedMethods?: string[];
  category: string;
  /** When true, only listed on localhost / stage hosts. */
  stageOnly?: boolean;
};

export type MethodologySectionType = {
  [category: string]: MethodType[];
};

// Main categories and methods
export const methodologySections: MethodologySectionType = {
  general: [
    { id: "parisAgreement", category: "general" },
    { id: "carbonLaw", category: "general" },
    // { id: "trendline", category: "general" },
    // { id: "parisAlignment", category: "general" },
    // { id: "interpretingOnTrack", category: "general" },
    { id: "emissionTypes", category: "general" },
  ],
  municipalityAndRegion: [
    {
      id: "municipalityAndRegionDataOverview",
      category: "municipalityAndRegion",
    },
    { id: "sources", category: "municipalityAndRegion" },
    { id: "municipalityKPIs", category: "municipalityAndRegion" },
    {
      id: "climatePlanContentKpis",
      category: "municipalityAndRegion",
      stageOnly: true,
    },
  ],
  nation: [{ id: "nationEmissionsLayers", category: "nation" }],
  company: [
    { id: "companyDataOverview", category: "company" },
    { id: "companyDataCollection", category: "company" },
    { id: "emissionCategories", category: "company" },
    { id: "historicalData", category: "company" },
    { id: "relatableNumbers", category: "company" },
  ],
};

// Function to get a method by ID
export const getMethodById = (id: string): MethodType | undefined => {
  for (const category in methodologySections) {
    const method = methodologySections[category].find((m) => m.id === id);
    if (method) return method;
  }
  return undefined;
};

/** Stage-only methods are visible only when `includeStageOnly` is true. */
export const isMethodVisible = (
  method: MethodType,
  includeStageOnly: boolean,
): boolean => includeStageOnly || !method.stageOnly;

// Function to get related methods
export const getRelatedMethods = (methodId: string): MethodType[] => {
  const method = getMethodById(methodId);
  if (!method || !method.relatedMethods || method.relatedMethods.length === 0) {
    return [];
  }

  return method.relatedMethods
    .map((id) => getMethodById(id))
    .filter((m): m is MethodType => m !== undefined);
};

// Function to get all methods as a flat array
export const getAllMethods = (options?: {
  includeStageOnly?: boolean;
}): MethodType[] => {
  const includeStageOnly = options?.includeStageOnly ?? false;
  return Object.values(methodologySections)
    .flat()
    .filter((method) => isMethodVisible(method, includeStageOnly));
};
