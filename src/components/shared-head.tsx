import { MotionConfigProvider } from "@/components/motion-config-provider";
import TopLoadingBar from "@/components/ui/top-loading-bar";

export function SharedProviders({ children }: { children: React.ReactNode }) {
  return <MotionConfigProvider><TopLoadingBar />{children}</MotionConfigProvider>;
}
