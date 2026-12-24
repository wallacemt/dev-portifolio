/** Uma onda a cada 9 s, de 0 a 1. O som e a imagem do mar usam a mesma conta: a espuma sobe junto com o barulho. */
export function swell(seconds: number): number {
  const main = 0.5 + 0.5 * Math.sin((seconds * 2 * Math.PI) / 9);
  const slow = 0.5 + 0.5 * Math.sin((seconds * 2 * Math.PI) / 31 + 1);
  return main ** 1.7 * (0.65 + 0.35 * slow);
}
