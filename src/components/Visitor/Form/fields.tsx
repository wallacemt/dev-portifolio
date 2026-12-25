"use client";
import { CaretDownIcon, CheckIcon } from "@phosphor-icons/react";
import * as Select from "@radix-ui/react-select";
import type { ComponentProps, ReactNode } from "react";
import "./form.css";

/** Rótulo, campo e erro ligados entre si para leitores de tela. */
export function Field({ id, label, hint, error, count, children }: { id: string; label: string; hint?: string; error?: string; count?: string; children: ReactNode }) {
  return (
    <div className="field" data-error={error ? true : undefined}>
      <label htmlFor={id}>{label}{hint && <small>{hint}</small>}</label>
      {children}
      <div className="field-foot">
        {error && <p id={`${id}-error`} className="field-error">{error}</p>}
        {count && <span aria-hidden="true" className="field-count">{count}</span>}
      </div>
    </div>
  );
}

/** Atributos comuns de um campo dentro de `Field`. */
export const wired = (id: string, error?: string) => ({ id, "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-error` : undefined }) as const;

export interface Option { value: string; label: string; hint?: string }

const Mark = ({ many }: { many: boolean }) => <span className="choice-mark" data-many={many || undefined} aria-hidden="true"><CheckIcon weight="bold" /></span>;

/** Caixa de marcar sozinha, como um aceite. */
export const Check = ({ children, ...props }: ComponentProps<"input">) => (
  <label className="choice choice-alone"><input {...props} type="checkbox" /><Mark many /><span>{children}</span></label>
);

interface ChoicesProps {
  name: string;
  legend: string;
  hint?: string;
  options: Option[];
  value: string | string[];
  onChange: (value: string) => void;
  error?: string;
  /** Cartões largos em vez de fichas. */
  cards?: boolean;
  id?: string;
}

/** Fichas de escolha: uma só (`value` texto) ou várias (`value` lista). São campos de verdade, só que desenhados. */
export function Choices({ name, legend, hint, options, value, onChange, error, cards, id }: ChoicesProps) {
  const many = Array.isArray(value);
  return (
    <fieldset className={`choices ${cards ? "choices-cards" : ""}`} id={id} aria-describedby={error ? `${name}-error` : undefined} aria-invalid={error ? true : undefined}>
      <legend>{legend}{hint && <small>{hint}</small>}</legend>
      <div>
        {options.map((option) => {
          const checked = many ? value.includes(option.value) : value === option.value;
          return (
            <label key={option.value} className="choice">
              <input type={many ? "checkbox" : "radio"} name={name} value={option.value} checked={checked} onChange={() => onChange(option.value)} />
              <Mark many={many} />
              <span>{option.label}{option.hint && <small>{option.hint}</small>}</span>
            </label>
          );
        })}
      </div>
      {error && <p id={`${name}-error`} className="field-error">{error}</p>}
    </fieldset>
  );
}

/** O Radix não aceita valor vazio: "todas" viaja com este nome. */
const ALL = "__all";

/** Lista suspensa do site, no lugar da do navegador. */
export function Picker({ label, value, onChange, options, all }: { label: string; value: string; onChange: (value: string) => void; options: Option[]; all: string }) {
  return (
    <Select.Root value={value || ALL} onValueChange={(next) => onChange(next === ALL ? "" : next)}>
      <Select.Trigger className="picker" aria-label={label} data-chosen={value ? true : undefined}>
        <Select.Value />
        <Select.Icon><CaretDownIcon aria-hidden="true" weight="bold" /></Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content className="picker-list" position="popper" sideOffset={6} data-lenis-prevent>
          <Select.Viewport>
            {[{ value: ALL, label: all }, ...options].map((option) => (
              <Select.Item key={option.value} value={option.value} className="picker-item">
                <Select.ItemText>{option.label}</Select.ItemText>
                <Select.ItemIndicator><CheckIcon aria-hidden="true" weight="bold" /></Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}

export const Input = (props: ComponentProps<"input">) => <input {...props} className="field-input" />;
