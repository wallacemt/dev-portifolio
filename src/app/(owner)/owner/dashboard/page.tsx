import { Dashboard } from "@/components/Owner/Dashboard/Dashboard";
import { OwnerPage } from "@/components/Owner/owner-kit";
import { Skeleton } from "@/components/ui/skeleton";
import { Suspense } from "react";

export default async function OwnerDashboardPage() {
  return (
    <Suspense fallback={
      <OwnerPage title="Dashboard" description="O que precisa de você e como o portfólio está indo.">
        <Skeleton className="h-96 w-full" aria-label="Carregando o painel" />
      </OwnerPage>
    }>
      <Dashboard />
    </Suspense>
  );
}
