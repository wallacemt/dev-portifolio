/** Até onde o elástico estica, em pixels. */
const REACH = 150;
const STIFFNESS = 210;
const DAMPING = 7;

/** Quanto mais longe a mão vai, menos o elástico acompanha. */
export function rubber(x: number, y: number): { x: number; y: number } {
  const distance = Math.hypot(x, y);
  if (!distance) return { x: 0, y: 0 };
  const scale = (REACH * (1 - Math.exp(-distance / REACH))) / distance;
  return { x: x * scale, y: y * scale };
}

export interface Spring { x: number; y: number; vx: number; vy: number }

/** Um instante da mola que puxa de volta para o repouso. */
export function springStep({ x, y, vx, vy }: Spring, dt: number): Spring {
  const nextVx = vx + (-STIFFNESS * x - DAMPING * vx) * dt;
  const nextVy = vy + (-STIFFNESS * y - DAMPING * vy) * dt;
  return { x: x + nextVx * dt, y: y + nextVy * dt, vx: nextVx, vy: nextVy };
}
