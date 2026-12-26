import { HeadphonesIcon } from "@phosphor-icons/react";
import { shortCount } from "./tuner";

/** Quantas pessoas estão ouvindo a rádio agora. `text` contém o marcador {count}. */
export function Audience({ count, text, className }: { count: number; text: string; className?: string }) {
  const { lang } = document.documentElement;
  const label = text.replace("{count}", () => count.toLocaleString(lang));
  return (
    <span className={className} data-tip={label}>
      <HeadphonesIcon weight="fill" aria-hidden="true" />
      <span aria-hidden="true">{shortCount(count, lang)}</span>
      <span className="sr-only">{label}</span>
    </span>
  );
}
