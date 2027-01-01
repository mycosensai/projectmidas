// Midas Mesh desktop (Electron main process)
"use strict";
const { app, BrowserWindow, Tray, Menu, ipcMain, dialog, shell, session, nativeImage } = require("electron");
const fs = require("node:fs");
const path = require("node:path");
const { StackManager, defaultDataDir, readEnvFile, writeEnvFile, MODEL_EXTS, IS_WIN } = require("./manager.cjs");
const setup = require("./setup.cjs");

const SMOKE = process.argv.includes("--smoke");
app.setName("Midas Mesh");
if (IS_WIN) app.setAppUserModelId("win.midasmesh.desktop");

let win = null, tray = null, mgr = null, quitting = false;
const dataDir = defaultDataDir();
const settingsFile = path.join(dataDir, "desktop.json");
let settings = { setupDone: false, autoStartServer: true, startWithWindows: false, closeToTray: true };
try { settings = { ...settings, ...JSON.parse(fs.readFileSync(settingsFile, "utf8")) }; } catch {}
function saveSettings() { fs.mkdirSync(dataDir, { recursive: true }); fs.writeFileSync(settingsFile, JSON.stringify(settings, null, 2)); }

function runtimeRoot() {
  if (process.env.MIDAS_RUNTIME_DIR) return process.env.MIDAS_RUNTIME_DIR;
  if (app.isPackaged) return path.join(process.resourcesPath, "runtime");
  return path.join(__dirname, "..", "runtime");
}

function resolvePaths() {
  const rt = runtimeRoot();
  const bundledNode = IS_WIN ? path.join(rt, "node", "node.exe") : path.join(rt, "node", "bin", "node");
  const node = fs.existsSync(bundledNode) ? bundledNode : (process.env.MIDAS_NODE || (app.isPackaged ? process.execPath : "node"));
  const wrangler = path.join(rt, "tools", "node_modules", "wrangler", "bin", "wrangler.js");
  const repo = path.join(dataDir, "repo");
  return { runtime: rt, node, wrangler, repo, selfhost: path.join(repo, "selfhost"), dataDir, bundledRepo: path.join(rt, "repo"), useElectronAsNode: node === process.execPath };
}

let paths = null;

function send(channel, payload) { if (win && !win.isDestroyed()) win.webContents.send(channel, payload); }

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 840, minWidth: 960, minHeight: 640,
    title: "Midas Mesh",
    backgroundColor: "#070605",
    icon: path.join(__dirname, "..", "build", "icon.png"),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true, nodeIntegration: false, sandbox: true, webviewTag: true,
    },
  });
  win.loadFile(path.join(__dirname, "..", "ui", "index.html"));
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: "deny" }; });
  win.on("close", e => {
    if (!quitting && settings.closeToTray && tray) { e.preventDefault(); win.hide(); }
  });
}

function createTray() {
  try {
    const img = nativeImage.createFromPath(path.join(__dirname, "..", "build", "icon.png")).resize({ width: 32, height: 32 });
    tray = new Tray(img);
    tray.setToolTip("Midas Mesh");
    tray.setContextMenu(Menu.buildFromTemplate([
      { label: "Open Midas Mesh", click: () => { win.show(); win.focus(); } },
      { type: "separator" },
      { label: "Start server", click: () => mgr.start() },
      { label: "Stop server", click: () => mgr.stop() },
      { label: "Restart server", click: () => mgr.restart() },
      { type: "separator" },
      { label: "Quit", click: () => { quitting = true; app.quit(); } },
    ]));
    tray.on("double-click", () => { win.show(); win.focus(); });
  } catch (e) { mgr.log("app", "tray unavailable: " + e.message); }
}

// Downloads made inside the app window are saved straight into the models folder, then seeded.
function wireDownloads() {
  session.defaultSession.on("will-download", (event, item) => {
    const name = path.basename(item.getFilename() || "download.bin");
    const ext = path.extname(name).toLowerCase();
    const models = mgr.modelsDir();
    fs.mkdirSync(models, { recursive: true });
    let target = path.join(models, name);
    if (!MODEL_EXTS.has(ext)) {
      const other = path.join(dataDir, "downloads");
      fs.mkdirSync(other, { recursive: true });
      target = path.join(other, name);
    }
    if (fs.existsSync(target)) {
      const base = name.slice(0, name.length - ext.length);
      target = path.join(path.dirname(target), base + "-" + Date.now() + ext);
    }
    item.setSavePath(target);
    mgr.log("download", "downloading " + name + " to " + path.dirname(target));
    send("download", { name, state: "started" });
    item.once("done", async (e, state) => {
      mgr.log("download", name + " " + state);
      if (state === "completed" && MODEL_EXTS.has(ext)) {
        await mgr.rescanSeeder();
        mgr.log("download", "seeding started for " + path.basename(target));
      }
      send("download", { name, state, seeded: state === "completed" && MODEL_EXTS.has(ext) });
    });
  });
}

function ollamaCandidates() {
  const exeDir = process.env.PORTABLE_EXECUTABLE_DIR || path.dirname(process.execPath);
  return [
    path.join(paths.runtime, "ollama", "OllamaSetup.exe"),
    path.join(exeDir, "OllamaSetup.exe"),
    path.join(exeDir, "ollama", "OllamaSetup.exe"),
    path.join(dataDir, "OllamaSetup.exe"),
  ];
}

function registerIpc() {
  ipcMain.handle("app:init", async () => ({
    settings, setupDone: settings.setupDone && setup.hasAdminHash(paths.repo),
    platform: process.platform, version: app.getVersion(),
    ollamaBundled: !!setup.findOllamaInstaller(ollamaCandidates()),
    ollamaInstalled: setup.ollamaInstalled(),
    adminConfigured: setup.hasAdminHash(paths.repo),
    dataDir,
  }));
  ipcMain.handle("status", () => mgr.status());
  ipcMain.handle("logs", () => mgr.logs.lines.slice(-800));
  ipcMain.handle("server:start", () => mgr.start());
  ipcMain.handle("server:stop", () => mgr.stop());
  ipcMain.handle("server:restart", () => mgr.restart());
  ipcMain.handle("server:rescan", () => mgr.rescanSeeder());
  ipcMain.handle("site:url", () => "http://127.0.0.1:" + mgr.ports().port + "/");
  ipcMain.handle("models:pick", async () => {
    const r = await dialog.showOpenDialog(win, { title: "Choose the models folder", properties: ["openDirectory", "createDirectory"], defaultPath: mgr.modelsDir() });
    if (r.canceled || !r.filePaths[0]) return null;
    const cfg = readEnvFile(mgr.configPath);
    cfg.MIDAS_MODELS_DIR = r.filePaths[0];
    writeEnvFile(mgr.configPath, cfg);
    fs.mkdirSync(r.filePaths[0], { recursive: true });
    mgr.log("app", "models folder set to " + r.filePaths[0]);
    await mgr.restart();
    return r.filePaths[0];
  });
  ipcMain.handle("models:open", () => { fs.mkdirSync(mgr.modelsDir(), { recursive: true }); return shell.openPath(mgr.modelsDir()); });
  ipcMain.handle("models:import", async () => {
    const r = await dialog.showOpenDialog(win, { title: "Add model files to seed", properties: ["openFile", "multiSelections"] });
    if (r.canceled) return 0;
    const dir = mgr.modelsDir();
    fs.mkdirSync(dir, { recursive: true });
    let n = 0;
    for (const f of r.filePaths) {
      if (!MODEL_EXTS.has(path.extname(f).toLowerCase())) continue;
      fs.copyFileSync(f, path.join(dir, path.basename(f))); n++;
    }
    if (n) await mgr.rescanSeeder();
    return n;
  });
  ipcMain.handle("settings:set", (e, patch) => {
    settings = { ...settings, ...patch };
    saveSettings();
    if ("startWithWindows" in patch && IS_WIN) {
      app.setLoginItemSettings({ openAtLogin: !!settings.startWithWindows, path: process.env.PORTABLE_EXECUTABLE_FILE || process.execPath, args: ["--hidden"] });
    }
    return settings;
  });
  ipcMain.handle("setup:admin", (e, pw, pw2) => {
    if (typeof pw !== "string" || pw !== pw2) throw new Error("Passwords do not match");
    const cfg = setup.ensureConfig(dataDir, paths.repo);
    setup.setAdminPassword(paths.repo, pw, cfg.SESSION_SECRET);
    mgr.log("setup", "admin password hash stored");
    return true;
  });
  ipcMain.handle("setup:run", async (e, opts) => {
    const log = m => { if (m) { mgr.log("setup", m); send("setup:log", m); } };
    setup.installRepo(paths.bundledRepo, dataDir, log);
    setup.ensureConfig(dataDir, paths.repo);
    if (!setup.hasAdminHash(paths.repo)) throw new Error("Set the admin password first");
    log("Applying local database migrations");
    await setup.applyMigrations(paths, log);
    let fw = null;
    if (opts && opts.firewall) fw = await setup.applyFirewall([String(mgr.ports().port), "11434", String(mgr.ports().bt), String(mgr.ports().webseed)], log);
    let oll = null;
    if (opts && opts.ollama) oll = await setup.installOllama(setup.findOllamaInstaller(ollamaCandidates()), log);
    log("Starting the server");
    await mgr.start();
    if (opts && opts.seed !== false) { log("Seeding the starter catalog"); await setup.seedCatalog(paths, log); }
    settings.setupDone = true;
    saveSettings();
    log("Setup complete");
    return { ok: true, firewall: fw, ollama: oll };
  });
  ipcMain.handle("setup:seed", async () => setup.seedCatalog(paths, m => m && mgr.log("setup", m)));
  ipcMain.handle("setup:firewall", async () => setup.applyFirewall([String(mgr.ports().port), "11434", String(mgr.ports().bt), String(mgr.ports().webseed)], m => mgr.log("setup", m)));
  ipcMain.handle("admin:change", (e, pw, pw2) => {
    if (typeof pw !== "string" || pw !== pw2) throw new Error("Passwords do not match");
    setup.setAdminPassword(paths.repo, pw, null);
    mgr.log("setup", "admin password hash updated; restart the server to apply");
    return true;
  });
  ipcMain.handle("open:external", (e, url) => { if (/^https?:\/\//.test(url)) shell.openExternal(url); });
}

async function smoke() {
  const out = [];
  const say = s => { out.push(s); console.log("[smoke] " + s); };
  try {
    setup.installRepo(paths.bundledRepo, dataDir, () => {});
    setup.ensureConfig(dataDir, paths.repo);
    if (!setup.hasAdminHash(paths.repo)) setup.setAdminPassword(paths.repo, process.env.MIDAS_SMOKE_ADMIN || require("node:crypto").randomBytes(12).toString("hex"), readEnvFile(mgr.configPath).SESSION_SECRET);
    await setup.applyMigrations(paths, () => {});
    say("migrations ok");
    const started = await mgr.start();
    say("start: " + started);
    let st = await mgr.status();
    say("status: " + JSON.stringify({ worker: st.worker, tracker: st.tracker, seeder: st.seeder, ollama: st.ollama, peers: st.peers, urls: st.urls.map(u => u.url) }));
    const site = await fetch("http://127.0.0.1:" + st.port + "/");
    say("site: HTTP " + site.status);
    await mgr.restart();
    st = await mgr.status();
    say("after restart: worker=" + st.worker + " seeder=" + st.seeder);
    await win.loadFile(path.join(__dirname, "..", "ui", "index.html"));
    await new Promise(r => setTimeout(r, 2500));
    const ui = await win.webContents.executeJavaScript("JSON.stringify({title: document.title, view: document.body.dataset.view, worker: (document.getElementById('st-worker')||{}).textContent})");
    say("ui: " + ui);
    const img = await win.webContents.capturePage();
    fs.writeFileSync(path.join(dataDir, "smoke.png"), img.toPNG());
    await mgr.stop();
    await new Promise(r => setTimeout(r, 1500));
    st = await mgr.status();
    say("after stop: worker=" + st.worker + " seeder=" + st.seeder + " tracker=" + st.tracker);
    say("SMOKE OK");
  } catch (e) {
    say("SMOKE FAIL " + (e && e.stack || e));
  }
  quitting = true;
  app.exit(out.some(l => l.includes("FAIL")) ? 1 : 0);
}

if (!app.requestSingleInstanceLock()) { app.quit(); }
else {
  app.on("second-instance", () => { if (win) { win.show(); win.focus(); } });
  app.whenReady().then(async () => {
    fs.mkdirSync(dataDir, { recursive: true });
    paths = resolvePaths();
    if (paths.useElectronAsNode) process.env.ELECTRON_RUN_AS_NODE = "1";
    mgr = new StackManager(paths);
    if (paths.useElectronAsNode) {
      // Fallback only: run children with Electron's Node. Not used when the bundled Node is present.
    }
    mgr.on("log", line => send("log", line));
    mgr.on("change", () => send("changed", true));
    registerIpc();
    createWindow();
    if (!SMOKE) createTray();
    wireDownloads();
    if (SMOKE) { win.webContents.once("did-finish-load", () => smoke()); return; }
    if (settings.setupDone && settings.autoStartServer && setup.hasAdminHash(paths.repo)) mgr.start().catch(e => mgr.log("app", e.message));
    if (process.argv.includes("--hidden") && tray) win.hide();
  });
  app.on("before-quit", () => { quitting = true; });
  app.on("will-quit", e => {
    if (mgr && (mgr.procs.worker || mgr.procs.seeder) && !mgr.stoppedOnQuit) {
      e.preventDefault();
      mgr.stoppedOnQuit = true;
      mgr.stop().finally(() => app.quit());
    }
  });
  app.on("window-all-closed", () => { if (!tray || quitting) app.quit(); });
}
