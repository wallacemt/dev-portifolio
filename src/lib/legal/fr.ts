import type { LegalText } from "./types";

export const frLegal: LegalText = {
  title: "Confidentialité et conditions",
  description: "Comment je traite les données envoyées par les formulaires et les règles du site.",
  summaryTitle: "En bref",
  summary: [
    {
      title: "Données reçues",
      text: "Je reçois les données des formulaires et des informations techniques de navigation. Une partie des visites est enregistrée, avec les champs masqués.",
    },
    {
      title: "Durée",
      text: "Contact : 12 mois, avec un possible renouvellement de 12 mois si un projet démarre. Les mots approuvés restent publics jusqu’à votre demande de retrait.",
    },
    {
      title: "Partage",
      text: "J’utilise des services pour protéger et diffuser le site, stocker les données, envoyer des e-mails et traduire les mots approuvés. Je ne vends pas les données et ne les utilise pas à des fins publicitaires.",
    },
    {
      title: "Suppression",
      text: "Écrivez-moi pour consulter, corriger ou supprimer vos données.",
    },
  ],
  effectiveLabel: "En vigueur depuis le",
  emailAction: "Demander l’accès ou la suppression par e-mail",
  emailSubject: "Demande concernant mes données personnelles",
  indexTitle: "Dans cette page",
  sections: [
    {
      id: "controller",
      title: "Qui prend soin de vos données",
      blocks: [
        {
          kind: "text",
          text: "Wallace Santana est une personne physique et développeur à Salvador, Bahia, au Brésil. Je suis responsable du traitement : je décide de l’usage des données et réponds à vos demandes.",
        },
        {
          kind: "email",
          label: "M’écrire par e-mail",
        },
      ],
    },
    {
      id: "contact",
      title: "Contact",
      blocks: [
        {
          kind: "facts",
          items: [
            {
              term: "Données",
              text: "Nom, e-mail, entreprise (facultative), WhatsApp si vous choisissez ce canal, service, description, étape, délai, budget, plateformes, contenus et intégrations. Pour un emploi, je reçois aussi le lien de l’offre et votre message. J’enregistre automatiquement la langue, la page d’envoi, le site d’origine et les paramètres de campagne (utm).",
            },
            {
              term: "Finalité",
              text: "Lire et répondre à votre demande, préparer une proposition ou parler du poste.",
            },
            {
              term: "Base légale",
              text: "Démarches précontractuelles à votre demande (LGPD, loi brésilienne sur la protection des données, art. 7(V)). Pour parler d’un poste, intérêt légitime (art. 7(IX)).",
            },
            {
              term: "Durée",
              text: "Le nom, l’e-mail, le téléphone, l’entreprise et les textes libres sont chiffrés dans la base de données et supprimés automatiquement 12 mois après l’envoi. Si cela devient un projet, je peux prolonger ce délai de 12 mois.",
            },
          ],
        },
        {
          kind: "text",
          text: "L’avis de contact et son contenu arrivent dans ma boîte e-mail. Vous pouvez aussi recevoir une confirmation. Ces copies ne sont pas supprimées automatiquement ; je les efface lorsque vous demandez la suppression.",
        },
        {
          kind: "text",
          text: "Le brouillon reste uniquement dans votre navigateur (sessionStorage), jusqu’à l’envoi ou à la fermeture de l’onglet.",
        },
      ],
    },
    {
      id: "reviews",
      title: "Mots",
      blocks: [
        {
          kind: "facts",
          items: [
            {
              term: "Données",
              text: "Nom, mot, relation, côté (développeur ou personne), illustration et couleur choisies. Poste, entreprise et lien sont facultatifs. J’enregistre aussi la langue et la date du consentement.",
            },
            {
              term: "Finalité",
              text: "Recevoir votre mot et le publier si je l’approuve. Après approbation seulement, le mot et le poste sont envoyés à OpenRouter pour traduction. Votre nom et votre lien ne sont pas transmis ; l’original reste disponible.",
            },
            {
              term: "Base légale",
              text: "Votre consentement (LGPD, loi brésilienne sur la protection des données, art. 7(I)). Vous pouvez le retirer à tout moment. Rien n’est publié avant mon approbation. Ensuite, votre nom, poste, lien et mot sont publics.",
            },
            {
              term: "Durée",
              text: "Aucune suppression automatique. Je garde le mot jusqu’à votre demande ou jusqu’à ce que je le retire.",
            },
          ],
        },
      ],
    },
    {
      id: "security",
      title: "Sécurité et prévention des abus",
      blocks: [
        {
          kind: "heading",
          text: "Vérification",
        },
        {
          kind: "text",
          text: "J’utilise Cloudflare Turnstile dans le formulaire de contact et à la connexion à mon panneau. Pour cette vérification, Cloudflare reçoit votre IP et des données du navigateur.",
        },
        {
          kind: "heading",
          text: "Limite des envois",
        },
        {
          kind: "text",
          text: "Pour limiter les envois, je conserve jusqu’à 24 heures un code dérivé de l’IP et, pour le contact, de l’e-mail. L’IP elle-même n’est pas enregistrée avec le message. Je traite ces données sur la base de l’intérêt légitime (LGPD, loi brésilienne sur la protection des données, art. 7(IX)), pour protéger les formulaires et éviter les abus.",
        },
      ],
    },
    {
      id: "browsing",
      title: "Navigation et statistiques",
      blocks: [
        {
          kind: "heading",
          text: "Statistiques",
        },
        {
          kind: "text",
          text: "J’utilise Umami sur mon propre serveur, sans cookies, pour relever les pages vues, la provenance, le pays, le type d’appareil et le navigateur. Je traite ces données sur la base de l’intérêt légitime (LGPD, loi brésilienne sur la protection des données, art. 7(IX)), pour comprendre l’usage du site.",
        },
        {
          kind: "heading",
          text: "Enregistrement de l’écran",
        },
        {
          kind: "text",
          text: "Pour environ 15 % des visites, les clics, le défilement et l’écran sont aussi enregistrés pendant 5 minutes maximum afin de repérer les difficultés. Le texte saisi dans les champs est masqué. Le réglage « Ne pas me suivre » de votre navigateur peut ne pas empêcher ces enregistrements ; bloquer analytics.wallacedev.com.br les empêche. Le site fonctionne toujours. Ce traitement repose sur l’intérêt légitime (LGPD, loi brésilienne sur la protection des données, art. 7(IX)).",
        },
        {
          kind: "heading",
          text: "Langue selon le pays",
        },
        {
          kind: "text",
          text: "À l’ouverture de la page d’accueil ou d’un lien court sans langue choisie, l’IP est envoyée à ipapi.co pour estimer le pays et choisir la langue. Cela repose sur l’intérêt légitime (LGPD, loi brésilienne sur la protection des données, art. 7(IX)), afin d’afficher une langue adaptée.",
        },
        {
          kind: "heading",
          text: "Cookies et stockage",
        },
        {
          kind: "facts",
          items: [
            {
              term: "preferredLanguage",
              text: "Conserve la langue pendant 30 jours.",
            },
            {
              term: "languageManuallySet",
              text: "Signale un choix manuel de langue pendant 30 jours.",
            },
            {
              term: "Préférences radio",
              text: "Sont conservées dans sessionStorage.",
            },
            {
              term: "Ouverture déjà vue",
              text: "Est conservée dans sessionStorage.",
            },
          ],
        },
        {
          kind: "heading",
          text: "Vidéos",
        },
        {
          kind: "text",
          text: "Les vidéos intégrées viennent de YouTube et suivent ses règles.",
        },
      ],
    },
    {
      id: "partners",
      title: "Services qui traitent les données",
      blocks: [
        {
          kind: "facts",
          items: [
            {
              term: "Cloudflare",
              text: "Protège et diffuse le site. Pour Turnstile dans le formulaire de contact et à la connexion au panneau, reçoit votre IP et des données du navigateur.",
            },
            {
              term: "MongoDB Atlas",
              text: "Stocke les données envoyées par les formulaires, y compris les données personnelles de contact et les mots.",
            },
            {
              term: "Resend",
              text: "Envoie les e-mails de contact. Reçoit les données nécessaires à leur envoi, dont le contenu de la demande et les adresses e-mail.",
            },
            {
              term: "OpenRouter",
              text: "Traduit les mots approuvés. Reçoit uniquement le mot et le poste, jamais le nom ni le lien.",
            },
            {
              term: "ipapi.co",
              text: "Aide à choisir la langue selon le pays. Reçoit votre IP si vous ouvrez l’accueil ou un lien court sans langue choisie.",
            },
          ],
        },
        {
          kind: "text",
          text: "Ces services peuvent traiter des données hors du Brésil. Je ne vends pas les données et ne les utilise pas à des fins publicitaires.",
        },
      ],
    },
    {
      id: "rights",
      title: "Vos droits",
      blocks: [
        {
          kind: "text",
          text: "Selon la LGPD, loi brésilienne sur la protection des données, vous pouvez :",
        },
        {
          kind: "list",
          items: ["Confirmer le traitement de vos données et y accéder.", "Corriger les données incomplètes, inexactes ou obsolètes.", "Demander leur suppression et retirer votre consentement.", "Demander leur portabilité.", "Savoir avec qui elles ont été partagées.", "Vous opposer au traitement."],
        },
        {
          kind: "text",
          text: "Je réponds sous 15 jours. Je peux vous demander d’écrire depuis la même adresse e-mail que celle du formulaire.",
        },
        {
          kind: "email",
          label: "Écrivez-moi à",
        },
        {
          kind: "anpd",
          label: "ANPD (Autorité nationale brésilienne de protection des données)",
          url: "https://www.gov.br/anpd",
        },
      ],
    },
    {
      id: "terms",
      title: "Conditions d’utilisation",
      blocks: [
        {
          kind: "heading",
          text: "Demandes de contact",
        },
        {
          kind: "text",
          text: "Envoyer une demande est gratuit et ne crée pas de contrat. Les délais et prix affichés sont des estimations ; ils ne s’appliquent que dans une proposition acceptée par les deux parties. Donnez des informations exactes qui vous concernent. N’envoyez ni mot de passe, ni document, ni donnée sensible.",
        },
        {
          kind: "heading",
          text: "Mots",
        },
        {
          kind: "text",
          text: "Racontez une expérience réelle, sans offense, publicité ni données sur d’autres personnes. Je peux refuser de publier ou retirer un mot, sans en changer le sens. Le texte reste celui de son auteur, qui m’autorise à le publier et à le traduire gratuitement sur le site jusqu’à sa demande de retrait.",
        },
        {
          kind: "heading",
          text: "Contenu du site",
        },
        {
          kind: "text",
          text: "Sauf mention contraire, les textes, dessins et œuvres du site sont à moi. Les liens externes ont leurs propres règles.",
        },
        {
          kind: "heading",
          text: "Disponibilité et droit applicable",
        },
        {
          kind: "text",
          text: "Le site peut changer ou être indisponible. Le droit brésilien s’applique.",
        },
      ],
    },
    {
      id: "changes",
      title: "Modifications de cette page",
      blocks: [
        {
          kind: "text",
          text: "En cas de modification, je publie la nouvelle version et sa date d’entrée en vigueur sur cette page.",
        },
      ],
    },
  ],
};
