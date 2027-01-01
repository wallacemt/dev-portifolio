import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HelpTip } from "../../help-tip";

export type ProfileEditorProps = { onClose: () => void };

export function ProfileSection({ title, help, actions, children }: {
  title: string; help?: string; actions?: ReactNode; children: ReactNode;
}) {
  return (
    <Card className="min-w-0 bg-card">
      <CardHeader className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-h-11 items-center gap-1">
          <CardTitle><h2>{title}</h2></CardTitle>
          {help && <HelpTip label={`Sobre ${title.toLowerCase()}`}>{help}</HelpTip>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </CardHeader>
      <CardContent className="min-w-0 space-y-6">{children}</CardContent>
    </Card>
  );
}

export function EditButton({ title, onClick, disabled }: { title: string; onClick: () => void; disabled?: boolean }) {
  return <Button className="min-h-11" variant="outline" aria-label={`Editar ${title.toLowerCase()}`} onClick={onClick} disabled={disabled}>Editar</Button>;
}

export function ProfileValue({ label, hint, children }: { label: string; hint: string; children?: ReactNode }) {
  return (
    <div className="min-w-0 space-y-1 border-t border-border pt-3">
      <dt className="text-sm font-medium">{label}</dt>
      <dd className="wrap-anywhere whitespace-pre-wrap leading-relaxed">
        {(typeof children === "string" ? children.trim() && children : children) || <span className="text-sm text-muted-foreground">Não informado</span>}
      </dd>
      <dd className="text-xs leading-relaxed text-muted-foreground">{hint}</dd>
    </div>
  );
}
