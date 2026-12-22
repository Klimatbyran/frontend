import { useTranslation } from "react-i18next";
import { ContentSection } from "@/components/layout/ContentSection";

export const ClimatePlanContentKpisContent = () => {
  const { t } = useTranslation();
  const base = "methodsPage.municipalityAndRegion.climatePlanContentKpis";

  const whatItMeasures = t(`${base}.whatItMeasures`, {
    returnObjects: true,
  }) as string[];
  const whatItDoesNot = t(`${base}.whatItDoesNotMeasure`, {
    returnObjects: true,
  }) as string[];
  const steps = t(`${base}.steps`, {
    returnObjects: true,
  }) as Array<{ title: string; body: string }>;
  const coverageSteps = t(`${base}.coverageSteps`, {
    returnObjects: true,
  }) as Array<{ title: string; body: string }>;
  const caveats = t(`${base}.caveats`, {
    returnObjects: true,
  }) as string[];
  const shiftCategories = t(`${base}.shiftCategories`, {
    returnObjects: true,
  }) as Array<{ name: string; definition: string; examples: string }>;
  const readingPoints = t(`${base}.readingPoints`, {
    returnObjects: true,
  }) as Array<{ label: string; body: string }>;

  return (
    <div className="prose prose-invert mx-auto space-y-8">
      <p>{t(`${base}.paragraph1`)}</p>
      <p className="text-sm text-grey">
        {t(`${base}.version`, { version: t(`${base}.methodVersion`) })}
      </p>

      <ContentSection title={t(`${base}.whatItMeasuresTitle`)}>
        <ul className="list-disc space-y-1.5 pl-5">
          {whatItMeasures.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </ContentSection>

      <ContentSection title={t(`${base}.whatItDoesNotTitle`)}>
        <ul className="list-disc space-y-1.5 pl-5">
          {whatItDoesNot.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </ContentSection>

      <ContentSection title={t(`${base}.readingTitle`)}>
        <p>{t(`${base}.readingLead`)}</p>
        <div className="mt-4 space-y-4">
          {readingPoints.map((point) => (
            <div key={point.label}>
              <p className="font-medium text-white">{point.label}</p>
              <p className="text-sm text-grey">{point.body}</p>
            </div>
          ))}
        </div>
      </ContentSection>

      <ContentSection title={t(`${base}.coverageStepsTitle`)}>
        <div className="space-y-4">
          {coverageSteps.map((step) => (
            <div key={step.title}>
              <p className="font-medium text-white">{step.title}</p>
              <p className="text-sm text-grey">{step.body}</p>
            </div>
          ))}
        </div>
      </ContentSection>

      <ContentSection title={t(`${base}.stepsTitle`)}>
        <div className="space-y-4">
          {steps.map((step) => (
            <div key={step.title}>
              <p className="font-medium text-white">{step.title}</p>
              <p className="text-sm text-grey">{step.body}</p>
            </div>
          ))}
        </div>
      </ContentSection>

      <ContentSection title={t(`${base}.shiftCategoriesTitle`)}>
        <p>{t(`${base}.shiftCategoriesLead`)}</p>
        <div className="mt-4 space-y-4">
          {shiftCategories.map((category) => (
            <div key={category.name}>
              <p className="font-medium text-white">{category.name}</p>
              <p className="text-sm text-grey">{category.definition}</p>
              <p className="text-sm text-grey">{category.examples}</p>
            </div>
          ))}
        </div>
      </ContentSection>

      <ContentSection title={t(`${base}.caveatsTitle`)}>
        <ul className="list-disc space-y-1.5 pl-5">
          {caveats.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </ContentSection>
    </div>
  );
};
