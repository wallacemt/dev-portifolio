import type { LegalText } from "./types";

export const enLegal: LegalText = {
  title: "Privacy and terms",
  description: "How I handle information sent through the forms and the rules for using this site.",
  summaryTitle: "In brief",
  summary: [
    {
      title: "What I receive",
      text: "I receive form details and technical browsing information. Some visits have clicks, scrolling and screen recordings; form fields are masked.",
    },
    {
      title: "How long I keep it",
      text: "Contact details: 12 months, possibly renewed for another 12 if it becomes a project. Approved notes stay public until you ask me to remove them.",
    },
    {
      title: "Who I share it with",
      text: "I use services to protect and deliver the site, store data, send email and translate approved notes. I do not sell data or use it for advertising.",
    },
    {
      title: "How to delete it",
      text: "Email me to access, correct or delete your information.",
    },
  ],
  effectiveLabel: "In effect since",
  emailAction: "Email me to access or delete data",
  emailSubject: "Request about my personal data",
  indexTitle: "On this page",
  sections: [
    {
      id: "controller",
      title: "Who handles your data",
      blocks: [
        {
          kind: "text",
          text: "Wallace Santana is an individual and a developer in Salvador, Bahia, Brazil. I am the data controller: I decide how the data is used and respond to your requests.",
        },
        {
          kind: "email",
          label: "Email me",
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
              term: "Data",
              text: "Name, email, company (optional), WhatsApp if you choose that channel, service, description, project stage, deadline, budget range, platforms, materials and integrations. For jobs, I also receive the job link and your message. I automatically record language, the page you sent from, referring site and campaign parameters (utm).",
            },
            {
              term: "Purpose",
              text: "Read and reply to your request, prepare a proposal or discuss the job opening.",
            },
            {
              term: "Legal basis",
              text: "Steps before a contract, at your request (LGPD, Brazil’s General Data Protection Law, art. 7(V)). For job conversations, legitimate interest (art. 7(IX)).",
            },
            {
              term: "How long",
              text: "Name, email, phone, company and free text are encrypted in the database and automatically deleted 12 months after submission. If it becomes a project, I may renew this period for another 12 months.",
            },
          ],
        },
        {
          kind: "text",
          text: "The contact notice, including its content, arrives in my email inbox. You may also receive a confirmation email. These copies are not part of automatic cleanup and are deleted when you ask me to erase your data.",
        },
        {
          kind: "text",
          text: "Your draft stays only in your browser (sessionStorage) until you submit it or close the tab.",
        },
      ],
    },
    {
      id: "reviews",
      title: "Notes",
      blocks: [
        {
          kind: "facts",
          items: [
            {
              term: "Data",
              text: "Name, note, relationship, side (developer or person), chosen picture and color. Role, company and link are optional. I also record language and consent date.",
            },
            {
              term: "Purpose",
              text: "Receive your note and publish it if I approve it. Only after approval, the note and role go to OpenRouter for translation. Your name and link are not sent, and the original remains available.",
            },
            {
              term: "Legal basis",
              text: "Your consent (LGPD, Brazil’s General Data Protection Law, art. 7(I)). You can withdraw it at any time. Nothing appears before I approve it. After approval, your name, role, link and note are public.",
            },
            {
              term: "How long",
              text: "There is no automatic deletion. I keep the note until you ask me to remove it or I remove it.",
            },
          ],
        },
      ],
    },
    {
      id: "security",
      title: "Security and abuse prevention",
      blocks: [
        {
          kind: "heading",
          text: "Verification",
        },
        {
          kind: "text",
          text: "I use Cloudflare Turnstile on the contact form and on my admin panel sign-in. For this check, Cloudflare receives your IP and browser data.",
        },
        {
          kind: "heading",
          text: "Submission limits",
        },
        {
          kind: "text",
          text: "To limit submissions, I keep a code derived from the IP and, for contact, the email for up to 24 hours. The IP itself is not stored with the message. I process this data based on legitimate interest (LGPD, Brazil’s General Data Protection Law, art. 7(IX)) to protect the forms and prevent abuse.",
        },
      ],
    },
    {
      id: "browsing",
      title: "Browsing and statistics",
      blocks: [
        {
          kind: "heading",
          text: "Statistics",
        },
        {
          kind: "text",
          text: "I run Umami on my own server, without cookies, to record page views, referral source, country, device type and browser. I process this information based on legitimate interest (LGPD, Brazil’s General Data Protection Law, art. 7(IX)) to understand how the site is used.",
        },
        {
          kind: "heading",
          text: "Screen recording",
        },
        {
          kind: "text",
          text: "About 15% of visits also have clicks, scrolling and screen recordings for up to 5 minutes so I can find usability problems. Text typed into fields is masked. Your browser’s “Do Not Track” setting may not prevent these recordings; blocking analytics.wallacedev.com.br does. The site still works. This feature is based on legitimate interest (LGPD, Brazil’s General Data Protection Law, art. 7(IX)).",
        },
        {
          kind: "heading",
          text: "Language by country",
        },
        {
          kind: "text",
          text: "When you open the root page or a short link without choosing a language, your IP is sent to ipapi.co to estimate your country and choose a language. This is based on legitimate interest (LGPD, Brazil’s General Data Protection Law, art. 7(IX)) so I can show a suitable language.",
        },
        {
          kind: "heading",
          text: "Cookies and storage",
        },
        {
          kind: "facts",
          items: [
            {
              term: "preferredLanguage",
              text: "Stores the selected language for 30 days.",
            },
            {
              term: "languageManuallySet",
              text: "Marks a manual language choice for 30 days.",
            },
            {
              term: "Radio preferences",
              text: "Stored in sessionStorage.",
            },
            {
              term: "Opening already seen",
              text: "Stored in sessionStorage.",
            },
          ],
        },
        {
          kind: "heading",
          text: "Videos",
        },
        {
          kind: "text",
          text: "Embedded videos come from YouTube and follow its rules.",
        },
      ],
    },
    {
      id: "partners",
      title: "Services that process data",
      blocks: [
        {
          kind: "facts",
          items: [
            {
              term: "Cloudflare",
              text: "Protects and delivers the site. For Turnstile on the contact form and the admin sign-in, it receives your IP and browser data.",
            },
            {
              term: "MongoDB Atlas",
              text: "Stores information submitted through the forms, including personal contact and note data.",
            },
            {
              term: "Resend",
              text: "Sends contact form emails. It receives the information needed to deliver the email, including request content and email addresses.",
            },
            {
              term: "OpenRouter",
              text: "Translates approved notes. It receives only the note and role, never the name or link.",
            },
            {
              term: "ipapi.co",
              text: "Helps choose a language by country. It receives your IP when you open the root page or a short link without a chosen language.",
            },
          ],
        },
        {
          kind: "text",
          text: "These providers may process data outside Brazil. I do not sell data or use it for advertising.",
        },
      ],
    },
    {
      id: "rights",
      title: "Your rights",
      blocks: [
        {
          kind: "text",
          text: "Under the LGPD, Brazil’s General Data Protection Law, you can:",
        },
        {
          kind: "list",
          items: ["Confirm whether I process your data and access it.", "Correct incomplete, inaccurate or outdated data.", "Ask me to delete data and withdraw consent.", "Request data portability.", "Learn who I shared your data with.", "Object to processing."],
        },
        {
          kind: "text",
          text: "I reply within 15 days. I may ask you to write from the same email address you used in the form.",
        },
        {
          kind: "email",
          label: "Send your request to",
        },
        {
          kind: "anpd",
          label: "ANPD (Brazil’s National Data Protection Authority)",
          url: "https://www.gov.br/anpd",
        },
      ],
    },
    {
      id: "terms",
      title: "Terms of use",
      blocks: [
        {
          kind: "heading",
          text: "Contact requests",
        },
        {
          kind: "text",
          text: "Sending a request is free and does not create a contract. Timelines and prices on the site are estimates; they apply only in a proposal accepted by both sides. Give accurate information that belongs to you. Do not send passwords, identity documents or sensitive data.",
        },
        {
          kind: "heading",
          text: "Notes",
        },
        {
          kind: "text",
          text: "Write about a real experience, without insults, advertising or other people’s data. I may decline to publish or remove a note, and I will not change its meaning. The text remains yours; you allow me to publish and translate it on this site for free until you ask me to remove it.",
        },
        {
          kind: "heading",
          text: "Site content",
        },
        {
          kind: "text",
          text: "Unless stated otherwise, the site’s text, drawings and art are mine. External links have their own rules.",
        },
        {
          kind: "heading",
          text: "Availability and law",
        },
        {
          kind: "text",
          text: "The site may change or go offline. Brazilian law applies.",
        },
      ],
    },
    {
      id: "changes",
      title: "Changes to this page",
      blocks: [
        {
          kind: "text",
          text: "When I change this policy, I publish the updated version and effective date on this page.",
        },
      ],
    },
  ],
};
