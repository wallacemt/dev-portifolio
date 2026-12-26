import { isSupportedLanguage, type SupportedLanguage } from "./geo-language";

/** Ficam no site, e não na API: a tela de erro aparece justamente quando a API não responde. */
export interface ErrorTexts {
  lostTitle: string;
  lostText: string;
  /** Letreiro do rádio sem estação. */
  noSignal: string;
  tune: string;
  /** Contém o marcador {page}. */
  go: string;
  home: string;
  darkTitle: string;
  darkText: string;
  light: string;
  lighting: string;
  code: string;
  cat: string;
}

const TEXTS: Record<SupportedLanguage, ErrorTexts> = {
  pt: {
    lostTitle: "Nenhuma estação nesta frequência",
    lostText: "O endereço mudou ou nunca existiu. Gire o botão do rádio e sintonize outra página.",
    noSignal: "Só chiado por aqui",
    tune: "Girar o botão: próxima página",
    go: "Ir para {page}",
    home: "Voltar ao início",
    darkTitle: "Faltou luz por aqui",
    darkText: "O servidor não respondeu, e a culpa não é sua. Acenda o abajur para tentar de novo.",
    light: "Acender a luz",
    lighting: "Acendendo…",
    code: "Código do erro",
    cat: "Fazer carinho no gato Olavo",
  },
  en: {
    lostTitle: "No station on this frequency",
    lostText: "The address changed or never existed. Turn the radio knob to tune in to another page.",
    noSignal: "Nothing but static",
    tune: "Turn the knob: next page",
    go: "Go to {page}",
    home: "Back to home",
    darkTitle: "The power went out",
    darkText: "The server didn't answer, and it's not your fault. Turn on the lamp to try again.",
    light: "Turn on the light",
    lighting: "Turning on…",
    code: "Error code",
    cat: "Pet Olavo the cat",
  },
  es: {
    lostTitle: "Ninguna emisora en esta frecuencia",
    lostText: "La dirección cambió o nunca existió. Gira el botón de la radio y sintoniza otra página.",
    noSignal: "Aquí solo hay ruido",
    tune: "Girar el botón: página siguiente",
    go: "Ir a {page}",
    home: "Volver al inicio",
    darkTitle: "Se fue la luz",
    darkText: "El servidor no respondió, y no es culpa tuya. Enciende la lámpara para intentarlo de nuevo.",
    light: "Encender la luz",
    lighting: "Encendiendo…",
    code: "Código del error",
    cat: "Acariciar al gato Olavo",
  },
  fr: {
    lostTitle: "Aucune station sur cette fréquence",
    lostText: "L'adresse a changé ou n'a jamais existé. Tournez le bouton de la radio pour capter une autre page.",
    noSignal: "Rien que des parasites",
    tune: "Tourner le bouton : page suivante",
    go: "Aller à {page}",
    home: "Retour à l'accueil",
    darkTitle: "Panne de courant",
    darkText: "Le serveur n'a pas répondu, et vous n'y êtes pour rien. Allumez la lampe pour réessayer.",
    light: "Allumer la lampe",
    lighting: "Ça s'allume…",
    code: "Code d'erreur",
    cat: "Caresser le chat Olavo",
  },
  it: {
    lostTitle: "Nessuna stazione su questa frequenza",
    lostText: "L'indirizzo è cambiato o non è mai esistito. Gira la manopola della radio e sintonizza un'altra pagina.",
    noSignal: "Qui solo fruscio",
    tune: "Gira la manopola: pagina successiva",
    go: "Vai a {page}",
    home: "Torna all'inizio",
    darkTitle: "È andata via la luce",
    darkText: "Il server non ha risposto, e non è colpa tua. Accendi la lampada per riprovare.",
    light: "Accendi la luce",
    lighting: "Si accende…",
    code: "Codice di errore",
    cat: "Accarezza il gatto Olavo",
  },
  ja: {
    lostTitle: "この周波数に放送局はありません",
    lostText: "アドレスが変わったか、もともと存在しないページです。ラジオのつまみを回して、別のページに合わせてください。",
    noSignal: "雑音だけが聞こえます",
    tune: "つまみを回す：次のページ",
    go: "{page}へ",
    home: "ホームに戻る",
    darkTitle: "停電のようです",
    darkText: "サーバーから応答がありません。あなたのせいではありません。ランプを点けて、もう一度お試しください。",
    light: "明かりを点ける",
    lighting: "点灯中…",
    code: "エラーコード",
    cat: "猫のオラヴォをなでる",
  },
  ko: {
    lostTitle: "이 주파수에는 방송이 없습니다",
    lostText: "주소가 바뀌었거나 없는 페이지입니다. 라디오 손잡이를 돌려 다른 페이지를 맞춰 보세요.",
    noSignal: "잡음만 들립니다",
    tune: "손잡이 돌리기: 다음 페이지",
    go: "{page} 페이지로 이동",
    home: "홈으로 돌아가기",
    darkTitle: "정전이 됐어요",
    darkText: "서버가 응답하지 않았습니다. 방문자님의 잘못이 아닙니다. 램프를 켜서 다시 시도해 보세요.",
    light: "불 켜기",
    lighting: "켜는 중…",
    code: "오류 코드",
    cat: "고양이 올라부 쓰다듬기",
  },
  zh: {
    lostTitle: "这个频率没有电台",
    lostText: "地址已更改或从未存在。转动收音机旋钮，收听其他页面。",
    noSignal: "只有沙沙声",
    tune: "转动旋钮：下一页",
    go: "前往：{page}",
    home: "返回首页",
    darkTitle: "这里停电了",
    darkText: "服务器没有响应，这不是您的问题。点亮台灯再试一次。",
    light: "开灯",
    lighting: "正在点亮…",
    code: "错误代码",
    cat: "摸摸猫咪奥拉沃",
  },
};

/** Idioma desconhecido cai no inglês, como o resto do site. */
export const errorTexts = (language: string): ErrorTexts => TEXTS[isSupportedLanguage(language) ? language : "en"];

/** Idioma de quem está vendo o erro: o do endereço, o já escolhido ou o do navegador, nesta ordem. */
export function guessLanguage(pathname: string, saved?: string, accepted?: string): SupportedLanguage {
  const [, area, inPath] = pathname.split("/");
  const guesses = [area === "watch" ? inPath : undefined, saved, ...(accepted ?? "").split(",").map((tag) => tag.trim().slice(0, 2).toLowerCase())];
  return guesses.find(isSupportedLanguage) ?? "en";
}
