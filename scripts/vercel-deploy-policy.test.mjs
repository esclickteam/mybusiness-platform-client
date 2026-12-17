import test from "node:test";
import assert from "node:assert/strict";
import { shouldAbortStaleProduction, shouldSkipAutomaticDeployment } from "./vercel-deploy-policy.mjs";

test("automatic deployments run only for production on main", () => {
  assert.equal(shouldSkipAutomaticDeployment({ env: "preview", ref: "cursor/topic" }).skip, true);
  assert.equal(shouldSkipAutomaticDeployment({ env: "preview", ref: "main" }).skip, true);
  assert.equal(shouldSkipAutomaticDeployment({ env: "development", ref: "main" }).skip, true);
  assert.equal(shouldSkipAutomaticDeployment({ env: "", ref: "feature" }).skip, true);
  assert.equal(shouldSkipAutomaticDeployment({ env: "production", ref: "feature" }).skip, true);
  assert.equal(shouldSkipAutomaticDeployment({ env: "production", ref: "main" }).skip, false);
  assert.equal(shouldSkipAutomaticDeployment({ env: "production", ref: "" }).skip, false);
});

test("an older main commit cannot replace the current tip", () => {
  const older = shouldAbortStaleProduction({
    env: "production",
    ref: "main",
    sha: "aaa",
    mainSha: "bbb",
    isAncestor: true,
  });
  assert.equal(older.abort, true);

  const tip = shouldAbortStaleProduction({
    env: "production",
    ref: "main",
    sha: "BBB",
    mainSha: "bbb",
    isAncestor: false,
  });
  assert.equal(tip.abort, false);

  const ahead = shouldAbortStaleProduction({
    env: "production",
    ref: "main",
    sha: "ccc",
    mainSha: "bbb",
    isAncestor: false,
  });
  assert.equal(ahead.abort, false);

  const preview = shouldAbortStaleProduction({
    env: "preview",
    ref: "main",
    sha: "aaa",
    mainSha: "bbb",
    isAncestor: true,
  });
  assert.equal(preview.abort, false);

  const unknown = shouldAbortStaleProduction({
    env: "production",
    ref: "main",
    sha: "",
    mainSha: "bbb",
    isAncestor: true,
  });
  assert.equal(unknown.abort, false);
});
