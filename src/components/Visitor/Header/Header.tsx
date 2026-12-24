import { HidingHeader } from "./_components/hiding-header";
import { NavItems } from "./_components/navitems";
import { getAvailableLanguages, getNavbarItems } from "@/services/utilisApi";

interface NavItemsProps {
  language: string;
}
export default async function Header({ language }: NavItemsProps) {
  const lang = await getAvailableLanguages();
  const menuItens = await getNavbarItems(language);
  return (
    <HidingHeader>
      <NavItems menuItens={menuItens.itens} languages={lang} language={language} />
    </HidingHeader>
  );
}
