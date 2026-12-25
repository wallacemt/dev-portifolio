import type { ReactNode } from "react";
import styles from "./hero.module.css";

interface RibbonProps {
  color: "rosa" | "amarela" | "azul";
  children: ReactNode;
}

/** Fita do Bonfim: entra pela borda da tela, traz o texto impresso e termina numa ponta cortada que balança. */
export function Ribbon({ color, children }: RibbonProps) {
  return (
    <p className={styles.ribbon} data-color={color}>
      <span>{children}</span>
      <svg viewBox="0 0 70 40" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0C16 0 22 7 36 6S58 -3 70 3L58 21 68 41C56 35 48 44 36 45S14 40 0 40Z" fill="currentColor" />
        <path d="M17 1.6C26 4 30 6.600 40 5.800L38 44.800C28 45.500 24 42 15 40.700Z" fill="#12042b" opacity=".2" />
      </svg>
    </p>
  );
}

const KNOT = ["#e8317f", "#ffc83d", "#2f7de0", "#fbf3e8", "#27a567"];

/** Fitas amarradas no postigo da janela, como na grade da igreja. */
export function TiedRibbons() {
  return (
    <svg className={styles.tied} viewBox="0 0 60 130" aria-hidden="true">
      {KNOT.map((color, i) => (
        <path key={color} style={{ animationDelay: `${i * -0.9}s` }} d={`M29 9C${18 + i * 5} 34 ${12 + i * 9} 52 ${10 + i * 9} ${78 + ((i * 17) % 40)}l3.500 -3 3.500 4C${20 + i * 8} 54 ${24 + i * 5} 34 32 9Z`} fill={color} />
      ))}
      <path d="M24 5q6 -5 13 0q1 5 -1 8q-6 3 -11 0q-3 -4 -1 -8Z" fill="#b9205f" />
    </svg>
  );
}
