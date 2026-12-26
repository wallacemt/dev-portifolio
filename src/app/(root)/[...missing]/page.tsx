import { notFound } from "next/navigation";

/** Com mais de um layout raiz, o Next só usa a nossa página 404 se uma rota chamar `notFound`. */
export default function Missing() {
  notFound();
}
