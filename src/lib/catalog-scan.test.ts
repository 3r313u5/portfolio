import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import snapshot from "../data/products.snapshot.json" with { type: "json" };

test("el catálogo omite worktrees enlazados y detecta duplicados entre fuentes independientes", (t) => {
  const fixture = mkdtempSync(join(tmpdir(), "portfolio-catalog-test-"));
  t.after(() => rmSync(fixture, { recursive: true, force: true }));

  const root = join(fixture, "products");
  function writeManifest(directory: string, product: (typeof snapshot)[number]) {
    mkdirSync(directory, { recursive: true });
    writeFileSync(join(directory, "portfolio.manifest.json"), JSON.stringify(product));
  }

  const product = snapshot[0];
  const primary = join(root, "first");
  const linked = join(root, "second");
  const gitDir = join(primary, ".git");
  const linkedGitDir = join(gitDir, "worktrees", "second");
  for (const [index, item] of snapshot.entries()) {
    writeManifest(index === 0 ? primary : join(root, `product-${index}`), item);
  }
  writeManifest(linked, product);

  // Metadatos de un worktree enlazado, sin crear un checkout ni copiar un repositorio.
  mkdirSync(join(gitDir, "objects"), { recursive: true });
  mkdirSync(join(gitDir, "refs"));
  mkdirSync(linkedGitDir, { recursive: true });
  writeFileSync(join(gitDir, "HEAD"), "ref: refs/heads/main\n");
  writeFileSync(join(linkedGitDir, "HEAD"), "ref: refs/heads/linked\n");
  writeFileSync(join(linkedGitDir, "commondir"), "../..\n");
  writeFileSync(join(linkedGitDir, "gitdir"), `${join(linked, ".git")}\n`);
  writeFileSync(join(linked, ".git"), `gitdir: ${linkedGitDir}\n`);

  const checkCatalog = () => spawnSync(
    process.execPath,
    ["scripts/sync-catalog.mjs", `--root=${root}`, "--check"],
    { encoding: "utf8" }
  );
  const valid = checkCatalog();
  assert.equal(valid.status, 0, valid.stderr);
  assert.match(valid.stdout, /OK snapshot verificado/);

  const independent = join(root, "third");
  writeManifest(independent, product);
  const independentGitDir = join(fixture, "separate-git-dir");
  const init = spawnSync("git", ["init", "--separate-git-dir", independentGitDir, independent], {
    encoding: "utf8",
  });
  assert.equal(init.status, 0, init.stderr);
  const duplicate = checkCatalog();
  assert.equal(duplicate.status, 1, duplicate.stderr);
  assert.ok(duplicate.stderr.includes(`id duplicado "${product.id}" encontrado en ${independent}`));
});
