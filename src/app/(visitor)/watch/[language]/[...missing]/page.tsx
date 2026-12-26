import { notFound } from "next/navigation";

/** Endereço que não existe dentro do site: a página 404 daqui, com menu e rádio. */
export default function Missing() {
  notFound();
}
