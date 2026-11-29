import { useEffect, useMemo, useState } from "react";
import Editor from "@monaco-editor/react";

type LabFile = { name: string; language: string; value: string };

const starter: LabFile[] = [
  { name: "index.html", language: "html", value: "<!doctype html>\n<html>\n  <body>\n    <p id=\"out\"></p>\n    <script src=\"./main.js\"></script>\n  </body>\n</html>\n" },
  { name: "styles.css", language: "css", value: "body { font-family: sans-serif; margin: 16px; }\n" },
  { name: "main.js", language: "javascript", value: "const businessName = \"Bizuply\";\ndocument.querySelector(\"#out\").textContent = businessName;\n" },
];

function previewDocument(files: LabFile[]) {
  const html = files.find((file) => file.name === "index.html")?.value || "";
  const css = files.find((file) => file.name === "styles.css")?.value || "";
  const js = files.find((file) => file.name === "main.js")?.value || "";
  return `<!doctype html><html><head><style>${css}</style></head><body>${html.replace(/<script src="\.\/main.js"><\/script>/, "")}<script>
const send = (line) => parent.postMessage({ source: "academy-lab", line: String(line) }, "*");
console.log = (...args) => send(args.join(" "));
window.addEventListener("error", (event) => send(event.message));
try { ${js}\n } catch (error) { send(error && error.message ? error.message : error); }
</script></body></html>`;
}

function languageFor(name: string) {
  if (name.endsWith(".css")) return "css";
  if (name.endsWith(".html")) return "html";
  return "javascript";
}

function filesFrom(seed?: Array<{ name: string; value: string }> | null): LabFile[] {
  if (!seed?.length) return starter;
  return seed.map((file) => ({ name: file.name, language: languageFor(file.name), value: file.value }));
}

export default function CodeLab({ onCode, onFiles, seed }: { onCode: (code: string) => void; onFiles?: (files: Array<{ name: string; value: string }>) => void; seed?: Array<{ name: string; value: string }> | null }) {
  const [files, setFiles] = useState<LabFile[]>(() => filesFrom(seed));
  const [active, setActive] = useState("main.js");
  const [name, setName] = useState("");
  const [logs, setLogs] = useState<string[]>([]);
  const [frame, setFrame] = useState("");
  const current = files.find((file) => file.name === active) || files[0];

  useEffect(() => {
    onCode(files.find((file) => file.name === "main.js")?.value || "");
    onFiles?.(files.map((file) => ({ name: file.name, value: file.value })));
  }, [files, onCode, onFiles]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.data?.source !== "academy-lab") return;
      setLogs((prev) => [...prev.slice(-12), String(event.data.line)]);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const tree = useMemo(() => files.map((file) => file.name), [files]);

  function update(value: string) {
    setFiles((prev) => prev.map((file) => file.name === current.name ? { ...file, value } : file));
  }

  function addFile() {
    const nextName = name.trim();
    if (!/^[a-z0-9.-]+$/.test(nextName) || files.some((file) => file.name === nextName)) return;
    const language = nextName.endsWith(".css") ? "css" : nextName.endsWith(".html") ? "html" : "javascript";
    setFiles((prev) => [...prev, { name: nextName, language, value: "" }]);
    setActive(nextName);
    setName("");
  }

  function renameFile() {
    const nextName = name.trim();
    if (!/^[a-z0-9.-]+$/.test(nextName) || files.some((file) => file.name === nextName)) return;
    setFiles((prev) => prev.map((file) => file.name === current.name ? { ...file, name: nextName } : file));
    setActive(nextName);
    setName("");
  }

  return (
    <div className="academy-lab">
      <div className="academy-lab-tree">
        {tree.map((item) => (
          <button key={item} type="button" aria-pressed={item === current.name} onClick={() => setActive(item)}>{item}</button>
        ))}
        <label className="academy-field">
          <input value={name} onChange={(event) => setName(event.target.value)} placeholder="notes.js" dir="ltr" />
        </label>
        <button type="button" onClick={addFile}>+</button>
        <button type="button" onClick={renameFile}>rename</button>
      </div>
      <Editor
        height="220px"
        language={current.language}
        theme="vs-dark"
        value={current.value}
        onChange={(value) => update(value || "")}
        options={{ minimap: { enabled: false }, fontSize: 14, scrollBeyondLastLine: false }}
      />
      <div className="academy-actions">
        <button className="academy-primary" type="button" onClick={() => { setLogs([]); setFrame(previewDocument(files)); }}>Run</button>
      </div>
      <iframe className="academy-preview" title="preview" sandbox="allow-scripts" srcDoc={frame} />
      <pre className="academy-console">{logs.join("\n")}</pre>
    </div>
  );
}
