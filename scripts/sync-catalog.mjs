#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORTFOLIO_DIR = path.resolve(__dirname, "..");

const VALID_VISUALS = new Set(["timetuck", "openrep", "tracelane", "generic"]);
const VALID_TONES = new Set(["cyan", "amber", "emerald", "violet"]);
const ID_PATTERN = /^[a-z0-9-]+$/;

function asNonEmptyString(value) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function asStringArray(value, requireNonEmpty) {
  if (!Array.isArray(value)) return null;
  const out = [];
  for (const item of value) {
    const str = asNonEmptyString(item);
    if (str === null) return null;
    out.push(str);
  }
  if (requireNonEmpty && out.length === 0) return null;
  return out;
}

function validateHttpsUrl(value) {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed === "") return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return null;
    return parsed.toString().replace(/\/$/, "");
  } catch {
    return null;
  }
}

function validateManifest(raw, sourcePath) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error(`Manifiesto inválido (no es un objeto) en ${sourcePath}`);
  }
  if (raw.schemaVersion !== 1) {
    throw new Error(`schemaVersion inválido en ${sourcePath}`);
  }
  if (raw.kind !== "product") {
    throw new Error(`kind debe ser "product" en ${sourcePath}`);
  }
  if (raw.featured !== true) {
    throw new Error(`featured debe ser true en ${sourcePath}`);
  }

  const id = asNonEmptyString(raw.id);
  if (!id || !ID_PATTERN.test(id)) {
    throw new Error(`id inválido en ${sourcePath}`);
  }
  if (typeof raw.order !== "number" || !Number.isFinite(raw.order)) {
    throw new Error(`order inválido en ${sourcePath}`);
  }

  const requiredStrings = [
    "title",
    "subtitle",
    "tagline",
    "category",
    "phase",
    "status",
    "summary",
    "ecosystemRole",
    "liveHint",
  ];
  const strings = {};
  for (const field of requiredStrings) {
    const val = asNonEmptyString(raw[field]);
    if (!val) {
      throw new Error(`Campo obligatorio "${field}" ausente o vacío en ${sourcePath}`);
    }
    strings[field] = val;
  }

  const liveNow = asStringArray(raw.liveNow, true);
  const highlights = asStringArray(raw.highlights, true);
  const stack = asStringArray(raw.stack, true);
  const nextUp = asStringArray(raw.nextUp, false);
  const connectsTo = asStringArray(raw.connectsTo, false);

  if (!liveNow || !highlights || !stack || !nextUp || !connectsTo) {
    throw new Error(`Listas inválidas o vacías en ${sourcePath}`);
  }

  const demoUrl = validateHttpsUrl(raw.demoUrl);
  if (demoUrl === null) {
    throw new Error(`demoUrl inválida (debe ser https://) en ${sourcePath}`);
  }
  const repoUrl = validateHttpsUrl(raw.repoUrl);
  if (repoUrl === null) {
    throw new Error(`repoUrl inválida (debe ser https://) en ${sourcePath}`);
  }

  const visual =
    typeof raw.visual === "string" && VALID_VISUALS.has(raw.visual) ? raw.visual : "generic";
  const statusTone =
    typeof raw.statusTone === "string" && VALID_TONES.has(raw.statusTone) ? raw.statusTone : "cyan";

  const out = {
    schemaVersion: 1,
    id,
    kind: "product",
    order: raw.order,
    featured: true,
    title: strings.title,
    subtitle: strings.subtitle,
    tagline: strings.tagline,
    category: strings.category,
    phase: strings.phase,
    status: strings.status,
    statusTone,
    visual,
    ...(demoUrl !== undefined ? { demoUrl } : {}),
    ...(repoUrl !== undefined ? { repoUrl } : {}),
    summary: strings.summary,
    liveNow,
    nextUp,
    highlights,
    stack,
    ecosystemRole: strings.ecosystemRole,
    connectsTo,
    liveHint: strings.liveHint,
  };

  return out;
}

function normalizeNewlines(text) {
  return text.replace(/\r\n/g, "\n");
}

function renderProfileProductsBlock(products) {
  const lines = [
    "| Producto | Estado | Fase actual | Enlaces | Qué resuelve |",
    "| --- | --- | --- | --- | --- |",
  ];

  for (const p of products) {
    const links = [];
    if (p.demoUrl) links.push(`[Demo](${p.demoUrl})`);
    if (p.repoUrl) links.push(`[Código](${p.repoUrl})`);
    const linksCell = links.length > 0 ? links.join(" · ") : "Local (Fase A)";
    lines.push(
      `| **${p.title}** | ${p.status} | ${p.phase} | ${linksCell} | ${p.tagline} |`
    );
  }

  return lines.join("\n");
}

function isLinkedWorktree(directory) {
  const gitFile = path.join(directory, ".git");
  if (!fs.statSync(gitFile, { throwIfNoEntry: false })?.isFile()) return false;

  const env = { ...process.env };
  delete env.GIT_COMMON_DIR;
  const { status, stdout } = spawnSync(
    "git",
    ["--git-dir", gitFile, "rev-parse", "--path-format=absolute", "--git-dir", "--git-common-dir"],
    { encoding: "utf8", env }
  );
  if (status !== 0) return false;

  const [gitDir, commonDir] = stdout.split(/\r?\n/);
  return Boolean(gitDir && commonDir && gitDir !== commonDir);
}

function main() {
  const args = process.argv.slice(2);
  let scanRoot = path.resolve(PORTFOLIO_DIR, "..");
  let updateProfile = false;
  let checkOnly = false;

  for (const arg of args) {
    if (arg === "--github-profile") {
      updateProfile = true;
    } else if (arg === "--check") {
      checkOnly = true;
    } else if (arg.startsWith("--root=")) {
      scanRoot = path.resolve(arg.slice("--root=".length));
    } else {
      throw new Error(`Argumento desconocido: ${arg}`);
    }
  }

  if (!fs.existsSync(scanRoot)) {
    throw new Error(`No existe el directorio raíz de escaneo: ${scanRoot}`);
  }

  const entries = fs.readdirSync(scanRoot, { withFileTypes: true });
  const manifestPaths = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const directory = path.join(scanRoot, entry.name);
    const candidate = path.join(directory, "portfolio.manifest.json");
    if (fs.existsSync(candidate) && !isLinkedWorktree(directory)) {
      manifestPaths.push(candidate);
    }
  }

  manifestPaths.sort((a, b) => a.localeCompare(b));
  if (manifestPaths.length === 0) {
    throw new Error(`No se encontró ningún portfolio.manifest.json bajo ${scanRoot}`);
  }

  const products = [];
  const seenIds = new Set();

  for (const manifestPath of manifestPaths) {
    const content = fs.readFileSync(manifestPath, "utf8");
    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch (err) {
      throw new Error(`JSON mal formado en ${manifestPath}: ${err.message}`);
    }
    const valid = validateManifest(parsed, manifestPath);
    if (seenIds.has(valid.id)) {
      throw new Error(`id duplicado "${valid.id}" encontrado en ${manifestPath}`);
    }
    seenIds.add(valid.id);
    products.push(valid);
  }

  products.sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));

  const snapshotPath = path.join(PORTFOLIO_DIR, "src", "data", "products.snapshot.json");
  const snapshotOutput = `${JSON.stringify(products, null, 2)}\n`;

  let hasDrift = false;

  if (checkOnly) {
    const existingSnapshot = fs.existsSync(snapshotPath)
      ? normalizeNewlines(fs.readFileSync(snapshotPath, "utf8"))
      : "";
    if (existingSnapshot !== snapshotOutput) {
      console.error(`DESFASE en ${snapshotPath}. Ejecuta: npm run sync:catalog`);
      hasDrift = true;
    } else {
      console.log(`OK snapshot verificado (${products.length} productos): ${snapshotPath}`);
    }
  } else {
    fs.mkdirSync(path.dirname(snapshotPath), { recursive: true });
    fs.writeFileSync(snapshotPath, snapshotOutput, "utf8");
    console.log(`Actualizado ${snapshotPath} (${products.length} productos).`);
  }

  if (updateProfile) {
    const profilePath = path.join(scanRoot, "3r313u5", "README.md");
    if (!fs.existsSync(profilePath)) {
      throw new Error(`No existe la portada de GitHub en ${profilePath}`);
    }
    const rawProfile = fs.readFileSync(profilePath, "utf8");
    const eol = rawProfile.includes("\r\n") ? "\r\n" : "\n";
    const startMarker = "<!-- PRODUCTS:START -->";
    const endMarker = "<!-- PRODUCTS:END -->";
    const startIdx = rawProfile.indexOf(startMarker);
    const endIdx = rawProfile.indexOf(endMarker);

    if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
      throw new Error(
        `No se encontraron marcadores ${startMarker} ... ${endMarker} en ${profilePath}`
      );
    }

    const generatedBlock = renderProfileProductsBlock(products).replace(/\n/g, eol);
    const nextProfile =
      rawProfile.slice(0, startIdx + startMarker.length) +
      eol +
      generatedBlock +
      eol +
      rawProfile.slice(endIdx);

    if (checkOnly) {
      if (normalizeNewlines(rawProfile) !== normalizeNewlines(nextProfile)) {
        console.error(`DESFASE en ${profilePath}. Ejecuta: npm run sync:all`);
        hasDrift = true;
      } else {
        console.log(`OK portada de GitHub verificada: ${profilePath}`);
      }
    } else {
      fs.writeFileSync(profilePath, nextProfile, "utf8");
      console.log(`Actualizado bloque de productos en ${profilePath}.`);
    }
  }

  if (hasDrift) {
    process.exitCode = 1;
  }
}

main();
