import type Lenis from "lenis";

/** A rolagem suave da página, para quem precisa conduzi-la (Landing/stage.tsx). Nula com movimento reduzido. */
export const scroller: { current: Lenis | null } = { current: null };
