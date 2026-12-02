import type { ChangeEvent } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import type { ClimatePlanField, WizardStep } from "./climatePlanContent";

export const controlClassName =
  "w-full rounded-md border border-white/10 bg-black-1 px-3 py-2 text-base font-light text-white placeholder:text-grey focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/40";

const checkboxClassName =
  "mt-1 border-white/40 data-[state=checked]:bg-orange-2 data-[state=checked]:text-black";

function TextQuestion({
  field,
  value,
  onChange,
  grow,
  hideLabel,
}: {
  field: ClimatePlanField;
  value: string;
  onChange: (value: string) => void;
  grow?: boolean;
  hideLabel?: boolean;
}) {
  const shared = {
    id: field.id,
    value,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange(event.target.value),
    placeholder: value ? undefined : field.placeholder,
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
        <p className="mt-2 text-sm text-grey">{field.hint}</p>
      )}
    </div>
  );
}

function CheckQuestion({
  id,
  label,
  hint,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-start gap-3">
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(next) => onChange(next === true)}
        className={checkboxClassName}
      />
      <div>
        <label htmlFor={id} className="text-base text-white">
          {label}
        </label>
        {hint && <p className="mt-1 text-sm text-grey">{hint}</p>}
      </div>
    </div>
  );
}

function StepFields({
  step,
  answers,
  checks,
  onAnswer,
  onCheck,
}: {
  step: WizardStep;
  answers: Record<string, string>;
  checks: Record<string, boolean>;
  onAnswer: (id: string, value: string) => void;
  onCheck: (id: string, checked: boolean) => void;
}) {
  const checksOnly = step.fields.every((field) => field.kind === "checkbox");
  const inputsOnly = step.fields.every((field) => field.kind === "input");
  const single = step.fields.length === 1;

  if (checksOnly) {
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
        {step.fields.map((field) => (
          <CheckQuestion
            key={field.id}
            id={field.id}
            label={field.label}
            hint={field.hint}
            checked={checks[field.id] ?? false}
            onChange={(checked) => onCheck(field.id, checked)}
          />
        ))}
      </div>
    );
  }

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
        />
      ))}
    </div>
  );
}

export function FieldsStep({
  step,
  answers,
  checks,
  included,
  onAnswer,
  onCheck,
  onInclude,
}: {
  step: WizardStep;
  answers: Record<string, string>;
  checks: Record<string, boolean>;
  included: boolean;
  onAnswer: (id: string, value: string) => void;
  onCheck: (id: string, checked: boolean) => void;
  onInclude: (include: boolean) => void;
}) {
  const fields = (
    <StepFields
      step={step}
      answers={answers}
      checks={checks}
      onAnswer={onAnswer}
      onCheck={onCheck}
    />
  );
  if (!step.optional) return fields;

  return (
    <div className={cn("flex flex-col gap-6", step.grow && "min-h-0 flex-1")}>
      <CheckQuestion
        id={`include-${step.id}`}
        label="Ta med i planen"
        hint={
          step.fields.length > 1
            ? `Tillval: ${step.fields.map((field) => field.label.toLocaleLowerCase("sv")).join(", ")}.`
            : "Tillval. Utan bock lämnas avsnittet utanför planen."
        }
        checked={included}
        onChange={onInclude}
      />
      {included && fields}
    </div>
  );
}
