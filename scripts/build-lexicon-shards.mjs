import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const i18nDir = path.join(root, "src/i18n");
const outDir = path.join(i18nDir, "lexicon-shards");
const templatesDir = path.join(
  root,
  "src/components/site-builder/studio/data/templates",
);
const LOCALES = ["en", "es", "pt-BR", "ar"];
const SOURCE_EXT = new Set([".ts", ".tsx", ".js", ".jsx", ".json"]);

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "lexicon-shards" || entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (SOURCE_EXT.has(path.extname(entry.name))) files.push(full);
  }
  return files;
}

function hebrewLiterals(text) {
  const found = new Set();
  const pattern = /(["'`])((?:\\\1|.)*?)\1/g;
  let match;
  while ((match = pattern.exec(text))) {
    const value = match[2];
    if (/[\u0590-\u05FF]/.test(value)) found.add(value);
  }
  return found;
}

function loadPhrases() {
  const phrases = new Map();
  const files = fs
    .readdirSync(i18nDir)
    .filter(
      (name) =>
        (name.startsWith("templateExactLexicon") && name.endsWith(".json")) ||
        name === "templateSeedPhrasebook.json",
    );
  const phrasebook = new Map();
  for (const name of files) {
    const data = JSON.parse(fs.readFileSync(path.join(i18nDir, name), "utf8"));
    const target = name === "templateSeedPhrasebook.json" ? phrasebook : phrases;
    for (const [key, value] of Object.entries(data)) {
      if (!value || typeof value !== "object" || !/[\u0590-\u05FF]/.test(key)) continue;
      if (target === phrases && phrasebook.has(key)) phrasebook.delete(key);
      const row = target.get(key) || {};
      for (const locale of LOCALES) {
        const text = value[locale];
        if (typeof text !== "string" || !text || /[\u0590-\u05FF]/.test(text)) continue;
        row[locale] = text;
      }
      if (Object.keys(row).length) target.set(key, row);
    }
  }
  return { phrases, phrasebook };
}

function assignScopes(phrases) {
  const owners = new Map();
  const claim = (key, scope) => {
    let set = owners.get(key);
    if (!set) {
      set = new Set();
      owners.set(key, set);
    }
    set.add(scope);
  };

  const folders = fs.existsSync(templatesDir)
    ? fs.readdirSync(templatesDir, { withFileTypes: true }).filter((entry) => entry.isDirectory())
    : [];

  const scopes = [];
  for (const folder of folders) {
    scopes.push({
      id: `template:${folder.name}`,
      files: walk(path.join(templatesDir, folder.name)),
    });
  }
  scopes.push({
    id: "shared",
    files: walk(path.join(root, "src")).filter((file) => {
      if (file.includes(`${path.sep}data${path.sep}templates${path.sep}`)) return false;
      if (file.includes(`${path.sep}i18n${path.sep}`)) return false;
      if (file.includes(`${path.sep}lexicon-shards${path.sep}`)) return false;
      return true;
    }),
  });

  const keysByLength = [...phrases.keys()].sort((a, b) => b.length - a.length);
  const longKeys = keysByLength.filter((key) => key.length >= 12);

  for (const scope of scopes) {
    const literals = new Set();
    for (const file of scope.files) {
      let text = "";
      try {
        text = fs.readFileSync(file, "utf8");
      } catch {
        continue;
      }
      if (!text.includes("\\u0590") && !/[\u0590-\u05FF]/.test(text)) continue;
      for (const literal of hebrewLiterals(text)) literals.add(literal);
    }
    for (const literal of literals) {
      if (phrases.has(literal)) claim(literal, scope.id);
      if (literal.length < 12) continue;
      for (const key of longKeys) {
        if (key !== literal && literal.includes(key)) claim(key, scope.id);
      }
    }
  }

  const buckets = new Map();
  const put = (scope, key) => {
    let bucket = buckets.get(scope);
    if (!bucket) {
      bucket = [];
      buckets.set(scope, bucket);
    }
    bucket.push(key);
  };

  for (const key of phrases.keys()) {
    const set = owners.get(key);
    if (!set || set.size === 0) put("rest", key);
    else if (set.size > 1 || set.has("shared")) put("shared", key);
    else put([...set][0], key);
  }
  return buckets;
}

function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(value));
}

export function generateLexiconShards() {
  const { phrases, phrasebook } = loadPhrases();
  const buckets = assignScopes(phrases);
  fs.rmSync(outDir, { recursive: true, force: true });
  const summary = {};
  for (const [scope, keys] of buckets) {
    for (const locale of LOCALES) {
      const rows = {};
      for (const key of keys) {
        const text = phrases.get(key)?.[locale];
        if (text) rows[key] = text;
      }
      if (!Object.keys(rows).length) continue;
      const relative = scope.startsWith("template:")
        ? path.join(locale, "templates", `${scope.slice("template:".length)}.json`)
        : path.join(locale, `${scope}.json`);
      writeJson(path.join(outDir, relative), rows);
      summary[`${locale}/${scope}`] = Buffer.byteLength(JSON.stringify(rows));
    }
  }
  for (const locale of LOCALES) {
    const rows = {};
    for (const [key, value] of phrasebook) {
      if (value[locale]) rows[key] = value[locale];
    }
    if (Object.keys(rows).length) {
      writeJson(path.join(outDir, locale, "book.json"), rows);
      summary[`${locale}/book`] = Buffer.byteLength(JSON.stringify(rows));
    }
  }
  return summary;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const summary = generateLexiconShards();
  const totals = {};
  for (const [name, size] of Object.entries(summary)) {
    const locale = name.slice(0, name.indexOf("/"));
    totals[locale] = (totals[locale] || 0) + size;
    if (size > 20000) console.log(name, size);
  }
  console.log("locale totals", totals);
}
