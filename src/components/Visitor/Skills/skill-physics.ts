/** Física dos discos, sem React: queda, colisão e arremesso por posição (Verlet), estável com dezenas deles empilhados. */
export interface Disc {
  x: number; y: number;
  /** Posição do passo anterior: a diferença é a velocidade. */
  px: number; py: number;
  r: number;
  /** Preso na mão. */
  held?: boolean;
  /** Fora do filtro. */
  out?: boolean;
}

const GRAVITY = 1900;
const DRAG = 0.992;
const PASSES = 4;
/** Fração do salão que os discos ocupam. */
const FILL = 0.4;

/** Raio de cada disco: quem aparece em mais projetos é maior, e o conjunto cabe no salão. */
export function radii(counts: number[], width: number, height: number): number[] {
  const raw = counts.map((count) => 27 + Math.min(count, 9) * 3);
  const area = raw.reduce((sum, r) => sum + Math.PI * r * r, 0);
  const scale = Math.min(1.3, Math.sqrt((width * height * FILL) / (area || 1)));
  return raw.map((r) => Math.max(17, r * scale));
}

/** Um passo de `dt` segundos. Devolve o maior deslocamento, para saber quando tudo parou. */
export function step(discs: Disc[], width: number, height: number, dt: number): number {
  const active = discs.filter(({ out }) => !out);
  for (const disc of active) {
    const { x, y } = disc;
    if (!disc.held) {
      disc.x += (x - disc.px) * DRAG;
      disc.y += (y - disc.py) * DRAG + GRAVITY * dt * dt;
    }
    disc.px = x;
    disc.py = y;
  }
  for (let pass = 0; pass < PASSES; pass++) {
    for (let i = 0; i < active.length; i++) {
      const a = active[i];
      for (let j = i + 1; j < active.length; j++) {
        const b = active[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const reach = a.r + b.r + 3;
        const square = dx * dx + dy * dy;
        if (square >= reach * reach) continue;
        const distance = Math.sqrt(square) || 0.01;
        const push = (reach - distance) / distance;
        // O menor cede mais; o que está na mão não cede.
        const share = a.held ? 0 : b.held ? 1 : (b.r * b.r) / (a.r * a.r + b.r * b.r);
        a.x -= dx * push * share;
        a.y -= dy * push * share;
        b.x += dx * push * (1 - share);
        b.y += dy * push * (1 - share);
      }
    }
    for (const disc of active) {
      if (disc.held) continue;
      const { r } = disc;
      if (disc.x < r) disc.x = r;
      if (disc.x > width - r) disc.x = width - r;
      if (disc.y > height - r) {
        disc.y = height - r;
        // Atrito do chão.
        disc.px += (disc.x - disc.px) * 0.12;
      }
    }
  }
  return active.reduce((most, { x, y, px, py }) => Math.max(most, Math.hypot(x - px, y - py)), 0);
}
