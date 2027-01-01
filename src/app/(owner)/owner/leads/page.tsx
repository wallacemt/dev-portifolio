import { Suspense } from "react";
import { LeadsInbox } from "@/components/Owner/Leads/LeadsInbox";

export default function LeadsPage() {
  return <Suspense><LeadsInbox /></Suspense>;
}
