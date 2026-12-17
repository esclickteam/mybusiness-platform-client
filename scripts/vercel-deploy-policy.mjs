/**
 * Deployment policy for Bizuply on Vercel.
 *
 * ignoreCommand uses Vercel's inverted exit codes: 0 skips the build, 1 continues.
 * A production build of an older main commit fails closed so it cannot become
 * the deployment aliased to the production domains. Instant Rollback does not
 * run these scripts; it only reassigns domains to an existing deployment.
 */

export function shouldSkipAutomaticDeployment({ env, ref } = {}) {
  const environment = String(env || "").trim();
  const branch = String(ref || "").trim();

  if (environment === "production" && (branch === "main" || branch === "")) {
    return {
      skip: false,
      reason: branch === "main"
        ? "production deployment on main"
        : "production deployment without a git branch",
    };
  }

  if (environment !== "production") {
    return {
      skip: true,
      reason: `skip automatic ${environment || "non-production"} deployment`,
    };
  }

  return {
    skip: true,
    reason: `skip production deployment from ${branch}; only main is published`,
  };
}

export function shouldAbortStaleProduction({
  env,
  ref,
  sha,
  mainSha,
  isAncestor,
} = {}) {
  const environment = String(env || "").trim();
  const branch = String(ref || "").trim();
  if (environment !== "production" || branch !== "main") {
    return { abort: false, reason: "stale-production check does not apply" };
  }

  const commit = String(sha || "").trim().toLowerCase();
  const tip = String(mainSha || "").trim().toLowerCase();
  if (!commit || !tip) {
    return { abort: false, reason: "stale-production check skipped; missing sha" };
  }
  if (commit === tip) {
    return { abort: false, reason: "commit is the tip of main" };
  }
  if (isAncestor === true) {
    return {
      abort: true,
      reason: `refusing to publish ${commit} because main is already ${tip}`,
    };
  }
  return {
    abort: false,
    reason: "commit is not an ancestor of main; publishing is allowed",
  };
}
