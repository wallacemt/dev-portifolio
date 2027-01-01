"use client";

import { useCallback, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useOwner } from "@/contexts/OwnerContext";
import { getPricing } from "@/services/leadsApi";
import { LoadError, OwnerPage, OwnerTabs } from "../owner-kit";
import { useLoad } from "../use-load";
import { AccountForm, AccountRead, PasswordForm } from "./_components/account-form";
import { HeroConfig, HeroRead } from "./_components/hero-config";
import { PricingConfig, PricingRead } from "./_components/pricing-config";
import { EditButton, ProfileSection } from "./_components/profile-section";

type Section = "dados" | "hero" | "orcamento" | "senha";

export function AccountOwner() {
  const { owner, updatedAt, setOwner, error, handleOwner, isLoading } = useOwner();
  const pricing = useLoad(getPricing);
  const tab = useSearchParams().get("tab");
  const [editing, setEditing] = useState<Section | null>(null);
  const [refreshingOwner, setRefreshingOwner] = useState(false);
  const closeEditor = useCallback(() => setEditing(null), []);
  const refresh = async () => {
    if (tab === "orcamento") await pricing.reload();
    else if (owner) {
      setRefreshingOwner(true);
      try {
        await handleOwner(true);
      } finally {
        setRefreshingOwner(false);
      }
    }
    else await handleOwner();
  };

  return (
    <OwnerPage
      title="Perfil"
      description="Seus dados e as configurações do portfólio."
      help="Abra uma seção para conferir os dados e onde aparecem. Use Editar para fazer mudanças e Salvar para aplicá-las."
      onRefresh={refresh}
      refreshing={tab === "orcamento" ? pricing.loading || pricing.refreshing : isLoading || refreshingOwner}
      updatedAt={tab === "orcamento" ? pricing.updatedAt : updatedAt}
    >
      {owner?.id ? (
        <div className="max-w-4xl">
          <OwnerTabs tabs={[
            { value: "dados", label: "Dados pessoais", content: (
              <ProfileSection title="Dados pessoais" actions={
                <>
                  <EditButton title="Dados pessoais" disabled={refreshingOwner} onClick={() => setEditing("dados")} />
                  <Button variant="ghost" className="min-h-11" onClick={() => setEditing("senha")}>Trocar senha</Button>
                </>
              }>
                <AccountRead owner={owner} />
              </ProfileSection>
            ) },
            { value: "hero", label: "Topo e disponibilidade", content: (
              <ProfileSection title="Topo e disponibilidade" help="A frase, o manifesto e a disponibilidade aparecem em partes diferentes do site."
                actions={<EditButton title="Topo e disponibilidade" disabled={refreshingOwner} onClick={() => setEditing("hero")} />}>
                <HeroRead owner={owner} />
              </ProfileSection>
            ) },
            { value: "orcamento", label: "Orçamento", content: (
              <ProfileSection title="Orçamento" help="As faixas ajudam quem entra em contato a indicar quanto pretende investir."
                actions={pricing.data && <EditButton title="Orçamento" disabled={pricing.refreshing} onClick={() => setEditing("orcamento")} />}>
                {pricing.error && <LoadError full={!pricing.data} message={pricing.error} onRetry={pricing.reload} />}
                {!pricing.data && !pricing.error && <Skeleton className="h-40 w-full" />}
                {pricing.data && <PricingRead data={pricing.data} />}
              </ProfileSection>
            ) },
          ]} />
          {editing === "dados" && <AccountForm owner={owner} onUpdate={setOwner} onClose={closeEditor} />}
          {editing === "hero" && <HeroConfig owner={owner} onUpdate={setOwner} onClose={closeEditor} />}
          {editing === "orcamento" && pricing.data && <PricingConfig data={pricing.data} onUpdate={pricing.setData} onClose={closeEditor} />}
          {editing === "senha" && <PasswordForm onClose={closeEditor} />}
        </div>
      ) : error ? <LoadError full message={error} onRetry={handleOwner} /> : <Skeleton className="h-96 max-w-4xl" />}
    </OwnerPage>
  );
}
