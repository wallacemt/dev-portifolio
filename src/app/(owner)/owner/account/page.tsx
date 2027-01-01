import { Suspense } from "react";
import { AccountOwner } from "@/components/Owner/Account/Account";
import { Skeleton } from "@/components/ui/skeleton";

export default function AccountPage() {
  return (
    <Suspense fallback={<Skeleton className="m-4 h-96 max-w-4xl" aria-label="Carregando perfil" />}>
      <AccountOwner />
    </Suspense>
  );
}
