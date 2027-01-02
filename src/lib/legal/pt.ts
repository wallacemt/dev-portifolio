import type { LegalText } from "./types";

export const ptLegal: LegalText = {
  title: "Privacidade e termos",
  description: "Como trato os dados enviados pelos formulários e as regras de uso deste site.",
  summaryTitle: "Em resumo",
  summary: [
    {
      title: "O que recebo",
      text: "Recebo dados dos formulários e informações técnicas de navegação. Uma parte das visitas tem cliques, rolagem e tela gravados; os campos ficam mascarados.",
    },
    {
      title: "Por quanto tempo",
      text: "Contato: 12 meses, com possível renovação por mais 12 se virar projeto. Recados aprovados ficam públicos até você pedir a remoção.",
    },
    {
      title: "Com quem compartilho",
      text: "Uso serviços para proteger e entregar o site, guardar dados, enviar e-mails e traduzir recados aprovados. Não vendo dados nem os uso para publicidade.",
    },
    {
      title: "Como apagar",
      text: "Escreva para mim por e-mail para acessar, corrigir ou apagar seus dados.",
    },
  ],
  effectiveLabel: "Em vigor desde",
  emailAction: "Pedir acesso ou exclusão por e-mail",
  emailSubject: "Pedido sobre meus dados pessoais",
  indexTitle: "Nesta página",
  sections: [
    {
      id: "controller",
      title: "Quem cuida dos seus dados",
      blocks: [
        {
          kind: "text",
          text: "Wallace Santana é pessoa física, desenvolvedor em Salvador, Bahia, Brasil. Sou o responsável pelo tratamento: decido como os dados são usados e respondo aos seus pedidos.",
        },
        {
          kind: "email",
          label: "Fale comigo pelo e-mail",
        },
      ],
    },
    {
      id: "contact",
      title: "Contato",
      blocks: [
        {
          kind: "facts",
          items: [
            {
              term: "Dados",
              text: "Nome, e-mail, empresa (opcional), WhatsApp se você escolher esse canal, serviço, descrição, estágio, prazo, faixa de investimento, plataformas, materiais e integrações. Para vagas, também recebo o link da vaga e sua mensagem. Registro automaticamente idioma, página de envio, site de origem e parâmetros de campanha (utm).",
            },
            {
              term: "Para quê",
              text: "Ler seu pedido, responder, preparar uma proposta ou conversar sobre a vaga.",
            },
            {
              term: "Base legal",
              text: "Procedimentos preliminares a um contrato, a seu pedido (LGPD, art. 7º, V). Para conversar sobre vagas, legítimo interesse (art. 7º, IX).",
            },
            {
              term: "Por quanto tempo",
              text: "Nome, e-mail, telefone, empresa e textos livres ficam cifrados no banco e são apagados automaticamente 12 meses após o envio. Se virar projeto, posso renovar esse prazo por mais 12 meses.",
            },
          ],
        },
        {
          kind: "text",
          text: "O aviso com o conteúdo do contato chega à minha caixa de e-mail. Você também pode receber uma confirmação. Essas cópias não entram na limpeza automática e são apagadas quando você pede a exclusão.",
        },
        {
          kind: "text",
          text: "O rascunho fica só no seu navegador (sessionStorage), até o envio ou até você fechar a aba.",
        },
      ],
    },
    {
      id: "reviews",
      title: "Recados",
      blocks: [
        {
          kind: "facts",
          items: [
            {
              term: "Dados",
              text: "Nome, recado, relação comigo, lado (desenvolvedor ou pessoa), figura e cor escolhidas. Cargo, empresa e link são opcionais. Também registro idioma e data do consentimento.",
            },
            {
              term: "Para quê",
              text: "Receber seu recado e, se eu aprovar, publicá-lo no site. Só depois da aprovação, o recado e o cargo são enviados ao OpenRouter para tradução. Nome e link não são enviados; o original continua disponível.",
            },
            {
              term: "Base legal",
              text: "Seu consentimento (LGPD, art. 7º, I). Você pode retirá-lo quando quiser. Nada aparece no site antes de eu aprovar. Depois, nome, cargo, link e recado ficam públicos.",
            },
            {
              term: "Por quanto tempo",
              text: "Não há exclusão automática. Guardo o recado até você pedir a remoção ou eu removê-lo.",
            },
          ],
        },
      ],
    },
    {
      id: "security",
      title: "Segurança e prevenção de abuso",
      blocks: [
        {
          kind: "heading",
          text: "Verificação",
        },
        {
          kind: "text",
          text: "Uso Cloudflare Turnstile no formulário de contato e na entrada do meu painel. Para essa verificação, a Cloudflare recebe o IP e dados do navegador.",
        },
        {
          kind: "heading",
          text: "Limite de envios",
        },
        {
          kind: "text",
          text: "Para limitar envios, guardo por até 24 horas um código derivado do IP e, no contato, também do e-mail. O IP em si não fica gravado junto à mensagem. Trato esses dados com base no legítimo interesse (LGPD, art. 7º, IX), para proteger os formulários e evitar abuso.",
        },
      ],
    },
    {
      id: "browsing",
      title: "Navegação e estatísticas",
      blocks: [
        {
          kind: "heading",
          text: "Estatísticas",
        },
        {
          kind: "text",
          text: "Uso o Umami em servidor próprio, sem cookies, para registrar páginas vistas, origem, país, tipo de aparelho e navegador. Trato esses dados com base no legítimo interesse (LGPD, art. 7º, IX), para entender o uso do site.",
        },
        {
          kind: "heading",
          text: "Gravação de tela",
        },
        {
          kind: "text",
          text: "Cerca de 15% das visitas também têm cliques, rolagem e tela gravados por até 5 minutos para eu encontrar problemas de uso. O que você digita nos campos é mascarado. A opção “Não rastrear” do navegador pode não impedir essas gravações; bloquear analytics.wallacedev.com.br impede. O site continua funcionando. Uso esse recurso com base no legítimo interesse (LGPD, art. 7º, IX).",
        },
        {
          kind: "heading",
          text: "Idioma pelo país",
        },
        {
          kind: "text",
          text: "Ao abrir a raiz ou um endereço curto sem idioma escolhido, o IP é enviado ao ipapi.co para estimar o país e escolher o idioma. Faço isso com base no legítimo interesse (LGPD, art. 7º, IX), para mostrar o site em um idioma adequado.",
        },
        {
          kind: "heading",
          text: "Cookies e armazenamento",
        },
        {
          kind: "facts",
          items: [
            {
              term: "preferredLanguage",
              text: "Guarda o idioma por 30 dias.",
            },
            {
              term: "languageManuallySet",
              text: "Marca a escolha manual do idioma por 30 dias.",
            },
            {
              term: "Preferências da rádio",
              text: "Ficam em sessionStorage.",
            },
            {
              term: "Abertura já vista",
              text: "Essa informação fica em sessionStorage.",
            },
          ],
        },
        {
          kind: "heading",
          text: "Vídeos",
        },
        {
          kind: "text",
          text: "Os vídeos incorporados são do YouTube e seguem as regras dele.",
        },
      ],
    },
    {
      id: "partners",
      title: "Serviços que processam dados",
      blocks: [
        {
          kind: "facts",
          items: [
            {
              term: "Cloudflare",
              text: "Protege e entrega o site. No Turnstile do contato e da entrada do painel, recebe o IP e dados do navegador.",
            },
            {
              term: "MongoDB Atlas",
              text: "Guarda os dados enviados pelos formulários, incluindo dados pessoais de contato e recados.",
            },
            {
              term: "Resend",
              text: "Envia avisos do formulário de contato. Recebe os dados necessários para entregar o e-mail, incluindo o conteúdo do pedido e endereços de e-mail.",
            },
            {
              term: "OpenRouter",
              text: "Traduz recados aprovados. Recebe somente o recado e o cargo, nunca nome ou link.",
            },
            {
              term: "ipapi.co",
              text: "Ajuda a escolher o idioma pelo país. Recebe o IP quando você abre a raiz ou um endereço curto sem idioma escolhido.",
            },
          ],
        },
        {
          kind: "text",
          text: "Esses serviços podem tratar dados fora do Brasil. Não vendo dados nem os uso para publicidade.",
        },
      ],
    },
    {
      id: "rights",
      title: "Seus direitos",
      blocks: [
        {
          kind: "text",
          text: "Pela LGPD, a Lei Geral de Proteção de Dados, você pode:",
        },
        {
          kind: "list",
          items: ["Confirmar se trato seus dados e acessá-los.", "Corrigir dados incompletos, inexatos ou desatualizados.", "Pedir a exclusão e retirar o consentimento.", "Pedir portabilidade.", "Saber com quem compartilhei seus dados.", "Opor-se ao tratamento."],
        },
        {
          kind: "text",
          text: "Respondo em até 15 dias. Posso pedir que você escreva do mesmo e-mail usado no formulário.",
        },
        {
          kind: "email",
          label: "Envie seu pedido para",
        },
        {
          kind: "anpd",
          label: "ANPD (Autoridade Nacional de Proteção de Dados)",
          url: "https://www.gov.br/anpd",
        },
      ],
    },
    {
      id: "terms",
      title: "Termos de uso",
      blocks: [
        {
          kind: "heading",
          text: "Pedidos de contato",
        },
        {
          kind: "text",
          text: "Enviar um pedido é gratuito e não cria contrato. Prazos e preços do site são estimativas; só valem numa proposta aceita pelos dois lados. Informe dados verdadeiros e seus. Não envie senhas, documentos ou dados sensíveis.",
        },
        {
          kind: "heading",
          text: "Recados",
        },
        {
          kind: "text",
          text: "Escreva sobre uma experiência real, sem ofensa, propaganda ou dados de terceiros. Posso não publicar ou remover um recado e não edito seu sentido. O texto continua sendo de quem escreveu, que autoriza a publicação e a tradução no site, de graça, até pedir a remoção.",
        },
        {
          kind: "heading",
          text: "Conteúdo do site",
        },
        {
          kind: "text",
          text: "Textos, desenhos e arte do site são meus, salvo indicação. Links externos têm regras próprias.",
        },
        {
          kind: "heading",
          text: "Disponibilidade e lei",
        },
        {
          kind: "text",
          text: "O site pode mudar ou sair do ar. Aplica-se a lei brasileira.",
        },
      ],
    },
    {
      id: "changes",
      title: "Mudanças nesta página",
      blocks: [
        {
          kind: "text",
          text: "Quando eu mudar esta política, publico a nova versão e a data de vigência nesta página.",
        },
      ],
    },
  ],
};
