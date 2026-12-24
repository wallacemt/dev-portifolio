import { Aclonica, Bodoni_Moda, Lato, Libre_Franklin, Share_Tech_Mono } from "next/font/google";
import { MotionConfigProvider } from "@/components/motion-config-provider";
import TopLoadingBar from "@/components/ui/top-loading-bar";

const aclonica = Aclonica({ subsets: ["latin"], variable: "--font-title", weight: "400", display: "swap", preload: true });
const lato = Lato({ subsets: ["latin"], variable: "--font-textBody", weight: ["400", "700"], style: ["normal", "italic"], display: "swap", preload: true });
const monoT = Share_Tech_Mono({ subsets: ["latin"], variable: "--font-monoT", weight: "400", display: "swap", preload: false });

/** Área pública: serifa de cartaz de concerto nos títulos e Franklin no texto, o par clássico dos programas e jornais. */
const bodoni = Bodoni_Moda({ subsets: ["latin", "latin-ext"], variable: "--font-title", style: ["normal", "italic"], display: "swap", preload: true });
const franklin = Libre_Franklin({ subsets: ["latin", "latin-ext"], variable: "--font-textBody", display: "swap", preload: true });

/** `visitor` liga as cores, os botões e o cursor da área pública (globals.css). O admin segue com `fontClasses`. */
export const visitorClasses = `visitor ${bodoni.variable} ${franklin.variable}`;
export const fontClasses = `${aclonica.variable} ${lato.variable} ${monoT.variable}`;

export function SharedProviders({ children }: { children: React.ReactNode }) {
  return <MotionConfigProvider><TopLoadingBar />{children}</MotionConfigProvider>;
}
