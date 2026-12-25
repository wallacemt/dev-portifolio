import { NextResponse } from "next/server";
import { getWeather } from "@/services/weather";

export const dynamic = "force-dynamic";

/** A página fica em cache; o navegador confirma aqui o tempo de agora, sem expor o visitante a terceiros. */
export async function GET() {
  return NextResponse.json(await getWeather(), { headers: { "Cache-Control": "public, max-age=300" } });
}
