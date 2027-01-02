import type { LegalText } from "./types";

export const itLegal: LegalText = {
  title: "Privacy e condizioni",
  description: "Come tratto i dati inviati dai moduli e le regole per usare questo sito.",
  summaryTitle: "In breve",
  summary: [
    {
      title: "Cosa ricevo",
      text: "Ricevo i dati dei moduli e informazioni tecniche sulla navigazione. Una parte delle visite viene registrata, con i campi mascherati.",
    },
    {
      title: "Per quanto tempo",
      text: "Contatti: 12 mesi, eventualmente rinnovabili per altri 12 se nasce un progetto. I messaggi approvati restano pubblici finché non ne chiedi la rimozione.",
    },
    {
      title: "Con chi condivido",
      text: "Uso servizi per proteggere e distribuire il sito, conservare dati, inviare e-mail e tradurre messaggi approvati. Non vendo dati né li uso per pubblicità.",
    },
    {
      title: "Come cancellare",
      text: "Scrivimi per accedere ai tuoi dati, correggerli o cancellarli.",
    },
  ],
  effectiveLabel: "In vigore dal",
  emailAction: "Chiedere accesso o cancellazione via e-mail",
  emailSubject: "Richiesta sui miei dati personali",
  indexTitle: "In questa pagina",
  sections: [
    {
      id: "controller",
      title: "Chi si occupa dei tuoi dati",
      blocks: [
        {
          kind: "text",
          text: "Wallace Santana è una persona fisica e sviluppatore a Salvador, Bahia, in Brasile. Sono il titolare del trattamento: decido come usare i dati e rispondo alle tue richieste.",
        },
        {
          kind: "email",
          label: "Scrivimi via e-mail",
        },
      ],
    },
    {
      id: "contact",
      title: "Contatto",
      blocks: [
        {
          kind: "facts",
          items: [
            {
              term: "Dati",
              text: "Nome, e-mail, azienda (facoltativa), WhatsApp se scegli questo canale, servizio, descrizione, fase, scadenza, fascia di investimento, piattaforme, materiali e integrazioni. Per le offerte di lavoro ricevo anche il link e il tuo messaggio. Registro automaticamente lingua, pagina di invio, sito di provenienza e parametri della campagna (utm).",
            },
            {
              term: "Finalità",
              text: "Leggere e rispondere alla richiesta, preparare una proposta o parlare della posizione.",
            },
            {
              term: "Base giuridica",
              text: "Attività preliminari a un contratto, su tua richiesta (LGPD, legge brasiliana sulla protezione dei dati, art. 7(V)). Per parlare di lavoro, legittimo interesse (art. 7(IX)).",
            },
            {
              term: "Durata",
              text: "Nome, e-mail, telefono, azienda e testi liberi sono cifrati nel database e cancellati automaticamente 12 mesi dopo l’invio. Se nasce un progetto, posso rinnovare il periodo per altri 12 mesi.",
            },
          ],
        },
        {
          kind: "text",
          text: "La notifica di contatto con il contenuto arriva nella mia casella e-mail. Potresti ricevere anche una conferma. Queste copie non vengono eliminate automaticamente; le cancello quando chiedi la cancellazione.",
        },
        {
          kind: "text",
          text: "La bozza resta solo nel browser (sessionStorage), fino all’invio o alla chiusura della scheda.",
        },
      ],
    },
    {
      id: "reviews",
      title: "Messaggi",
      blocks: [
        {
          kind: "facts",
          items: [
            {
              term: "Dati",
              text: "Nome, messaggio, rapporto, lato (sviluppatore o persona), figura e colore scelti. Ruolo, azienda e link sono facoltativi. Registro anche lingua e data del consenso.",
            },
            {
              term: "Finalità",
              text: "Ricevere il messaggio e pubblicarlo se lo approvo. Solo dopo l’approvazione, messaggio e ruolo vengono inviati a OpenRouter per la traduzione. Nome e link non vengono inviati; l’originale resta disponibile.",
            },
            {
              term: "Base giuridica",
              text: "Il tuo consenso (LGPD, legge brasiliana sulla protezione dei dati, art. 7(I)). Puoi ritirarlo quando vuoi. Nulla appare prima della mia approvazione. Dopo, nome, ruolo, link e messaggio sono pubblici.",
            },
            {
              term: "Durata",
              text: "Non c’è cancellazione automatica. Conservo il messaggio finché non ne chiedi la rimozione o lo rimuovo io.",
            },
          ],
        },
      ],
    },
    {
      id: "security",
      title: "Sicurezza e prevenzione degli abusi",
      blocks: [
        {
          kind: "heading",
          text: "Verifica",
        },
        {
          kind: "text",
          text: "Uso Cloudflare Turnstile nel modulo di contatto e nell’accesso al mio pannello. Per la verifica, Cloudflare riceve l’IP e i dati del browser.",
        },
        {
          kind: "heading",
          text: "Limite degli invii",
        },
        {
          kind: "text",
          text: "Per limitare gli invii, conservo per massimo 24 ore un codice derivato dall’IP e, per il contatto, anche dall’e-mail. L’IP non viene salvato insieme al messaggio. Tratto questi dati in base al legittimo interesse (LGPD, legge brasiliana sulla protezione dei dati, art. 7(IX)), per proteggere i moduli e prevenire abusi.",
        },
      ],
    },
    {
      id: "browsing",
      title: "Navigazione e statistiche",
      blocks: [
        {
          kind: "heading",
          text: "Statistiche",
        },
        {
          kind: "text",
          text: "Uso Umami su un mio server, senza cookie, per registrare pagine viste, provenienza, paese, tipo di dispositivo e browser. Tratto questi dati in base al legittimo interesse (LGPD, legge brasiliana sulla protezione dei dati, art. 7(IX)), per capire l’uso del sito.",
        },
        {
          kind: "heading",
          text: "Registrazione dello schermo",
        },
        {
          kind: "text",
          text: "In circa il 15% delle visite vengono registrati anche clic, scorrimento e schermo per un massimo di 5 minuti, per trovare problemi d’uso. Il testo digitato nei campi è mascherato. L’opzione «Do Not Track» del browser potrebbe non impedire queste registrazioni; bloccare analytics.wallacedev.com.br le impedisce. Il sito continua a funzionare. Questa funzione si basa sul legittimo interesse (LGPD, legge brasiliana sulla protezione dei dati, art. 7(IX)).",
        },
        {
          kind: "heading",
          text: "Lingua in base al paese",
        },
        {
          kind: "text",
          text: "Quando apri la pagina iniziale o un link breve senza aver scelto la lingua, l’IP viene inviato a ipapi.co per stimare il paese e scegliere la lingua. Lo faccio in base al legittimo interesse (LGPD, legge brasiliana sulla protezione dei dati, art. 7(IX)), per mostrarti una lingua adatta.",
        },
        {
          kind: "heading",
          text: "Cookie e archiviazione",
        },
        {
          kind: "facts",
          items: [
            {
              term: "preferredLanguage",
              text: "Conserva la lingua per 30 giorni.",
            },
            {
              term: "languageManuallySet",
              text: "Indica una scelta manuale della lingua per 30 giorni.",
            },
            {
              term: "Preferenze della radio",
              text: "Sono conservate in sessionStorage.",
            },
            {
              term: "Apertura già vista",
              text: "È conservata in sessionStorage.",
            },
          ],
        },
        {
          kind: "heading",
          text: "Video",
        },
        {
          kind: "text",
          text: "I video incorporati sono di YouTube e seguono le sue regole.",
        },
      ],
    },
    {
      id: "partners",
      title: "Servizi che trattano i dati",
      blocks: [
        {
          kind: "facts",
          items: [
            {
              term: "Cloudflare",
              text: "Protegge e distribuisce il sito. Per Turnstile nel modulo di contatto e nell’accesso al pannello, riceve IP e dati del browser.",
            },
            {
              term: "MongoDB Atlas",
              text: "Conserva i dati inviati tramite i moduli, compresi i dati personali di contatto e i messaggi.",
            },
            {
              term: "Resend",
              text: "Invia le e-mail di contatto. Riceve i dati necessari all’invio, incluso il contenuto della richiesta e gli indirizzi e-mail.",
            },
            {
              term: "OpenRouter",
              text: "Traduce i messaggi approvati. Riceve solo messaggio e ruolo, mai nome o link.",
            },
            {
              term: "ipapi.co",
              text: "Aiuta a scegliere la lingua in base al paese. Riceve l’IP se apri la pagina iniziale o un link breve senza lingua scelta.",
            },
          ],
        },
        {
          kind: "text",
          text: "Questi servizi possono trattare dati fuori dal Brasile. Non vendo i dati e non li uso per pubblicità.",
        },
      ],
    },
    {
      id: "rights",
      title: "I tuoi diritti",
      blocks: [
        {
          kind: "text",
          text: "Secondo la LGPD, legge brasiliana sulla protezione dei dati, puoi:",
        },
        {
          kind: "list",
          items: ["Confermare il trattamento e accedere ai tuoi dati.", "Correggere dati incompleti, inesatti o non aggiornati.", "Chiedere la cancellazione e ritirare il consenso.", "Chiedere la portabilità.", "Sapere con chi sono stati condivisi i dati.", "Opporti al trattamento."],
        },
        {
          kind: "text",
          text: "Rispondo entro 15 giorni. Posso chiederti di scrivere dallo stesso indirizzo e-mail usato nel modulo.",
        },
        {
          kind: "email",
          label: "Scrivimi a",
        },
        {
          kind: "anpd",
          label: "ANPD (Autorità nazionale brasiliana per la protezione dei dati)",
          url: "https://www.gov.br/anpd",
        },
      ],
    },
    {
      id: "terms",
      title: "Condizioni d’uso",
      blocks: [
        {
          kind: "heading",
          text: "Richieste di contatto",
        },
        {
          kind: "text",
          text: "Inviare una richiesta è gratuito e non crea un contratto. Tempi e prezzi sul sito sono stime; valgono solo in una proposta accettata da entrambe le parti. Inserisci dati veri e tuoi. Non inviare password, documenti o dati sensibili.",
        },
        {
          kind: "heading",
          text: "Messaggi",
        },
        {
          kind: "text",
          text: "Racconta un’esperienza reale, senza offese, pubblicità o dati di altre persone. Posso non pubblicare o rimuovere un messaggio, senza cambiarne il senso. Il testo resta di chi l’ha scritto, che autorizza la pubblicazione e traduzione gratuita sul sito fino alla richiesta di rimozione.",
        },
        {
          kind: "heading",
          text: "Contenuti del sito",
        },
        {
          kind: "text",
          text: "Salvo diversa indicazione, testi, disegni e arte del sito sono miei. I link esterni hanno regole proprie.",
        },
        {
          kind: "heading",
          text: "Disponibilità e legge",
        },
        {
          kind: "text",
          text: "Il sito può cambiare o non essere disponibile. Si applica la legge brasiliana.",
        },
      ],
    },
    {
      id: "changes",
      title: "Modifiche a questa pagina",
      blocks: [
        {
          kind: "text",
          text: "Se modifico questa informativa, pubblico la nuova versione e la data di decorrenza in questa pagina.",
        },
      ],
    },
  ],
};
