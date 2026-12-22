import { notFound } from "next/navigation";
import { getFormations } from "@/services/formationApi";
import type { Formation } from "@/types/formations";
import type { CrudState } from "@/types/utilis";
import { FormationClientManager } from "./EducationClientManager";

export async function EducationPageCRUD({ state }: { state: CrudState }) {
  const { state: mode, id } = await state;
  let editing: Formation | null = null;
  if (mode === "edit" && id) {
    editing = (await getFormations()).formations.find((formation) => formation.id === id) ?? null;
    if (!editing) notFound();
  }
  return <FormationClientManager key={`${mode}-${id}`} initial={mode === "create" ? "new" : editing} />;
}
