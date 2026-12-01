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

function runBuffer(cmd, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"] });
    const chunks = [];
    let err = "";
    child.stdout.on("data", (chunk) => chunks.push(chunk));
    child.stderr.on("data", (chunk) => {
      err += chunk.toString();
    });
    child.on("exit", (code) => (code === 0 ? resolve(Buffer.concat(chunks)) : reject(new Error(`${cmd} ${code} ${err.slice(-500)}`))));
  });
}

/** Drop still stretches longer than a beat, so the cursor's next click is not 10 seconds away. */
async function activeRanges(file) {
  const dur = await duration(file);
  const width = 240;
  const height = 135;
  const fps = 4;
  const raw = await runBuffer("ffmpeg", [
    "-v", "error", "-i", file,
    "-vf", `fps=${fps},scale=${width}:${height}`,
    "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1",
  ]);
  const frame = width * height * 3;
  const times = [];
  let prev = null;
  const count = Math.floor(raw.length / frame);
  for (let i = 0; i < count; i += 1) {
    const buf = raw.subarray(i * frame, (i + 1) * frame);
    if (prev) {
      let changed = 0;
      for (let p = 0; p < frame; p += 18) {
        if (Math.abs(buf[p] - prev[p]) + Math.abs(buf[p + 1] - prev[p + 1]) + Math.abs(buf[p + 2] - prev[p + 2]) > 70) changed += 1;
      }
      if (changed > 6) times.push(i / fps);
    }
    prev = buf;
  }
  if (!times.length) return [[0, dur]];
  const cuts = [];
  let previous = 0;
  for (const time of times) {
    if (time - previous > 2.6) cuts.push([previous + 0.35, time - 0.12]);
    previous = time;
  }
  if (dur - previous > 2.6) cuts.push([previous + 0.45, dur]);
  if (!cuts.length) return [[0, dur]];
  const keep = [];
  let cursor = 0;
  for (const [start, end] of cuts) {
    if (start > cursor + 0.2) keep.push([cursor, start]);
    cursor = Math.max(cursor, end);
  }
  if (cursor < dur - 0.05) keep.push([cursor, dur]);
  return keep.length ? keep : [[0, dur]];
}

async function tightened(file, dest) {
  const ranges = await activeRanges(file);
  if (ranges.length === 1 && ranges[0][0] === 0 && ranges[0][1] >= (await duration(file)) - 0.05) {
    return file;
  }
  const parts = ranges.map((_, index) => `[v${index}]`).join("");
  const trims = ranges.map((range, index) => `[0:v]trim=start=${range[0].toFixed(3)}:end=${range[1].toFixed(3)},setpts=PTS-STARTPTS[v${index}]`).join(";");
  await run("ffmpeg", [
    "-y", "-loglevel", "error", "-i", file,
    "-filter_complex", `${trims};${parts}concat=n=${ranges.length}:v=1:a=0[v]`,
    "-map", "[v]", "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p",
    "-crf", "28", "-preset", "veryfast", "-movflags", "+faststart",
    dest,
  ]);
  return dest;
}

const films = {};
await mkdir(OUT, { recursive: true });

for (const locale of LOCALES) {
  for (const view of VIEWS) {
    const clips = [];
    const lengths = [];
    for (const id of ORDER) {
      const source = path.join(SRC, locale, view, `${id}.mp4`);
      const tight = path.join("/tmp", `tight-${locale}-${view}-${id}.mp4`);
      const used = await tightened(source, tight);
      clips.push(used);
      lengths.push(await duration(used));
    }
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
      "-ss", "0.6", "-i", mp4,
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
