import { createHash, timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { CATALOG_CACHE_TAG } from "@/lib/github";

function sha256(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

function extractSecret(request: NextRequest): string | null {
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

  const provided = extractSecret(request);
  if (!provided || !timingSafeEqual(sha256(provided), sha256(expected))) {
    return Response.json(
      { ok: false, error: "unauthorized" },
      { status: 401 }
    );
  }

  revalidateTag(CATALOG_CACHE_TAG, { expire: 0 });
  revalidatePath("/");

  return Response.json({
    ok: true,
    revalidatedAt: new Date().toISOString(),
  });
}
