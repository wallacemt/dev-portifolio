"use client";
import { useState } from "react";
import { Check, Choices, Field, wired } from "@/components/Visitor/Form/fields";

export function FormSpecimen() {
  const [choice, setChoice] = useState("noite");
  return (
    <form className="grid gap-4" onSubmit={(event) => event.preventDefault()}>
      <Field id="ds-nome" label="Nome" hint="como quer ser chamado">
        <input {...wired("ds-nome")} className="field-input" placeholder="Seu nome" />
      </Field>
      <Choices
        name="ds-hora"
        legend="Hora da cena"
        value={choice}
        onChange={setChoice}
        options={[
          { value: "tarde", label: "Tarde" },
          { value: "noite", label: "Noite" },
        ]}
      />
      <Check defaultChecked>Ligar o som</Check>
    </form>
  );
}
