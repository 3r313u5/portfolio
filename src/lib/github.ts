import productsSnapshot from "@/data/products.snapshot.json";
import {
  mergeProductsCatalog,
  parseProductManifest,
  type ProductManifest,
  type RemoteManifestEntry,
  type ResolvedProduct,
} from "@/lib/product-manifest";
import {
  PINNED_SHA_TTL_MS,
  clearPinnedRepoCommitShas,
  getPinnedRepoCommitSha,
  pinRepoCommitSha,
} from "@/lib/revalidate-auth";

export {
  PINNED_SHA_TTL_MS,
  clearPinnedRepoCommitShas,
  getPinnedRepoCommitSha,
  pinRepoCommitSha,
};

export const CATALOG_CACHE_TAG = "portfolio-catalog";
export const CATALOG_REVALIDATE_SECONDS = 600;
const GITHUB_USER = "3r313u5";
const EXCLUDED_MANIFEST_REPOS = new Set(["3r313u5", "portfolio"]);

export interface PublicRepo {
  id: number;
  name: string;
  description: string;
  htmlUrl: string;
  homepage: string | null;
  language: string | null;
  /** `null` = dato no disponible (muestra estática). Nunca se inventa un 0. */
  stars: number | null;
  /** Fecha ISO de la API, o `null` si no viene de una consulta en vivo. */
  updatedAt: string | null;
  topics: string[];
}

export interface PublicReposResult {
  repos: PublicRepo[];
  /** `true` solo si la lista procede de una respuesta 200 de la API en esta revalidación. */
  live: boolean;
}

export interface PortfolioCatalogResult {
  repos: PublicRepo[];
  products: ResolvedProduct[];
  githubLive: boolean;
  liveManifestCount: number;
}

/** Tamaño de la muestra que se pide a la API (los más recientes por actualización). */
export const REPO_SAMPLE_SIZE = 30;

const BASELINE_PRODUCTS: ProductManifest[] = (Array.isArray(productsSnapshot)
  ? productsSnapshot
  : []
)
  .map((item) => parseProductManifest(item))
  .filter((item): item is ProductManifest => item !== null);

/**
 * Muestra estática para cuando GitHub no responde. No lleva métricas ni fechas:
 * no las conocemos, así que van a `null` en vez de aparentar un dato real.
 */
const FALLBACK_REPOS: PublicRepo[] = [
  {
    id: 1,
    name: "portfolio",
    description:
      "Landing page interactiva de Daniel Martín: recorrido sincronizado en 4 actos, clasificador determinista en vivo y catálogo auto-sincronizado.",
    htmlUrl: "https://github.com/3r313u5/portfolio",
    homepage: "https://portfolio.51.170.62.89.sslip.io",
    language: "TypeScript",
    stars: null,
    updatedAt: null,
    topics: ["nextjs", "typescript", "portfolio"],
  },
  {
    id: 2,
    name: "timetuck",
    description:
      "Agenda personal determinista con zonas IANA, validación DST y aislamiento multiusuario en PostgreSQL y Valkey.",
    htmlUrl: "https://github.com/3r313u5/timetuck",
    homepage: "https://timetuck.51.170.62.89.sslip.io",
    language: "TypeScript",
    stars: null,
    updatedAt: null,
    topics: ["nextjs", "postgresql", "valkey"],
  },
  {
    id: 3,
    name: "openrep",
    description:
      "Set2Sweat permite registrar series, peso y descansos desde el móvil y consultar el mapa muscular semanal.",
    htmlUrl: "https://github.com/3r313u5/openrep",
    homepage: "https://set2sweat.51.170.62.89.sslip.io",
    language: "TypeScript",
    stars: null,
    updatedAt: null,
    topics: ["nextjs", "svg", "fitness"],
  },
  {
    id: 4,
    name: "3r313u5",
    description:
      "Portada pública de GitHub: productos propios, sistemas de ingeniería y stack principal.",
    htmlUrl: "https://github.com/3r313u5/3r313u5",
    homepage: null,
    language: "Markdown",
    stars: null,
    updatedAt: null,
    topics: ["profile", "architecture"],
  },
];

interface RawRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  updated_at: string;
  default_branch?: string;
  fork: boolean;
  private: boolean;
  archived?: boolean;
  topics?: string[];
}

async function fetchRepoManifest(repo: RawRepo): Promise<RemoteManifestEntry> {
  const branch =
    typeof repo.default_branch === "string" && repo.default_branch.trim() !== ""
      ? repo.default_branch.trim()
      : "main";
  const stars = typeof repo.stargazers_count === "number" ? repo.stargazers_count : null;
  const updatedAt = typeof repo.updated_at === "string" ? repo.updated_at : null;

  const baseEntry: RemoteManifestEntry = {
    repoName: repo.name,
    repoUrl: repo.html_url,
    defaultBranch: branch,
    updatedAt,
    stars,
    manifest: null,
  };

  try {
    const refToFetch = getPinnedRepoCommitSha(repo.name) ?? branch;
    const rawUrl = `https://raw.githubusercontent.com/${GITHUB_USER}/${encodeURIComponent(
      repo.name
    )}/${encodeURIComponent(refToFetch)}/portfolio.manifest.json`;

    const res = await fetch(rawUrl, {
      headers: {
        Accept: "application/json",
        "User-Agent": "portfolio-manifest-sync",
      },
      next: { revalidate: CATALOG_REVALIDATE_SECONDS, tags: [CATALOG_CACHE_TAG] },
      signal: AbortSignal.timeout(3500),
    });

    if (!res.ok) return baseEntry;

    const json: unknown = await res.json();
    const manifest = parseProductManifest(json);
    return { ...baseEntry, manifest };
  } catch {
    return baseEntry;
  }
}

export async function fetchPortfolioCatalog(): Promise<PortfolioCatalogResult> {
  const baselineOnly = (): PortfolioCatalogResult => ({
    repos: FALLBACK_REPOS,
    products: mergeProductsCatalog(BASELINE_PRODUCTS, []),
    githubLive: false,
    liveManifestCount: 0,
  });

  try {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "User-Agent": "portfolio-repo-feed",
    };
    const token = process.env.GITHUB_TOKEN?.trim();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(
      `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=${REPO_SAMPLE_SIZE}`,
      {
        headers,
        next: { revalidate: CATALOG_REVALIDATE_SECONDS, tags: [CATALOG_CACHE_TAG] },
        signal: AbortSignal.timeout(5000),
      }
    );

    if (!res.ok) {
      return baselineOnly();
    }

    const raw: unknown = await res.json();
    if (!Array.isArray(raw)) {
      return baselineOnly();
    }

    const ownRepos = (raw as RawRepo[]).filter(
      (r) => !r.fork && !r.private && !r.archived
    );

    const repos: PublicRepo[] = ownRepos.slice(0, 6).map((r) => ({
      id: r.id,
      name: r.name,
      description:
        r.description ||
        "Repositorio público en GitHub conectado al escaparate de proyectos.",
      htmlUrl: r.html_url,
      homepage: r.homepage,
      language: r.language,
      stars: typeof r.stargazers_count === "number" ? r.stargazers_count : null,
      updatedAt: typeof r.updated_at === "string" ? r.updated_at : null,
      topics: r.topics ?? [],
    }));

    const manifestCandidates = ownRepos
      .filter((r) => !EXCLUDED_MANIFEST_REPOS.has(r.name.toLowerCase()))
      .slice(0, 16);

    const settled = await Promise.allSettled(
      manifestCandidates.map((repo) => fetchRepoManifest(repo))
    );

    const remoteEntries: RemoteManifestEntry[] = settled
      .filter(
        (result): result is PromiseFulfilledResult<RemoteManifestEntry> =>
          result.status === "fulfilled"
      )
      .map((result) => result.value);

    const liveManifestCount = remoteEntries.filter((e) => e.manifest !== null).length;
    const products = mergeProductsCatalog(BASELINE_PRODUCTS, remoteEntries);

    return {
      repos,
      products,
      githubLive: true,
      liveManifestCount,
    };
  } catch {
    return baselineOnly();
  }
}

export async function fetchPublicRepos(): Promise<PublicReposResult> {
  const { repos, githubLive } = await fetchPortfolioCatalog();
  return { repos, live: githubLive };
}
