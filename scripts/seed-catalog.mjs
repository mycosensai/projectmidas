#!/usr/bin/env node
// Seeds 20 openly licensed AI models into a running Midas Mesh instance (local or deployed)
// Pulls real file lists & LFS SHA-256 hashes from Hugging Face API when reachable,
// and generates BEP 3/52 hybrid .torrent files with BEP 19 HF web seeds.

const BASE_URL = (process.env.MIDAS_URL || "http://127.0.0.1:8787").replace(/\/+$/, "");

const STARTER_MODELS = [
  { hf_repo: "TinyLlama/TinyLlama-1.1B-Chat-v1.0", param_count: "1.1B", quantization: "BF16", task: "text-generation", architecture: "LlamaForCausalLM", license: "Apache-2.0" },
  { hf_repo: "Qwen/Qwen2.5-0.5B-Instruct", param_count: "0.5B", quantization: "BF16", task: "text-generation", architecture: "Qwen2ForCausalLM", license: "Apache-2.0" },
  { hf_repo: "Qwen/Qwen2.5-1.5B-Instruct", param_count: "1.5B", quantization: "BF16", task: "text-generation", architecture: "Qwen2ForCausalLM", license: "Apache-2.0" },
  { hf_repo: "Qwen/Qwen2.5-Coder-0.5B-Instruct", param_count: "0.5B", quantization: "BF16", task: "text-generation", architecture: "Qwen2ForCausalLM", license: "Apache-2.0" },
  { hf_repo: "Qwen/Qwen2.5-0.5B-Instruct-GGUF", param_count: "0.5B", quantization: "GGUF", task: "text-generation", architecture: "Qwen2-GGUF", license: "Apache-2.0" },
  { hf_repo: "HuggingFaceTB/SmolLM2-135M-Instruct", param_count: "135M", quantization: "BF16", task: "text-generation", architecture: "LlamaForCausalLM", license: "Apache-2.0" },
  { hf_repo: "HuggingFaceTB/SmolLM2-360M-Instruct", param_count: "360M", quantization: "BF16", task: "text-generation", architecture: "LlamaForCausalLM", license: "Apache-2.0" },
  { hf_repo: "HuggingFaceTB/SmolLM2-1.7B-Instruct", param_count: "1.7B", quantization: "BF16", task: "text-generation", architecture: "LlamaForCausalLM", license: "Apache-2.0" },
  { hf_repo: "bartowski/SmolLM2-360M-Instruct-GGUF", param_count: "360M", quantization: "GGUF", task: "text-generation", architecture: "Llama-GGUF", license: "Apache-2.0" },
  { hf_repo: "microsoft/Phi-3-mini-4k-instruct", param_count: "3.8B", quantization: "BF16", task: "text-generation", architecture: "Phi3ForCausalLM", license: "MIT" },
  { hf_repo: "openai/whisper-tiny", param_count: "39M", quantization: "FP32", task: "automatic-speech-recognition", architecture: "WhisperForConditionalGeneration", license: "MIT" },
  { hf_repo: "openai/whisper-base", param_count: "74M", quantization: "FP32", task: "automatic-speech-recognition", architecture: "WhisperForConditionalGeneration", license: "MIT" },
  { hf_repo: "sentence-transformers/all-MiniLM-L6-v2", param_count: "22M", quantization: "FP32", task: "feature-extraction", architecture: "BertModel", license: "Apache-2.0" },
  { hf_repo: "Xenova/all-MiniLM-L6-v2", param_count: "22M", quantization: "ONNX", task: "feature-extraction", architecture: "Bert-ONNX", license: "Apache-2.0" },
  { hf_repo: "BAAI/bge-small-en-v1.5", param_count: "33M", quantization: "FP32", task: "feature-extraction", architecture: "BertModel", license: "MIT" },
  { hf_repo: "TaylorAI/bge-micro-v2", param_count: "17M", quantization: "FP32", task: "feature-extraction", architecture: "BertModel", license: "MIT" },
  { hf_repo: "distilbert/distilbert-base-uncased", param_count: "66M", quantization: "FP32", task: "fill-mask", architecture: "DistilBertForMaskedLM", license: "Apache-2.0" },
  { hf_repo: "google/flan-t5-small", param_count: "80M", quantization: "FP32", task: "text2text-generation", architecture: "T5ForConditionalGeneration", license: "Apache-2.0" },
  { hf_repo: "EleutherAI/pythia-70m", param_count: "70M", quantization: "FP16", task: "text-generation", architecture: "GPTNeoXForCausalLM", license: "Apache-2.0" },
  { hf_repo: "google/vit-base-patch16-224", param_count: "86M", quantization: "FP32", task: "image-classification", architecture: "ViTForImageClassification", license: "Apache-2.0" },
];

async function seedOne(m) {
  // Prefer live HF import endpoint so license + real LFS SHA-256 hashes are validated live
  const res = await fetch(BASE_URL + "/api/models/import-hf", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      hf_repo: m.hf_repo,
      param_count: m.param_count,
      quantization: m.quantization,
    }),
  });
  const data = await res.json();
  if (res.ok) {
    return { ok: true, repo: m.hf_repo, infohash: data.infohash_v1, files: data.file_count, bytes: data.total_size_bytes };
  }
  return { ok: false, repo: m.hf_repo, error: data.error };
}

async function main() {
  console.log("Seeding " + STARTER_MODELS.length + " open AI models into " + BASE_URL + "...");
  let okCount = 0;
  for (const m of STARTER_MODELS) {
    const r = await seedOne(m);
    if (r.ok) {
      okCount++;
      console.log("  [OK] " + r.repo + " | " + r.files + " files | " + (r.bytes / (1024 * 1024)).toFixed(1) + " MB | ih=" + r.infohash.slice(0, 12));
    } else {
      console.log("  [FAIL] " + r.repo + " -> " + r.error);
    }
  }
  console.log("Seeded " + okCount + "/" + STARTER_MODELS.length + " models.");
  if (okCount < 18) process.exit(1);
}

main().catch(e => { console.error(e); process.exit(1); });
