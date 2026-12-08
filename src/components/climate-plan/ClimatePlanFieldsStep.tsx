import type { ChangeEvent } from "react";
import { cn } from "@/lib/utils";
import type { WizardStep } from "./climatePlanContent";
import {
  type ClimatePlanField,
  withMunicipalityName,
} from "./climatePlanQuestions";
import { controlClassName } from "./climatePlanStyles";

function TextQuestion({
  field,
  value,
  onChange,
  grow,
  hideLabel,
  municipalityName,
}: {
  field: ClimatePlanField;
  value: string;
  onChange: (value: string) => void;
  grow?: boolean;
  hideLabel?: boolean;
  municipalityName?: string | null;
}) {
  const shared = {
    id: field.id,
    value,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange(event.target.value),
    "aria-label": hideLabel ? field.label : undefined,
    className: controlClassName,
  };

  return (
    <div className={cn(grow && "flex min-h-0 flex-1 flex-col")}>
      {!hideLabel && (
        <label htmlFor={field.id} className="mb-2 block text-base text-white">
          {field.label}
        </label>
      )}
      {field.kind === "textarea" ? (
        <textarea
          {...shared}
          rows={grow ? undefined : 4}
          className={cn(
            shared.className,
            "resize-none",
            grow && "min-h-40 flex-1",
          )}
        />
      ) : (
        <div className="flex items-center gap-3">
          <input {...shared} type="text" />
          {field.unit && (
            <span className="shrink-0 text-base text-grey">{field.unit}</span>
          )}
        </div>
      )}
      {!hideLabel && field.hint && (
        <p className="mt-2 text-sm text-grey">
          {withMunicipalityName(field.hint, municipalityName)}
        </p>
      )}
    </div>
  );
}

export function FieldsStep({
  step,
  answers,
  onAnswer,
  municipalityName,
}: {
  step: WizardStep;
  answers: Record<string, string>;
  onAnswer: (id: string, value: string) => void;
  municipalityName?: string | null;
}) {
  const inputsOnly = step.fields.every((field) => field.kind === "input");
  const single = step.fields.length === 1;

  if (single && step.grow) {
    const field = step.fields[0];
    return (
      <TextQuestion
        field={field}
        value={answers[field.id] ?? ""}
        onChange={(value) => onAnswer(field.id, value)}
        grow
        hideLabel
      />
    );
  }

  return (
    <div
      className={cn("grid gap-6", inputsOnly && !single && "md:grid-cols-2")}
    >
      {step.fields.map((field) => (
        <TextQuestion
          key={field.id}
          field={field}
          value={answers[field.id] ?? ""}
          onChange={(value) => onAnswer(field.id, value)}
          hideLabel={single}
          municipalityName={municipalityName}
        />
      ))}
    </div>
  );
}
