import { ProjectsPageCRUD } from "@/components/Owner/Projects/Projects";

interface OwnerProjectCRUDProps {
  searchParams: Promise<{
    state?: "edit" | "all" | "create";
    id?: string;
  }>;
}

export default async function OwnerProjectsPage({ searchParams }: OwnerProjectCRUDProps) {
  const params = await searchParams;
  const state = params.state || "all";
  const id = params.id;

  return <ProjectsPageCRUD state={Promise.resolve({ state, id })} />;
}
