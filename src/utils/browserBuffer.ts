export async function ensureBrowserBuffer() {
  if (typeof window === "undefined") return;
  const host = window as Window & { Buffer?: unknown };
  if (host.Buffer) return;
  const { Buffer } = await import("buffer");
  host.Buffer = Buffer;
}
