import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";
import {
  climatePlanWizardProgress,
  climatePlanWizardSteps,
  PICKER_STEP,
  type WizardStep,
} from "./climatePlanContent";
import { EmissionsStep } from "./ClimatePlanEmissionsStep";
import { FieldsStep } from "./ClimatePlanFieldsStep";
import { MunicipalityStep } from "./ClimatePlanMunicipalityStep";
import { actionButtonClassName } from "./climatePlanStyles";
import { SectionPicker } from "./ClimatePlanSectionPicker";
import { useClimatePlanWizard } from "./useClimatePlanWizard";

function FillProgress({
  step,
  steps,
  scale,
}: {
  step: number;
  steps: number;
  scale: number;
}) {
  const current = step + 1;

  return (
    <div>
      <h1 className="mb-3 text-base font-light text-grey">Klimatplan</h1>
      <div
        className="h-1.5 w-full overflow-hidden rounded-full bg-white/10"
        role="progressbar"
        aria-valuenow={current}
        aria-valuemin={1}
        aria-valuemax={steps}
        aria-label="Steg i klimatplanen"
      >
        <div
          className="h-full w-full origin-left rounded-full bg-orange-2 transition-transform duration-300 motion-reduce:transition-none"
          style={{ transform: `scaleX(${scale})` }}
        />
      </div>
    </div>
  );
}

function DoneMark({ label }: { label: string }) {
  return (
    <div className="mb-4 flex items-center gap-4">
      <span
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-orange-2 text-black duration-500 animate-in fade-in zoom-in-50 motion-reduce:animate-none"
        aria-hidden
      >
        <svg
          viewBox="0 0 24 24"
          className="h-9 w-9"
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path
            d="M5 12.5l4.5 4.5L19 7.5"
            pathLength={1}
            strokeDasharray={1}
            className="animate-check-draw motion-reduce:animate-none"
          />
        </svg>
      </span>
      <p className="text-4xl font-light text-white md:text-5xl">{label}</p>
    </div>
  );
}

const STEP_HEADING_ID = "climate-plan-step-heading";

function StepHeading({ step }: { step: WizardStep }) {
  return (
    <div>
      {step.kind === "download" ? (
        <DoneMark label={step.kicker} />
      ) : (
        <p className="text-base text-grey">{step.kicker}</p>
      )}
      <Text
        variant="h4"
        as="h2"
        id={STEP_HEADING_ID}
        tabIndex={-1}
        className="mt-1 focus:outline-none"
      >
        {step.title}
      </Text>
      {step.intro && (
        <p className="mt-3 max-w-2xl text-base text-grey">{step.intro}</p>
      )}
      {step.example && (
        <p className="mt-3 max-w-2xl text-base italic text-grey">
          <span className="not-italic text-white/80">Exempel: </span>
          {step.example.text}{" "}
          <span className="not-italic">(från {step.example.municipality})</span>
        </p>
      )}
      {step.tip && (
        <p className="mt-4 max-w-2xl rounded-md bg-black-2 px-4 py-3 text-base text-grey">
          <span className="text-white">Tips. </span>
          {step.tip}
        </p>
      )}
    </div>
  );
}

export function ClimatePlanView() {
  const wizard = useClimatePlanWizard();
  const steps = useMemo(
    () => climatePlanWizardSteps(wizard.included),
    [wizard.included],
  );
  const [stepId, setStepId] = useState(steps[0].id);
  const stepIndex = Math.max(
    0,
    steps.findIndex((item) => item.id === stepId),
  );
  const step = steps[stepIndex];
  const goTo = (index: number) => setStepId(steps[index].id);
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === steps.length - 1;
  const centerStep = step.kind === "municipality" || step.kind === "download";
  const canContinue = !isFirst || wizard.selectedName != null;
  const scrollRef = useRef<HTMLDivElement>(null);
  const shownStepId = useRef(step.id);

  // The footer and "Lägg till eller ta bort åtgärder" buttons can unmount on
  // step change, so focus moves to the new heading; that also announces the
  // step to screen readers.
  useLayoutEffect(() => {
    if (shownStepId.current === step.id) return;
    shownStepId.current = step.id;
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    document.getElementById(STEP_HEADING_ID)?.focus({ preventScroll: true });
  }, [step.id]);

  return (
    <div className="mx-auto flex h-[calc(100dvh-9rem)] min-h-[32rem] w-full max-w-[960px] flex-col">
      <FillProgress
        step={stepIndex}
        steps={steps.length}
        scale={climatePlanWizardProgress(steps, stepIndex)}
      />

      <div
        ref={scrollRef}
        className="flex min-h-0 flex-1 flex-col overflow-y-auto py-6"
      >
        {/* my-auto, not justify-center: centred content taller than the
            container would overflow upwards, out of scroll reach. */}
        <div
          className={cn(
            centerStep && "my-auto",
            step.grow && "flex min-h-0 flex-1 flex-col",
          )}
        >
          <StepHeading step={step} />
          <div
            className={cn("mt-6", step.grow && "flex min-h-0 flex-1 flex-col")}
          >
            {step.kind === "municipality" && (
              <MunicipalityStep wizard={wizard} />
            )}
            {step.kind === "emissions" && (
              <EmissionsStep
                figures={wizard.figures}
                sectorsLoading={wizard.sectorsLoading}
                sectorsFailed={wizard.sectorsFailed}
              />
            )}
            {step.kind === "fields" && (
              <FieldsStep
                step={step}
                answers={wizard.answers}
                onAnswer={wizard.setAnswer}
                municipalityName={wizard.selectedName}
              />
            )}
            {step.kind === "sections" && (
              <SectionPicker
                included={wizard.included}
                onToggle={wizard.setIncluded}
              />
            )}
            {step.kind === "download" && (
              <div className="flex flex-col items-start">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  disabled={
                    !wizard.selectedName ||
                    wizard.downloading ||
                    wizard.sectorsLoading
                  }
                  className={cn(
                    "w-fit gap-2 disabled:opacity-50",
                    actionButtonClassName,
                  )}
                  onClick={() => void wizard.download()}
                >
                  <Download className="h-4 w-4" aria-hidden />
                  {wizard.downloading
                    ? "Skapar fil…"
                    : wizard.sectorsLoading
                      ? "Hämtar siffror…"
                      : "Ladda ner"}
                </Button>
                {wizard.downloadError && (
                  <p className="mt-3 text-base text-pink-3">
                    {wizard.downloadError}
                  </p>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  className="mt-6 h-auto px-0 py-1 text-base underline underline-offset-4 hover:bg-transparent hover:text-white/80"
                  onClick={() => setStepId(PICKER_STEP.id)}
                >
                  Lägg till eller ta bort åtgärder
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        {!isFirst && (
          <Button
            type="button"
            variant="ghost"
            size="lg"
            onClick={() => goTo(stepIndex - 1)}
          >
            Tillbaka
          </Button>
        )}
        {!isLast && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            className={actionButtonClassName}
            disabled={!canContinue}
            onClick={() => goTo(stepIndex + 1)}
          >
            Nästa
          </Button>
        )}
      </div>
    </div>
  );
}
