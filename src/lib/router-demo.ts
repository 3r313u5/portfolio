/**
 * Motor de la mini-demo del clasificador determinista.
 *
 * Es una versión reducida y autocontenida del principio que usa MisioNero: reglas
 * puras —sin red, sin modelo, sin azar ni reloj— que leen una petición y deciden su
 * carril antes de gastar un solo token. Mismo texto de entrada, misma decisión y
 * misma traza. No es el clasificador real (ese tiene su propia batería de casos):
 * solo demuestra el mecanismo, y por eso cabe entero en este fichero.
 */

export type LaneId = "researcher" | "worker" | "arquitecto" | "linea-roja";

export interface Lane {
  id: LaneId;
  label: string;
  summary: string;
  /** CLI que escribe en este carril. */
  author: string;
  /** CLI de otro proveedor que audita en solo lectura; `null` si no se escribe código. */
  reviewer: string | null;
  /** El flujo se detiene hasta recibir una aprobación explícita. */
  humanStop: boolean;
}

/**
 * Carriles de la demo. Las parejas autor / revisor son ilustrativas: la regla que
 * importa es que quien revisa pertenece a un proveedor distinto del que escribió.
 */
export const LANES: Record<LaneId, Lane> = {
  researcher: {
    id: "researcher",
    label: "Researcher",
    summary: "Consulta: lee, busca y responde. No escribe código.",
    author: "Antigravity",
    reviewer: null,
    humanStop: false,
  },
  worker: {
    id: "worker",
    label: "Worker",
    summary: "Cambio acotado en archivos concretos; pasa puerta cruzada al terminar.",
    author: "Codex",
    reviewer: "Claude Code",
    humanStop: false,
  },
  arquitecto: {
    id: "arquitecto",
    label: "Arquitecto",
    summary: "Cambio estructural: redacta plan y contrato, y se detiene hasta el «sí».",
    author: "Claude Code",
    reviewer: "Codex",
    humanStop: true,
  },
  "linea-roja": {
    id: "linea-roja",
    label: "Línea Roja",
    summary: "Operación viva o irreversible: nada se ejecuta sin autorización expresa.",
    author: "Claude Code",
    reviewer: "Codex",
    humanStop: true,
  },
};

/** De mayor a menor prioridad: ante varias reglas disparadas gana el carril más restrictivo. */
const LANE_PRIORITY: LaneId[] = ["linea-roja", "arquitecto", "worker", "researcher"];

export type Dimension = "Riesgo" | "Complejidad" | "Dominio" | "Intención";

export interface FiredRule {
  id: string;
  dimension: Dimension;
  label: string;
  /** Fragmento de la petición, tal como se escribió, que disparó la regla. */
  evidence: string;
  lane: LaneId;
}

export interface Decision {
  lane: Lane;
  fired: FiredRule[];
  domains: string[];
}

interface Context {
  /** Petición en minúsculas, sin tildes ni signos de apertura. */
  text: string;
  words: number;
  domains: string[];
  /** Busca `pattern` en el texto normalizado y devuelve el fragmento original, o `null`. */
  find: (pattern: RegExp) => string | null;
}

interface Rule {
  id: string;
  dimension: Dimension;
  label: string;
  lane: LaneId;
  /** Devuelve la evidencia si la regla se dispara, o `null`. */
  match: (context: Context) => string | null;
}

const WRITE_VERB =
  /\b(anad\w*|agrega\w*|cambia\w*|modifica\w*|corrige\w*|arregla\w*|fix\w*|implementa\w*|crea|crear|crea(me|lo|la)|renombra\w*|ajusta\w*|actualiza\w*|quita\w*|elimina\w*|borra\w*|sube|subir|haz|hacer|ejecuta\w*|lanza\w*|aplica\w*|publica\w*|reinicia\w*|para|parar|deten\w*|apaga\w*)\b/;

const LIVE_OPERATION =
  /\b(git push|push --force|force push|despliega\w*|desplegar|despliegue en vivo|deploy\w*|rm -rf|drop (table|database)|rota\w* (las |los )?(credenciales|secretos|claves)|credenciales|api ?key)\b/;

const LIVE_TARGET = /\b(en produccion|a produccion|en vivo|servidor real|base de datos real)\b/;

const STRUCTURAL =
  /\b(migracion\w*|esquema|schema|arquitectura|refactor\w*|redisen\w*|nueva tabla|nuevo modulo|nuevo servicio|orquestador|multi-?agente|autenticacion)\b/;

const QUESTION =
  /^(que|como|por que|cual|cuales|donde|cuando|cuanto|cuantos|explica\w*|resume\w*|busca\w*|lista\w*|compara\w*|investiga\w*|revisa\w*)\b|\?\s*$/;

const DOMAINS: { name: string; pattern: RegExp }[] = [
  { name: "UI", pattern: /\b(ui|interfaz|boton\w*|panel\w*|css|estilo\w*|color\w*|margen\w*|componente\w*|pagina\w*|formulario\w*|filtro\w*)\b/ },
  { name: "Datos", pattern: /\b(base de datos|bd|postgres\w*|sql|tabla\w*|migracion\w*|esquema|cola\w*|pg-boss)\b/ },
  { name: "Infra", pattern: /\b(docker\w*|coolify|tailscale|servidor\w*|dns|https|deploy\w*|desplieg\w*|git push|ci)\b/ },
  { name: "Agentes", pattern: /\b(agente\w*|clasificador\w*|prompt\w*|modelo\w*|llm|skill\w*|cli)\b/ },
];

/** Umbral de palabras a partir del cual una petición deja de ser «acotada». */
const LONG_REQUEST_WORDS = 40;

const RULES: Rule[] = [
  {
    id: "R1.operacion-viva",
    dimension: "Riesgo",
    label: "Operación viva o irreversible",
    lane: "linea-roja",
    match: ({ find }) => find(LIVE_OPERATION),
  },
  {
    id: "R2.escritura-en-vivo",
    dimension: "Riesgo",
    label: "Verbo de cambio sobre un entorno real",
    lane: "linea-roja",
    match: ({ text, find }) => (WRITE_VERB.test(text) ? find(LIVE_TARGET) : null),
  },
  {
    id: "R3.cambio-estructural",
    dimension: "Complejidad",
    label: "Cambio estructural (migración, esquema o arquitectura)",
    lane: "arquitecto",
    match: ({ find }) => find(STRUCTURAL),
  },
  {
    id: "R4.multidominio",
    dimension: "Dominio",
    label: "Toca tres o más dominios a la vez",
    lane: "arquitecto",
    match: ({ domains }) => (domains.length >= 3 ? domains.join(" + ") : null),
  },
  {
    id: "R5.peticion-extensa",
    dimension: "Complejidad",
    label: `Petición extensa (${LONG_REQUEST_WORDS} palabras o más)`,
    lane: "arquitecto",
    match: ({ words }) => (words >= LONG_REQUEST_WORDS ? `${words} palabras` : null),
  },
  {
    id: "R6.cambio-acotado",
    dimension: "Intención",
    label: "Verbo de cambio en una petición que no es una pregunta",
    lane: "worker",
    // «¿Cómo cambio el color?» pide una explicación, no un cambio: lo decide R7.
    match: ({ text, find }) => (QUESTION.test(text) ? null : find(WRITE_VERB)),
  },
  {
    id: "R7.consulta",
    dimension: "Intención",
    label: "Pregunta o petición de lectura",
    lane: "researcher",
    match: ({ find }) => find(QUESTION),
  },
];

const FALLBACK_RULE: FiredRule = {
  id: "R0.por-defecto",
  dimension: "Intención",
  label: "Sin verbos de cambio ni señales de riesgo: se trata como consulta",
  evidence: "—",
  lane: "researcher",
};

interface Normalized {
  /** Minúsculas, sin tildes ni signos de apertura, con espacios simples. */
  text: string;
  /** `source[i]` = posición en la petición original del carácter `i` de `text`. */
  source: number[];
}

/**
 * Normaliza carácter a carácter y recuerda de dónde sale cada uno, para que las
 * reglas comparen contra texto «plano» pero la traza cite lo que se escribió.
 */
function normalize(input: string): Normalized {
  const chars: string[] = [];
  const source: number[] = [];
  let pendingSpace = false;
  for (let i = 0; i < input.length; i++) {
    const base = input[i].normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    if (base === "" || base === "¿" || base === "¡") continue;
    if (/\s/.test(base)) {
      pendingSpace = chars.length > 0;
      continue;
    }
    if (pendingSpace) {
      chars.push(" ");
      source.push(i - 1);
      pendingSpace = false;
    }
    for (const char of base) {
      chars.push(char);
      source.push(i);
    }
  }
  return { text: chars.join(""), source };
}

/**
 * Clasifica una petición. Función pura: sin efectos, sin red y sin estado.
 * Devuelve `null` si la petición está vacía.
 */
export function classify(input: string): Decision | null {
  const { text, source } = normalize(input);
  if (text === "") return null;

  const find = (pattern: RegExp): string | null => {
    const match = pattern.exec(text);
    if (match === null || match[0] === "") return null;
    const last = match.index + match[0].length - 1;
    return input.slice(source[match.index], source[last] + 1);
  };
  const domains = DOMAINS.filter((domain) => domain.pattern.test(text)).map((d) => d.name);
  const context: Context = { text, words: text.split(" ").length, domains, find };

  const fired: FiredRule[] = [];
  for (const rule of RULES) {
    const evidence = rule.match(context);
    if (evidence !== null) {
      fired.push({
        id: rule.id,
        dimension: rule.dimension,
        label: rule.label,
        evidence,
        lane: rule.lane,
      });
    }
  }
  if (fired.length === 0) fired.push(FALLBACK_RULE);

  const laneId = LANE_PRIORITY.find((id) => fired.some((rule) => rule.lane === id)) ?? "researcher";
  return { lane: LANES[laneId], fired, domains };
}

/** Número de reglas del motor (para rotular la demo sin escribir la cifra a mano). */
export const RULE_COUNT = RULES.length;

export interface Preset {
  id: string;
  label: string;
  text: string;
}

export const PRESETS: Preset[] = [
  {
    id: "consulta",
    label: "Consulta rápida",
    text: "¿Cómo funciona la cola de reintentos de pg-boss?",
  },
  {
    id: "ui",
    label: "Cambio acotado de UI",
    text: "Cambia el color del botón Enviar y ajusta el margen del panel de filtros",
  },
  {
    id: "estructural",
    label: "Cambio estructural",
    text: "Rediseña la arquitectura de colas y añade una migración para la nueva tabla de aprobaciones",
  },
  {
    id: "linea-roja",
    label: "Operación de línea roja",
    text: "Haz git push a main y despliega en vivo la nueva versión",
  },
];
