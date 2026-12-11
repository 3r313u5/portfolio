import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it } from "node:test";
import audioManifestData from "../data/tour-audio.manifest.json" with { type: "json" };
import { TOUR_CATEGORIES, TOUR_SECTIONS } from "../data/tour.ts";
import {
  TOUR_SECTION_TO_HOME_ANCHOR,
  VERIFIED_CHANNELS,
  evaluateFunnel,
  findSectionIndexByHash,
  getCanvasTourSections,
  getNextPosition,
  getPrevPosition,
  resolveStepAudio,
  validateTourScript,
  type TourAudioManifest,
} from "./tour-engine.ts";

describe("validateTourScript", () => {
  it("valida sin errores todo el guion oficial de TOUR_SECTIONS y TOUR_CATEGORIES", () => {
    const errors = validateTourScript(TOUR_SECTIONS, TOUR_CATEGORIES);
    assert.deepEqual(errors, []);
    assert.equal(TOUR_CATEGORIES.length, 6);
    assert.equal(TOUR_SECTIONS.length, 11);
  });

  it("detecta IDs duplicados, canvasScene faltante y enlaces internos rotos", () => {
    const broken = [
      {
        ...TOUR_SECTIONS[0],
        canvasScene: undefined,
        actions: [{ label: "Roto", targetSectionId: "no-existe" }],
      },
      {
        ...TOUR_SECTIONS[0],
      },
    ];
    const errors = validateTourScript(broken, TOUR_CATEGORIES);
    assert.ok(errors.some((e) => e.includes("canvasScene")));
    assert.ok(errors.some((e) => e.includes("duplicado")));
    assert.ok(errors.some((e) => e.includes("no-existe")));
  });
  it("devuelve las 8 escenas Canvas para el reproductor integrado en Hero", () => {
    const canvasSections = getCanvasTourSections(TOUR_SECTIONS);
    assert.equal(canvasSections.length, 8);
    assert.ok(canvasSections.every((s) => s.sceneKind === "canvas" && Boolean(s.canvasScene)));
    assert.equal(TOUR_SECTION_TO_HOME_ANCHOR["laboratorio-tracelane"], "#laboratorio");
    assert.equal(TOUR_SECTION_TO_HOME_ANCHOR["cualificador"], "#embudo");
  });
});

describe("navegación de pasos y modos", () => {
  it("avanza paso a paso y salta de sección en modo rápido/lectura/veloz", () => {
    const first = getNextPosition(TOUR_SECTIONS, 0, 0, "rapido");
    assert.deepEqual(first, { kind: "move", sectionIdx: 0, stepIdx: 1 });

    const lastStepOfFirst = TOUR_SECTIONS[0].steps.length - 1;
    const cross = getNextPosition(TOUR_SECTIONS, 0, lastStepOfFirst, "lectura");
    assert.deepEqual(cross, { kind: "move", sectionIdx: 1, stepIdx: 0 });

    const crossVeloz = getNextPosition(TOUR_SECTIONS, 0, lastStepOfFirst, "veloz");
    assert.deepEqual(crossVeloz, { kind: "move", sectionIdx: 1, stepIdx: 0 });
  });

  it("se detiene al final de sección cuando el modo es interactivo", () => {
    const lastStepOfFirst = TOUR_SECTIONS[0].steps.length - 1;
    const paused = getNextPosition(TOUR_SECTIONS, 0, lastStepOfFirst, "interactivo");
    assert.deepEqual(paused, {
      kind: "pause-section-end",
      sectionIdx: 0,
      stepIdx: lastStepOfFirst,
      nextSectionIdx: 1,
    });
  });

  it("devuelve complete en el último paso de la última sección en modos continuos", () => {
    const lastSectionIdx = TOUR_SECTIONS.length - 1;
    const lastStepIdx = TOUR_SECTIONS[lastSectionIdx].steps.length - 1;
    assert.deepEqual(getNextPosition(TOUR_SECTIONS, lastSectionIdx, lastStepIdx, "rapido"), {
      kind: "complete",
    });
  });

  it("retrocede al paso anterior y al último paso de la sección previa", () => {
    assert.deepEqual(getPrevPosition(TOUR_SECTIONS, 0, 0), { sectionIdx: 0, stepIdx: 0 });
    assert.deepEqual(getPrevPosition(TOUR_SECTIONS, 0, 2), { sectionIdx: 0, stepIdx: 1 });
    assert.deepEqual(getPrevPosition(TOUR_SECTIONS, 1, 0), {
      sectionIdx: 0,
      stepIdx: TOUR_SECTIONS[0].steps.length - 1,
    });
  });

  it("resuelve hashes con o sin # y vuelve a 0 si no existe", () => {
    assert.equal(findSectionIndexByHash(TOUR_SECTIONS, "#cuatro-puertas"), 1);
    assert.equal(findSectionIndexByHash(TOUR_SECTIONS, "cualificador"), 9);
    assert.equal(findSectionIndexByHash(TOUR_SECTIONS, "#inexistente"), 0);
  });
});

describe("resolveStepAudio y manifiesto generado", () => {
  it("prioriza grabaciones personales de Dani frente a TTS de Kokoro", () => {
    const fakeManifest: TourAudioManifest = {
      generatedAt: "2026-12-03T00:00:00Z",
      entries: {
        "presentacion-01": {
          src: "/media/tour/dani/presentacion-01.mp3",
          source: "dani-recording",
          voice: "dani",
          hash: "custom",
        },
        "presentacion-02": {
          src: "/media/tour/tts/presentacion-02-abc123.mp3",
          source: "tts",
          voice: "narradora",
          hash: "abc123",
        },
      },
    };

    const real = resolveStepAudio("presentacion-01", "dani", fakeManifest);
    assert.equal(real.isPersonalRecording, true);
    assert.equal(real.source, "dani-recording");
    assert.equal(real.voiceLabel, "Dani (voz real)");

    const tts = resolveStepAudio("presentacion-02", "narradora", fakeManifest);
    assert.equal(tts.isPersonalRecording, false);
    assert.equal(tts.source, "tts");
    assert.equal(tts.voiceLabel, "Narradora");

    const missing = resolveStepAudio("no-existe", "narradora", fakeManifest);
    assert.equal(missing.src, null);
    assert.equal(missing.source, "none");
  });

  it("todos los pasos del guion tienen su archivo de audio existente en public/", () => {
    const manifest = audioManifestData as TourAudioManifest;
    const publicDir = resolve(process.cwd(), "public");
    for (const section of TOUR_SECTIONS) {
      for (const step of section.steps) {
        const resolved = resolveStepAudio(step.id, step.voice, manifest);
        assert.ok(resolved.src, `Falta audio en manifiesto para "${step.id}"`);
        const diskPath = resolve(publicDir, resolved.src.replace(/^\//, ""));
        assert.ok(existsSync(diskPath), `No existe el archivo en disco: ${diskPath}`);
      }
    }
  });
});

describe("evaluateFunnel (embudo determinista sin LLM)", () => {
  it("enruta correctamente a empleo, automatización freelance, app/IA y productos", () => {
    const hiring = evaluateFunnel({ profile: "recruiter", goal: "hiring", timeline: "now" });
    assert.equal(hiring.doorId, "empleo");
    assert.equal(hiring.primaryChannelHref, VERIFIED_CHANNELS.linkedin);
    assert.equal(hiring.recommendedSectionId, "para-contratarme");
    assert.ok(hiring.outreachMessage.includes("un puesto de automatización con IA"));

    const auto = evaluateFunnel({
      profile: "freelance",
      goal: "automation",
      timeline: "month",
    });
    assert.equal(auto.doorId, "freelance");
    assert.equal(auto.recommendedSectionId, "proceso-y-pagos");
    assert.ok(auto.outreachMessage.includes("diagnóstico inicial gratuito"));

    const mvp = evaluateFunnel({
      profile: "freelance",
      goal: "mvp-agents",
      timeline: "now",
    });
    assert.equal(mvp.doorId, "freelance");
    assert.equal(mvp.recommendedSectionId, "servicios-freelance");

    const prod = evaluateFunnel({
      profile: "founder",
      goal: "products",
      timeline: "exploring",
    });
    assert.equal(prod.doorId, "productos");
    assert.equal(prod.primaryChannelHref, VERIFIED_CHANNELS.github);
    assert.equal(prod.recommendedSectionId, "escaparate-productos");
  });
});
