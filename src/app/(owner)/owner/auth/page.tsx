import { Login } from "@/components/Owner/Login/Login";
import { ownerNext } from "@/lib/owner-next";

interface AuthOwnerProps {
  searchParams: Promise<{ step?: "login" | "verify"; next?: string | string[] }>;
}
export default async function AuthOwner({ searchParams }: AuthOwnerProps) {
 
  const { step, next } = await searchParams;
  return <Login step={step} next={ownerNext(next)} />;
}
