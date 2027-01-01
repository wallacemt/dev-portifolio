"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** As props vão para o campo, para o `Field` ligar rótulo, erro e foco a ele. */
export function PasswordInput({ toggleLabel, ...props }: React.ComponentProps<"input"> & { toggleLabel: string }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="flex gap-2">
      <Input {...props} type={visible ? "text" : "password"} className="h-11" />
      <Button type="button" variant="ghost" size="icon" className="size-11" aria-label={toggleLabel} aria-pressed={visible} onClick={() => setVisible(!visible)}>
        {visible ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
      </Button>
    </div>
  );
}
