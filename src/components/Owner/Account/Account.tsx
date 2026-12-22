"use client";

import { User } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useOwner } from "@/contexts/OwnerContext";
import { getOwner } from "@/services/ownerApi";
import { OwnerPage, OwnerTabs } from "../owner-kit";
import { AccountForm } from "./_components/account-form";
import { AiModelConfig } from "./_components/ai-model-config";
import { HeroConfig } from "./_components/hero-config";
import { PricingConfig } from "./_components/pricing-config";

export function AccountOwner() {
  const { owner, setOwner } = useOwner();
  const reload = async () => setOwner(await getOwner());
  return (
    <OwnerPage title="Perfil" icon={<User className="size-6" />} description="Seus dados e as configurações do portfólio.">
      {owner?.id ? (
        <OwnerTabs keepMounted tabs={[
          { value: "dados", label: "Dados pessoais", content: <AccountForm owner={owner} onUpdate={reload} /> },
          { value: "hero", label: "Topo da landing", content: <HeroConfig owner={owner} onUpdate={reload} /> },
          { value: "orcamento", label: "Orçamento", content: <PricingConfig /> },
          { value: "ia", label: "Modelo de IA", content: <AiModelConfig /> },
        ]} />
      ) : <Skeleton className="h-96 max-w-4xl" />}
    </OwnerPage>
  );
}
