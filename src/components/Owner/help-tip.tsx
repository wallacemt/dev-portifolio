"use client";

import type { ReactNode } from "react";
import { CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function HelpTip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-11 text-role-link"
          aria-label={label}
        >
          <CircleHelp aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent sideOffset={5} collisionPadding={12} aria-label={label} onOpenAutoFocus={(event) => event.preventDefault()} className="max-w-[80vw] space-y-2 text-sm leading-relaxed text-foreground">
        {children}
      </PopoverContent>
    </Popover>
  );
}
