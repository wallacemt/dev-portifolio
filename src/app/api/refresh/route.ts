import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { SITE_TAG } from "@/lib/public-api";

/** O painel chama depois de salvar: a próxima visita já lê os dados novos. */
export function POST(request: NextRequest) {
  if (!request.cookies.has("authToken")) return new NextResponse(null, { status: 401 });
  revalidateTag(SITE_TAG);
  return new NextResponse(null, { status: 204 });
}
