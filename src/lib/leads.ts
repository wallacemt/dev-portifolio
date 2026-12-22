import type { BudgetRange, Lead } from "@/types/leads";

export const LEAD_STATUS = { new: "Novo", seen: "Visto", replied: "Respondido", archived: "Arquivado" } as const;
export const LEAD_STATUS_TOTAL = { new: "Novos", seen: "Vistos", replied: "Respondidos", archived: "Arquivados" } as const;
export const LEAD_KIND = { project: "Projeto", recruiter: "Recrutador" } as const;
export const ARCHIVE_REASONS = { no_fit: "Fora do perfil", spam: "Spam", other: "Outro motivo" } as const;

/** Rótulos dos valores fechados do formulário de contato; valor desconhecido aparece cru. */
export const LEAD_LABELS: Record<string, string> = {
  idea: "Só a ideia", partial: "Parcialmente pronto", live: "Já está no ar",
  urgent: "Urgente", "1m": "Até 1 mês", "1to3m": "De 1 a 3 meses", flexible: "Flexível",
  react_next: "React / Next.js", node: "Node.js", java_spring: "Java / Spring", go: "Go", flutter: "Flutter",
  wordpress: "WordPress", no_preference: "Sem preferência", other: "Outro",
  payments: "Pagamentos", email: "E-mail", whatsapp: "WhatsApp", ai: "IA", erp_crm: "ERP / CRM", social_login: "Login social",
  yes: "Sim", no: "Não", unknown: "Não sabe",
  design: "Design", requirements: "Requisitos", references: "Referências",
  landing: "Landing", contact: "Contato", services: "Serviços", experience: "Experiência",
};
export const leadLabel = (value: string) => LEAD_LABELS[value] ?? value;

export function formatRange({ min, max }: Pick<BudgetRange, "min" | "max">, currency: string): string {
  const money = (value: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency, maximumFractionDigits: 0 }).format(value);
  if (min === null && max === null) return "Sem limite";
  if (min === null) return `Até ${money(max as number)}`;
  return max === null ? `Acima de ${money(min)}` : `${money(min)} a ${money(max)}`;
}

/** Canal que a pessoa pediu primeiro; o outro só aparece se houver dado para ele. */
export function replyLinks(lead: Pick<Lead, "name" | "email" | "phone" | "language" | "preferredChannel">) {
  const pt = lead.language === "pt";
  const [firstName] = lead.name.trim().split(/\s+/);
  const greeting = pt ? `Olá, ${firstName}!` : `Hi ${firstName},`;
  const subject = pt ? "Sobre sua mensagem no wallacedev.com.br" : "About your message on wallacedev.com.br";
  const email = {
    channel: "email" as const,
    href: `mailto:${encodeURIComponent(lead.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`${greeting}\n\n`)}`,
  };
  const digits = lead.phone?.replace(/\D/g, "") ?? "";
  if (digits.length < 8) return [email];
  // Sem "+", 10 ou 11 dígitos é telefone brasileiro com DDD e o wa.me exige o código do país.
  const international = !lead.phone?.trim().startsWith("+") && (digits.length === 10 || digits.length === 11) ? `55${digits}` : digits;
  const whatsapp = { channel: "whatsapp" as const, href: `https://wa.me/${international}?text=${encodeURIComponent(greeting)}` };
  return lead.preferredChannel === "whatsapp" ? [whatsapp, email] : [email, whatsapp];
}

/** Três limites por moeda definem as quatro faixas, então elas são sempre contíguas. */
export const rangesToLimits = (ranges: BudgetRange[]) => ranges.slice(0, 3).map(({ max }) => max ?? 0);
export const limitsToRanges = ([a, b, c]: number[]): BudgetRange[] => [
  { key: "r1", min: null, max: a },
  { key: "r2", min: a, max: b },
  { key: "r3", min: b, max: c },
  { key: "r4", min: c, max: null },
];
export function limitsError(limits: number[]): string {
  if (limits.some((value) => !Number.isInteger(value) || value <= 0)) return "Informe valores inteiros maiores que zero.";
  return limits.every((value, index) => index === 0 || value > limits[index - 1]) ? "" : "Cada limite precisa ser maior que o anterior.";
}
