import { Bodoni_Moda, Libre_Franklin } from "next/font/google";

/**
 * Área pública: serifa de cartaz de concerto nos títulos e Franklin no texto, o par clássico dos programas e jornais.
 * `subsets` diz só o que é pré-carregado; os outros alfabetos continuam no CSS e descem quando uma letra pede.
 */
const bodoni = Bodoni_Moda({ subsets: ["latin"], variable: "--font-title", style: ["normal", "italic"], display: "swap", preload: true });
const franklin = Libre_Franklin({ subsets: ["latin"], variable: "--font-textBody", display: "swap", preload: true });

export const portfolioFonts = `${bodoni.variable} ${franklin.variable}`;
export const visitorClasses = `visitor ${portfolioFonts}`;
