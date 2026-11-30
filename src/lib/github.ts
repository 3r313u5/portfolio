export interface PublicRepo {
  id: number;
  name: string;
  description: string;
  htmlUrl: string;
  homepage: string | null;
  language: string | null;
  stars: number;
  updatedAt: string;
  topics: string[];
}

const FALLBACK_REPOS: PublicRepo[] = [
  {
    id: 1,
    name: "3r313u5",
    description:
      "Portada pública de GitHub: arquitectura, stack actual y enlaces de tráfico cruzado.",
    htmlUrl: "https://github.com/3r313u5/3r313u5",
    homepage: null,
    language: "Markdown",
    stars: 0,
    updatedAt: new Date().toISOString(),
    topics: ["profile", "architecture"],
  },
];

export async function fetchPublicRepos(): Promise<{
  repos: PublicRepo[];
  live: boolean;
}> {
  try {
    const res = await fetch(
      "https://api.github.com/users/3r313u5/repos?sort=updated&per_page=8",
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "daniel-martin-portfolio",
        },
        next: { revalidate: 3600 },
      }
    );

    if (!res.ok) {
      return { repos: FALLBACK_REPOS, live: false };
    }

    const raw = (await res.json()) as Array<{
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
    }>;

    const filtered = raw
      .filter((r) => !r.fork && !r.private)
      .slice(0, 6)
      .map((r) => ({
        id: r.id,
        name: r.name,
        description:
          r.description ||
          "Repositorio público en GitHub conectado al escaparate de proyectos.",
        htmlUrl: r.html_url,
        homepage: r.homepage,
        language: r.language,
        stars: r.stargazers_count,
        updatedAt: r.updated_at,
        topics: r.topics ?? [],
      }));

    return {
      repos: filtered.length > 0 ? filtered : FALLBACK_REPOS,
      live: true,
    };
  } catch {
    return { repos: FALLBACK_REPOS, live: false };
  }
}
