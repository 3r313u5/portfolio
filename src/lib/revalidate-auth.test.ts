import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { beforeEach, describe, it } from "node:test";
import {
  PINNED_SHA_TTL_MS,
  clearPinnedRepoCommitShas,
  getPinnedRepoCommitSha,
  parseGitHubPushTarget,
  pinRepoCommitSha,
  verifyBearerOrHeaderSecret,
  verifyGitHubSignature256,
} from "./revalidate-auth.ts";

describe("verifyBearerOrHeaderSecret", () => {
  it("acepta un secreto idéntico y rechaza valores vacíos, distintos o truncados", () => {
    const expected = "super-secreto-de-prueba-32-chars";
    assert.equal(verifyBearerOrHeaderSecret(expected, expected), true);
    assert.equal(verifyBearerOrHeaderSecret(null, expected), false);
    assert.equal(verifyBearerOrHeaderSecret("", expected), false);
    assert.equal(verifyBearerOrHeaderSecret("otro", expected), false);
    assert.equal(verifyBearerOrHeaderSecret(expected.slice(0, -1), expected), false);
  });
});

describe("verifyGitHubSignature256", () => {
  const secret = "webhook-secret-demo-1234567890";
  const body = JSON.stringify({ ref: "refs/heads/main", after: "a".repeat(40) });
  const validSig = `sha256=${createHmac("sha256", secret).update(body, "utf8").digest("hex")}`;

  it("valida una firma HMAC-SHA256 auténtica de GitHub", () => {
    assert.equal(verifyGitHubSignature256(body, validSig, secret), true);
  });

  it("rechaza firma manipulada, secreto distinto, formato inválido o ausente", () => {
    assert.equal(verifyGitHubSignature256(body, null, secret), false);
    assert.equal(verifyGitHubSignature256(body, "sha1=deadbeef", secret), false);
    assert.equal(verifyGitHubSignature256(body, "sha256=not-hex", secret), false);
    assert.equal(verifyGitHubSignature256(body, validSig, "otro-secreto-distinto"), false);
    assert.equal(verifyGitHubSignature256(`${body} `, validSig, secret), false);
  });
});

describe("parseGitHubPushTarget", () => {
  const validSha = "0123456789abcdef0123456789abcdef01234567";

  it("identifica push en rama por defecto con SHA válido", () => {
    const payload = JSON.stringify({
      ref: "refs/heads/main",
      after: validSha,
      repository: { name: "openrep", default_branch: "main" },
    });
    assert.deepEqual(parseGitHubPushTarget(payload), {
      repoName: "openrep",
      defaultBranch: "main",
      ref: "refs/heads/main",
      commitSha: validSha,
      isDefaultBranch: true,
    });
  });

  it("marca isDefaultBranch=false cuando el push es a otra rama", () => {
    const payload = JSON.stringify({
      ref: "refs/heads/feature-x",
      after: validSha,
      repository: { name: "timetuck", default_branch: "main" },
    });
    const parsed = parseGitHubPushTarget(payload);
    assert.ok(parsed);
    assert.equal(parsed.isDefaultBranch, false);
    assert.equal(parsed.commitSha, validSha);
  });

  it("descarta SHA de borrado (40 ceros) y payloads inválidos", () => {
    const deletePayload = JSON.stringify({
      ref: "refs/heads/main",
      after: "0".repeat(40),
      repository: { name: "openrep", default_branch: "main" },
    });
    const parsed = parseGitHubPushTarget(deletePayload);
    assert.ok(parsed);
    assert.equal(parsed.commitSha, null);
    assert.equal(parseGitHubPushTarget("{bad-json"), null);
    assert.equal(parseGitHubPushTarget(JSON.stringify({ ref: "refs/heads/main" })), null);
  });
});

describe("pinRepoCommitSha / getPinnedRepoCommitSha", () => {
  beforeEach(() => {
    clearPinnedRepoCommitShas();
  });

  it("devuelve el SHA fijado sin distinguir mayúsculas y expira tras PINNED_SHA_TTL_MS", () => {
    const sha = "ABCDEF0123456789ABCDEF0123456789ABCDEF01";
    pinRepoCommitSha("OpenRep", sha, 1_000);
    assert.equal(getPinnedRepoCommitSha("openrep", 2_000), sha.toLowerCase());
    assert.equal(getPinnedRepoCommitSha("openrep", 1_000 + PINNED_SHA_TTL_MS - 1), sha.toLowerCase());
    assert.equal(getPinnedRepoCommitSha("openrep", 1_000 + PINNED_SHA_TTL_MS), null);
  });

  it("ignora SHAs inválidos o de todo ceros", () => {
    pinRepoCommitSha("openrep", "0".repeat(40), 1_000);
    pinRepoCommitSha("openrep", "corto", 1_000);
    assert.equal(getPinnedRepoCommitSha("openrep", 1_000), null);
  });
});
