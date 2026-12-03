/**
 * Fuente única del recorrido narrado (/tour) y de las secciones de 4 Puertas,
 * Servicios Freelance, Metodología/Pagos y Embudo determinista.
 *
 * Criterios de contenido:
 * - Solo TypeScript puro (sin React/JSX ni alias `@/`) para compatibilidad directa con
 *   `node --experimental-strip-types` y `scripts/generate-tour-audio.py`.
 * - Dos voces: `dani` (primera persona) y `narradora` (comentarios extra y contexto).
 * - Lenguaje humano, claro y expresivo; MisioNero / TraceLane quedan circunscritos
 *   a su bloque específico dentro de Productos.
 * - Sin cifras públicas ni correos/teléfonos inventados (solo LinkedIn, GitHub y mensaje).
 */

export type VoiceId = "dani" | "narradora";

export type PlaybackMode = "rapido" | "interactivo" | "veloz" | "lectura";

export type TourCategoryId =
  | "inicio"
  | "metodo"
  | "empleo"
  | "freelance"
  | "productos"
  | "contacto";

export type SceneKind =
  | "canvas"
  | "embed-products"
  | "embed-router"
  | "embed-funnel";

export type CanvasSceneId =
  | "hola"
  | "cuatro-puertas"
  | "simple-primero"
  | "empleo"
  | "freelance-servicios"
  | "proceso-pagos"
  | "productos-vivos"
  | "cierre";

export interface TourStep {
  id: string;
  headline: string;
  caption: string;
  narration: string;
  highlights?: string[];
  voice: VoiceId;
}

export interface TourActionLink {
  label: string;
  href?: string;
  external?: boolean;
  targetSectionId?: string;
}

export interface TourSection {
  id: string;
  categoryId: TourCategoryId;
  title: string;
  shortTitle: string;
  sceneKind: SceneKind;
  canvasScene?: CanvasSceneId;
  steps: TourStep[];
  actions?: TourActionLink[];
}

export interface TourCategory {
  id: TourCategoryId;
  label: string;
  summary: string;
}

export const TOUR_CATEGORIES: TourCategory[] = [
  {
    id: "inicio",
    label: "Inicio",
    summary: "Quién soy en persona y las cuatro puertas para trabajar juntos.",
  },
  {
    id: "metodo",
    label: "Cómo trabajo",
    summary: "Software simple antes que magia, control real y código tuyo.",
  },
  {
    id: "empleo",
    label: "Empleo",
    summary: "Perfil Fullstack TypeScript e IA con productos reales en producción.",
  },
  {
    id: "freelance",
    label: "Freelance",
    summary: "Qué automatizo o construyo, entregas por hitos y cómo se paga.",
  },
  {
    id: "productos",
    label: "Productos",
    summary: "TimeTuck, OpenRep y TraceLane (con su laboratorio bajo el capó).",
  },
  {
    id: "contacto",
    label: "Contacto",
    summary: "Cualificador en tres clics y canales directos sin rodeos.",
  },
];

export const TOUR_SECTIONS: TourSection[] = [
  {
    id: "presentacion",
    categoryId: "inicio",
    title: "Hola, soy Daniel",
    shortTitle: "Presentación",
    sceneKind: "canvas",
    canvasScene: "hola",
    steps: [
      {
        id: "presentacion-01",
        headline: "Construyo software que funciona de verdad",
        caption: "Desarrollador Fullstack en TypeScript, datos e inteligencia artificial aplicada.",
        narration:
          "Hola, soy Daniel Martín. Diseño y programo aplicaciones web, automatizaciones y herramientas con inteligencia artificial pensadas para funcionar en el mundo real, no solo en una demo bonita.",
        highlights: ["Daniel Martín", "mundo real"],
        voice: "dani",
      },
      {
        id: "presentacion-02",
        headline: "De la idea al servidor sin ruido innecesario",
        caption: "Menos complejidad artificial y más soluciones que cualquiera puede usar.",
        narration:
          "Mientras medio sector complica lo sencillo, Daniel va al grano: primero entiende el problema, construye lo justo para resolverlo bien y se asegura de que siga vivo en producción.",
        highlights: ["va al grano", "vivo en producción"],
        voice: "narradora",
      },
      {
        id: "presentacion-03",
        headline: "Un recorrido corto para conocernos",
        caption: "Escúchalo paso a paso, abre lectura cuando quieras o salta directo.",
        narration:
          "He montado este recorrido para contarte en tres minutos qué hago, cómo cobro cuando trabajo como freelance y qué productos tengo en marcha. Pulsa reproducir o elige directo tu puerta.",
        highlights: ["tres minutos", "tu puerta"],
        voice: "dani",
      },
    ],
    actions: [
      { label: "Ver las 4 puertas", targetSectionId: "cuatro-puertas" },
      { label: "Ir al diagnóstico", targetSectionId: "cualificador" },
    ],
  },
  {
    id: "cuatro-puertas",
    categoryId: "inicio",
    title: "Cuatro puertas para trabajar conmigo",
    shortTitle: "4 Puertas",
    sceneKind: "canvas",
    canvasScene: "cuatro-puertas",
    steps: [
      {
        id: "cuatro-puertas-01",
        headline: "Tú eliges por dónde entras",
        caption: "Cuatro caminos claros según lo que necesites hoy.",
        narration:
          "Hay cuatro maneras concretas de trabajar conmigo: sumarme a tu equipo, resolver un proyecto freelance, probar mis productos propios o usar el diagnóstico rápido.",
        highlights: ["cuatro maneras concretas"],
        voice: "dani",
      },
      {
        id: "cuatro-puertas-02",
        headline: "Puerta 01 · Incorporarme a tu equipo",
        caption: "Roles Fullstack TypeScript, Node.js, PostgreSQL e ingeniería de producto con IA.",
        narration:
          "Si buscas fichar talento técnico, aquí ves cómo diseña, prueba y despliega de punta a punta sin quedarse en la superficie.",
        highlights: ["talento técnico", "de punta a punta"],
        voice: "narradora",
      },
      {
        id: "cuatro-puertas-03",
        headline: "Puerta 02 · Encargar un proyecto freelance",
        caption: "Automatización, herramientas a medida con IA y aplicaciones web completas.",
        narration:
          "Si necesitas automatizar tareas repetitivas o levantar una aplicación propia, trabajamos por hitos verificables, con presupuesto cerrado y cero ataduras.",
        highlights: ["hitos verificables", "presupuesto cerrado"],
        voice: "dani",
      },
      {
        id: "cuatro-puertas-04",
        headline: "Puerta 03 · Probar mis productos",
        caption: "TimeTuck, OpenRep y TraceLane abiertos para que los toques tú mismo.",
        narration:
          "Antes de fiarte de palabras, puedes abrir sus aplicaciones ya desplegadas y revisar su código en GitHub.",
        highlights: ["aplicaciones ya desplegadas", "GitHub"],
        voice: "narradora",
      },
      {
        id: "cuatro-puertas-05",
        headline: "Puerta 04 · Diagnóstico en tres clics",
        caption: "Te orienta al instante y deja un mensaje listo para LinkedIn.",
        narration:
          "Y si no sabes por dónde empezar, la cuarta puerta te hace tres preguntas rápidas y te deja el primer mensaje preparado para abrir conversación conmigo.",
        highlights: ["tres preguntas rápidas"],
        voice: "dani",
      },
    ],
    actions: [
      { label: "Para contratarme", targetSectionId: "para-contratarme" },
      { label: "Servicios freelance", targetSectionId: "servicios-freelance" },
      { label: "Ver productos", targetSectionId: "mis-productos" },
      { label: "Diagnóstico en 3 clics", targetSectionId: "cualificador" },
    ],
  },
  {
    id: "como-construyo",
    categoryId: "metodo",
    title: "Software simple antes que magia",
    shortTitle: "Cómo construyo",
    sceneKind: "canvas",
    canvasScene: "simple-primero",
    steps: [
      {
        id: "como-construyo-01",
        headline: "La IA solo donde suma de verdad",
        caption: "Si algo se resuelve mejor con una regla clara, no lo complico con modelos.",
        narration:
          "Hoy todo el mundo quiere meter un modelo de lenguaje hasta para enviar un correo. Yo prefiero usar código claro donde basta una regla fiable, y reservar la inteligencia artificial para donde aporta criterio.",
        highlights: ["regla fiable", "aporta criterio"],
        voice: "dani",
      },
      {
        id: "como-construyo-02",
        headline: "Base técnica que aguanta el paso del tiempo",
        caption: "TypeScript estricto, PostgreSQL, pruebas automáticas y contenedores reproducibles.",
        narration:
          "Eso evita facturas absurdas, fallos silenciosos y sistemas frágiles. Todo va tipado, probado y empaquetado para que funcione igual mañana que hoy.",
        highlights: ["facturas absurdas", "tipado, probado"],
        voice: "narradora",
      },
      {
        id: "como-construyo-03",
        headline: "Control en manos de quien lo usa",
        caption: "Sin cajas negras ni dependencia eterna para tocar una coma.",
        narration:
          "Tanto si entro en una empresa como si construyo para un cliente, el objetivo es el mismo: que entiendas qué hace el sistema, qué cuesta y cómo mantenerlo sin depender de mí.",
        highlights: ["sin depender de mí"],
        voice: "dani",
      },
    ],
    actions: [
      { label: "Ver perfil para empleo", targetSectionId: "para-contratarme" },
      { label: "Ver servicios freelance", targetSectionId: "servicios-freelance" },
    ],
  },
  {
    id: "para-contratarme",
    categoryId: "empleo",
    title: "Si buscas perfil Fullstack & IA",
    shortTitle: "Empleo",
    sceneKind: "canvas",
    canvasScene: "empleo",
    steps: [
      {
        id: "para-contratarme-01",
        headline: "Propiedad completa de principio a fin",
        caption: "Interfaz en Next.js y React, modelo de datos en PostgreSQL y despliegue en Linux.",
        narration:
          "Si buscas a alguien para reforzar un equipo de producto o ingeniería aplicada, aporto autonomía completa: desde diseñar una interfaz ágil hasta afinar la base de datos y levantar el contenedor.",
        highlights: ["autonomía completa", "interfaz ágil", "base de datos"],
        voice: "dani",
      },
      {
        id: "para-contratarme-02",
        headline: "Pruebas verificables en código abierto",
        caption: "Sincronización con Google Calendar, zonas horarias, cifrado y accesibilidad probados.",
        narration:
          "En sus repositorios públicos hay pruebas automatizadas reales de manejo horario complejo, aislamiento de sesiones, cifrado de credenciales y contraste accesible.",
        highlights: ["pruebas automatizadas reales"],
        voice: "narradora",
      },
      {
        id: "para-contratarme-03",
        headline: "Hablemos de tu equipo o vacante",
        caption: "Escríbeme directo por LinkedIn o revisa primero el código en GitHub.",
        narration:
          "Si crees que encajo en lo que estáis construyendo, echa un vistazo a mis proyectos en GitHub o escríbeme por LinkedIn y charlamos sin protocolos largos.",
        highlights: ["GitHub", "LinkedIn"],
        voice: "dani",
      },
    ],
    actions: [
      {
        label: "Abrir LinkedIn",
        href: "https://www.linkedin.com/in/dm-martin",
        external: true,
      },
      {
        label: "Ver GitHub",
        href: "https://github.com/3r313u5",
        external: true,
      },
      { label: "Preparar mensaje", targetSectionId: "cualificador" },
    ],
  },
  {
    id: "servicios-freelance",
    categoryId: "freelance",
    title: "Qué puedo construir o automatizar",
    shortTitle: "Servicios",
    sceneKind: "canvas",
    canvasScene: "freelance-servicios",
    steps: [
      {
        id: "servicios-freelance-01",
        headline: "Tres formas de quitarte fricción operativa",
        caption: "Soluciones prácticas pensadas para usarse desde el primer mes.",
        narration:
          "Cuando trabajo como freelance me centro en tres cosas donde sé que el retorno es rápido y tangible: automatizar operativa, añadir IA con cabeza y lanzar aplicaciones web completas.",
        highlights: ["retorno es rápido"],
        voice: "dani",
      },
      {
        id: "servicios-freelance-02",
        headline: "1 · Automatización de procesos con n8n y APIs",
        caption: "Conecto tus herramientas para eliminar copias manuales, avisos perdidos y tareas repetitivas.",
        narration:
          "Un flujo bien conectado entre tu agenda, tu CRM o tus avisos internos ahorra horas todas las semanas y deja de depender de alguien copiando datos a mano.",
        highlights: ["ahorra horas todas las semanas"],
        voice: "narradora",
      },
      {
        id: "servicios-freelance-03",
        headline: "2 · Herramientas con IA útiles y controladas",
        caption: "Asistentes internos, clasificación y resúmenes con revisión humana antes de actuar.",
        narration:
          "También monto asistentes y flujos con inteligencia artificial para resumir, clasificar o preparar borradores, siempre con límites de coste claros y sin dejar que tomen decisiones críticas solos.",
        highlights: ["límites de coste claros", "sin dejar que tomen decisiones críticas"],
        voice: "dani",
      },
      {
        id: "servicios-freelance-04",
        headline: "3 · Aplicaciones web, paneles y MVPs a medida",
        caption: "Next.js, TypeScript y PostgreSQL empaquetados para correr en tu servidor o nube.",
        narration:
          "Y si lo que falta es la propia herramienta —un panel interno, un portal para clientes o el primer producto viable— se construye limpio y listo para escalar.",
        highlights: ["listo para escalar"],
        voice: "narradora",
      },
    ],
    actions: [{ label: "Cómo entrego y cobro", targetSectionId: "proceso-y-pagos" }],
  },
  {
    id: "proceso-y-pagos",
    categoryId: "freelance",
    title: "Cómo trabajamos y cómo se paga",
    shortTitle: "Proceso y pagos",
    sceneKind: "canvas",
    canvasScene: "proceso-pagos",
    steps: [
      {
        id: "proceso-y-pagos-01",
        headline: "1 · Diagnóstico inicial gratuito",
        caption: "Vemos tu caso antes de gastar un euro: qué merece la pena y qué no.",
        narration:
          "Empezamos siempre con una conversación de diagnóstico gratuita. Me cuentas cómo trabajas hoy y te digo con sinceridad qué automatizaría ya y qué dejaría manual porque no compensa.",
        highlights: ["diagnóstico gratuita", "con sinceridad"],
        voice: "dani",
      },
      {
        id: "proceso-y-pagos-02",
        headline: "2 · Propuesta y presupuesto cerrados por escrito",
        caption: "Sabes desde el minuto cero qué se entrega, en qué orden y cuánto cuesta.",
        narration:
          "Sin tarifas por hora eternas ni sorpresas al final: si encaja avanzar, fijamos hitos concretos y un presupuesto cerrado por escrito antes de picar la primera línea.",
        highlights: ["hitos concretos", "presupuesto cerrado"],
        voice: "narradora",
      },
      {
        id: "proceso-y-pagos-03",
        headline: "3 · Entregas cortas probadas en vivo",
        caption: "Cada bloque se valida funcionando antes de pasar al siguiente.",
        narration:
          "Vamos bloque a bloque. Al cerrar cada hito lo ves funcionando en un entorno real y no pasamos al siguiente hasta que me des el visto bueno.",
        highlights: ["entorno real", "visto bueno"],
        voice: "dani",
      },
      {
        id: "proceso-y-pagos-04",
        headline: "4 · Pago por hitos y código 100 % tuyo",
        caption: "Pagas según entregas validadas y te quedas con el repositorio y la infraestructura.",
        narration:
          "Los pagos van ligados a cada hito validado. Cuando terminamos, todo el código, los contenedores y la documentación quedan en tus manos para que tengas libertad total.",
        highlights: ["hito validado", "libertad total"],
        voice: "dani",
      },
    ],
    actions: [{ label: "Pedir diagnóstico en 3 clics", targetSectionId: "cualificador" }],
  },
  {
    id: "mis-productos",
    categoryId: "productos",
    title: "De las ideas a apps en vivo",
    shortTitle: "Resumen",
    sceneKind: "canvas",
    canvasScene: "productos-vivos",
    steps: [
      {
        id: "mis-productos-01",
        headline: "TimeTuck · Agenda precisa sin líos de horarios",
        caption: "Planificador diario con zonas horarias exactas y sincronización con Google Calendar.",
        narration:
          "Para no hablar solo en abstracto, construyo mis propios productos. El primero es TimeTuck: una agenda limpia que separa días civiles de horas exactas y sincroniza en dos sentidos con Google Calendar.",
        highlights: ["TimeTuck", "Google Calendar"],
        voice: "dani",
      },
      {
        id: "mis-productos-02",
        headline: "OpenRep · Entrenamiento y salud sin fricción",
        caption: "Mapa muscular interactivo propio, cálculo de progreso y seis pilares de salud.",
        narration:
          "El segundo es OpenRep, pensado para registrar entrenamientos y hábitos de salud sobre un mapa muscular dibujado a medida, rápido y usable incluso sin abrir cuenta.",
        highlights: ["OpenRep", "mapa muscular"],
        voice: "narradora",
      },
      {
        id: "mis-productos-03",
        headline: "TraceLane · El salto abierto de MisioNero",
        caption: "Orquestador visual para dirigir varios asistentes de código sin que se pisen.",
        narration:
          "Y el tercero es TraceLane, que nace de mi laboratorio privado MisioNero: coordina varios agentes de programación en paralelo con un enrutador rápido en tres capas y revisión cruzada antes de fusionar código.",
        highlights: ["TraceLane", "MisioNero", "revisión cruzada"],
        voice: "dani",
      },
    ],
    actions: [
      { label: "Abrir escaparate de productos", targetSectionId: "escaparate-productos" },
      { label: "Probar demo de TraceLane", targetSectionId: "laboratorio-tracelane" },
    ],
  },
  {
    id: "escaparate-productos",
    categoryId: "productos",
    title: "Explora y prueba las apps",
    shortTitle: "Escaparate",
    sceneKind: "embed-products",
    steps: [
      {
        id: "escaparate-productos-01",
        headline: "Estado real conectado a cada repositorio",
        caption: "Qué está desplegado hoy, qué sigue en marcha y acceso directo a las demos.",
        narration:
          "Aquí puedes abrir las fichas técnicas de cada producto, ver en qué fase exacta está cada uno y saltar directamente a las demos activas de TimeTuck y OpenRep.",
        highlights: ["demos activas"],
        voice: "narradora",
      },
      {
        id: "escaparate-productos-02",
        headline: "Prueba el nivel técnico sin compromiso",
        caption: "Si quieres revisar código o pruebas, cada enlace de GitHub está a un clic.",
        narration:
          "Échales un vistazo con calma: prefiero que juzgues cómo trabajo probando una aplicación real antes que leyendo una lista larga de tecnologías.",
        highlights: ["aplicación real"],
        voice: "dani",
      },
    ],
    actions: [
      { label: "Ver laboratorio TraceLane", targetSectionId: "laboratorio-tracelane" },
      { label: "Ir al cualificador", targetSectionId: "cualificador" },
    ],
  },
  {
    id: "laboratorio-tracelane",
    categoryId: "productos",
    title: "Bajo el capó de TraceLane",
    shortTitle: "Demo TraceLane",
    sceneKind: "embed-router",
    steps: [
      {
        id: "laboratorio-tracelane-01",
        headline: "Demo técnica del enrutador de TraceLane / MisioNero",
        caption: "Versión interactiva en tu navegador: clasifica peticiones en milisegundos sin gastar tokens.",
        narration:
          "Esta pieza concreta pertenece a la ingeniería interna de TraceLane y MisioNero. Te permite probar aquí mismo cómo filtra y clasifica una petición técnica antes de llamar a ningún modelo.",
        highlights: ["TraceLane y MisioNero", "milisegundos"],
        voice: "dani",
      },
      {
        id: "laboratorio-tracelane-02",
        headline: "Prueba los ejemplos o escribe una petición tuya",
        caption: "Verás qué carril asigna y cuándo frena un cambio estructural para pedir confirmación.",
        narration:
          "Prueba a pulsar en los botones de ejemplo o escribe cualquier cambio técnico para ver cómo reacciona al instante y cuándo exige confirmación humana.",
        highlights: ["confirmación humana"],
        voice: "narradora",
      },
    ],
    actions: [{ label: "Encontrar mi puerta", targetSectionId: "cualificador" }],
  },
  {
    id: "cualificador",
    categoryId: "contacto",
    title: "Encuentra tu puerta en 3 clics",
    shortTitle: "Cualificador",
    sceneKind: "embed-funnel",
    steps: [
      {
        id: "cualificador-01",
        headline: "Dime quién eres y qué necesitas resolver",
        caption: "Tres elecciones rápidas para darte el camino más útil y un mensaje listo.",
        narration:
          "Para ahorrarte formularios eternos, elige tu perfil, tu objetivo y cuándo quieres empezar. En el acto te indico el mejor siguiente paso.",
        highlights: ["tres elecciones rápidas"],
        voice: "dani",
      },
      {
        id: "cualificador-02",
        headline: "Copia el mensaje y ábrelo en LinkedIn",
        caption: "Sin correos intermedios ni esperas innecesarias.",
        narration:
          "También prepara un mensaje breve con tu contexto ya resumido para que solo tengas que copiarlo y enviármelo por LinkedIn.",
        highlights: ["LinkedIn"],
        voice: "narradora",
      },
    ],
    actions: [{ label: "Cierre y canales", targetSectionId: "hablemos" }],
  },
  {
    id: "hablemos",
    categoryId: "contacto",
    title: "Por dónde empezamos",
    shortTitle: "Canales",
    sceneKind: "canvas",
    canvasScene: "cierre",
    steps: [
      {
        id: "hablemos-01",
        headline: "Dos canales directos y todo el código a la vista",
        caption: "LinkedIn para entrevistas o diagnóstico gratuito; GitHub para comprobar el código.",
        narration:
          "Si quieres valorar un puesto en tu equipo o pedir un diagnóstico gratuito para automatizar o crear una herramienta, el camino más rápido es LinkedIn. Si prefieres inspeccionar código primero, tienes todo en GitHub.",
        highlights: ["LinkedIn", "GitHub"],
        voice: "narradora",
      },
      {
        id: "hablemos-02",
        headline: "Cuéntame qué quieres construir",
        caption: "Claridad técnica, entregas reales y trato directo.",
        narration:
          "Gracias por darte una vuelta por aquí. Dime qué tienes entre manos y vemos cómo llevarlo a producción con cabeza.",
        highlights: ["llevarlo a producción"],
        voice: "dani",
      },
    ],
    actions: [
      {
        label: "Abrir LinkedIn",
        href: "https://www.linkedin.com/in/dm-martin",
        external: true,
      },
      {
        label: "Abrir GitHub",
        href: "https://github.com/3r313u5",
        external: true,
      },
      { label: "Usar cualificador", targetSectionId: "cualificador" },
    ],
  },
];

// ─────────────── Datos compartidos entre `/` y `/tour` ───────────────

export interface DoorCard {
  id: "empleo" | "freelance" | "productos" | "diagnostico";
  number: string;
  title: string;
  subtitle: string;
  detail: string;
  accent: "cyan" | "emerald" | "violet" | "amber";
  tourSectionId: string;
  homeHref: string;
  ctaLabel: string;
}

export const FOUR_DOORS: DoorCard[] = [
  {
    id: "empleo",
    number: "01",
    title: "Contratarme",
    subtitle: "Fullstack TypeScript · AI Engineering",
    detail:
      "Incorporación a equipos de producto o ingeniería IA con dominio de Next.js, PostgreSQL, pruebas automáticas y Docker.",
    accent: "cyan",
    tourSectionId: "para-contratarme",
    homeHref: "#stack",
    ctaLabel: "Ver perfil y stack",
  },
  {
    id: "freelance",
    number: "02",
    title: "Servicios Freelance",
    subtitle: "Automatización · IA · Web a medida",
    detail:
      "Proyectos acotados con diagnóstico inicial gratuito, presupuesto cerrado por escrito y pagos ligados a hitos.",
    accent: "emerald",
    tourSectionId: "servicios-freelance",
    homeHref: "#servicios-freelance",
    ctaLabel: "Cómo trabajo y cobro",
  },
  {
    id: "productos",
    number: "03",
    title: "Mis Productos",
    subtitle: "TimeTuck · OpenRep · TraceLane",
    detail:
      "Aplicaciones propias desplegadas en producción sobre nube Linux que demuestran el nivel real de ejecución.",
    accent: "violet",
    tourSectionId: "mis-productos",
    homeHref: "#productos",
    ctaLabel: "Explorar productos",
  },
  {
    id: "diagnostico",
    number: "04",
    title: "Diagnóstico en 3 clics",
    subtitle: "Embudo rápido sin esperas",
    detail:
      "Responde tres preguntas y obtén la puerta recomendada más un mensaje con contexto listo para LinkedIn.",
    accent: "amber",
    tourSectionId: "cualificador",
    homeHref: "#embudo",
    ctaLabel: "Abrir cualificador",
  },
];

export interface FreelanceServiceItem {
  id: string;
  tag: string;
  title: string;
  summary: string;
  deliverables: string[];
  accent: "emerald" | "cyan" | "violet";
}

export const FREELANCE_SERVICES: FreelanceServiceItem[] = [
  {
    id: "automatizacion",
    tag: "Línea 01 · n8n & APIs",
    title: "Automatización de procesos",
    summary:
      "Conectores, webhooks, copias de seguridad y avisos operativos separando reglas fiables de llamadas innecesarias a IA.",
    deliverables: [
      "Flujos limpios y versionados sin secretos expuestos",
      "Integración entre agendas, APIs REST y avisos internos",
      "Menos trabajo manual repetitivo desde la primera entrega",
    ],
    accent: "emerald",
  },
  {
    id: "agentes",
    tag: "Línea 02 · IA útil y controlada",
    title: "Herramientas con IA bajo control",
    summary:
      "Asistentes internos, clasificación y apoyo operativo con límites claros de coste y confirmación humana en lo importante.",
    deliverables: [
      "Automatización previa antes de consumir tokens",
      "Confirmación explícita en acciones sensibles",
      "Casos probados sobre tus propios flujos",
    ],
    accent: "cyan",
  },
  {
    id: "fullstack",
    tag: "Línea 03 · Next.js & Docker",
    title: "Aplicaciones web y MVPs a medida",
    summary:
      "Portales, paneles internos y micro-SaaS en TypeScript, PostgreSQL y Docker listos para correr en tu servidor o nube.",
    deliverables: [
      "Frontend rápido + backend tipado y aislado por cuenta",
      "Despliegue reproducible en contenedor Docker",
      "Repositorio y documentación completos al entregar",
    ],
    accent: "violet",
  },
];

export interface DeliveryStepItem {
  step: string;
  title: string;
  detail: string;
}

export const DELIVERY_STEPS: DeliveryStepItem[] = [
  {
    step: "01",
    title: "Diagnóstico inicial gratuito",
    detail:
      "Revisamos tu caso para identificar qué merece la pena construir o automatizar y qué conviene dejar fuera.",
  },
  {
    step: "02",
    title: "Presupuesto cerrado por escrito",
    detail:
      "Sin tarifas opacas ni bolsas abiertas: acordamos alcance, hitos y coste total cerrado antes de empezar.",
  },
  {
    step: "03",
    title: "Entregas por hitos probadas",
    detail:
      "Cada bloque se valida funcionando en entorno real; no pasamos al siguiente hasta tener tu visto bueno.",
  },
  {
    step: "04",
    title: "Pago por hitos y código tuyo",
    detail:
      "Pagos ligados a entregas validadas. Código, infraestructura y documentación 100 % tuyos, sin dependencia.",
  },
];

// ─────────────── Cualificador determinista (3 pasos) ───────────────

export type FunnelProfileId = "recruiter" | "freelance" | "founder";
export type FunnelGoalId = "hiring" | "automation" | "mvp-agents" | "products";
export type FunnelTimelineId = "now" | "month" | "exploring";

export interface FunnelAnswers {
  profile: FunnelProfileId;
  goal: FunnelGoalId;
  timeline: FunnelTimelineId;
}

export interface FunnelOption<T extends string> {
  id: T;
  label: string;
  hint: string;
}

export const FUNNEL_PROFILES: FunnelOption<FunnelProfileId>[] = [
  {
    id: "recruiter",
    label: "Recruiter / Tech Lead",
    hint: "Busco perfil Fullstack TypeScript o AI Engineering para equipo.",
  },
  {
    id: "freelance",
    label: "Empresa / Negocio",
    hint: "Quiero automatizar procesos, integrar IA o lanzar una herramienta.",
  },
  {
    id: "founder",
    label: "Producto / Curiosidad técnica",
    hint: "Quiero probar TimeTuck, OpenRep o revisar el código.",
  },
];

export const FUNNEL_GOALS: FunnelOption<FunnelGoalId>[] = [
  {
    id: "hiring",
    label: "Evaluar encaje para puesto",
    hint: "Revisar arquitectura, pruebas y disponibilidad para entrevista.",
  },
  {
    id: "automation",
    label: "Automatizar operativa / n8n / APIs",
    hint: "Eliminar trabajo repetitivo con flujos fiables.",
  },
  {
    id: "mvp-agents",
    label: "Construir app web o asistente con IA",
    hint: "Herramienta a medida o MVP completo en producción.",
  },
  {
    id: "products",
    label: "Probar TimeTuck, OpenRep o TraceLane",
    hint: "Ver las apps vivas o inspeccionar sus repositorios en GitHub.",
  },
];

export const FUNNEL_TIMELINES: FunnelOption<FunnelTimelineId>[] = [
  {
    id: "now",
    label: "Inmediato (esta semana)",
    hint: "Necesidad activa o proceso abierto ahora mismo.",
  },
  {
    id: "month",
    label: "En las próximas 2–4 semanas",
    hint: "Planificando el siguiente trimestre o hito.",
  },
  {
    id: "exploring",
    label: "Explorando opciones",
    hint: "Comparando enfoques antes de decidir.",
  },
];

export interface FunnelRecommendation {
  doorId: DoorCard["id"];
  badge: string;
  title: string;
  summary: string;
  nextStep: string;
  recommendedSectionId: string;
  recommendedSectionLabel: string;
  primaryChannelLabel: string;
  primaryChannelHref: string;
  outreachMessage: string;
}
