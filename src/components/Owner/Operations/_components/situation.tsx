import { CircleCheck, CircleHelp, CircleX, TriangleAlert } from "lucide-react";
import { SITUATION_LABEL } from "@/lib/operations";
import { cn } from "@/lib/utils";
import type { Situation } from "@/types/operations";

export const SITUATION_STYLE = {
  online: { Icon: CircleCheck, color: "text-green-400" },
  degraded: { Icon: TriangleAlert, color: "text-role-action" },
  offline: { Icon: CircleX, color: "text-destructive" },
  unknown: { Icon: CircleHelp, color: "text-muted-foreground" },
};

export function SituationTag({ status, className }: { status: Situation; className?: string }) {
  const { Icon, color } = SITUATION_STYLE[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium", color, className)}>
      <Icon aria-hidden="true" className="size-4 shrink-0" />{SITUATION_LABEL[status]}
    </span>
  );
}
