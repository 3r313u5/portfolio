import type {
  FunnelAnswers,
  FunnelRecommendation,
  FunnelTimelineId,
  PlaybackMode,
  TourCategory,
  TourSection,
  VoiceId,
} from "../data/tour.ts";

/** Canales reales verificados (sin correos ni enlaces inventados). */
export const VERIFIED_CHANNELS = {
  linkedin: "https://www.linkedin.com/in/dm-martin",
  github: "https://github.com/3r313u5",
} as const;

export interface VoiceCatalogEntry {
  id: VoiceId;
  label: string;
  ttsVoice: string;
  supportsRecordingOverride: boolean;
}

export const TOUR_VOICE_CATALOG: Record<VoiceId, VoiceCatalogEntry> = {
  dani: {
    id: "dani",
    label: "Dani",
    ttsVoice: "em_alex",
    supportsRecordingOverride: true,
  },
  narradora: {
    id: "narradora",
    label: "Narradora",
    ttsVoice: "ef_dora",
    supportsRecordingOverride: false,
  },
};

export interface TourAudioManifestEntry {
  src: string;
  source: "dani-recording" | "tts";
  voice: VoiceId;
  hash: string;
}

export interface TourAudioManifest {
  generatedAt: string;
  entries: Record<string, TourAudioManifestEntry>;
}

export interface ResolvedStepAudio {
  src: string | null;
  source: "dani-recording" | "tts" | "none";
  voiceLabel: string;
  isPersonalRecording: boolean;
}

export function resolveStepAudio(
  stepId: string,
  voice: VoiceId,
  manifest: TourAudioManifest
): ResolvedStepAudio {
  const entry = manifest.entries[stepId];
  const fallbackVoice = TOUR_VOICE_CATALOG[voice] ?? TOUR_VOICE_CATALOG.dani;

  if (!entry || typeof entry.src !== "string" || entry.src.trim() === "") {
    return {
      src: null,
      source: "none",
      voiceLabel: fallbackVoice.label,
      isPersonalRecording: false,
    };
  }

  const catalogVoice = TOUR_VOICE_CATALOG[entry.voice] ?? fallbackVoice;
  const isPersonalRecording = entry.source === "dani-recording";

  return {
    src: entry.src,
    source: entry.source,
    voiceLabel: isPersonalRecording ? "Dani (voz real)" : catalogVoice.label,
    isPersonalRecording,
  };
}

export type NextPositionResult =
  | { kind: "move"; sectionIdx: number; stepIdx: number }
  | {
      kind: "pause-section-end";
      sectionIdx: number;
      stepIdx: number;
      nextSectionIdx: number | null;
    }
  | { kind: "complete" };

export function getNextPosition(
  sections: readonly TourSection[],
  sectionIdx: number,
  stepIdx: number,
  mode: PlaybackMode
): NextPositionResult {
  if (sections.length === 0) return { kind: "complete" };

  const safeSectionIdx = Math.max(0, Math.min(sectionIdx, sections.length - 1));
  const currentSection = sections[safeSectionIdx];
  const lastStepIdx = Math.max(0, currentSection.steps.length - 1);

  if (stepIdx < lastStepIdx) {
    return {
      kind: "move",
      sectionIdx: safeSectionIdx,
      stepIdx: Math.max(0, stepIdx) + 1,
    };
  }

  const nextSectionIdx = safeSectionIdx + 1 < sections.length ? safeSectionIdx + 1 : null;

  if (mode === "interactivo") {
    return {
      kind: "pause-section-end",
      sectionIdx: safeSectionIdx,
      stepIdx: lastStepIdx,
      nextSectionIdx,
    };
  }

  if (nextSectionIdx !== null) {
    return { kind: "move", sectionIdx: nextSectionIdx, stepIdx: 0 };
  }

  return { kind: "complete" };
}

export function getPrevPosition(
  sections: readonly TourSection[],
  sectionIdx: number,
  stepIdx: number
): { sectionIdx: number; stepIdx: number } {
  if (sections.length === 0) return { sectionIdx: 0, stepIdx: 0 };

  const safeSectionIdx = Math.max(0, Math.min(sectionIdx, sections.length - 1));
  if (stepIdx > 0) {
    return { sectionIdx: safeSectionIdx, stepIdx: stepIdx - 1 };
  }

  if (safeSectionIdx > 0) {
    const prevSectionIdx = safeSectionIdx - 1;
    const prevLastStep = Math.max(0, sections[prevSectionIdx].steps.length - 1);
    return { sectionIdx: prevSectionIdx, stepIdx: prevLastStep };
  }

  return { sectionIdx: 0, stepIdx: 0 };
}

export const TOUR_JUMP_EVENT = "portfolio:tour-jump";

export const TOUR_SECTION_TO_HOME_ANCHOR: Record<string, string> = {
  "escaparate-productos": "#productos",
  "laboratorio-tracelane": "#laboratorio",
  cualificador: "#embudo",
  "para-contratarme": "#stack",
  "servicios-freelance": "#servicios-freelance",
  "proceso-y-pagos": "#servicios-freelance",
  "mis-productos": "#productos",
  hablemos: "#contacto",
};

export function getCanvasTourSections(
  sections: readonly TourSection[]
): TourSection[] {
  return sections.filter((s) => s.sceneKind === "canvas" && Boolean(s.canvasScene));
}

export function findSectionIndexByHash(
  sections: readonly TourSection[],
  hash: string
): number {
  const clean = hash.trim().replace(/^#/, "").toLowerCase();
  if (!clean) return 0;
  const idx = sections.findIndex((s) => s.id.toLowerCase() === clean);
  return idx >= 0 ? idx : 0;
}

const TIMELINE_PHRASE: Record<FunnelTimelineId, string> = {
  now: "Queremos valorarlo esta misma semana",
  month: "Queremos arrancarlo en las próximas 2 a 4 semanas",
  exploring: "Estamos comparando opciones antes de decidir",
};

export function evaluateFunnel(answers: FunnelAnswers): FunnelRecommendation {
  const timelineLine = TIMELINE_PHRASE[answers.timeline];

  if (
    answers.goal === "products" ||
    (answers.profile === "founder" &&
      answers.goal !== "automation" &&
      answers.goal !== "mvp-agents")
  ) {
    return {
      doorId: "productos",
      badge: "Puerta 03 · Productos propios",
      title: "Explora TimeTuck, OpenRep y TraceLane en vivo",
      summary:
        "Puedes probar las aplicaciones desplegadas en HTTPS sin registro previo y revisar su código fuente y pruebas en GitHub.",
      nextStep:
        "Abre el escaparate de productos o inspecciona los repositorios en GitHub.",
      recommendedSectionId: "escaparate-productos",
      recommendedSectionLabel: "Ver escaparate en el tour",
      primaryChannelLabel: "Ver repos en GitHub",
      primaryChannelHref: VERIFIED_CHANNELS.github,
      outreachMessage: `Hola Daniel, he visto tus productos (TimeTuck, OpenRep y TraceLane) en tu portfolio. ${timelineLine}. Me gustaría comentar un detalle técnico o probar una parte contigo.`,
    };
  }

  if (answers.goal === "hiring" || answers.profile === "recruiter") {
    return {
      doorId: "empleo",
      badge: "Puerta 01 · Contratación técnica",
      title: "Perfil Fullstack TypeScript · AI Engineering",
      summary:
        "Autonomía de extremo a extremo: Next.js, TypeScript estricto, PostgreSQL, integración práctica de IA y despliegue en Docker y Linux.",
      nextStep:
        "Revisa el resumen de perfil o escríbeme por LinkedIn con el contexto de la vacante y el equipo.",
      recommendedSectionId: "para-contratarme",
      recommendedSectionLabel: "Ver sección Empleo en el tour",
      primaryChannelLabel: "Escribir por LinkedIn",
      primaryChannelHref: VERIFIED_CHANNELS.linkedin,
      outreachMessage: `Hola Daniel, he revisado tu portfolio y tus aplicaciones en producción. ${timelineLine} y nos gustaría comentar contigo un puesto de Fullstack TypeScript / AI Engineering.`,
    };
  }

  if (answers.goal === "automation") {
    return {
      doorId: "freelance",
      badge: "Puerta 02 · Freelance (Automatización)",
      title: "Automatización de procesos con n8n, APIs y reglas claras",
      summary:
        "Arrancamos con un diagnóstico inicial gratuito para ver qué merece la pena automatizar y qué no, antes de cerrar presupuesto por hitos.",
      nextStep:
        "Consulta cómo trabajamos por hitos o mándame tu caso por LinkedIn para hacer el diagnóstico gratuito.",
      recommendedSectionId: "proceso-y-pagos",
      recommendedSectionLabel: "Ver proceso y pagos por hitos",
      primaryChannelLabel: "Pedir diagnóstico por LinkedIn",
      primaryChannelHref: VERIFIED_CHANNELS.linkedin,
      outreachMessage: `Hola Daniel, queremos automatizar procesos operativos (n8n, APIs o avisos internos) sin complicarnos. ${timelineLine}. ¿Podemos hacer el diagnóstico inicial gratuito?`,
    };
  }

  return {
    doorId: "freelance",
    badge: "Puerta 02 · Freelance (IA / App a medida)",
    title: "Herramienta con IA controlada o aplicación web Fullstack",
    summary:
      "Diagnóstico inicial gratuito para acotar alcance, presupuesto cerrado por escrito y entregas por hitos validados en entorno real.",
    nextStep:
      "Revisa las tres líneas freelance y escríbeme por LinkedIn para valorar alcance e hitos.",
    recommendedSectionId: "servicios-freelance",
    recommendedSectionLabel: "Ver servicios freelance",
    primaryChannelLabel: "Pedir diagnóstico por LinkedIn",
    primaryChannelHref: VERIFIED_CHANNELS.linkedin,
    outreachMessage: `Hola Daniel, queremos construir una aplicación web o una herramienta con IA controlada en TypeScript y PostgreSQL. ${timelineLine}. Me gustaría aprovechar el diagnóstico inicial gratuito para acotar hitos y presupuesto cerrado.`,
  };
}

export function validateTourScript(
  sections: readonly TourSection[],
  categories: readonly TourCategory[]
): string[] {
  const errors: string[] = [];
  const categoryIds = new Set(categories.map((c) => c.id));
  const sectionIds = new Set<string>();
  const stepIds = new Set<string>();

  if (categories.length === 0) {
    errors.push("TOUR_CATEGORIES no puede estar vacío.");
  }
  if (sections.length === 0) {
    errors.push("TOUR_SECTIONS no puede estar vacío.");
  }

  for (const section of sections) {
    if (!categoryIds.has(section.categoryId)) {
      errors.push(
        `Sección "${section.id}" referencia categoría inexistente "${section.categoryId}".`
      );
    }
    if (sectionIds.has(section.id)) {
      errors.push(`ID de sección duplicado: "${section.id}".`);
    }
    sectionIds.add(section.id);

    if (section.sceneKind === "canvas" && !section.canvasScene) {
      errors.push(`Sección Canvas "${section.id}" debe definir canvasScene.`);
    }
    if (section.steps.length === 0) {
      errors.push(`Sección "${section.id}" no tiene pasos.`);
    }

    for (const step of section.steps) {
      if (stepIds.has(step.id)) {
        errors.push(`ID de paso duplicado: "${step.id}".`);
      }
      stepIds.add(step.id);

      if (!step.narration || step.narration.trim().length < 15) {
        errors.push(`Paso "${step.id}" tiene narración vacía o demasiado corta.`);
      }
      if (!step.headline.trim() || !step.caption.trim()) {
        errors.push(`Paso "${step.id}" debe tener headline y caption.`);
      }
      if (!(step.voice in TOUR_VOICE_CATALOG)) {
        errors.push(`Paso "${step.id}" usa voz desconocida "${step.voice}".`);
      }
    }
  }

  for (const section of sections) {
    for (const action of section.actions ?? []) {
      if (action.targetSectionId && !sectionIds.has(action.targetSectionId)) {
        errors.push(
          `Acción "${action.label}" en "${section.id}" apunta a sección inexistente "${action.targetSectionId}".`
        );
      }
    }
  }

  return errors;
}
