import {linkedScreen} from "./assistant/checklist.mjs";
// Local-only quick launch. Serve only the compiled website and guest assistant.
import http from "node:http";
import { spawn } from "node:child_process";
import { readFile, realpath } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve, sep, extname } from "node:path";
import { handle } from "./assistant/handler.mjs";
delete process.env.SHUNYALABS_API_KEY;
const port = 4318,
  origin = "http://127.0.0.1:" + port;
const base = await realpath(
  fileURLToPath(new URL("./frontend/dist/", import.meta.url)),
);
const types = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".css": "text/css",
  ".glb": "model/gltf-binary",
  ".wasm": "application/wasm",
  ".json": "application/json",
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
};
const server = http.createServer(async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader(
    "Permissions-Policy",
    "microphone=(self),camera=(),geolocation=()",
  );
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; connect-src 'self' blob:; font-src 'self' data:; img-src 'self' blob: data:; worker-src 'self' blob:; frame-ancestors 'none'; object-src 'none'; base-uri 'none'",
  );
  const fail = (s = 404) => {
    res.writeHead(s, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({ error: "Use START-CARE.cmd for account services." }),
    );
  };
  try {
    if (
      req.headers.host !== new URL(origin).host ||
      (req.headers.origin && req.headers.origin !== origin)
    )
      return fail(403);
    if (req.url.startsWith("/api/studio/guest/")) {
      req.url = req.url.slice("/api/studio/guest".length);
      return await handle(req, res, { origin, linkedScreen });
    }
    if (req.url === "/api/me") return fail(401);
    if (req.method !== "GET" || req.url.startsWith("/api/")) return fail();
    const path = decodeURIComponent(new URL(req.url, origin).pathname);
    const file = await realpath(
      resolve(base, path === "/" ? "index.html" : "." + path),
    );
    const kind = types[extname(file)];
    if (!kind || !file.startsWith(base + sep)) return fail();
    const data = await readFile(file);
    res.setHeader("Content-Type", kind);
    res.end(data);
  } catch {
    if (!res.headersSent) fail();
    else res.end();
  }
});
server.on("error", () => {
  console.error("Close the earlier demo on port 4318 and retry.");
  process.exitCode = 1;
});
server.listen(port, "127.0.0.1", () => {
  console.log(
    "NEXORA-CARE · Fictional data only. Open " + origin + " · Ctrl+C to stop.",
  );
  if (process.platform === "win32")
    spawn("explorer.exe", [origin + "/"], { detached: true, stdio: "ignore" })
      .on("error", () => {})
      .unref();
});
