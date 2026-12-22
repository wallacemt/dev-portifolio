import { z } from "zod";

export const optionalUrl = (message: string) => z.string().trim().url(message).or(z.literal(""));

/** As datas são meia-noite UTC: formatar no fuso local mostraria o dia anterior. */
export const dateInput = (value?: string | Date | null): string => {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toISOString().slice(0, 10) : "";
};
export const dateFromInput = (value: string) => new Date(`${value}T00:00:00.000Z`);

/** Grafias antigas que ainda existem no banco. */
const LEGACY: Record<string, string> = { progamationlenguage: "programmingLanguage" };

/** Valor do select que corresponde ao salvo; "" quando a opção não existe, para o dono escolher outra. */
export function matchOption(options: Record<string, string>, saved?: string | null): string {
  if (!saved) return "";
  const wanted = (LEGACY[saved.toLowerCase()] ?? saved).toLowerCase();
  return Object.keys(options).find((value) => value.toLowerCase() === wanted) ?? "";
}
