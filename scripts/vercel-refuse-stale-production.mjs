#!/usr/bin/env node
/**
 * Last step of `vercel-build`. Fails the deployment when this main commit is
 * already behind origin/main, so a slower build cannot replace a newer one.
 * Exit 0 lets Vercel promote the deployment. Exit 1 marks it failed.
 */
import { execFileSync } from "node:child_process";
import { shouldAbortStaleProduction } from "./vercel-deploy-policy.mjs";

const env = process.env.VERCEL_ENV || "";
const ref = process.env.VERCEL_GIT_COMMIT_REF || "";

if (env !== "production" || ref !== "main") {
  process.exit(0);
}

function git(args) {
  return execFileSync("git", args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
  }).trim();
}

function isAncestor(sha, tipRef) {
  try {
    git(["merge-base", "--is-ancestor", sha, tipRef]);
    return true;
  } catch {
    return false;
  }
}

function resolveTip(sha) {
  git(["fetch", "origin", "main", "--depth=200"]);
  let tip = git(["rev-parse", "origin/main"]);
  if (!sha || sha.toLowerCase() === tip.toLowerCase() || isAncestor(sha, "origin/main")) {
    return tip;
  }
  try {
    git(["fetch", "origin", "main", "--deepen=2000"]);
    tip = git(["rev-parse", "origin/main"]);
  } catch {
    // A deeper fetch is only a fallback. The first tip is still usable.
  }
  return tip;
}

const sha = process.env.VERCEL_GIT_COMMIT_SHA || "";
let mainSha = "";
let ancestor = false;
try {
  mainSha = resolveTip(sha);
  ancestor = Boolean(sha) && sha.toLowerCase() !== mainSha.toLowerCase() && isAncestor(sha, "origin/main");
} catch {
  console.warn("stale-production check skipped; could not read origin/main");
  process.exit(0);
}

const decision = shouldAbortStaleProduction({
  env,
  ref,
  sha,
  mainSha,
  isAncestor: ancestor,
});
console.log(decision.reason);
process.exit(decision.abort ? 1 : 0);
