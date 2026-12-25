import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import type { CSSProperties } from "react";

interface SectionHeadingProps {
  title: string;
  description?: string | null;
  action?: { href: string; label: string };
}

/** Título de seção da landing, com o link "ver todos" alinhado à base. */
export function SectionHeading({ title, description, action }: SectionHeadingProps) {
  return (
    <div className="grid grid-cols-[1fr_auto] items-end gap-x-6 gap-y-2">
      <h2 className="panel-title font-principal col-span-2 text-foreground">
        <span className="mask"><span className="act act-title block origin-bottom-left">{title}</span></span>
      </h2>
      <p className="act max-w-xl text-pretty text-foreground/80" style={{ "--i": 2 } as CSSProperties}>{description}</p>
      {action && (
        <div className="act" style={{ "--i": 3 } as CSSProperties}>
          <Link href={action.href} className="link-line inline-flex min-h-11 w-fit items-center gap-2 font-semibold whitespace-nowrap text-foreground">
            {/* A tradução traz uma seta no texto; aqui ela é um ícone. */}
            {action.label.replace(/\s*→\s*$/, "")} <ArrowUpRightIcon aria-hidden="true" weight="bold" />
          </Link>
        </div>
      )}
    </div>
  );
}
