export type ProductVisualId = "timetuck" | "openrep" | "tracelane" | "generic";

export type ProductStatusTone = "cyan" | "amber" | "emerald" | "violet";

export interface ProductManifest {
  schemaVersion: 1;
  id: string;
  kind: "product";
  order: number;
  featured: boolean;
  title: string;
  subtitle: string;
  tagline: string;
  category: string;
  phase: string;
  status: string;
  statusTone: ProductStatusTone;
  visual: ProductVisualId;
  demoUrl?: string;
  repoUrl?: string;
  summary: string;
  liveNow: string[];
  nextUp: string[];
  highlights: string[];
  stack: string[];
  ecosystemRole: string;
  connectsTo: string[];
  liveHint: string;
}

export interface RemoteManifestEntry {
  repoName: string;
  repoUrl: string;
  defaultBranch: string;
  updatedAt: string | null;
  stars: number | null;
  manifest: ProductManifest | null;
}

export interface ResolvedProduct extends ProductManifest {
  dataSource: "github-live" | "snapshot";
  repoUpdatedAt: string | null;
  repoStars: number | null;
  defaultBranch: string | null;
}

const VALID_VISUALS = new Set<ProductVisualId>(["timetuck", "openrep", "tracelane", "generic"]);
const VALID_TONES = new Set<ProductStatusTone>(["cyan", "amber", "emerald", "violet"]);
const ID_PATTERN = /^[a-z0-9-]+$/;

function asNonEmptyString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function asStringArray(value: unknown, requireNonEmpty: boolean): string[] | null {
  if (!Array.isArray(value)) return null;
  const out: string[] = [];
  for (const item of value) {
    const str = asNonEmptyString(item);
    if (str === null) return null;
    out.push(str);
  }
  if (requireNonEmpty && out.length === 0) return null;
  return out;
}

function validateHttpsUrl(value: unknown): string | undefined | null {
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

export function normalizeRepoUrl(url: string | undefined | null): string | null {
  if (!url) return null;
  return url.trim().replace(/\/+$/, "").toLowerCase();
}

export function parseProductManifest(input: unknown): ProductManifest | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const raw = input as Record<string, unknown>;

  if (raw.schemaVersion !== 1) return null;
  if (raw.kind !== "product") return null;
  if (raw.featured !== true) return null;

  const id = asNonEmptyString(raw.id);
  if (!id || !ID_PATTERN.test(id)) return null;

  if (typeof raw.order !== "number" || !Number.isFinite(raw.order)) return null;

  const title = asNonEmptyString(raw.title);
  const subtitle = asNonEmptyString(raw.subtitle);
  const tagline = asNonEmptyString(raw.tagline);
  const category = asNonEmptyString(raw.category);
  const phase = asNonEmptyString(raw.phase);
  const status = asNonEmptyString(raw.status);
  const summary = asNonEmptyString(raw.summary);
  const ecosystemRole = asNonEmptyString(raw.ecosystemRole);
  const liveHint = asNonEmptyString(raw.liveHint);

  if (
    !title ||
    !subtitle ||
    !tagline ||
    !category ||
    !phase ||
    !status ||
    !summary ||
    !ecosystemRole ||
    !liveHint
  ) {
    return null;
  }

  const liveNow = asStringArray(raw.liveNow, true);
  const highlights = asStringArray(raw.highlights, true);
  const stack = asStringArray(raw.stack, true);
  const nextUp = asStringArray(raw.nextUp, false);
  const connectsTo = asStringArray(raw.connectsTo, false);

  if (!liveNow || !highlights || !stack || !nextUp || !connectsTo) {
    return null;
  }

  const demoUrl = validateHttpsUrl(raw.demoUrl);
  if (demoUrl === null) return null;

  const repoUrl = validateHttpsUrl(raw.repoUrl);
  if (repoUrl === null) return null;

  const rawVisual = typeof raw.visual === "string" ? raw.visual : "generic";
  const visual: ProductVisualId = VALID_VISUALS.has(rawVisual as ProductVisualId)
    ? (rawVisual as ProductVisualId)
    : "generic";

  const rawTone = typeof raw.statusTone === "string" ? raw.statusTone : "cyan";
  const statusTone: ProductStatusTone = VALID_TONES.has(rawTone as ProductStatusTone)
    ? (rawTone as ProductStatusTone)
    : "cyan";

  const manifest: ProductManifest = {
    schemaVersion: 1,
    id,
    kind: "product",
    order: raw.order,
    featured: true,
    title,
    subtitle,
    tagline,
    category,
    phase,
    status,
    statusTone,
    visual,
    summary,
    liveNow,
    nextUp,
    highlights,
    stack,
    ecosystemRole,
    connectsTo,
    liveHint,
  };

  if (demoUrl !== undefined) manifest.demoUrl = demoUrl;
  if (repoUrl !== undefined) manifest.repoUrl = repoUrl;

  return manifest;
}

export function mergeProductsCatalog(
  baseline: readonly ProductManifest[],
  remoteEntries: readonly RemoteManifestEntry[]
): ResolvedProduct[] {
  const byId = new Map<string, ResolvedProduct>();
  const idByNormalizedRepoUrl = new Map<string, string>();

  for (const item of baseline) {
    const resolved: ResolvedProduct = {
      ...item,
      liveNow: [...item.liveNow],
      nextUp: [...item.nextUp],
      highlights: [...item.highlights],
      stack: [...item.stack],
      connectsTo: [...item.connectsTo],
      dataSource: "snapshot",
      repoUpdatedAt: null,
      repoStars: null,
      defaultBranch: null,
    };
    byId.set(item.id, resolved);

    const normRepo = normalizeRepoUrl(item.repoUrl);
    if (normRepo) {
      idByNormalizedRepoUrl.set(normRepo, item.id);
    }
  }

  for (const entry of remoteEntries) {
    if (entry.manifest) {
      const existing = byId.get(entry.manifest.id);
      const visual: ProductVisualId =
        entry.manifest.visual === "generic" && existing && existing.visual !== "generic"
          ? existing.visual
          : entry.manifest.visual;

      const resolvedRepoUrl = entry.manifest.repoUrl ?? entry.repoUrl;

      const resolved: ResolvedProduct = {
        ...entry.manifest,
        visual,
        repoUrl: resolvedRepoUrl,
        liveNow: [...entry.manifest.liveNow],
        nextUp: [...entry.manifest.nextUp],
        highlights: [...entry.manifest.highlights],
        stack: [...entry.manifest.stack],
        connectsTo: [...entry.manifest.connectsTo],
        dataSource: "github-live",
        repoUpdatedAt: entry.updatedAt,
        repoStars: entry.stars,
        defaultBranch: entry.defaultBranch,
      };
      byId.set(entry.manifest.id, resolved);

      const normRepo = normalizeRepoUrl(resolvedRepoUrl);
      if (normRepo) {
        idByNormalizedRepoUrl.set(normRepo, entry.manifest.id);
      }
      continue;
    }

    const normRemoteUrl = normalizeRepoUrl(entry.repoUrl);
    if (normRemoteUrl) {
      const matchedId = idByNormalizedRepoUrl.get(normRemoteUrl);
      if (matchedId) {
        const existing = byId.get(matchedId);
        if (existing) {
          byId.set(matchedId, {
            ...existing,
            repoUpdatedAt: entry.updatedAt,
            repoStars: entry.stars,
            defaultBranch: entry.defaultBranch,
          });
        }
      }
    }
  }

  return Array.from(byId.values()).sort(
    (a, b) => a.order - b.order || a.id.localeCompare(b.id)
  );
}
