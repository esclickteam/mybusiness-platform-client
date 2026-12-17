const branch = process.env.VERCEL_GIT_COMMIT_REF || "";
const env = process.env.VERCEL_ENV || "";
const target = process.env.VERCEL_TARGET_ENV || "";

const production =
  branch === "main" || env === "production" || target === "production" || branch === "";

if (production) process.exit(1);
process.exit(0);
