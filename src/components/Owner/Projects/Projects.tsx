import type { Project } from "@/types/projects";
import type { CrudState } from "@/types/utilis";
import { ProjectsManager } from "./ProjectsManager";

export async function ProjectsPageCRUD({ state }: { state: CrudState }) {
  const { state: mode, id } = await state;
  // O formulário só usa o id: ele busca o registro completo na API do admin.
  const editing = mode === "edit" && id ? ({ id } as Project) : null;
  return <ProjectsManager key={`${mode}-${id}`} initial={mode === "create" ? "new" : editing} />;
}
