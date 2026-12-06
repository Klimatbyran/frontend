import { Check, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  actionButtonClassName,
  focusOutlineClassName,
  mutedTextClassName,
} from "./climatePlanStyles";
import {
  OPTIONAL_STEPS,
  stepSectionName,
  type WizardStep,
} from "./climatePlanContent";

function stepSummary(step: WizardStep): string | undefined {
  if (step.fields.length === 1) return step.fields[0].hint ?? step.intro;
  return step.fields.map((field) => field.label).join(", ");
}

export function SectionPicker({
  included,
  onToggle,
}: {
  included: Record<string, boolean>;
  onToggle: (stepId: string, include: boolean) => void;
}) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {OPTIONAL_STEPS.map((step) => {
        const selected = included[step.id] ?? false;
        return (
          <li key={step.id}>
            <button
              type="button"
              aria-pressed={selected}
              onClick={() => onToggle(step.id, !selected)}
              className={cn(
                "flex h-full w-full items-start gap-3 rounded-md p-4 text-left transition-colors",
                focusOutlineClassName,
                selected
                  ? "bg-orange-3/25 hover:bg-orange-3/30"
                  : "bg-black-2 hover:bg-black-1",
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                  selected ? "bg-orange-2 text-black" : "bg-white/20",
                )}
                aria-hidden
              >
                {selected && <Check className="h-3.5 w-3.5" />}
              </span>
              <span>
                <span className={cn("block text-sm", mutedTextClassName)}>
                  {stepSectionName(step)}
                </span>
                <span className="block text-base text-white">{step.title}</span>
                <span className={cn("mt-1 block text-sm", mutedTextClassName)}>
                  {stepSummary(step)}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function AddSectionList({
  included,
  onAdd,
}: {
  included: Record<string, boolean>;
  onAdd: (stepId: string) => void;
}) {
  const skipped = OPTIONAL_STEPS.filter((step) => !included[step.id]);
  if (skipped.length === 0) return null;

  return (
    <div>
      <p className="mb-3 text-base text-grey">Lägg till ett tillval</p>
      <ul className="flex flex-wrap gap-2">
        {skipped.map((step) => (
          <li key={step.id}>
            <Button
              type="button"
              variant="outline"
              className={cn("gap-2", actionButtonClassName)}
              onClick={() => onAdd(step.id)}
            >
              <Plus className="h-4 w-4" aria-hidden />
              {step.title}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
