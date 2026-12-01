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

function starterFor(runner: string): LabFile[] {
  if (runner === "css") return [{ name: "styles.css", language: "css", value: "/* #out */\n" }, { name: "index.html", language: "html", value: "<p id=\"out\">North Studio</p>\n<p>Other</p>\n" }];
  if (runner === "python") return [{ name: "indent.py", language: "python", value: "print(\"North Studio\")\n" }];
  if (runner === "sql") return [{ name: "select.sql", language: "sql", value: "SELECT 1;\n" }];
  if (runner === "typescript") return [{ name: "annotation.ts", language: "typescript", value: "const businessName: string = \"North Studio\";\nconsole.log(businessName);\n" }];
  if (runner === "react") return [{ name: "App.jsx", language: "javascript", value: "export function App() {\n  return <p>North Studio</p>;\n}\n" }];
  return starter;
}

function filesFrom(seed: Array<{ name: string; value: string }> | null | undefined, runner: string): LabFile[] {
  if (!seed?.length) return starterFor(runner);
  return seed.map((file) => ({ name: file.name, language: languageFor(file.name), value: file.value }));
}

export default function CodeLab({ onCode, onFiles, seed, runner = "javascript" }: { onCode: (code: string) => void; onFiles?: (files: Array<{ name: string; value: string }>) => void; seed?: Array<{ name: string; value: string }> | null; runner?: string }) {
  const [files, setFiles] = useState<LabFile[]>(() => filesFrom(seed, runner));
  const [active, setActive] = useState("main.js");
  const [name, setName] = useState("");
  const [logs, setLogs] = useState<string[]>([]);
  const [frame, setFrame] = useState("");
  const current = files.find((file) => file.name === active) || files[0];

  useEffect(() => {
    const graded = runner === "css"
      ? files.find((file) => file.name.endsWith(".css"))?.value || ""
      : files.find((file) => file.name === "main.js")?.value || "";
    onCode(graded);
    onFiles?.(files.map((file) => ({ name: file.name, value: file.value })));
  }, [files, onCode, onFiles, runner]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.data?.source !== "academy-lab") return;
      setLogs((prev) => [...prev.slice(-12), String(event.data.line)]);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const tree = useMemo(() => files.map((file) => file.name), [files]);

  async function runCode() {
    setLogs([]);
    const source = current.value;
    try {
      if (runner === "python") {
        const runtime = window as Window & { loadPyodide?: (options: { indexURL: string }) => Promise<{ runPython: (code: string) => unknown }> };
        if (!runtime.loadPyodide) {
          await new Promise<void>((resolve, reject) => {
            const script = document.createElement("script");
            script.src = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js";
            script.onload = () => resolve();
            script.onerror = () => reject(new Error("pyodide_unavailable"));
            document.head.appendChild(script);
          });
        }
        const pyodide = await runtime.loadPyodide?.({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/" });
        setLogs([String(pyodide?.runPython(source) ?? "")]);
        return;
      }
      if (runner === "sql") {
        const sql = await import("sql.js");
        const SQL = await sql.default({ locateFile: () => "https://sql.js.org/dist/sql-wasm.wasm" });
        const db = new SQL.Database();
        const results = db.exec(source);
        db.close();
        setLogs(results.length ? results.map((result) => JSON.stringify(result.values)) : ["ok"]);
        return;
      }
      let javascript = source;
      if (runner === "typescript" || runner === "react") {
        const sucrase = await import("sucrase");
        javascript = sucrase.transform(javascript, { transforms: runner === "react" ? ["typescript", "jsx"] : ["typescript"] }).code;
      }
      if (runner === "react") {
        setFrame(`<!doctype html><html><body><div id="out"></div><script type="module">
import React from "https://esm.sh/react@19";
import { createRoot } from "https://esm.sh/react-dom@19/client";
${javascript}
if (typeof App === "function") createRoot(document.querySelector("#out")).render(React.createElement(App));
</script></body></html>`);
        return;
      }
      if (runner === "css") {
        const css = files.find((file) => file.name.endsWith(".css"))?.value || "";
        const body = files.find((file) => file.name.endsWith(".html"))?.value || "<p id=\"out\">North Studio</p>";
        setFrame(`<!doctype html><html><head><style>${css}</style></head><body>${body}</body></html>`);
        return;
      }
      const previewFiles = files.map((file) => file.name === current.name ? { ...file, name: "main.js", value: javascript } : file);
      setFrame(previewDocument(previewFiles.some((file) => file.name === "main.js") ? previewFiles : [...previewFiles, { name: "main.js", language: "javascript", value: javascript }]));
    } catch (error) {
      setLogs([error instanceof Error ? error.message : "lab_failed"]);
    }
  }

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
        <button className="academy-primary" type="button" onClick={() => { void runCode(); }}>Run</button>
      </div>
      <iframe className="academy-preview" title="preview" sandbox="allow-scripts" srcDoc={frame} />
      <pre className="academy-console">{logs.join("\n")}</pre>
    </div>
  );
}
