/**
 * Fuente única de contenido del portfolio.
 * Los componentes no contienen textos ni tiempos de vídeo: todo sale de aquí.
 */

// ───────────────────────── Vídeo maestro ─────────────────────────

export type ChapterId = "entrada" | "clasificador" | "multi-cli" | "nube";

export interface VideoChapterTiming {
  id: ChapterId;
  /** Nombre del acto tal y como aparece rotulado dentro del vídeo. */
  act: string;
  /** Segundo en el que empieza el acto dentro del vídeo. */
  start: number;
  /** Segundo en el que termina (exclusivo). */
  end: number;
  /**
   * Fotograma «de reposo»: el instante en que el acto está completo.
   * El scroll recorre start → still mientras el capítulo entra en pantalla y
   * still → end mientras sale. También es el fotograma fijo que se muestra
   * con `prefers-reduced-motion`.
   */
  still: number;
}

export interface VideoConfig {
  src: string;
  poster: string;
  mime: string;
  /** Duración prevista en segundos (el código usa siempre `video.duration` cuando existe). */
  duration: number;
  /** Fotogramas por segundo del máster: solo para pintar el código de tiempo. */
  fps: number;
  /** Descripción accesible del vídeo. */
  description: string;
  chapters: VideoChapterTiming[];
}

/**
 * Vídeo maestro del recorrido: 1280×720, 18 fps, 14 s (252 fotogramas), H.264 con
 * `-g 2 -bf 0` para que el scrubbing por scroll sea inmediato. Cuatro actos de 3,5 s,
 * uno por capítulo, cada uno completo en su segundo 3,25 (`still`).
 *
 * Los ficheros de `public/media/` los genera `python scripts/generate-reel.py`; no se
 * regeneran desde el build ni desde ningún componente. Si se cambia el guion del vídeo,
 * hay que mantener a la par `ACT_FRAMES` / `STILL_SECOND` del script y los cortes
 * `start` / `still` / `end` de aquí; no hay que tocar ningún componente.
 */
export const VIDEO_CONFIG: VideoConfig = {
  src: "/media/reel-story.mp4",
  poster: "/media/reel-poster.jpg",
  mime: "video/mp4",
  duration: 14,
  fps: 18,
  description:
    "Diagrama animado sin audio en cuatro actos: una petición entra por la interfaz web y se guarda en una cola idempotente sobre PostgreSQL; un árbol de reglas le asigna carril y la detiene en una parada humana; una fuente única de instrucciones se sincroniza con tres CLIs, que trabajan en worktrees paralelos y pasan una puerta cruzada; y un git push construye la imagen Docker y la despliega en una zona pública con HTTPS y otra privada, junto a los flujos de n8n.",
  chapters: [
    { id: "entrada", act: "Entrada web", start: 0, end: 3.5, still: 3.25 },
    { id: "clasificador", act: "Clasificador", start: 3.5, end: 7.0, still: 6.75 },
    { id: "multi-cli", act: "Multi-CLI & Puerta", start: 7.0, end: 10.5, still: 10.25 },
    { id: "nube", act: "Nube self-hosted", start: 10.5, end: 14.0, still: 13.75 },
  ],
};

// ───────────────────────── Capítulos del recorrido ─────────────────────────

export type ChapterAccent = "cyan" | "violet" | "amber" | "emerald";

export interface Chapter {
  id: ChapterId;
  number: string;
  /** Ancla del capítulo en la página (`#cap-01`…). */
  anchor: string;
  /** Etiqueta corta para el índice de capítulos. */
  short: string;
  /** Rótulo del capítulo. */
  plate: string;
  accent: ChapterAccent;
  title: string;
  body: string;
}

export const CHAPTERS: Chapter[] = [
  {
    id: "entrada",
    number: "01",
    anchor: "cap-01",
    short: "Entrada",
    plate: "Captura en IU web",
    accent: "cyan",
    title: "Entrada web & Cola idempotente",
    body: "Toda petición entra por una única interfaz reactiva en Next.js y TypeScript, con estado persistente e historial por hilo. Antes de ejecutarse se guarda en una cola idempotente sobre PostgreSQL: un reintento con la misma clave no crea un segundo trabajo.",
  },
  {
    id: "clasificador",
    number: "02",
    anchor: "cap-02",
    short: "Clasificador",
    plate: "MisioNero",
    accent: "violet",
    title: "MisioNero & Clasificador Determinista",
    body: "Reglas puras en TypeScript evalúan complejidad, riesgo y dominio antes de gastar un solo token. Los bloques complejos se detienen tras el plan y solo se reanudan con un «sí» explícito.",
  },
  {
    id: "multi-cli",
    number: "03",
    anchor: "cap-03",
    short: "Multi-CLI",
    plate: "Zero-Drift",
    accent: "amber",
    title: "Multi-CLI Zero-Drift & Puerta Cruzada",
    body: "Antigravity, Claude Code y Codex leen una única fuente de instrucciones y skills, sin divergir. Los cambios con escritores paralelos usan worktrees aislados, y los bloques de código pasan puerta cruzada —auditoría en solo lectura por un proveedor distinto al que escribió— según el flujo que les corresponde.",
  },
  {
    id: "nube",
    number: "04",
    anchor: "cap-04",
    short: "Nube",
    plate: "Self-Hosted",
    accent: "emerald",
    title: "Nube Self-Hosted & Automatización",
    body: "Infraestructura reproducible en Git: escaparate público con HTTPS automático, herramientas internas dentro de una red privada y automatizaciones deterministas separadas del razonamiento de los modelos.",
  },
];

/** Capítulo 01 · etapas de la entrada. */
export const INTAKE_STAGES: { name: string; detail: string }[] = [
  { name: "Interfaz", detail: "Next.js y TypeScript, con estado visible en tiempo real" },
  { name: "Cola", detail: "Idempotente: misma clave, un solo trabajo" },
  { name: "PostgreSQL", detail: "Nada se pierde ante recargas o reconexiones" },
];

/** Capítulo 02 · cifras del clasificador. */
export const CLASSIFIER_FACTS: { value: string; label: string }[] = [
  { value: "476", label: "casos reproducibles antes de invocar un modelo" },
  { value: "< 2 ms", label: "mismo input, mismo carril y misma traza" },
  { value: "666", label: "ficheros con verificación de fronteras" },
];

export const CLASSIFIER_NOTE = {
  label: "Parada humana duradera",
  text: "La espera vive en PostgreSQL (pg-boss): sobrevive a reinicios y despliegues, y se reanuda exactamente al aprobar.",
};

/** Capítulo 03 · filas de la ficha viva (se encienden con el avance del acto). */
export const SYNC_SHEET: { key: string; value: string }[] = [
  { key: "Fuente", value: "Única · sin drift" },
  { key: "Motores", value: "Antigravity · Claude Code · Codex" },
  { key: "Contexto fijo", value: "> 75 % menos" },
  { key: "Skills", value: "13 modulares, bajo demanda" },
  { key: "Escritura", value: "Worktrees aislados si hay escritores paralelos" },
  { key: "Puerta", value: "Cruzada entre proveedores, según flujo" },
];

/** Capítulo 04 · capas de la nube propia. */
export const CLOUD_LAYERS: { name: string; detail: string }[] = [
  { name: "Docker", detail: "Imágenes multi-etapa ARM64 / x64" },
  { name: "Coolify", detail: "Despliegue con HTTPS automático" },
  { name: "Tailscale", detail: "Zona privada Zero-Trust" },
  { name: "n8n", detail: "Automatizaciones versionadas en JSON" },
];

// ───────────────────────── Lente Empleo / Freelance / Productos ─────────────────────────

export type LensMode = "recruiter" | "freelance" | "product";

export interface HeroLensContent {
  badge: string;
  headlineTop: string;
  headlineAccent: string;
  subhead: string;
  tourSectionId: string;
  proofs: { label: string; value: string; detail: string }[];
  primaryCta: string;
  primaryHref: string;
  /** Segundo destino dentro de la página. */
  sectionCta: string;
  sectionHref: string;
  /** Enlace externo al canal que corresponde a la lente. */
  secondaryCta: string;
  secondaryHref: string;
}

export const HERO_LENS: Record<LensMode, HeroLensContent> = {
  recruiter: {
    badge: "Disponible · Automatización con IA y Claude Code",
    headlineTop: "Construyo software con IA.",
    headlineAccent: "Y sé lo que cuesta conseguir un cliente.",
    subhead:
      "Soy Daniel Martín. Trabajo con Claude Code en la terminal y pruebo lo que genera antes de publicarlo: TimeTuck y OpenRep están en producción. Antes capté y atendí clientes en mis propios proyectos, como la academia de ciencias que llevé siete años.",
    tourSectionId: "para-contratarme",
    proofs: [
      {
        label: "Apps en vivo hoy",
        value: "TimeTuck · OpenRep",
        detail: "Desplegadas en HTTPS con datos reales y demos abiertas",
      },
      {
        label: "Stack extremo a extremo",
        value: "TS · PG · Docker",
        detail: "Next.js 16, React 19, PostgreSQL, Valkey y Linux",
      },
      {
        label: "Calidad verificable",
        value: "node:test · WCAG AA",
        detail: "Pruebas automáticas de dominio, cifrado y contraste",
      },
    ],
    primaryCta: "Ver productos en vivo",
    primaryHref: "#productos",
    sectionCta: "Cómo trabajo",
    sectionHref: "#servicios",
    secondaryCta: "LinkedIn",
    secondaryHref: "https://www.linkedin.com/in/dm-martin",
  },
  freelance: {
    badge: "Freelance · Automatización, IA y Web a medida",
    headlineTop: "Menos fricción operativa,",
    headlineAccent: "sin depender de nadie.",
    subhead:
      "Automatizo procesos repetitivos con n8n y APIs, integro herramientas con IA bajo control y construyo aplicaciones web por hitos cerrados.",
    tourSectionId: "servicios-freelance",
    proofs: [
      {
        label: "Inicio sin riesgo",
        value: "Diagnóstico gratuito",
        detail: "Vemos qué compensa automatizar y qué no antes de empezar",
      },
      {
        label: "Alcance transparente",
        value: "Presupuesto cerrado",
        detail: "Propuesta por escrito sin bolsas opacas ni sorpresas",
      },
      {
        label: "Entrega sin ataduras",
        value: "Pago por hitos",
        detail: "Cada bloque se valida en vivo y el código queda 100 % tuyo",
      },
    ],
    primaryCta: "Ver servicios y pagos",
    primaryHref: "#servicios",
    sectionCta: "Diagnóstico en 3 clics",
    sectionHref: "#embudo",
    secondaryCta: "Escribir por LinkedIn",
    secondaryHref: "https://www.linkedin.com/in/dm-martin",
  },
  product: {
    badge: "Productos propios · Build in Public",
    headlineTop: "Convierto ideas útiles",
    headlineAccent: "en aplicaciones reales.",
    subhead:
      "No me quedo en demos teóricas: mantengo TimeTuck, OpenRep y el desarrollo de TraceLane sobre infraestructura propia en Linux y Docker.",
    tourSectionId: "mis-productos",
    proofs: [
      {
        label: "Desplegados en HTTPS",
        value: "TimeTuck · OpenRep",
        detail: "Agenda IANA/Google Calendar y mapa muscular SVG propio",
      },
      {
        label: "Orquestación multi-CLI",
        value: "TraceLane · Fase A",
        detail: "Extraído de mi laboratorio MisioNero para uso abierto",
      },
      {
        label: "Nube propia ARM64",
        value: "Coolify + Tailscale",
        detail: "Contenedores standalone, PostgreSQL y Valkey aislados",
      },
    ],
    primaryCta: "Explorar productos",
    primaryHref: "#productos",
    sectionCta: "Laboratorio TraceLane",
    sectionHref: "#laboratorio",
    secondaryCta: "GitHub @3r313u5",
    secondaryHref: "https://github.com/3r313u5",
  },
};

// ───────────────────────── Trayectoria («De dónde vengo») ─────────────────────────

export interface TrajectoryEntry {
  id: string;
  period: string;
  title: string;
  description: string;
  current?: boolean;
}

export const TRAJECTORY_SECTION = {
  kicker: "Trayectoria",
  title: "De dónde vengo",
} as const;

export const TRAJECTORY_ENTRIES: TrajectoryEntry[] = [
  {
    id: "ia-2024",
    period: "2024 – hoy",
    title: "De usar la IA a construir con ella",
    description:
      "Me formé en programación y en desarrollo con agentes de IA. En 2026 publiqué TimeTuck y OpenRep y monté MisioNero, mi sistema de agentes con aprobación humana.",
    current: true,
  },
  {
    id: "academia-2017",
    period: "2017 – 2024",
    title: "Mi academia de ciencias",
    description:
      "Clases particulares hasta Bachillerato. Los alumnos llegaban sobre todo por recomendación. Entre 2020 y 2023, además, trading e inversión en criptoactivos por cuenta propia.",
  },
  {
    id: "puerta-fria-2015",
    period: "2015 – 2016",
    title: "Venta a puerta fría",
    description: "Seguros para Nortehispana.",
  },
  {
    id: "befreebefit-2013",
    period: "2013 – 2015",
    title: "BeFreeBeFit, mi primer proyecto propio",
    description:
      "Entrenamiento personal y nutrición deportiva. Hice la web, capté clientes por redes sociales y referidos y los atendí online y por teléfono.",
  },
  {
    id: "publico-2011",
    period: "2011 – 2013",
    title: "De cara al público",
    description:
      "Atención al cliente y venta en Hollister. Jefe de relaciones públicas en TheClubVlc, con cinco personas a cargo.",
  },
];

export interface ArchitectureNode {
  id: string;
  step: string;
  title: string;
  shortTitle: string;
  accent: "cyan" | "violet" | "amber" | "coral" | "emerald";
  summary: string;
  problem: string;
  decision: string;
  stack: string[];
  guarantee: string;
}

export const ARCHITECTURE_NODES: ArchitectureNode[] = [
  {
    id: "intake",
    step: "01",
    title: "Captura en IU Web",
    shortTitle: "Entrada",
    accent: "cyan",
    summary:
      "Toda petición entra por una interfaz reactiva unificada con estado persistente e historial por hilo.",
    problem:
      "Evitar que ideas, encargos técnicos y decisiones queden dispersos entre chats efímeros o canales desconectados.",
    decision:
      "Una sola superficie web como fuente de verdad, con colas idempotentes y estado visible en tiempo real.",
    stack: ["Next.js", "TypeScript", "PostgreSQL"],
    guarantee: "Cero mensajes perdidos ante recargas o reconexiones.",
  },
  {
    id: "classifier",
    step: "02",
    title: "Clasificador Determinista",
    shortTitle: "Clasificador",
    accent: "violet",
    summary:
      "Reglas puras en TypeScript evalúan complejidad, riesgo y dominio antes de gastar un solo token.",
    problem:
      "Delegar el enrutado al propio LLM dispara el coste, introduce latencia y vuelve impredecible la ejecución.",
    decision:
      "Motor determinista cubierto por 476 casos de prueba que asigna carril, esfuerzo y si requiere parada.",
    stack: ["TypeScript puro", "node:test", "476 fixtures"],
    guarantee: "Mismo input → mismo carril y misma traza, en < 2 ms.",
  },
  {
    id: "gate-human",
    step: "03",
    title: "Plan & Parada Humana",
    shortTitle: "Parada",
    accent: "amber",
    summary:
      "Los bloques complejos redactan contrato, invariantes y archivos permitidos; nada toca producción sin el «sí» explícito.",
    problem:
      "Los agentes autónomos sin freno tienden a sobrediseñar, tocar ficheros fuera de alcance o ejecutar acciones irreversibles.",
    decision:
      "Espera duradera en base de datos: el flujo se congela tras el plan y se reanuda exactamente al aprobar.",
    stack: ["Contratos MD", "pg-boss", "PostgreSQL"],
    guarantee: "Las esperas humanas sobreviven a reinicios y despliegues.",
  },
  {
    id: "execution",
    step: "04",
    title: "Ejecución Multi-Agente",
    shortTitle: "Ejecución",
    accent: "coral",
    summary:
      "Subagentes especializados en paralelo sobre worktrees aislados y conjuntos de archivos disjuntos.",
    problem:
      "Un único contexto largo se degrada, y dos agentes editando el mismo archivo generan conflictos silenciosos.",
    decision:
      "Orquestador ligero + workers en worktrees separados con modelo y esfuerzo explícitos por rol.",
    stack: ["Git Worktrees", "AI SDK", "Antigravity / Claude / Codex"],
    guarantee: "Cero colisiones de escritura y trazabilidad por bloque.",
  },
  {
    id: "cross-review",
    step: "05",
    title: "Puerta Cruzada",
    shortTitle: "Puerta",
    accent: "emerald",
    summary:
      "Un proveedor distinto al que escribió el código audita en solo lectura buscando bloqueantes reales.",
    problem:
      "El mismo modelo que genera un sesgo u omisión suele pasarlo por alto si se autoevalúa.",
    decision:
      "Revisión independiente con tope de 2 rondas y clasificación obligatoria entre fallo real y remoto.",
    stack: ["Read-only Audit", "Cross-Provider", "Fronteras AST"],
    guarantee: "Frena regresiones y cruces de arquitectura antes del merge.",
  },
  {
    id: "deploy",
    step: "06",
    title: "Despliegue Dual Linux",
    shortTitle: "Despliegue",
    accent: "cyan",
    summary:
      "Docker multi-etapa hacia Coolify con HTTPS automático para apps públicas y Tailscale para el workbench privado.",
    problem:
      "Depender del PC local o de configuración manual impide enseñar proyectos vivos y escalar a SaaS.",
    decision:
      "Infraestructura reproducible en Git: `git push` construye contenedor ARM64/x64 y publica sin puertos internos expuestos.",
    stack: ["Docker", "Coolify", "Tailscale", "Linux"],
    guarantee: "Entorno público para demos y zona privada Zero-Trust.",
  },
];

export interface ProjectCard {
  id: string;
  title: string;
  tagline: string;
  status: string;
  statusTone: "cyan" | "amber" | "emerald" | "violet";
  span: "wide" | "normal";
  category: string;
  summary: string;
  highlights: string[];
  stack: string[];
  demoUrl?: string;
  repoUrl?: string;
  liveHint: string;
}

export const CURATED_PROJECTS: ProjectCard[] = [
  {
    id: "misionero-v2",
    title: "MisioNero · Workbench & Núcleo v2",
    tagline: "Sistema operativo agéntico con clasificación determinista y control humano",
    status: "Privado · En evolución v2",
    statusTone: "violet",
    span: "normal",
    category: "AI Engineering · Fullstack",
    summary:
      "Plataforma personal que convierte peticiones complejas en planes verificables, ejecuciones paralelas por carril y entregables auditados. Sus piezas de enrutado, worktrees y puerta cruzada han dado origen al diseño desacoplado de TraceLane.",
    highlights: [
      "Clasificador determinista cubierto por 476 casos de prueba reproducibles.",
      "Verificador automático de fronteras entre áreas (666 ficheros auditados).",
      "Revisión cruzada entre proveedores distintos con límite de 2 rondas.",
    ],
    stack: ["TypeScript", "Next.js", "PostgreSQL", "AI SDK", "pg-boss"],
    liveHint: "Zona privada (Tailscale) · Origen conceptual de TraceLane",
  },
  {
    id: "agent-skills",
    title: "Multi-CLI Zero-Drift Sync",
    tagline: "Una sola fuente de verdad para Antigravity, Claude Code y Codex",
    status: "Activo · En producción diaria",
    statusTone: "emerald",
    span: "normal",
    category: "Developer Tooling",
    summary:
      "Arquitectura de instrucciones y skills bajo demanda (progressive disclosure) enlazadas por symlinks y junctions para que tres CLIs distintos trabajen síncronos sobre el mismo repositorio sin divergir.",
    highlights: [
      "Redujo >75 % la inyección fija de contexto inicial en cada turno.",
      "13 skills modulares activables por intención en YAML frontmatter.",
      "SHA-256 idéntico garantizado entre los tres entornos CLI.",
    ],
    stack: ["CLI Tooling", "Symlinks", "Markdown", "Git"],
    liveHint: "Repo privado versionado en GitHub",
  },
  {
    id: "cloud-hub",
    title: "Nube Self-Hosted Zero-Trust",
    tagline: "PaaS propio con Coolify + Docker + Tailscale a coste mínimo",
    status: "Activo · Coolify + Tailscale",
    statusTone: "amber",
    span: "normal",
    category: "DevOps · Infraestructura",
    summary:
      "Separación limpia entre escaparate público con TLS automático y herramientas internas accesibles solo dentro de red privada mesh, con despliegue continuo por Git push.",
    highlights: [
      "Imágenes Docker multi-etapa compatibles con ARM64 y x86_64.",
      "Cero puertos internos expuestos a internet gracias a Tailscale.",
      "PostgreSQL y Valkey compartidos en red interna listos para micro-SaaS aislados.",
    ],
    stack: ["Docker", "Coolify", "Linux", "Tailscale", "Caddy"],
    liveHint: "Oracle Cloud ARM64 + Docker",
  },
  {
    id: "n8n-ops",
    title: "Automatizaciones Deterministas",
    tagline: "Flujos externos en n8n desacoplados del razonamiento LLM",
    status: "Activo · Versionado JSON",
    statusTone: "cyan",
    span: "normal",
    category: "Automation · Integrations",
    summary:
      "Separación estricta entre lógica determinista (webhooks, respaldos, sincronización de estado y borradores multicanal) y tareas que sí requieren criterio de modelo.",
    highlights: [
      "Exportaciones JSON limpias y versionadas sin secretos en el repo.",
      "Backups diarios automatizados y alertas técnicas desacopladas.",
      "Preparado para generar borradores técnicos hacia LinkedIn y canales profesionales.",
    ],
    stack: ["n8n", "REST APIs", "Webhooks", "JSON"],
    liveHint: "Flujos activos + repo dedicado",
  },
];

export type EcosystemNodeId = "openrep" | "timetuck" | "misionero" | "tracelane" | "infra";

export interface EcosystemNode {
  id: EcosystemNodeId;
  productId?: string;
  label: string;
  badge: string;
  role: string;
  accent: "cyan" | "emerald" | "amber" | "violet";
  detail: string;
  points: string[];
}

export interface EcosystemLink {
  id: string;
  from: EcosystemNodeId;
  to: EcosystemNodeId;
  label: string;
  summary: string;
}

export const ECOSYSTEM_NODES: EcosystemNode[] = [
  {
    id: "openrep",
    productId: "openrep",
    label: "OpenRep",
    badge: "Fase 1 en vivo · Multiusuario y 6 pilares",
    role: "Entrenamiento, mapa SVG 15 grupos y 6 pilares de salud",
    accent: "cyan",
    detail:
      "Registra series efectivas con semántica estricta null !== 0 y evolucionará a sesión en vivo móvil-first, e1RM/RIR, nutrición por anclas y HealthConnector (Oura, Fitbit y puente móvil).",
    points: [
      "Hoy: 38 ejercicios, vista Directo / 1+0,5, PostgreSQL + Valkey y 6 pilares de salud.",
      "Siguiente: Fase 2 con sesión en vivo móvil-first, nutrición por anclas y puente a TimeTuck.",
    ],
  },
  {
    id: "timetuck",
    productId: "timetuck",
    label: "TimeTuck",
    badge: "Planificación y seguimiento del tiempo en vivo",
    role: "Agenda determinista IANA/DST y ámbitos de vida",
    accent: "emerald",
    detail:
      "Centraliza días civiles, instantes exactos IANA/DST, categorías de vida y Panel Dev multiusuario aislado; recibe sesiones planificadas de OpenRep y las propaga a calendarios externos sin duplicar OAuth.",
    points: [
      "Hoy: multiusuario en PostgreSQL + Valkey y conector Google Calendar bidireccional (OAuth PKCE).",
      "Siguiente: Fase 2B (Notion Databases), asistente visual con voz y Lienzo elástico.",
    ],
  },
  {
    id: "misionero",
    label: "MisioNero & Multi-CLI",
    badge: "Laboratorio interno activo",
    role: "Clasificador 476 casos · 3 CLIs sin drift",
    accent: "amber",
    detail:
      "Entorno privado donde se validaron las reglas deterministas sin modelo, la sincronización Zero-Drift entre Antigravity, Claude Code y Codex, los worktrees aislados y la puerta cruzada.",
    points: [
      "Origen probado en producción diaria de las invariantes de enrutado y auditoría.",
      "Se mantiene limpio en zona privada Tailscale sin acoplarse a TraceLane.",
    ],
  },
  {
    id: "tracelane",
    productId: "tracelane",
    label: "TraceLane",
    badge: "Fase A en curso (monorepo y protocolo)",
    role: "Multiterminal visual Multi-CLI + RouterEngine",
    accent: "violet",
    detail:
      "Extrae y generaliza el enrutado multi-CLI en una PWA Next.js + Runner local en 1 comando (sin puertos entrantes), con git worktrees automáticos y RouterEngine en 3 capas.",
    points: [
      "Hito 1 en marcha: monorepo, contratos Zod de protocolo/transporte y base de Embeddings ONNX.",
      "Puerta cruzada estricta sin autoauditoría, matriz 0–100 y relevo automático en 2 pasos.",
    ],
  },
  {
    id: "infra",
    label: "Nube compartida ARM64",
    badge: "Oracle Cloud + Coolify + Tailscale",
    role: "PostgreSQL · Valkey · Docker standalone · HTTPS automático",
    accent: "cyan",
    detail:
      "Infraestructura común en red Docker interna: las apps públicas tienen su subdominio HTTPS independiente en Coolify y sus esquemas aislados en PostgreSQL y Valkey, con cero puertos internos expuestos.",
    points: [
      "Despliegue reproducible con contenedores multi-etapa ARM64/x64.",
      "Separación estricta entre escaparate público y herramientas privadas en Tailscale.",
    ],
  },
];

export const ECOSYSTEM_LINKS: EcosystemLink[] = [
  {
    id: "openrep-timetuck",
    from: "openrep",
    to: "timetuck",
    label: "Puente API + .ics",
    summary:
      "OpenRep envía sesiones planificadas y completadas a TimeTuck sin duplicar Google OAuth; Trabajo, Ocio y Proyectos viven solo en TimeTuck.",
  },
  {
    id: "misionero-tracelane",
    from: "misionero",
    to: "tracelane",
    label: "Extracción limpia",
    summary:
      "TraceLane hereda el enrutado determinista, el aislamiento con git worktrees y la puerta cruzada entre proveedores como producto autónomo autoalojable.",
  },
  {
    id: "apps-infra",
    from: "timetuck",
    to: "infra",
    label: "Red interna aislada",
    summary:
      "TimeTuck, OpenRep y TraceLane comparten el patrón PostgreSQL + Valkey aislados por esquema/usuario y contenedores Next.js en Oracle ARM64.",
  },
];

export type StackCategory =
  | "Todo"
  | "Frontend"
  | "Backend & Datos"
  | "IA & Agentes"
  | "Cloud & DevOps";

export interface StackItem {
  name: string;
  category: Exclude<StackCategory, "Todo">;
  role: string;
}

export const STACK_ITEMS: StackItem[] = [
  { name: "TypeScript", category: "Frontend", role: "Tipado estricto de punta a punta" },
  { name: "Next.js 16", category: "Frontend", role: "App Router, RSC y standalone builds" },
  { name: "React 19", category: "Frontend", role: "Interfaces reactivas y estado fluido" },
  { name: "Tailwind CSS v4", category: "Frontend", role: "Sistemas visuales y diseño responsivo" },
  { name: "Framer Motion", category: "Frontend", role: "Microinteracciones y transiciones físicas" },
  { name: "Node.js 24", category: "Backend & Datos", role: "Servicios, CLIs y workers asíncronos" },
  { name: "PostgreSQL & pg-boss", category: "Backend & Datos", role: "Persistencia relacional, transacciones y colas duraderas" },
  { name: "Redis / Valkey", category: "Backend & Datos", role: "Caché de agenda, rate-limit atómico y streams en vivo" },
  { name: "n8n", category: "Backend & Datos", role: "Integraciones externas deterministas" },
  { name: "Vercel AI SDK", category: "IA & Agentes", role: "Abstracción multi-proveedor y streaming" },
  { name: "Multi-CLI Sync", category: "IA & Agentes", role: "Antigravity, Claude Code y Codex" },
  { name: "Testing Determinista", category: "IA & Agentes", role: "Fixtures, guardas AST y puertas cruzadas" },
  { name: "Docker", category: "Cloud & DevOps", role: "Contenedores multi-stage ARM64/x64" },
  { name: "Coolify", category: "Cloud & DevOps", role: "Auto-deploy Git y certificados TLS" },
  { name: "Tailscale", category: "Cloud & DevOps", role: "Red privada Zero-Trust entre equipos" },
  { name: "Linux / GitHub", category: "Cloud & DevOps", role: "Administración, SSH y flujos Git" },
];

export const SOCIAL_LINKS = {
  github: "https://github.com/3r313u5",
  linkedin: "https://www.linkedin.com/in/dm-martin",
};
