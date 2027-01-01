import { LoginContent } from "./_components/login-content";
export function Login({ step, next }: { step?: "login" | "verify"; next: string | null }) {
  return <LoginContent step={step} next={next} />;
}
