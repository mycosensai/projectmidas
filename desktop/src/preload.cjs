"use strict";
const { contextBridge, ipcRenderer } = require("electron");
const on = (ch, cb) => { const h = (e, v) => cb(v); ipcRenderer.on(ch, h); return () => ipcRenderer.removeListener(ch, h); };
contextBridge.exposeInMainWorld("midas", {
  init: () => ipcRenderer.invoke("app:init"),
  status: () => ipcRenderer.invoke("status"),
  logs: () => ipcRenderer.invoke("logs"),
  start: () => ipcRenderer.invoke("server:start"),
  stop: () => ipcRenderer.invoke("server:stop"),
  restart: () => ipcRenderer.invoke("server:restart"),
  rescan: () => ipcRenderer.invoke("server:rescan"),
  siteUrl: () => ipcRenderer.invoke("site:url"),
  pickModels: () => ipcRenderer.invoke("models:pick"),
  openModels: () => ipcRenderer.invoke("models:open"),
  importModels: () => ipcRenderer.invoke("models:import"),
  setSettings: p => ipcRenderer.invoke("settings:set", p),
  setupAdmin: (a, b) => ipcRenderer.invoke("setup:admin", a, b),
  setupRun: o => ipcRenderer.invoke("setup:run", o),
  seedCatalog: () => ipcRenderer.invoke("setup:seed"),
  firewall: () => ipcRenderer.invoke("setup:firewall"),
  changeAdmin: (a, b) => ipcRenderer.invoke("admin:change", a, b),
  openExternal: u => ipcRenderer.invoke("open:external", u),
  onLog: cb => on("log", cb),
  onChanged: cb => on("changed", cb),
  onSetupLog: cb => on("setup:log", cb),
  onDownload: cb => on("download", cb),
});
