import type { Metadata } from "next";
import { DesignSystem } from "@/components/Visitor/DesignSystem/DesignSystem";
import { getSiteURL } from "@/lib/axios";

/** Só em português: os outros idiomas mostram a mesma página e apontam para esta. */
export const metadata: Metadata = {
  title: "Design system — Wallace Santana",
  description: "Cores, fontes, vidro, botões e movimento do portfólio, com os componentes de verdade.",
  alternates: { canonical: `${getSiteURL()}/watch/pt/design-system` },
};

export default function Page() {
  return <DesignSystem />;
}
