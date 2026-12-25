/**
 * `generateStaticParams` das páginas internas: nenhuma é gerada no build, que não alcança a API.
 * Cada idioma é gerado na primeira visita e guardado. Página que lê `searchParams` não pode usar: daria erro 500. A landing também
 * não: guardada, ela mostraria a luz do quarto da hora em que foi gerada.
 */
export const onFirstVisit = (): { language: string }[] => [];
