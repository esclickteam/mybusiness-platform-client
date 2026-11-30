import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.join(root, "src/components/home-experience/homeLocales.json");
const outDir = path.join(root, "src/components/home-experience/home-packs");

export function generateHomePacks() {
  const data = JSON.parse(fs.readFileSync(source, "utf8"));
  fs.mkdirSync(outDir, { recursive: true });
  for (const key of ["es", "pt", "ar"]) {
    fs.writeFileSync(path.join(outDir, `${key}.json`), JSON.stringify(data[key] || {}));
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  generateHomePacks();
}
