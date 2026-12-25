// NEXORA-CARE v0.9 • Start the existing full website with a verified mail sender.
// Usage: node NEXORA-EMAIL.mjs [project folder] [existing backend folder]
// No account, password or OTP is written by the launcher. Only the backend
// receives SMTP settings after preparation. A website action requests delivery.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { originalBackend } from "./backend/ops/original.mjs";
import { createServer } from "node:net";
import { Writable } from "node:stream";
import { createInterface } from "node:readline/promises";
import { parseEnv } from "node:util";
import { execFileSync, spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
const dir = dirname(fileURLToPath(import.meta.url));
const win = process.platform === "win32",
  origin = "http://127.0.0.1:5174";
const children = new Set();
let stopping = false;
class UserError extends Error {}
const fail = (s) => {
  throw new UserError(s);
};
function stop() {
  if (stopping) return;
  stopping = true;
  for (const child of children) if (child.exitCode === null) child.kill();
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
function guard() {
  if (stopping) fail("Launch stopped.");
}
function ask(label, secret = false) {
  if (!process.stdin.isTTY || !process.stdout.isTTY)
    fail("Open in an interactive PowerShell terminal.");
  const out = secret
    ? new Writable({
        write(chunk, enc, cb) {
          cb();
        },
      })
    : process.stdout;
  const rl = createInterface({
    input: process.stdin,
    output: out,
    terminal: true,
    historySize: 0,
  });
  const abort = new AbortController();
  rl.once("SIGINT", () => abort.abort());
  if (secret) process.stdout.write(label);
  return rl
    .question(secret ? "" : label, { signal: abort.signal })
    .finally(() => {
      rl.close();
      if (secret) process.stdout.write("\n");
    });
}
function project() {
  const candidates = [process.argv[2] ? resolve(process.argv[2]) : dir];
  // Source ZIPs omit node_modules. Restore only the pinned report reader.
  const reader = join(candidates[0], "backend", "reader");
  if (existsSync(join(reader, "read.mjs")) &&
      existsSync(join(reader, "package-lock.json")) &&
      !existsSync(join(reader, "node_modules", "@hyzyla/pdfium/dist/pdfium.wasm"))) {
    prepare(reader, "ba634190bf53f7986170e1456b40ce83a45a65bf4ac85870918585d3cf0efdf6");
  }
  const root = candidates.find((d) =>
    [
      "START-CARE.cmd",
      "backend/ops/start-local.mjs",
      "assistant/handler.mjs",
      "backend/reader/read.mjs",
      "backend/reader/node_modules/@hyzyla/pdfium/dist/pdfium.wasm",
      "backend/reader/node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
      "backend/reader/node_modules/tesseract.js/src/index.js",
      ...["", "-simd", "-relaxedsimd"].flatMap((variant) =>
        ["", "-lstm"].flatMap((engine) =>
          [".js", ".wasm"].map(
            (ext) =>
              "backend/reader/node_modules/tesseract.js-core/tesseract-core" +
              variant +
              engine +
              ext,
          ),
        ),
      ),
      "frontend/package-lock.json",
    ].every((f) => existsSync(join(d, f))),
  );
  if (!root)
    fail(
      "Files missing. Use Extract All on the complete NEXORA-CARE-Royal.zip in a short path such as C:/Nexora9.",
    );
  return root;
}
function portFree(port) {
  return new Promise((done, reject) => {
    const s = createServer();
    s.once("error", () =>
      reject(
        new UserError(
          "Port " +
            port +
            " is busy. Stop other NEXORA terminals with Ctrl+C first.",
        ),
      ),
    );
    s.listen(port, "127.0.0.1", () => s.close(done));
  });
}
function prepare(folder, expected) {
  const file = readFileSync(join(folder, "package-lock.json"));
  if (createHash("sha256").update(file).digest("hex") !== expected)
    fail("Use the supplied Royal project. A dependency lockfile has changed.");
  const stamp = join(folder, "node_modules", ".nexora-install");
  const version = createHash("sha256")
    .update(file)
    .update(process.versions.node)
    .digest("hex");
  if (existsSync(stamp) && readFileSync(stamp, "utf8") === version) return;
  console.log("Installing the locked dependencies in " + folder);
  try {
    execFileSync(
      win ? "cmd.exe" : "npm",
      win ? ["/d", "/c", "npm.cmd ci --include=dev"] : ["ci", "--include=dev"],
      { cwd: folder, stdio: "inherit" },
    );
    writeFileSync(stamp, version);
  } catch {
    fail(
      "Dependency install failed. Check npm and Internet access, then retry.",
    );
  }
}
function start(args, cwd, env) {
  guard();
  const child = spawn(process.execPath, args, { cwd, env, stdio: "inherit" });
  children.add(child);
  child.once("error", () => {
    process.exitCode = 1;
    stop();
  });
  child.once("exit", () => {
    children.delete(child);
    if (!stopping) {
      console.error("A service stopped. Check the messages above.");
      process.exitCode = 1;
      stop();
    }
  });
}
async function ready(url) {
  for (let i = 0; i < 40; i++) {
    guard();
    try {
      if ((await fetch(url, { signal: AbortSignal.timeout(1200) })).ok) return;
    } catch {}
    await sleep(450);
  }
  fail("Startup timed out. Check the local server output.");
}
async function mailSettings(saved, mailer) {
  console.log(
    "\nAlready registered or have saved email settings? Press Enter to continue.",
  );
  console.log(
    "To set up Gmail for new OTPs, use a sender account you control and a Google App Password.",
  );
  console.log("https://myaccount.google.com/apppasswords");
  console.log(
    "Never enter your usual Google password. Prompted credentials are used only for this run.",
  );
  const address = (await ask("Sender Gmail address: ")).trim().toLowerCase();
  if (!address) {
    if (
      !["SMTP_HOST", "SMTP_USER", "SMTP_PASS", "SMTP_FROM"].every((k) =>
        saved[k]?.trim(),
      )
    )
      console.log(
        "No complete email sender configured. Existing logins work. New registrations and resets need SMTP.",
      );
    else
      console.log(
        "Using saved SMTP settings. To check the sender run CHECK-MAIL.cmd.",
      );
    return {};
  }
  let m;
  {
    if (!/^[a-z0-9][a-z0-9._+-]{0,63}@(gmail|googlemail)\.com$/.test(address))
      fail(
        "Enter a full Gmail address. For a different sender see the SMTP settings in NEXORA-QUICKSTART.md.",
      );
    const pass = (
      await ask("Google App Password (hidden, paste and press Enter): ", true)
    ).replace(/\s/g, "");
    if (!/^[a-zA-Z0-9]{16}$/.test(pass))
      fail(
        "Expected the 16-character Google App Password. Check the copied value and retry.",
      );
    m = {
      SMTP_HOST: "smtp.gmail.com",
      SMTP_PORT: "465",
      SMTP_SECURE: "true",
      SMTP_USER: address,
      SMTP_PASS: pass,
      SMTP_FROM: "NEXORA-CARE <" + address + ">",
    };
  }
  guard();
  const transport = mailer.createTransport({
    host: m.SMTP_HOST,
    port: Number(m.SMTP_PORT),
    secure: true,
    auth: { user: m.SMTP_USER, pass: m.SMTP_PASS },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 14000,
    logger: false,
    debug: false,
  });
  try {
    await transport.verify();
  } catch (e) {
    if (e.code === "EAUTH" || e.responseCode === 535)
      fail(
        "Sender authentication failed. Check the Gmail address, 2-Step Verification and App Password. No OTP was sent.",
      );
    fail(
      "Cannot verify the secure SMTP connection. Check network, sender settings and TLS. No OTP was sent.",
    );
  } finally {
    transport.close();
  }
  console.log("Mail server accepted the sender. No email sent yet.");
  return m;
}
async function main() {
  if (+process.versions.node.split(".")[0] < 24)
    fail("Use Node.js 24 or newer.");
  await Promise.all([portFree(4000), portFree(5174)]);
  const root = project(),
    backend = join(root, "backend"),
    frontend = join(root, "frontend");
  const source = originalBackend(backend, process.argv[3]);
  if (!existsSync(join(source, ".env")))
    fail(
      "Existing database settings not found. Keep your original NEXORA-CARE-Updated folder. You can pass the project folder and original backend folder as arguments.",
    );
  const saved = parseEnv(readFileSync(join(source, ".env"), "utf8"));
  let db;
  try {
    db = new URL(saved.DATABASE_URL);
  } catch {
    fail("Original backend DATABASE_URL missing or invalid.");
  }
  if (
    !["postgres:", "postgresql:"].includes(db.protocol) ||
    !["localhost", "127.0.0.1"].includes(db.hostname) ||
    db.pathname != "/nexora_care" ||
    db.username !== "nexora" ||
    saved.NODE_ENV === "production"
  )
    fail(
      "This launcher requires your original local nexora_care development database.",
    );
  if (
    !/^[a-f0-9]{64}$/i.test(saved.FILE_KEY || "") ||
    !saved.JWT_SECRET ||
    !saved.OTP_PEPPER
  )
    fail(
      "Keep the original FILE_KEY, JWT_SECRET and OTP_PEPPER in the configured backend folder. Do not replace them.",
    );
  if (win) {
    let port = "";
    try {
      port = execFileSync(
        "docker",
        ["port", "nexora-care-postgres", "5432/tcp"],
        { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
      ).trim();
    } catch {}
    if (!/^127\.0\.0\.1:\d+$/.test(port))
      fail(
        "Open Docker Desktop and start your existing nexora-care-postgres container, then retry.",
      );
    db.hostname = "127.0.0.1";
    db.port = port.split(":")[1];
  }
  console.log(
    "Website: " + root + "\nExisting local database settings: " + source,
  );
  console.log(
    "Persistent local accounts. Keep a backup before schema updates. Use fictional health data only.",
  );
  prepare(
    backend,
    "8b763bcd6582e480c61f2bfa391a821c2e3b8b3d23b59bafd8d384d75253363b",
  );
  prepare(
    frontend,
    "356b0a735fccf2323d26ab1dd012a8526e64343ee13322e1a856c0db0d107fd6",
  );
  const load = createRequire(join(backend, "package.json"));
  const client = new (load("pg").Client)({
    connectionString: db.href,
    connectionTimeoutMillis: 5000,
  });
  try {
    await client.connect();
    await client.query("SELECT 1");
  } catch (e) {
    fail(
      e.code === "28P01"
        ? "Database login failed. Check the original backend settings. Do not reset the database."
        : "Cannot reach PostgreSQL. Start your existing local Docker database.",
    );
  } finally {
    await client.end().catch(() => {});
  }
  console.log("Database connected. Preparing the website...");
  const uiEnv = { ...process.env, VITE_API_BASE_URL: "/api" };
  const env = {
    ...process.env,
    ...saved,
    DOTENV_CONFIG_PATH: join(source, ".env"),
    DATABASE_URL: db.href,
    NODE_ENV: "development",
    PORT: "4000",
    BIND_HOST: "127.0.0.1",
    APP_ORIGIN: origin,
    COOKIE_SECURE: "false",
    UPLOAD_DIR: resolve(source, saved.UPLOAD_DIR || "private-uploads"),
    AI_PROVIDER: "ollama",
    LOCAL_GUEST_AI: "true",
    OLLAMA_BASE_URL: "http://127.0.0.1:11434",
    OLLAMA_MODEL: saved.OLLAMA_MODEL || "qwen3:1.7b",
  };
  const exec = (args, cwd, env) =>
    execFileSync(process.execPath, args, { cwd, env, stdio: "inherit" });
  exec(
    ["node_modules/typescript/bin/tsc", "-p", "tsconfig.json"],
    backend,
    process.env,
  );
  exec(["node_modules/vite/bin/vite.js", "build"], frontend, uiEnv);
  guard();
  const mail = await mailSettings(saved, load("nodemailer"));
  guard();
  console.log(
    "Optional cloud voice sends audio and text to Shunya Labs after consent. Charges may apply.",
  );
  const voiceKey = (
    await ask(
      "Shunya Labs key (hidden, Enter for saved settings or text only): ",
      true,
    )
  ).trim();
  if (voiceKey) mail.SHUNYALABS_API_KEY = voiceKey;
  guard();
  exec(["--import", "tsx", "src/db/migrate.ts"], backend, env);
  start(["dist/server.js"], backend, { ...env, ...mail });
  await ready("http://127.0.0.1:4000/api/health");
  start(
    [
      "node_modules/vite/bin/vite.js",
      "preview",
      "--host",
      "127.0.0.1",
      "--port",
      "5174",
      "--strictPort",
    ],
    frontend,
    uiEnv,
  );
  await ready(origin);
  console.log(
    "\nNEXORA-CARE ready at " +
      origin +
      "\nNew users with a configured sender: Sign in > Create account > enter your inbox and a NEW website password (12+ characters).\nChoose Send verification code, then enter the code from your inbox on the website.\nExisting verified accounts can sign in with email and website password. Ctrl+C stops the servers.",
  );
  if (win)
    spawn("explorer.exe", [origin + "/"], { detached: true, stdio: "ignore" })
      .on("error", () => {})
      .unref();
}
main().catch((err) => {
  stop();
  process.exitCode = 1;
  console.error(
    err instanceof UserError
      ? err.message
      : err.name === "AbortError"
        ? "Cancelled."
        : "Startup failed. Check the messages above. Never share passwords, OTPs or your .env file.",
  );
});
