import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export interface GitHubPushTarget {
  repoName: string;
  defaultBranch: string;
  ref: string;
  commitSha: string | null;
  isDefaultBranch: boolean;
}

interface PinnedShaEntry {
  sha: string;
  expiresAt: number;
}

export const PINNED_SHA_TTL_MS = 6 * 60 * 1000;

const SHA256_HEADER_PATTERN = /^sha256=([0-9a-f]{64})$/i;
const COMMIT_SHA_PATTERN = /^[0-9a-f]{40}$/i;
const ZERO_SHA = "0000000000000000000000000000000000000000";
const PINNED_SHAS_SYMBOL = Symbol.for("portfolio.pinnedRepoShas");

function getPinnedMap(): Map<string, PinnedShaEntry> {
  const globalStore = globalThis as Record<PropertyKey, unknown>;
  const existing = globalStore[PINNED_SHAS_SYMBOL];
  if (existing instanceof Map) {
    return existing as Map<string, PinnedShaEntry>;
  }
  const created = new Map<string, PinnedShaEntry>();
  globalStore[PINNED_SHAS_SYMBOL] = created;
  return created;
}

function sha256(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

export function verifyBearerOrHeaderSecret(
  provided: string | null,
  expected: string
): boolean {
  if (!provided || !expected) return false;
  return timingSafeEqual(sha256(provided), sha256(expected));
}

export function verifyGitHubSignature256(
  rawBody: string,
  signatureHeader: string | null,
  expectedSecret: string
): boolean {
  if (!signatureHeader || !expectedSecret) return false;
  const match = SHA256_HEADER_PATTERN.exec(signatureHeader.trim());
  if (!match) return false;

  const providedDigest = Buffer.from(match[1], "hex");
  const computedDigest = createHmac("sha256", expectedSecret)
    .update(rawBody, "utf8")
    .digest();

  if (providedDigest.length !== computedDigest.length) return false;
  return timingSafeEqual(providedDigest, computedDigest);
}

export function parseGitHubPushTarget(rawBody: string): GitHubPushTarget | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return null;
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
  const payload = parsed as Record<string, unknown>;
  const repo = payload.repository;
  if (!repo || typeof repo !== "object" || Array.isArray(repo)) return null;

  const repoRecord = repo as Record<string, unknown>;
  const repoName =
    typeof repoRecord.name === "string" ? repoRecord.name.trim() : "";
  if (!repoName) return null;

  const defaultBranch =
    typeof repoRecord.default_branch === "string" &&
    repoRecord.default_branch.trim() !== ""
      ? repoRecord.default_branch.trim()
      : "main";

  const ref = typeof payload.ref === "string" ? payload.ref.trim() : "";
  const after = typeof payload.after === "string" ? payload.after.trim() : "";
  const commitSha =
    COMMIT_SHA_PATTERN.test(after) && after !== ZERO_SHA ? after : null;

  const isDefaultBranch = ref === `refs/heads/${defaultBranch}`;

  return {
    repoName,
    defaultBranch,
    ref,
    commitSha,
    isDefaultBranch,
  };
}

export function pinRepoCommitSha(
  repoName: string,
  sha: string,
  now: number = Date.now()
): void {
  const key = repoName.trim().toLowerCase();
  const normalizedSha = sha.trim().toLowerCase();
  if (!key || !COMMIT_SHA_PATTERN.test(normalizedSha) || normalizedSha === ZERO_SHA) {
    return;
  }
  getPinnedMap().set(key, {
    sha: normalizedSha,
    expiresAt: now + PINNED_SHA_TTL_MS,
  });
}

export function getPinnedRepoCommitSha(
  repoName: string,
  now: number = Date.now()
): string | null {
  const key = repoName.trim().toLowerCase();
  if (!key) return null;
  const map = getPinnedMap();
  const entry = map.get(key);
  if (!entry) return null;
  if (now >= entry.expiresAt) {
    map.delete(key);
    return null;
  }
  return entry.sha;
}

export function clearPinnedRepoCommitShas(): void {
  getPinnedMap().clear();
}
