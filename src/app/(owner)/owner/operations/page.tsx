import type { Metadata } from "next";
import { Suspense } from "react";
import { OperationsCenter } from "@/components/Owner/Operations/OperationsCenter";

export const metadata: Metadata = { title: "Central de projetos" };

export default function OperationsPage() {
  return <Suspense><OperationsCenter /></Suspense>;
}
