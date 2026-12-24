export interface Weather {
  raining: boolean;
  /** `null` quando a consulta falha. */
  temperature: number | null;
}

/** Sem resposta do serviço, o céu fica limpo: chuva só aparece com confirmação. */
export const CLEAR: Weather = { raining: false, temperature: null };

const URL =
  "https://api.open-meteo.com/v1/forecast?latitude=-12.97&longitude=-38.51&current=temperature_2m,precipitation,weather_code&timezone=America%2FBahia";

/** Códigos WMO de garoa, chuva, pancadas e trovoada. */
export const isRainCode = (code: number) => (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95;

export function parseWeather(data: unknown): Weather {
  const current = (data as { current?: Record<string, unknown> } | null)?.current;
  if (!current) return CLEAR;
  const { precipitation, weather_code: code, temperature_2m: temperature } = current;
  return {
    raining: Number(precipitation) > 0 || isRainCode(Number(code)),
    temperature: typeof temperature === "number" ? Math.round(temperature) : null,
  };
}

/** Tempo real em Salvador (Open-Meteo, CC BY 4.0), consultado pelo servidor no máximo a cada 10 minutos. */
export async function getWeather(): Promise<Weather> {
  try {
    const response = await fetch(URL, { next: { revalidate: 600 }, signal: AbortSignal.timeout(2500) });
    return response.ok ? parseWeather(await response.json()) : CLEAR;
  } catch {
    return CLEAR;
  }
}
