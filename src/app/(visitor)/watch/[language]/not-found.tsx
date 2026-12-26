"use client";
import dynamic from "next/dynamic";
import { useLanguage } from "@/contexts/LanguageContext";

/** Só baixa quando alguém se perde. */
const LostStation = dynamic(() => import("@/components/Visitor/Lost/LostStation").then((module) => module.LostStation));

export default function NotFound() {
  const { language } = useLanguage();
  return <LostStation language={language} />;
}
