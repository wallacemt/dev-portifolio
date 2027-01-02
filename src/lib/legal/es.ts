import type { LegalText } from "./types";

export const esLegal: LegalText = {
  title: "Privacidad y términos",
  description: "Cómo trato los datos enviados en los formularios y las reglas de uso de este sitio.",
  summaryTitle: "En resumen",
  summary: [
    {
      title: "Qué recibo",
      text: "Recibo datos de los formularios e información técnica de navegación. En parte de las visitas se graban clics, desplazamiento y pantalla; los campos se enmascaran.",
    },
    {
      title: "Cuánto tiempo",
      text: "Contacto: 12 meses, con posible renovación por otros 12 si se convierte en proyecto. Los mensajes aprobados quedan públicos hasta que pidas retirarlos.",
    },
    {
      title: "Con quién comparto",
      text: "Uso servicios para proteger y entregar el sitio, guardar datos, enviar correos y traducir mensajes aprobados. No vendo datos ni los uso para publicidad.",
    },
    {
      title: "Cómo borrar",
      text: "Escríbeme por correo para acceder, corregir o borrar tus datos.",
    },
  ],
  effectiveLabel: "En vigor desde el",
  emailAction: "Pedir acceso o eliminación por correo",
  emailSubject: "Solicitud sobre mis datos personales",
  indexTitle: "En esta página",
  sections: [
    {
      id: "controller",
      title: "Quién cuida tus datos",
      blocks: [
        {
          kind: "text",
          text: "Wallace Santana es una persona física y desarrollador en Salvador, Bahía, Brasil. Soy el responsable del tratamiento: decido cómo se usan los datos y respondo a tus solicitudes.",
        },
        {
          kind: "email",
          label: "Escríbeme por correo",
        },
      ],
    },
    {
      id: "contact",
      title: "Contacto",
      blocks: [
        {
          kind: "facts",
          items: [
            {
              term: "Datos",
              text: "Nombre, correo, empresa (opcional), WhatsApp si eliges ese canal, servicio, descripción, etapa, plazo, presupuesto, plataformas, materiales e integraciones. Para empleos, también recibo el enlace de la oferta y tu mensaje. Registro automáticamente el idioma, la página de envío, el sitio de origen y parámetros de campaña (utm).",
            },
            {
              term: "Finalidad",
              text: "Leer y responder tu solicitud, preparar una propuesta o hablar sobre la vacante.",
            },
            {
              term: "Base legal",
              text: "Medidas preliminares a un contrato, a petición tuya (LGPD, Ley General de Protección de Datos de Brasil, art. 7(V)). Para hablar de vacantes, interés legítimo (art. 7(IX)).",
            },
            {
              term: "Plazo",
              text: "Nombre, correo, teléfono, empresa y textos libres se cifran en la base de datos y se borran automáticamente 12 meses después del envío. Si se convierte en proyecto, puedo renovar el plazo por otros 12 meses.",
            },
          ],
        },
        {
          kind: "text",
          text: "El aviso de contacto con su contenido llega a mi correo. También puedes recibir un mensaje de confirmación. Estas copias no se borran automáticamente y se eliminan cuando solicitas la eliminación.",
        },
        {
          kind: "text",
          text: "El borrador queda solo en tu navegador (sessionStorage), hasta que lo envíes o cierres la pestaña.",
        },
      ],
    },
    {
      id: "reviews",
      title: "Mensajes",
      blocks: [
        {
          kind: "facts",
          items: [
            {
              term: "Datos",
              text: "Nombre, mensaje, relación, lado (desarrollador o persona), figura y color elegidos. Cargo, empresa y enlace son opcionales. También registro el idioma y la fecha del consentimiento.",
            },
            {
              term: "Finalidad",
              text: "Recibir tu mensaje y publicarlo si lo apruebo. Solo después de aprobarlo, el mensaje y el cargo se envían a OpenRouter para traducirlos. No se envían tu nombre ni tu enlace; el original sigue disponible.",
            },
            {
              term: "Base legal",
              text: "Tu consentimiento (LGPD, Ley General de Protección de Datos de Brasil, art. 7(I)). Puedes retirarlo cuando quieras. Nada aparece antes de que lo apruebe. Después, tu nombre, cargo, enlace y mensaje quedan públicos.",
            },
            {
              term: "Plazo",
              text: "No hay eliminación automática. Lo guardo hasta que pidas que lo retire o yo lo retire.",
            },
          ],
        },
      ],
    },
    {
      id: "security",
      title: "Seguridad y prevención de abusos",
      blocks: [
        {
          kind: "heading",
          text: "Verificación",
        },
        {
          kind: "text",
          text: "Uso Cloudflare Turnstile en el formulario de contacto y en el acceso a mi panel. Para esta verificación, Cloudflare recibe tu IP y datos del navegador.",
        },
        {
          kind: "heading",
          text: "Límite de envíos",
        },
        {
          kind: "text",
          text: "Para limitar envíos, guardo hasta 24 horas un código derivado de la IP y, en contacto, también del correo. La IP en sí no se guarda junto al mensaje. Trato estos datos por interés legítimo (LGPD, Ley General de Protección de Datos de Brasil, art. 7(IX)), para proteger los formularios y evitar abusos.",
        },
      ],
    },
    {
      id: "browsing",
      title: "Navegación y estadísticas",
      blocks: [
        {
          kind: "heading",
          text: "Estadísticas",
        },
        {
          kind: "text",
          text: "Uso Umami en un servidor propio, sin cookies, para registrar páginas vistas, origen, país, tipo de dispositivo y navegador. Trato estos datos por interés legítimo (LGPD, Ley General de Protección de Datos de Brasil, art. 7(IX)), para entender el uso del sitio.",
        },
        {
          kind: "heading",
          text: "Grabación de pantalla",
        },
        {
          kind: "text",
          text: "En cerca del 15 % de las visitas también se graban clics, desplazamiento y pantalla hasta 5 minutos para detectar problemas. El texto escrito en los campos se enmascara. La opción «No rastrear» del navegador puede no impedir estas grabaciones; bloquear analytics.wallacedev.com.br sí las impide. El sitio seguirá funcionando. Uso esta función por interés legítimo (LGPD, Ley General de Protección de Datos de Brasil, art. 7(IX)).",
        },
        {
          kind: "heading",
          text: "Idioma según el país",
        },
        {
          kind: "text",
          text: "Al abrir la página principal o un enlace corto sin elegir idioma, tu IP se envía a ipapi.co para estimar el país y elegir el idioma. Lo hago por interés legítimo (LGPD, Ley General de Protección de Datos de Brasil, art. 7(IX)), para mostrarte un idioma adecuado.",
        },
        {
          kind: "heading",
          text: "Cookies y almacenamiento",
        },
        {
          kind: "facts",
          items: [
            {
              term: "preferredLanguage",
              text: "Guarda el idioma durante 30 días.",
            },
            {
              term: "languageManuallySet",
              text: "Marca la elección manual del idioma durante 30 días.",
            },
            {
              term: "Preferencias de la radio",
              text: "Se guardan en sessionStorage.",
            },
            {
              term: "Apertura ya vista",
              text: "Se guarda en sessionStorage.",
            },
          ],
        },
        {
          kind: "heading",
          text: "Videos",
        },
        {
          kind: "text",
          text: "Los videos incorporados son de YouTube y siguen sus reglas.",
        },
      ],
    },
    {
      id: "partners",
      title: "Servicios que tratan datos",
      blocks: [
        {
          kind: "facts",
          items: [
            {
              term: "Cloudflare",
              text: "Protege y entrega el sitio. En Turnstile para el contacto y el acceso al panel, recibe tu IP y datos del navegador.",
            },
            {
              term: "MongoDB Atlas",
              text: "Guarda los datos enviados mediante los formularios, incluidos datos personales de contacto y mensajes.",
            },
            {
              term: "Resend",
              text: "Envía correos de contacto. Recibe los datos necesarios para entregar el correo, incluido el contenido de la solicitud y las direcciones de correo.",
            },
            {
              term: "OpenRouter",
              text: "Traduce mensajes aprobados. Solo recibe el mensaje y el cargo, nunca el nombre ni el enlace.",
            },
            {
              term: "ipapi.co",
              text: "Ayuda a elegir el idioma según el país. Recibe tu IP cuando abres la página principal o un enlace corto sin idioma elegido.",
            },
          ],
        },
        {
          kind: "text",
          text: "Estos servicios pueden tratar datos fuera de Brasil. No vendo datos ni los uso para publicidad.",
        },
      ],
    },
    {
      id: "rights",
      title: "Tus derechos",
      blocks: [
        {
          kind: "text",
          text: "Según la LGPD, Ley General de Protección de Datos de Brasil, puedes:",
        },
        {
          kind: "list",
          items: ["Confirmar si trato tus datos y acceder a ellos.", "Corregir datos incompletos, inexactos o desactualizados.", "Pedir que los borre y retirar tu consentimiento.", "Solicitar la portabilidad.", "Saber con quién compartí tus datos.", "Oponerte al tratamiento."],
        },
        {
          kind: "text",
          text: "Respondo en un máximo de 15 días. Puedo pedirte que escribas desde el mismo correo que usaste en el formulario.",
        },
        {
          kind: "email",
          label: "Escríbeme a",
        },
        {
          kind: "anpd",
          label: "ANPD (Autoridad Nacional de Protección de Datos)",
          url: "https://www.gov.br/anpd",
        },
      ],
    },
    {
      id: "terms",
      title: "Términos de uso",
      blocks: [
        {
          kind: "heading",
          text: "Solicitudes de contacto",
        },
        {
          kind: "text",
          text: "Enviar una solicitud es gratis y no crea un contrato. Los plazos y precios del sitio son estimaciones; solo se aplican en una propuesta aceptada por ambas partes. Facilita datos verdaderos y tuyos. No envíes contraseñas, documentos ni datos sensibles.",
        },
        {
          kind: "heading",
          text: "Mensajes",
        },
        {
          kind: "text",
          text: "Cuenta una experiencia real, sin ofensas, publicidad ni datos de terceros. Puedo no publicar o retirar un mensaje, y no cambiaré su sentido. El texto sigue siendo de quien lo escribió, que autoriza su publicación y traducción gratis en el sitio hasta pedir que lo retire.",
        },
        {
          kind: "heading",
          text: "Contenido del sitio",
        },
        {
          kind: "text",
          text: "Salvo que se indique lo contrario, los textos, dibujos y arte del sitio son míos. Los enlaces externos tienen sus propias reglas.",
        },
        {
          kind: "heading",
          text: "Disponibilidad y ley",
        },
        {
          kind: "text",
          text: "El sitio puede cambiar o dejar de estar disponible. Se aplica la ley brasileña.",
        },
      ],
    },
    {
      id: "changes",
      title: "Cambios en esta página",
      blocks: [
        {
          kind: "text",
          text: "Si cambio esta política, publicaré la nueva versión y la fecha de vigencia en esta página.",
        },
      ],
    },
  ],
};
