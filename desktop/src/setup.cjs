// First-run setup for the Midas Mesh desktop app. Mirrors selfhost/setup-windows.ps1:
// data dirs, config.env (generated local secrets), admin PBKDF2 hash, local D1 migrations, starter catalog.
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");
const { readEnvFile, writeEnvFile, hashAdminPassword, hex, lanAddresses, IS_WIN } = require("./manager.cjs");

function copyDir(src, dst, skip = new Set([".dev.vars", "node_modules", ".wrangler"])) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    if (skip.has(e.name)) continue;
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) copyDir(s, d, skip);
    else if (e.isFile()) fs.copyFileSync(s, d);
  }
}

// Copies the bundled worker, seeder and seed script into the writable data dir (Program Files is read-only).
function installRepo(bundledRepo, dataDir, log = () => {}) {
  const repo = path.join(dataDir, "repo");
  for (const part of ["worker", "selfhost", "scripts"]) {
    const src = path.join(bundledRepo, part);
    if (fs.existsSync(src)) copyDir(src, path.join(repo, part));
  }
  for (const f of ["package.json"]) {
    const src = path.join(bundledRepo, f);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(repo, f));
  }
  log("Program files installed in " + repo);
  return repo;
}

function ensureConfig(dataDir, repo) {
  const file = path.join(dataDir, "config.env");
  const cfg = readEnvFile(file);
  for (const d of ["state", "models", "logs", "r2"]) fs.mkdirSync(path.join(dataDir, d), { recursive: true });
  if (!cfg.MIDAS_SEED_PASS) cfg.MIDAS_SEED_PASS = hex(24);
  if (!cfg.SESSION_SECRET) cfg.SESSION_SECRET = hex(32);
  cfg.MIDAS_REPO_DIR = repo;
  cfg.MIDAS_DATA_DIR = dataDir;
  let savedPort = process.env.MIDAS_PORT || cfg.MIDAS_PORT || "8790";
  if (savedPort === "8787" && process.env.MIDAS_PORT !== "8787") savedPort = "8790"; // old default; 8787 is Agorasgard Office on cyberdash
  cfg.MIDAS_PORT = savedPort;
  cfg.MIDAS_TORRENT_PORT = cfg.MIDAS_TORRENT_PORT || "6881";
  cfg.MIDAS_WEBSEED_PORT = cfg.MIDAS_WEBSEED_PORT || "6882";
  cfg.MIDAS_MODELS_DIR = cfg.MIDAS_MODELS_DIR || path.join(dataDir, "models");
  cfg.MIDAS_STATE_DIR = path.join(dataDir, "state");
  cfg.MIDAS_SEED_USER = cfg.MIDAS_SEED_USER || "cyberdash_seeder";
  cfg.MIDAS_URL = "http://127.0.0.1:" + cfg.MIDAS_PORT;
  cfg.MIDAS_SEEDER_STATE = cfg.MIDAS_SEEDER_STATE || path.join(dataDir, "seeder-state.json");
  cfg.MIDAS_OLLAMA_IMPORT = cfg.MIDAS_OLLAMA_IMPORT || "1";
  const lan = lanAddresses()[0];
  cfg.MIDAS_ADVERTISE_HOST = lan ? lan.address : "127.0.0.1";
  writeEnvFile(file, cfg);
  return cfg;
}

function devVarsPath(repo) { return path.join(repo, "worker", ".dev.vars"); }

function hasAdminHash(repo) {
  try { return /^ADMIN_PASSWORD_HASH='?pbkdf2_sha256\$/m.test(fs.readFileSync(devVarsPath(repo), "utf8")); } catch { return false; }
}

// Stores ONLY the PBKDF2 hash, never the password.
function setAdminPassword(repo, password, sessionSecret) {
  if (!password || password.length < 8) throw new Error("Use at least 8 characters");
  const hash = hashAdminPassword(password);
  const file = devVarsPath(repo);
  let keep = [];
  try { keep = fs.readFileSync(file, "utf8").split(/\r?\n/).filter(l => l && !/^ADMIN_PASSWORD_HASH=/.test(l)); } catch {}
  if (sessionSecret && !keep.some(l => /^SESSION_SECRET=/.test(l))) keep.push("SESSION_SECRET='" + sessionSecret + "'");
  keep.push("ADMIN_PASSWORD_HASH='" + hash + "'");
  fs.writeFileSync(file, keep.join("\n") + "\n", { mode: 0o600 });
  if (IS_WIN) {
    spawn("icacls", [file, "/inheritance:r", "/grant:r", "Administrators:F", "SYSTEM:F", (process.env.USERNAME || "") + ":F"].filter(Boolean), { windowsHide: true, stdio: "ignore" });
  }
  return true;
}

function runNode(node, args, opts, log) {
  return new Promise(resolve => {
    const child = spawn(node, args, { ...opts, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    const on = d => { out += d; log(d.toString("utf8").trimEnd()); };
    child.stdout.on("data", on); child.stderr.on("data", on);
    child.on("error", e => { log(e.message); resolve({ code: -1, out }); });
    child.on("exit", code => resolve({ code, out }));
  });
}

async function applyMigrations({ node, wrangler, repo, dataDir }, log = () => {}) {
  const r = await runNode(node, [wrangler, "d1", "migrations", "apply", "midas-mesh-db", "--local", "--persist-to", path.join(dataDir, "state")], {
    cwd: path.join(repo, "worker"), env: { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false", NO_COLOR: "1" },
  }, log);
  if (r.code !== 0) throw new Error("Local database migrations failed (exit " + r.code + ")");
  return true;
}

async function seedCatalog({ node, repo, dataDir }, log = () => {}) {
  const cfg = readEnvFile(path.join(dataDir, "config.env"));
  const script = path.join(repo, "scripts", "seed-catalog.mjs");
  if (!fs.existsSync(script)) { log("seed-catalog.mjs not found; skipping"); return false; }
  const r = await runNode(node, [script], {
    cwd: repo,
    env: { ...process.env, MIDAS_URL: "http://127.0.0.1:" + (cfg.MIDAS_PORT || "8790"), MIDAS_SEED_USER: cfg.MIDAS_SEED_USER || "cyberdash_seeder", MIDAS_SEED_PASS: cfg.MIDAS_SEED_PASS || "" },
  }, log);
  if (r.code !== 0) { log("Catalog seed did not finish (offline?). You can rerun it from Settings."); return false; }
  return true;
}

// PowerShell run elevated once (UAC prompt). Same rules as selfhost/firewall-windows.ps1, plus SSH left untouched.
function firewallScript(ports) {
  return [
    "$ErrorActionPreference = 'Stop'",
    "$lans = @()",
    "Get-NetIPConfiguration | Where-Object { $_.IPv4DefaultGateway -and $_.NetAdapter.Status -eq 'Up' -and $_.InterfaceAlias -notmatch 'Tailscale' } | ForEach-Object {",
    "  $i = $_.InterfaceIndex",
    "  Get-NetIPAddress -InterfaceIndex $i -AddressFamily IPv4 -ErrorAction SilentlyContinue | ForEach-Object { $lans += \"$($_.IPAddress)/$($_.PrefixLength)\" }",
    "}",
    "$sources = @('100.64.0.0/10') + $lans | Select-Object -Unique",
    "Get-NetFirewallRule -DisplayName 'Midas Mesh Desktop*' -ErrorAction SilentlyContinue | Remove-NetFirewallRule",
    "New-NetFirewallRule -DisplayName 'Midas Mesh Desktop TCP' -Direction Inbound -Action Allow -Protocol TCP -LocalPort @(" + ports.join(",") .replace(/(\d+)/g, "'$1'") + ") -RemoteAddress $sources -Profile Any | Out-Null",
    "New-NetFirewallRule -DisplayName 'Midas Mesh Desktop BitTorrent UDP' -Direction Inbound -Action Allow -Protocol UDP -LocalPort '" + ports[2] + "' -RemoteAddress $sources -Profile Any | Out-Null",
    "Write-Output ('Allowed from: ' + ($sources -join ', '))",
  ].join("\r\n");
}

function applyFirewall(ports, log = () => {}) {
  if (!IS_WIN) return Promise.resolve({ ok: false, message: "Firewall rules are only applied on Windows" });
  const script = firewallScript(ports);
  const b64 = Buffer.from(script, "utf16le").toString("base64");
  const cmd = "try { $p = Start-Process powershell -Verb RunAs -Wait -PassThru -ArgumentList '-NoProfile','-ExecutionPolicy','Bypass','-EncodedCommand','" + b64 + "'; exit $p.ExitCode } catch { exit 1223 }";
  return new Promise(resolve => {
    const c = spawn("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", cmd], { windowsHide: true });
    let out = "";
    c.stdout.on("data", d => out += d); c.stderr.on("data", d => out += d);
    c.on("exit", code => {
      const ok = code === 0;
      const message = ok ? "Firewall rules added: ports open only to your LAN and tailnet (100.64.0.0/10)." : (code === 1223 ? "Firewall step was cancelled." : "Firewall step failed (exit " + code + ").");
      log(message + (out.trim() ? " " + out.trim() : ""));
      resolve({ ok, message });
    });
  });
}

function findOllamaInstaller(candidates) {
  for (const c of candidates) { if (c && fs.existsSync(c)) return c; }
  return null;
}

function ollamaInstalled() {
  if (!IS_WIN) return spawnSyncSafe("ollama");
  const p = path.join(process.env.LOCALAPPDATA || "", "Programs", "Ollama", "ollama.exe");
  return fs.existsSync(p) || spawnSyncSafe("ollama");
}
function spawnSyncSafe(cmd) {
  try { const r = require("node:child_process").spawnSync(IS_WIN ? "where" : "which", [cmd], { windowsHide: true }); return r.status === 0; } catch { return false; }
}

function installOllama(installer, log = () => {}) {
  return new Promise(resolve => {
    if (!installer) return resolve({ ok: false, message: "Ollama installer not bundled. Download it from ollama.com." });
    log("Installing Ollama from " + installer);
    const c = spawn(installer, ["/VERYSILENT", "/NORESTART", "/SUPPRESSMSGBOXES"], { windowsHide: true });
    c.on("error", e => resolve({ ok: false, message: e.message }));
    c.on("exit", code => resolve({ ok: code === 0, message: code === 0 ? "Ollama installed." : "Ollama installer exited with " + code }));
  });
}

module.exports = { installRepo, ensureConfig, hasAdminHash, setAdminPassword, applyMigrations, seedCatalog, applyFirewall, firewallScript, findOllamaInstaller, ollamaInstalled, installOllama, copyDir };
