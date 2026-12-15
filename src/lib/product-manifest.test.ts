import assert from "node:assert/strict";
import { describe, it } from "node:test";
import snapshotData from "../data/products.snapshot.json" with { type: "json" };
import {
  mergeProductsCatalog,
  parseProductManifest,
  type ProductManifest,
  type RemoteManifestEntry,
} from "./product-manifest.ts";

function validManifest(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    schemaVersion: 1,
    id: "sample-app",
    kind: "product",
    order: 4,
    featured: true,
    title: "SampleApp",
    subtitle: "Subtítulo claro",
    tagline: "Resumen en una línea",
    category: "Micro-SaaS",
    phase: "Fase 1 en vivo",
    status: "En vivo",
    statusTone: "cyan",
    visual: "timetuck",
    demoUrl: "https://sample.example.test",
    repoUrl: "https://github.com/3r313u5/sample-app",
    summary: "Descripción clara de la aplicación.",
    liveNow: ["Funcionalidad activa hoy."],
    nextUp: ["Siguiente hito."],
    highlights: ["Prueba automatizada real."],
    stack: ["Next.js", "TypeScript"],
    ecosystemRole: "Encaje en el ecosistema.",
    connectsTo: ["timetuck"],
    liveHint: "Subdominio HTTPS propio",
    ...overrides,
  };
}

describe("parseProductManifest", () => {
  it("acepta un manifiesto válido y normaliza un visual desconocido a generic", () => {
    const parsed = parseProductManifest(validManifest({ visual: "desconocido" }));
    assert.ok(parsed);
    assert.equal(parsed.id, "sample-app");
    assert.equal(parsed.visual, "generic");
    assert.equal(parsed.statusTone, "cyan");
  });

  it("rechaza schemaVersion incorrecto, id inválido, featured=false, URLs no https y arrays vacíos", () => {
    assert.equal(parseProductManifest(validManifest({ schemaVersion: 2 })), null);
    assert.equal(parseProductManifest(validManifest({ id: "Sample App!" })), null);
    assert.equal(parseProductManifest(validManifest({ featured: false })), null);
    assert.equal(
      parseProductManifest(validManifest({ demoUrl: "javascript:alert(1)" })),
      null
    );
    assert.equal(
      parseProductManifest(validManifest({ repoUrl: "http://github.com/3r313u5/a" })),
      null
    );
    assert.equal(parseProductManifest(validManifest({ liveNow: [] })), null);
    assert.equal(parseProductManifest(validManifest({ highlights: [] })), null);
    assert.equal(parseProductManifest(validManifest({ stack: [] })), null);
  });

  it("valida íntegramente todos los elementos de products.snapshot.json", () => {
    assert.ok(Array.isArray(snapshotData));
    assert.ok(snapshotData.length >= 3);
    for (const item of snapshotData) {
      const parsed = parseProductManifest(item);
      assert.ok(parsed, `Elemento inválido en snapshot: ${JSON.stringify(item)}`);
    }
  });
});

describe("mergeProductsCatalog", () => {
  const baseline = snapshotData
    .map((item) => parseProductManifest(item))
    .filter((item): item is ProductManifest => item !== null);

  it("mantiene fallback limpio con métricas en null cuando no hay entradas remotas", () => {
    const merged = mergeProductsCatalog(baseline, []);
    assert.equal(merged.length, baseline.length);
    assert.deepEqual(
      merged.map((p) => p.id),
      ["timetuck", "openrep", "tracelane", "misionero-demo"]
    );
    for (const item of merged) {
      assert.equal(item.dataSource, "snapshot");
      assert.equal(item.repoUpdatedAt, null);
      assert.equal(item.repoStars, null);
      assert.equal(item.defaultBranch, null);
    }
  });

  it("sobrescribe producto conocido con manifiesto remoto y conserva visual especializado", () => {
    const remoteManifest = parseProductManifest(
      validManifest({
        id: "openrep",
        order: 2,
        title: "OpenRep",
        phase: "Fase 1 en vivo",
        status: "En vivo · Fase 1",
        visual: "generic",
        repoUrl: "https://github.com/3r313u5/openrep",
      })
    );
    assert.ok(remoteManifest);

    const remote: RemoteManifestEntry[] = [
      {
        repoName: "openrep",
        repoUrl: "https://github.com/3r313u5/openrep",
        defaultBranch: "main",
        updatedAt: "2026-12-01T21:00:00Z",
        stars: 7,
        manifest: remoteManifest,
      },
    ];

    const merged = mergeProductsCatalog(baseline, remote);
    const openrep = merged.find((p) => p.id === "openrep");
    assert.ok(openrep);
    assert.equal(openrep.dataSource, "github-live");
    assert.equal(openrep.phase, "Fase 1 en vivo");
    assert.equal(openrep.visual, "openrep");
    assert.equal(openrep.repoUpdatedAt, "2026-12-01T21:00:00Z");
    assert.equal(openrep.repoStars, 7);
    assert.equal(openrep.defaultBranch, "main");
  });

  it("descubre automáticamente un producto nuevo de GitHub y lo ordena por order", () => {
    const nuevo = parseProductManifest(
      validManifest({
        id: "nuevo-producto",
        order: 0,
        title: "NuevoProducto",
        visual: "generic",
      })
    );
    assert.ok(nuevo);

    const merged = mergeProductsCatalog(baseline, [
      {
        repoName: "nuevo-producto",
        repoUrl: "https://github.com/3r313u5/nuevo-producto",
        defaultBranch: "main",
        updatedAt: "2026-12-01T20:00:00Z",
        stars: 3,
        manifest: nuevo,
      },
    ]);

    assert.equal(merged.length, baseline.length + 1);
    assert.equal(merged[0].id, "nuevo-producto");
    assert.equal(merged[0].dataSource, "github-live");
  });

  it("enriquece metadatos de repo cuando el manifiesto aún no está en la rama remota", () => {
    const merged = mergeProductsCatalog(baseline, [
      {
        repoName: "timetuck",
        repoUrl: "https://github.com/3r313u5/timetuck/",
        defaultBranch: "main",
        updatedAt: "2026-12-01T19:00:00Z",
        stars: 5,
        manifest: null,
      },
    ]);

    const timetuck = merged.find((p) => p.id === "timetuck");
    assert.ok(timetuck);
    assert.equal(timetuck.dataSource, "snapshot");
    assert.equal(timetuck.repoUpdatedAt, "2026-12-01T19:00:00Z");
    assert.equal(timetuck.repoStars, 5);
    assert.equal(timetuck.defaultBranch, "main");
  });
});
