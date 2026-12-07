import {
  type KeyboardEvent,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Download, Search } from "lucide-react";
import { OverviewStat } from "@/components/companies/detail/overview/OverviewStat";
import {
  detailStatItemClassName,
  detailStatsRowClassName,
} from "@/components/detail/detailStatsLayout";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";
import {
  climatePlanWizardProgress,
  climatePlanWizardSteps,
  PICKER_STEP,
  type WizardStep,
} from "./climatePlanContent";
import { FieldsStep } from "./ClimatePlanFieldsStep";
import { actionButtonClassName, controlClassName } from "./climatePlanStyles";
import { SectionPicker } from "./ClimatePlanSectionPicker";
import type { ClimatePlanFigures } from "./climatePlanFigures";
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

const STEP_HEADING_ID = "climate-plan-step-heading";

function StepHeading({ step }: { step: WizardStep }) {
  return (
    <div>
      <p className="text-base text-grey">{step.kicker}</p>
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

function MunicipalityStep({
  wizard,
}: {
  wizard: ReturnType<typeof useClimatePlanWizard>;
}) {
  const closeTimer = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const activeName = wizard.listOpen ? wizard.matches[activeIndex] : undefined;
  const activeId = activeName
    ? `municipality-option-${activeIndex}`
    : undefined;

  useEffect(
    () => () => {
      if (closeTimer.current != null) window.clearTimeout(closeTimer.current);
    },
    [],
  );

  useEffect(() => {
    if (activeId) {
      document.getElementById(activeId)?.scrollIntoView?.({ block: "nearest" });
    }
  }, [activeId]);

  function moveActive(delta: number) {
    if (wizard.matches.length === 0) return;
    if (!wizard.listOpen) openList();
    setActiveIndex((current) =>
      Math.min(
        wizard.matches.length - 1,
        Math.max(0, current < 0 && delta < 0 ? 0 : current + delta),
      ),
    );
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        moveActive(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        moveActive(-1);
        break;
      case "Enter":
        if (activeName) {
          event.preventDefault();
          wizard.selectMunicipality(activeName);
          setActiveIndex(-1);
        }
        break;
      case "Escape":
        if (wizard.listOpen) {
          event.preventDefault();
          wizard.setListOpen(false);
          setActiveIndex(-1);
        }
        break;
    }
  }

  function openList() {
    if (closeTimer.current != null) window.clearTimeout(closeTimer.current);
    wizard.setListOpen(true);
  }

  function scheduleClose() {
    if (closeTimer.current != null) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(
      () => wizard.setListOpen(false),
      150,
    );
  }

  return (
    <div className="mx-auto w-full max-w-xl">
      <label htmlFor="municipality" className="mb-2 block text-base">
        Kommun
      </label>
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50"
          aria-hidden
        />
        <input
          id="municipality"
          value={wizard.query}
          onChange={(event) => {
            wizard.changeQuery(event.target.value);
            setActiveIndex(event.target.value.trim() ? 0 : -1);
          }}
          onFocus={openList}
          onBlur={scheduleClose}
          onKeyDown={handleKeyDown}
          placeholder="Sök eller välj i listan"
          className={cn(controlClassName, "h-11 pl-9")}
          role="combobox"
          aria-expanded={wizard.listOpen}
          aria-controls="municipality-list"
          aria-autocomplete="list"
          aria-activedescendant={activeId}
          autoComplete="off"
        />
        <div
          hidden={!wizard.listOpen}
          className="absolute left-0 top-full z-30 mt-2 max-h-56 w-full overflow-y-auto rounded-md bg-black-2 shadow-lg"
        >
          {wizard.listOpen &&
            (wizard.municipalitiesLoading ? (
              <p className="px-3 py-2 text-base text-grey">Hämtar kommuner…</p>
            ) : wizard.matches.length === 0 ? (
              <p className="px-3 py-2 text-base text-grey">
                {wizard.municipalitiesMissing
                  ? "Kunde inte hämta kommuner."
                  : "Ingen kommun matchar."}
              </p>
            ) : null)}
          <ul id="municipality-list" role="listbox" aria-label="Kommuner">
            {wizard.listOpen &&
              wizard.matches.map((name, index) => (
                <li
                  key={name}
                  id={`municipality-option-${index}`}
                  role="option"
                  aria-selected={index === activeIndex}
                  className={cn(
                    "cursor-pointer px-3 py-2 text-base hover:bg-white/10",
                    index === activeIndex && "bg-white/10",
                  )}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => {
                    wizard.selectMunicipality(name);
                    setActiveIndex(-1);
                  }}
                >
                  {name}
                </li>
              ))}
          </ul>
        </div>
      </div>
      <p className="mt-3 text-base text-grey">
        {wizard.selectedName
          ? `${wizard.selectedName} är vald. Siffrorna i nästa steg hämtas från Klimatkollen.`
          : "Välj en kommun för att hämta utsläppen och gå vidare."}
      </p>
    </div>
  );
}

function EmissionsStep({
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

  // The footer and "Ändra tillval" buttons can unmount on step change, so focus
  // moves to the new heading; that also announces the step to screen readers.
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
                checks={wizard.checks}
                onAnswer={wizard.setAnswer}
                onCheck={wizard.setCheck}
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
                      : "Ladda ner Word"}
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
                  Ändra tillval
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
