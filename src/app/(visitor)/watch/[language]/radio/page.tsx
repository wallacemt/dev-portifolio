import { redirect } from "next/navigation";
import { radioPage } from "@/components/Visitor/Radio/station";

interface RadioPageProps {
  params: Promise<{ language: string }>;
  searchParams: Promise<{ clima?: string | string[] }>;
}

export default async function Page({ params, searchParams }: RadioPageProps) {
  const [{ language }, { clima }] = await Promise.all([params, searchParams]);
  const search = typeof clima === "string" ? new URLSearchParams({ clima }).toString() : "";
  redirect(radioPage(language, search));
}
