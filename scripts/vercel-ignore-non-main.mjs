#!/usr/bin/env node
/**
 * Vercel ignoreCommand.
 * Exit 0 cancels the deployment before the build. Exit 1 continues the build.
 * Production builds continue only for main, or when Git did not report a branch.
 */
import { shouldSkipAutomaticDeployment } from "./vercel-deploy-policy.mjs";

const decision = shouldSkipAutomaticDeployment({
  env: process.env.VERCEL_ENV,
  ref: process.env.VERCEL_GIT_COMMIT_REF,
});

console.log(decision.reason);
process.exit(decision.skip ? 0 : 1);
