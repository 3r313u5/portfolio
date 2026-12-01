import { revalidatePath, revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { CATALOG_CACHE_TAG, pinRepoCommitSha } from "@/lib/github";
import {
  parseGitHubPushTarget,
  verifyBearerOrHeaderSecret,
  verifyGitHubSignature256,
} from "@/lib/revalidate-auth";

function extractDirectSecret(request: NextRequest): string | null {
  const auth = request.headers.get("authorization");
  if (auth && auth.toLowerCase().startsWith("bearer ")) {
    const token = auth.slice(7).trim();
    if (token.length > 0) return token;
  }

  const headerSecret = request.headers.get("x-revalidate-secret")?.trim();
  if (headerSecret && headerSecret.length > 0) return headerSecret;

  return null;
}

export async function POST(request: NextRequest) {
  const expected = process.env.PORTFOLIO_REVALIDATE_SECRET?.trim();
  if (!expected || expected.length < 16) {
    return Response.json(
      { ok: false, error: "revalidation_not_configured" },
      { status: 503 }
    );
  }

  const rawBody = await request.text();
  const githubSignature = request.headers.get("x-hub-signature-256");

  if (githubSignature !== null) {
    if (!verifyGitHubSignature256(rawBody, githubSignature, expected)) {
      return Response.json(
        { ok: false, error: "unauthorized" },
        { status: 401 }
      );
    }

    const ghEvent = request.headers.get("x-github-event")?.trim().toLowerCase() || "github";

    if (ghEvent === "ping") {
      return Response.json({
        ok: true,
        event: "ping",
        revalidated: false,
      });
    }

    if (ghEvent === "push") {
      const target = parseGitHubPushTarget(rawBody);
      if (target && !target.isDefaultBranch) {
        return Response.json({
          ok: true,
          event: "push",
          revalidated: false,
          ignored: "non_default_branch",
        });
      }
      if (target?.commitSha) {
        pinRepoCommitSha(target.repoName, target.commitSha);
      }
    }

    revalidateTag(CATALOG_CACHE_TAG, { expire: 0 });
    revalidatePath("/");

    return Response.json({
      ok: true,
      event: ghEvent,
      revalidated: true,
      revalidatedAt: new Date().toISOString(),
    });
  }

  const provided = extractDirectSecret(request);
  if (!verifyBearerOrHeaderSecret(provided, expected)) {
    return Response.json(
      { ok: false, error: "unauthorized" },
      { status: 401 }
    );
  }

  revalidateTag(CATALOG_CACHE_TAG, { expire: 0 });
  revalidatePath("/");

  return Response.json({
    ok: true,
    event: "manual",
    revalidated: true,
    revalidatedAt: new Date().toISOString(),
  });
}
