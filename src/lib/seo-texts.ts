import { isSupportedLanguage, type SupportedLanguage } from "./geo-language";

/** Caminho de cada página dentro de `/watch/<idioma>`. */
export const SITE_PAGES = {
  home: "",
  projects: "/projects",
  services: "/services",
  skills: "/skills",
  experience: "/experience",
  formation: "/formation",
  videos: "/videos",
  reviews: "/reviews",
  contact: "/contact",
} as const;
export type SitePage = keyof typeof SITE_PAGES;

/** Título e descrição que aparecem no Google e nos links compartilhados. A descrição ideal tem até 155 caracteres. */
type PageTexts = Record<SitePage, [title: string, description: string]>;

const TEXTS: Record<SupportedLanguage, PageTexts> = {
  pt: {
    home: ["Início", "Desenvolvedor Full Stack em Salvador, Bahia. Crio sites, sistemas e aplicativos com React, Next.js e Node.js. Veja projetos, serviços e fale comigo."],
    projects: ["Projetos", "Sites, sistemas e aplicativos que desenvolvi, com imagens, tecnologias usadas, código e link para ver cada um no ar."],
    services: ["Serviços", "Criação de sites, sistemas web, aplicativos e integrações. Veja prazo, faixa de preço, projetos parecidos e peça um orçamento."],
    skills: ["Habilidades", "Tecnologias que uso no dia a dia, de React e Next.js a Node.js e bancos de dados, e em quais projetos cada uma entrou."],
    experience: ["Experiência", "Onde trabalhei como desenvolvedor, o que construí e o que aprendi em cada etapa, em uma linha do tempo."],
    formation: ["Formação e certificações", "Formação acadêmica, cursos e certificações em desenvolvimento de software, com datas, carga horária e certificados."],
    videos: ["Vídeos", "Vídeos do meu canal no YouTube sobre desenvolvimento e os bastidores dos projetos que construo."],
    reviews: ["O que falam sobre mim", "Recados de clientes, colegas de trabalho e de curso sobre como é construir algo comigo."],
    contact: ["Contato", "Peça um orçamento ou fale sobre uma vaga. Conte o que precisa em poucos minutos e receba a resposta por e-mail."],
  },
  en: {
    home: ["Home", "Full Stack Developer based in Salvador, Brazil. I build websites, systems and apps with React, Next.js and Node.js. See my work and get in touch."],
    projects: ["Projects", "Websites, systems and apps I have built, with screenshots, the technologies behind them, source code and live links."],
    services: ["Services", "Websites, web systems, mobile apps and integrations. Check timelines, price ranges and similar projects, then request a quote."],
    skills: ["Skills", "The technologies I work with every day, from React and Next.js to Node.js and databases, and the projects where I used each one."],
    experience: ["Experience", "Where I have worked as a developer, what I built and what I learned at each step, on a timeline."],
    formation: ["Education and certifications", "Degrees, courses and certifications in software development, with dates, hours and certificates."],
    videos: ["Videos", "Videos from my YouTube channel about development and what goes on behind the projects I build."],
    reviews: ["What people say about me", "Notes from clients, coworkers and classmates about what it is like to build something with me."],
    contact: ["Contact", "Request a quote or talk about a job opening. Tell me what you need in a few minutes and get a reply by email."],
  },
  es: {
    home: ["Inicio", "Desarrollador Full Stack en Salvador, Brasil. Creo sitios, sistemas y aplicaciones con React, Next.js y Node.js. Mira mis proyectos y escríbeme."],
    projects: ["Proyectos", "Sitios, sistemas y aplicaciones que desarrollé, con imágenes, tecnologías, código y enlace para ver cada uno en línea."],
    services: ["Servicios", "Creación de sitios, sistemas web, aplicaciones e integraciones. Consulta plazos, precios y proyectos similares y pide un presupuesto."],
    skills: ["Habilidades", "Las tecnologías que uso a diario, de React y Next.js a Node.js y bases de datos, y en qué proyectos usé cada una."],
    experience: ["Experiencia", "Dónde trabajé como desarrollador, qué construí y qué aprendí en cada etapa, en una línea de tiempo."],
    formation: ["Formación y certificaciones", "Formación académica, cursos y certificaciones en desarrollo de software, con fechas, horas y certificados."],
    videos: ["Videos", "Videos de mi canal de YouTube sobre desarrollo y lo que hay detrás de los proyectos que construyo."],
    reviews: ["Lo que dicen de mí", "Mensajes de clientes, compañeros de trabajo y de estudio sobre cómo es construir algo conmigo."],
    contact: ["Contacto", "Pide un presupuesto o háblame de una vacante. Cuéntame qué necesitas en pocos minutos y recibe la respuesta por correo."],
  },
  fr: {
    home: ["Accueil", "Développeur Full Stack à Salvador, au Brésil. Je crée des sites, des systèmes et des applications avec React, Next.js et Node.js."],
    projects: ["Projets", "Les sites, systèmes et applications que j'ai développés, avec images, technologies, code et lien pour les voir en ligne."],
    services: ["Services", "Création de sites, systèmes web, applications et intégrations. Consultez délais, tarifs et projets similaires, puis demandez un devis."],
    skills: ["Compétences", "Les technologies que j'utilise au quotidien, de React et Next.js à Node.js et aux bases de données, et les projets concernés."],
    experience: ["Expérience", "Où j'ai travaillé comme développeur, ce que j'ai construit et ce que j'ai appris à chaque étape, sur une frise."],
    formation: ["Formation et certifications", "Diplômes, cours et certifications en développement logiciel, avec dates, durées et certificats."],
    videos: ["Vidéos", "Les vidéos de ma chaîne YouTube sur le développement et les coulisses des projets que je construis."],
    reviews: ["Ce qu'on dit de moi", "Messages de clients, de collègues et de camarades d'études sur ce que c'est que de construire avec moi."],
    contact: ["Contact", "Demandez un devis ou parlez-moi d'un poste. Décrivez votre besoin en quelques minutes et recevez une réponse par e-mail."],
  },
  it: {
    home: ["Home", "Sviluppatore Full Stack a Salvador, in Brasile. Creo siti, sistemi e app con React, Next.js e Node.js. Guarda i progetti e scrivimi."],
    projects: ["Progetti", "Siti, sistemi e app che ho sviluppato, con immagini, tecnologie usate, codice e link per vederli online."],
    services: ["Servizi", "Creazione di siti, sistemi web, app e integrazioni. Consulta tempi, prezzi e progetti simili e chiedi un preventivo."],
    skills: ["Competenze", "Le tecnologie che uso ogni giorno, da React e Next.js a Node.js e ai database, e in quali progetti le ho usate."],
    experience: ["Esperienza", "Dove ho lavorato come sviluppatore, cosa ho costruito e cosa ho imparato a ogni tappa, in una linea del tempo."],
    formation: ["Formazione e certificazioni", "Titoli di studio, corsi e certificazioni in sviluppo software, con date, ore e certificati."],
    videos: ["Video", "I video del mio canale YouTube sullo sviluppo e sul dietro le quinte dei progetti che costruisco."],
    reviews: ["Cosa dicono di me", "Messaggi di clienti, colleghi e compagni di corso su com'è costruire qualcosa con me."],
    contact: ["Contatti", "Chiedi un preventivo o parlami di una posizione aperta. Racconta di cosa hai bisogno e ricevi la risposta via e-mail."],
  },
  ja: {
    home: ["ホーム", "ブラジル・サルバドール在住のフルスタック開発者。React、Next.js、Node.jsでウェブサイト、システム、アプリを制作しています。"],
    projects: ["プロジェクト", "これまでに開発したウェブサイト、システム、アプリを、画像、使用技術、コード、公開リンクとともに紹介します。"],
    services: ["サービス", "ウェブサイト、業務システム、アプリの制作と外部連携。納期、価格帯、関連プロジェクトを確認して見積もりを依頼できます。"],
    skills: ["スキル", "ReactやNext.jsからNode.js、データベースまで、日々使っている技術と、それぞれを使ったプロジェクトを紹介します。"],
    experience: ["職務経歴", "開発者としての勤務先、作ったもの、各段階で学んだことをタイムラインで紹介します。"],
    formation: ["学歴と資格", "ソフトウェア開発に関する学歴、講座、資格を、日付、学習時間、証明書とともに紹介します。"],
    videos: ["動画", "開発の様子やプロジェクトの舞台裏を紹介するYouTubeチャンネルの動画です。"],
    reviews: ["寄せられた声", "クライアント、同僚、同級生から寄せられた、一緒に取り組んだ感想です。"],
    contact: ["お問い合わせ", "見積もりの依頼や求人のご相談はこちら。必要なことを数分で入力すると、メールで返信が届きます。"],
  },
  ko: {
    home: ["홈", "브라질 사우바도르의 풀스택 개발자입니다. React, Next.js, Node.js로 웹사이트, 시스템, 앱을 만듭니다. 프로젝트를 보고 연락해 주세요."],
    projects: ["프로젝트", "직접 개발한 웹사이트, 시스템, 앱을 이미지, 사용 기술, 코드, 실제 링크와 함께 소개합니다."],
    services: ["서비스", "웹사이트, 웹 시스템, 앱 제작과 연동. 기간, 가격대, 비슷한 프로젝트를 확인하고 견적을 요청하세요."],
    skills: ["기술", "React와 Next.js부터 Node.js, 데이터베이스까지 매일 사용하는 기술과 각 기술을 사용한 프로젝트를 소개합니다."],
    experience: ["경력", "개발자로 일한 곳, 만든 것, 단계마다 배운 것을 타임라인으로 정리했습니다."],
    formation: ["학력과 자격증", "소프트웨어 개발 관련 학력, 강좌, 자격증을 날짜, 학습 시간, 수료증과 함께 소개합니다."],
    videos: ["동영상", "개발 이야기와 프로젝트 제작 과정을 담은 YouTube 채널 동영상입니다."],
    reviews: ["함께한 사람들의 이야기", "고객, 동료, 함께 공부한 사람들이 남긴 협업 후기입니다."],
    contact: ["문의하기", "견적을 요청하거나 채용에 대해 이야기해 주세요. 몇 분이면 작성할 수 있고 답변은 이메일로 보내 드립니다."],
  },
  zh: {
    home: ["首页", "来自巴西萨尔瓦多的全栈开发者，使用 React、Next.js 和 Node.js 构建网站、系统和应用。欢迎查看项目并与我联系。"],
    projects: ["项目", "我开发的网站、系统和应用，附有截图、所用技术、源代码和在线访问链接。"],
    services: ["服务", "网站、网页系统、应用开发与集成。查看工期、价格范围和类似项目，并申请报价。"],
    skills: ["技能", "我日常使用的技术，从 React、Next.js 到 Node.js 和数据库，以及每项技术用在了哪些项目中。"],
    experience: ["工作经历", "以时间线展示我作为开发者工作过的地方、构建的内容以及每个阶段的收获。"],
    formation: ["教育与认证", "软件开发方面的学历、课程和认证，附有日期、学时和证书。"],
    videos: ["视频", "我的 YouTube 频道视频，讲述开发过程和项目背后的故事。"],
    reviews: ["大家对我的评价", "客户、同事和同学留下的合作感受。"],
    contact: ["联系我", "申请报价或洽谈职位。花几分钟说明您的需求，我会通过电子邮件回复。"],
  },
};

/** Idioma desconhecido cai no inglês, como o resto do site. */
export const seoTexts = (language: string): PageTexts => TEXTS[isSupportedLanguage(language) ? language : "en"];
