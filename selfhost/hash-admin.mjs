#!/usr/bin/env node
// Reads the admin password from stdin and prints only its PBKDF2-SHA256 hash
// in the v1.2 format: pbkdf2_sha256$210000$<salt hex>$<hash hex>
import crypto from "node:crypto";

const chunks = [];
for await (const c of process.stdin) chunks.push(c);
let pw = Buffer.concat(chunks).toString("utf8").replace(/\r?\n$/, "");
if (!pw) {
  console.error("Admin password is empty");
  process.exit(1);
}
const iterations = 210000;
const salt = crypto.randomBytes(16);
const hash = crypto.pbkdf2Sync(pw, salt, iterations, 32, "sha256");
pw = "";
process.stdout.write(["pbkdf2_sha256", iterations, salt.toString("hex"), hash.toString("hex")].join("$") + "\n");
