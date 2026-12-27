/** Hora de Salvador em decimal (17h30 = 17.5), igual no servidor e no navegador. */
export function salvadorHour(date = new Date()): number {
  const [h, m] = new Intl.DateTimeFormat("en-GB", { timeZone: "America/Bahia", hour: "2-digit", minute: "2-digit" })
    .format(date)
    .split(":")
    .map(Number);
  return (h % 24) + m / 60;
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/** 0 = dia, 1 = noite. Amanhece das 4h45 às 6h e anoitece das 17h45 às 18h45. */
export const nightAmount = (hour: number) => (hour < 12 ? 1 - clamp((hour - 4.75) / 1.25) : clamp(hour - 17.75));

/** Quanto do pôr do sol cobre o dia: entra das 16h15 às 17h e fica até a noite fechar. */
export const sunsetAmount = (hour: number) => (nightAmount(hour) < 1 && hour >= 12 ? clamp((hour - 16.25) / 0.75) : 0);

/** 17.5 vira "17:30". */
export const clockOf = (hour: number) => `${String(Math.floor(hour)).padStart(2, "0")}:${String(Math.round((hour % 1) * 60) % 60).padStart(2, "0")}`;
