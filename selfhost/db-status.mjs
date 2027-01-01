// Prints: <required tables found> <models> <migrations recorded> for a local D1 SQLite file.
import { DatabaseSync } from "node:sqlite";
const db = new DatabaseSync(process.argv[2], { readOnly: true });
const t = db.prepare("SELECT COUNT(*) n FROM sqlite_master WHERE type = 'table' AND name IN ('models','users','admin_audit_log','site_settings')").get().n;
let m = "?", g = "?";
try { m = db.prepare("SELECT COUNT(*) n FROM models").get().n; } catch {}
try { g = db.prepare("SELECT COUNT(*) n FROM d1_migrations").get().n; } catch {}
console.log(t + " " + m + " " + g);
