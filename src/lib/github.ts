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

/** Tamaño de la muestra que se pide a la API (los más recientes por actualización). */
export const REPO_SAMPLE_SIZE = 8;

/**
 * Muestra estática para cuando GitHub no responde. No lleva métricas ni fechas:
 * no las conocemos, así que van a `null` en vez de aparentar un dato real.
 */
const FALLBACK_REPOS: PublicRepo[] = [
  {
    id: 1,
    name: "3r313u5",
    description:
      "Portada pública de GitHub: arquitectura, stack actual y enlaces de tráfico cruzado.",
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
  fork: boolean;
  private: boolean;
  topics?: string[];
}

export async function fetchPublicRepos(): Promise<PublicReposResult> {
  try {
    const res = await fetch(
      `https://api.github.com/users/3r313u5/repos?sort=updated&per_page=${REPO_SAMPLE_SIZE}`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "portfolio-repo-feed",
        },
        next: { revalidate: 3600 },
      }
    );

    if (!res.ok) {
      return { repos: FALLBACK_REPOS, live: false };
    }

    const raw: unknown = await res.json();
    if (!Array.isArray(raw)) {
      return { repos: FALLBACK_REPOS, live: false };
    }

    const filtered = (raw as RawRepo[])
      .filter((r) => !r.fork && !r.private)
      .slice(0, 6)
      .map<PublicRepo>((r) => ({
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

    // 200 OK sin repos propios en la muestra: es un resultado en vivo y vacío.
    // No se rellena con la muestra estática; la IU lo cuenta tal cual.
    return { repos: filtered, live: true };
  } catch {
    return { repos: FALLBACK_REPOS, live: false };
  }
}
