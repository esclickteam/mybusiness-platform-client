/**
 * Builds the homepage theater films from the new module recordings.
 * No audio. Chapter times follow the concatenated clips.
 */
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const LOCALES = ["en", "he", "es", "pt-BR", "ar"];
const VIEWS = ["desktop", "mobile"];
const ORDER = ["dashboard", "crm", "whatsapp", "appointments", "automations", "reports"];
const CHAPTERS = ["lead", "crm", "whatsapp", "task", "automation", "done"];
const SRC = path.resolve("public/demo-media/films");
const OUT = path.resolve("public/demo-media/home/theater");

function run(cmd, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    let err = "";
    child.stdout.on("data", (chunk) => {
      out += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      err += chunk.toString();
    });
    child.on("exit", (code) => (code === 0 ? resolve(out.trim()) : reject(new Error(`${cmd} ${code} ${err.slice(-500)}`))));
  });
}

async function duration(file) {
  const value = await run("ffprobe", [
    "-v", "error",
    "-show_entries", "format=duration",
    "-of", "default=nw=1:nk=1",
    file,
  ]);
  return Number(value);
}

const films = {};
await mkdir(OUT, { recursive: true });

for (const locale of LOCALES) {
  for (const view of VIEWS) {
    const clips = ORDER.map((id) => path.join(SRC, locale, view, `${id}.mp4`));
    const lengths = [];
    for (const clip of clips) lengths.push(await duration(clip));
    const list = path.join("/tmp", `theater-${locale}-${view}.txt`);
    await writeFile(list, clips.map((clip) => `file '${clip}'`).join("\n"));
    const mp4 = path.join(OUT, `${locale}-${view}.mp4`);
    await run("ffmpeg", [
      "-y", "-loglevel", "error",
      "-f", "concat", "-safe", "0", "-i", list,
      "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p",
      "-crf", "28", "-preset", "veryfast", "-movflags", "+faststart",
      mp4,
    ]);
    const poster = path.join(OUT, `${locale}-${view}.webp`);
    await run("ffmpeg", [
      "-y", "-loglevel", "error",
      "-ss", "4", "-i", mp4,
      "-frames:v", "1", "-update", "1",
      "-c:v", "libwebp", "-quality", "75",
      poster,
    ]);
    let at = 0;
    const chapters = CHAPTERS.map((id, index) => {
      const chapter = { id, at: Number(at.toFixed(2)), seek: Number(at.toFixed(2)) };
      at += lengths[index];
      return chapter;
    });
    const probe = await run("ffprobe", [
      "-v", "error",
      "-select_streams", "v:0",
      "-show_entries", "stream=width,height",
      "-of", "csv=p=0:s=x",
      mp4,
    ]);
    const [width, height] = probe.split("x").map(Number);
    films[`${locale}-${view}`] = {
      width,
      height,
      duration: Number((await duration(mp4)).toFixed(2)),
      chapters,
    };
    console.log("THEATER", locale, view, films[`${locale}-${view}`].duration);
  }
}

await writeFile(
  path.resolve("src/components/home-experience/theaterFilms.json"),
  `${JSON.stringify(films, null, 2)}\n`,
);
console.log("WROTE theaterFilms.json");
