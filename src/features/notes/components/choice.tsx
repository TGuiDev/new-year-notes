"use client";

import { Label, Radio, RadioGroup } from "react-aria-components";
import { cx } from "@/utils/cx";

/** Escolha única em peças visuais (papel, letra, selo), navegável pelas setas. */
export function Choice<T extends string>({ label, value, onChange, options, className }: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string; art: React.ReactNode }[];
  className?: string;
}) {
  return (
    <RadioGroup value={value} onChange={(v) => onChange(v as T)} className="flex flex-col gap-2">
      <Label className="text-body-medium text-text-primary">{label}</Label>
      <div className={cx("grid gap-2", className)}>
        {options.map((option) => (
          <Radio
            key={option.value}
            value={option.value}
            className={cx(
              "flex min-h-11 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-border-button-default p-2 text-center text-caption-1-medium text-text-secondary outline-none transition-colors",
              "hover:border-border-button-hover data-[selected]:border-sol data-[selected]:bg-background-tertiary-default data-[selected]:text-text-primary",
              "data-[focus-visible]:ring-2 data-[focus-visible]:ring-border-focus-ring",
            )}
          >
            {option.art}
            {option.label}
          </Radio>
        ))}
      </div>
    </RadioGroup>
  );
}
