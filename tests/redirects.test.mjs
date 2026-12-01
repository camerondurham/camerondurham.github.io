import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const rules = readFileSync(new URL("../public/_redirects", import.meta.url), "utf8")
  .split("\n")
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith("#"))
  .map((line) => {
    const [from, to, status] = line.split(/\s+/);
    return { from, to, status };
  });

test("every redirect source is unique and permanent", () => {
  const seen = new Set();
  for (const { from, status } of rules) {
    assert.ok(!seen.has(from), `duplicate source ${from}`);
    seen.add(from);
    assert.equal(status, "301", `${from} should be a 301`);
  }
});

test("no redirect points at another redirect source", () => {
  const sources = new Set(rules.map((r) => r.from));
  for (const { from, to } of rules) {
    assert.ok(!sources.has(to), `${from} -> ${to} chains into another rule`);
    assert.notEqual(from, to, `${from} redirects to itself`);
  }
});

test("legacy URLs seen returning 404 are covered", () => {
  const sources = new Set(rules.map((r) => r.from));
  for (const path of [
    "/projects/runner",
    "/projects/mirrord-contrib",
    "/projects/earthly-contrib",
    "/projects/stack-overflow-client",
    "/projects/cs350-docker",
    "/projects/helidon-contrib",
    "/projects/opensearch-contrib",
    "/photo",
    "/photos/arch-1",
    "/photos/landscape-1",
    "/photos/blue-sphere",
    "/posts/coffee",
    "/posts/wip",
    "/about",
    "/about/work",
  ]) {
    assert.ok(sources.has(path), `missing redirect for ${path}`);
    assert.ok(sources.has(path + "/"), `missing redirect for ${path}/`);
  }
});
