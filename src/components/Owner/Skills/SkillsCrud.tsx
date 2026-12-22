import { notFound } from "next/navigation";
import { getSkillNotFilter } from "@/services/skillsApi";
import type { Skill } from "@/types/skills";
import type { CrudState } from "@/types/utilis";
import { SkillsManager } from "./SkillsManager";

export async function SkillsCrud({ state }: { state: CrudState }) {
  const { state: mode, id } = await state;
  let editing: Skill | null = null;
  if (mode === "edit" && id) {
    editing = (await getSkillNotFilter()).skills.find((skill) => skill.id === id) ?? null;
    if (!editing) notFound();
  }
  return <SkillsManager key={`${mode}-${id}`} initial={mode === "create" ? "new" : editing} />;
}
