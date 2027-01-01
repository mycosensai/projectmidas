#!/usr/bin/env node
// Creates a PBKDF2-SHA256 hash from the admin password file.
// Usage: node scripts/admin-secret.mjs local   -> writes worker/.dev.vars (mode 600)
//        node scripts/admin-secret.mjs deploy  -> pipes hash to wrangler secret put (only after deploy approval)
import fs from "node:fs";
import crypto from "node:crypto";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const file = process.env.MIDAS_ADMIN_PASSWORD_FILE || "/home/box/secrets/midas-mesh-admin.txt";
const password = fs.readFileSync(file, "utf8").replace(/\r?\n$/, "");
if (!password) throw new Error("Admin password file is empty");
const iterations = 210000;
const salt = crypto.randomBytes(16);
const hash = crypto.pbkdf2Sync(password, salt, iterations, 32, "sha256");
const encoded = ["pbkdf2_sha256", iterations, salt.toString("hex"), hash.toString("hex")].join("$");
const mode = process.argv[2];

if (mode === "local") {
  const target = path.join(root, "worker", ".dev.vars");
  let lines = [];
  if (fs.existsSync(target)) lines = fs.readFileSync(target, "utf8").split("\n").filter(l => l && !l.startsWith("ADMIN_PASSWORD_HASH="));
  lines.push("ADMIN_PASSWORD_HASH='" + encoded + "'");
  fs.writeFileSync(target, lines.join("\n") + "\n", { mode: 0o600 });
  fs.chmodSync(target, 0o600);
  console.log("Wrote PBKDF2 hash to worker/.dev.vars");
} else if (mode === "deploy") {
  const r = spawnSync("npx", ["wrangler", "secret", "put", "ADMIN_PASSWORD_HASH"], {
    cwd: path.join(root, "worker"), input: encoded + "\n", stdio: ["pipe", "inherit", "inherit"],
  });
  process.exit(r.status ?? 1);
} else {
  console.error("Usage: node scripts/admin-secret.mjs local|deploy");
  process.exit(2);
}
