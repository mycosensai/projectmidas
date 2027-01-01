#!/usr/bin/env node
// Seeds 20 publicly posted AI models into a running Midas Mesh v1.1 instance (authenticates via local account)
const BASE_URL = (process.env.MIDAS_URL || "http://127.0.0.1:8787").replace(/\/+$/, "");
const SEED_USER = process.env.MIDAS_SEED_USER || "midas_seeder";
const SEED_EMAIL = process.env.MIDAS_SEED_EMAIL || "seeder@midasmesh.local";
const SEED_PASS = process.env.MIDAS_SEED_PASS || "MidasSeedPass123!";

const STARTER_MODELS = [
  "TinyLlama/TinyLlama-1.1B-Chat-v1.0",
  "Qwen/Qwen2.5-0.5B-Instruct",
  "Qwen/Qwen2.5-1.5B-Instruct",
  "Qwen/Qwen2.5-Coder-0.5B-Instruct",
  "Qwen/Qwen2.5-0.5B-Instruct-GGUF",
  "HuggingFaceTB/SmolLM2-135M-Instruct",
  "HuggingFaceTB/SmolLM2-360M-Instruct",
  "HuggingFaceTB/SmolLM2-1.7B-Instruct",
  "bartowski/SmolLM2-360M-Instruct-GGUF",
  "microsoft/Phi-3-mini-4k-instruct",
  "openai/whisper-tiny",
  "openai/whisper-base",
  "sentence-transformers/all-MiniLM-L6-v2",
  "Xenova/all-MiniLM-L6-v2",
  "BAAI/bge-small-en-v1.5",
  "TaylorAI/bge-micro-v2",
  "distilbert/distilbert-base-uncased",
  "google/flan-t5-small",
  "EleutherAI/pythia-70m",
  "google/vit-base-patch16-224",
];

async function getToken() {
  let r = await fetch(BASE_URL + "/api/auth/login", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: SEED_USER, password: SEED_PASS }),
  });
  if (r.ok) return (await r.json()).token;
  r = await fetch(BASE_URL + "/api/auth/signup", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: SEED_USER, email: SEED_EMAIL, password: SEED_PASS }),
  });
  const d = await r.json();
  if (!r.ok) throw new Error("Seed auth failed: " + JSON.stringify(d));
  return d.token;
}

async function main() {
  const token = await getToken();
  let okCount = 0;
  for (const repo of STARTER_MODELS) {
    const r = await fetch(BASE_URL + "/api/models/import-hf", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
      body: JSON.stringify({ hf_repo: repo }),
    });
    const d = await r.json();
    if (r.ok) { okCount++; console.log("  [OK] " + repo + " (" + d.file_count + " files)"); }
    else console.log("  [FAIL] " + repo + " -> " + d.error);
  }
  console.log("Seeded " + okCount + "/" + STARTER_MODELS.length + " models.");
}

main().catch(e => { console.error(e); process.exit(1); });
