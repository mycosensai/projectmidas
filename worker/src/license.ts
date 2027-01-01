// Strict No-Piracy License Gate & Content Policy Engine for Midas Mesh
// Only openly licensed, redistributable AI models are permitted.

export interface LicenseRule {
  spdx: string;
  label: string;
  aliases: string[];
  redistributable: true;
  notes: string;
}

export const ALLOWED_LICENSES: LicenseRule[] = [
  { spdx: "Apache-2.0", label: "Apache 2.0", aliases: ["apache-2.0", "apache 2.0", "apache2", "apache-2", "apache"], redistributable: true, notes: "Permissive OSI license with patent grant." },
  { spdx: "MIT", label: "MIT License", aliases: ["mit", "mit license"], redistributable: true, notes: "Permissive OSI license." },
  { spdx: "BSD-2-Clause", label: "BSD 2-Clause", aliases: ["bsd-2-clause", "bsd2"], redistributable: true, notes: "Permissive BSD license." },
  { spdx: "BSD-3-Clause", label: "BSD 3-Clause", aliases: ["bsd-3-clause", "bsd3", "bsd"], redistributable: true, notes: "Permissive BSD license." },
  { spdx: "CC-BY-4.0", label: "CC BY 4.0", aliases: ["cc-by-4.0", "cc-by", "cc-by-3.0"], redistributable: true, notes: "Attribution required, redistribution permitted." },
  { spdx: "CC-BY-SA-4.0", label: "CC BY-SA 4.0", aliases: ["cc-by-sa-4.0", "cc-by-sa"], redistributable: true, notes: "Attribution + ShareAlike, redistribution permitted." },
  { spdx: "CC0-1.0", label: "CC0 1.0 Public Domain", aliases: ["cc0-1.0", "cc0", "public-domain"], redistributable: true, notes: "Public domain dedication." },
  { spdx: "Unlicense", label: "The Unlicense", aliases: ["unlicense"], redistributable: true, notes: "Public domain dedication." },
  { spdx: "ISC", label: "ISC License", aliases: ["isc"], redistributable: true, notes: "Permissive OSI license." },
  { spdx: "MPL-2.0", label: "Mozilla Public License 2.0", aliases: ["mpl-2.0", "mpl2"], redistributable: true, notes: "Weak copyleft, redistribution permitted." },
  { spdx: "OpenRAIL", label: "OpenRAIL / RAIL-M", aliases: ["openrail", "openrail++", "openrail-m", "creativeml-openrail-m", "bigscience-bloom-rail-1.0", "bigcode-openrail-m"], redistributable: true, notes: "Responsible AI License permitting redistribution." },
  { spdx: "Llama-3-Community", label: "Llama 3 Community License", aliases: ["llama3", "llama3.1", "llama3.2", "llama3.3", "llama-3", "llama-3.1", "llama-3.2", "llama-3.3", "llama3-community"], redistributable: true, notes: "Permits redistribution under Meta Llama Community License terms." },
  { spdx: "Gemma", label: "Gemma Terms of Use", aliases: ["gemma", "gemma-terms"], redistributable: true, notes: "Permits redistribution under Google Gemma terms." },
  { spdx: "Qwen", label: "Qwen License", aliases: ["qwen", "qwen-research", "tongyi-qianwen"], redistributable: true, notes: "Permits redistribution under Qwen license." },
  { spdx: "DeepSeek", label: "DeepSeek Model License", aliases: ["deepseek", "deepseek-license"], redistributable: true, notes: "Permits redistribution under DeepSeek model license." },
  { spdx: "CDLA-Permissive-2.0", label: "CDLA Permissive 2.0", aliases: ["cdla-permissive-2.0", "cdla-sharing-1.0"], redistributable: true, notes: "Community Data License Agreement." },
];

const FORBIDDEN_LICENSE_PATTERNS = [
  /proprietary/i,
  /closed/i,
  /all[-\s_]?rights[-\s_]?reserved/i,
  /no[-\s_]?redist/i,
  /non[-\s_]?redist/i,
  /private/i,
  /gated/i,
  /leaked/i,
  /pirat/i,
  /warez/i,
  /copyright[-\s_]?only/i,
  /unknown/i,
];

export const ALLOWED_MODEL_EXTENSIONS = new Set([
  ".safetensors", ".gguf", ".onnx", ".onnx_data", ".bin", ".pt", ".pth", ".ckpt",
  ".mlmodel", ".tflite", ".pb", ".h5", ".keras", ".msgpack", ".ot",
  ".json", ".txt", ".md", ".model", ".tiktoken", ".vocab", ".merges", ".spm",
  ".py", ".yaml", ".yml", ".parquet", ".arrow", ".bpe", ".jinja", ".gitattributes",
]);

export const BLOCKED_EXTENSIONS = new Set([
  ".mp4", ".mkv", ".avi", ".mov", ".wmv", ".flv", ".webm", ".m4v",
  ".mp3", ".flac", ".wav", ".aac", ".ogg", ".m4a",
  ".exe", ".msi", ".dmg", ".iso", ".img", ".apk", ".ipa", ".deb", ".rpm",
  ".rar", ".7z", ".epub", ".mobi", ".pdf", ".cbr", ".cbz", ".srt", ".sub",
]);

export function validateLicense(raw: string | undefined | null): { ok: true; spdx: string; label: string } | { ok: false; error: string } {
  const input = (raw || "").trim();
  if (!input) {
    return { ok: false, error: "License is mandatory. Only openly licensed, redistributable AI models are accepted." };
  }
  for (const pat of FORBIDDEN_LICENSE_PATTERNS) {
    if (pat.test(input)) {
      return { ok: false, error: `License "${input}" is rejected: proprietary, gated, non-redistributable, or unknown licenses are not allowed on Midas Mesh.` };
    }
  }
  const norm = input.toLowerCase().replace(/^license:/, "").trim();
  for (const rule of ALLOWED_LICENSES) {
    if (rule.spdx.toLowerCase() === norm || rule.aliases.includes(norm)) {
      return { ok: true, spdx: rule.spdx, label: rule.label };
    }
  }
  return {
    ok: false,
    error: `License "${input}" is not on the verified redistributable AI license allowlist. Supported: ${ALLOWED_LICENSES.map(l => l.spdx).join(", ")}.`,
  };
}

export function validateFilePaths(paths: string[]): { ok: true } | { ok: false; error: string } {
  if (!paths.length) {
    return { ok: false, error: "At least one AI model file is required." };
  }
  let hasModelArtifact = false;
  const weightExts = new Set([".safetensors", ".gguf", ".onnx", ".bin", ".pt", ".pth", ".ckpt", ".mlmodel", ".tflite", ".pb", ".h5", ".keras", ".msgpack", ".parquet", ".model"]);

  for (const p of paths) {
    const clean = p.trim();
    if (!clean || clean.includes("..") || clean.startsWith("/")) {
      return { ok: false, error: `Invalid file path: "${p}".` };
    }
    const base = clean.split("/").pop() || clean;
    const dot = base.lastIndexOf(".");
    const ext = dot >= 0 ? base.slice(dot).toLowerCase() : "";
    if (ext && BLOCKED_EXTENSIONS.has(ext)) {
      return { ok: false, error: `Blocked file type "${ext}" in "${clean}". Midas Mesh only hosts AI model weights and metadata (no media, executables, archives, or copyrighted content).` };
    }
    if (ext && !ALLOWED_MODEL_EXTENSIONS.has(ext)) {
      return { ok: false, error: `Unsupported file extension "${ext}" in "${clean}". Only AI model weights, tokenizers, and config files are permitted.` };
    }
    if (weightExts.has(ext)) hasModelArtifact = true;
  }

  if (!hasModelArtifact) {
    return { ok: false, error: "Submission must include at least one AI model artifact (.safetensors, .gguf, .onnx, .bin, .pt, .tflite, etc.)." };
  }
  return { ok: true };
}

export interface HfValidationResult {
  ok: true;
  repoId: string;
  licenseRaw: string;
  licenseSpdx: string;
  licenseLabel: string;
  task: string;
  architecture: string;
  tags: string[];
  files: { path: string; size: number; sha256: string }[];
  downloads: number;
  likes: number;
}

export async function validateHuggingFaceRepo(
  repoId: string,
  declaredLicense?: string,
): Promise<HfValidationResult | { ok: false; error: string }> {
  const cleanRepo = repoId.trim().replace(/^https?:\/\/huggingface\.co\//i, "").replace(/\/+$/, "");
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(cleanRepo)) {
    return { ok: false, error: "Invalid Hugging Face repo ID. Expected format: owner/model-name" };
  }

  const metaRes = await fetch(`https://huggingface.co/api/models/${cleanRepo}`, {
    headers: { "User-Agent": "MidasMesh/1.0 (+https://midas-mesh.ratchetkrewelabs.workers.dev)" },
  });
  if (!metaRes.ok) {
    return { ok: false, error: `Hugging Face repo "${cleanRepo}" not found or inaccessible (HTTP ${metaRes.status}). Private and unavailable repos are rejected.` };
  }
  const meta = await metaRes.json() as any;

  if (meta.private) {
    return { ok: false, error: `Repo "${cleanRepo}" is private and cannot be listed.` };
  }
  if (meta.gated && meta.gated !== false) {
    return { ok: false, error: `Repo "${cleanRepo}" is gated (${String(meta.gated)}). Midas Mesh strictly rejects gated or access-controlled models.` };
  }

  const tags: string[] = Array.isArray(meta.tags) ? meta.tags : [];
  const licenseTag = tags.find((t: string) => t.startsWith("license:"));
  const cardLicense = meta.cardData?.license;
  const repoLicenseRaw = (typeof cardLicense === "string" ? cardLicense : Array.isArray(cardLicense) ? cardLicense[0] : "") ||
    (licenseTag ? licenseTag.slice("license:".length) : "");

  if (!repoLicenseRaw) {
    return { ok: false, error: `Repo "${cleanRepo}" does not declare an open license on Hugging Face. Unlicensed models are rejected.` };
  }

  const repoLicCheck = validateLicense(repoLicenseRaw);
  if (!repoLicCheck.ok) {
    return { ok: false, error: `Hugging Face repo "${cleanRepo}" license check failed: ${repoLicCheck.error}` };
  }

  if (declaredLicense) {
    const userLicCheck = validateLicense(declaredLicense);
    if (!userLicCheck.ok) return userLicCheck;
    if (userLicCheck.spdx !== repoLicCheck.spdx) {
      return { ok: false, error: `Declared license (${userLicCheck.spdx}) does not match Hugging Face repo license (${repoLicCheck.spdx}).` };
    }
  }

  // Fetch file tree with LFS sha256 metadata
  const treeRes = await fetch(`https://huggingface.co/api/models/${cleanRepo}/tree/main?recursive=true`, {
    headers: { "User-Agent": "MidasMesh/1.0" },
  });
  const files: { path: string; size: number; sha256: string }[] = [];
  if (treeRes.ok) {
    const entries = await treeRes.json() as any[];
    for (const e of entries) {
      if (e.type !== "file") continue;
      if (e.path.startsWith(".")) continue;
      const base = e.path.split("/").pop() || "";
      const dot = base.lastIndexOf(".");
      const ext = dot >= 0 ? base.slice(dot).toLowerCase() : "";
      if (ext && !ALLOWED_MODEL_EXTENSIONS.has(ext)) continue;
      files.push({
        path: e.path,
        size: Number(e.lfs?.size ?? e.size ?? 0),
        sha256: String(e.lfs?.oid ?? e.oid ?? ""),
      });
    }
  }

  const pathCheck = validateFilePaths(files.map(f => f.path));
  if (!pathCheck.ok) {
    return { ok: false, error: `Repo "${cleanRepo}" file policy check failed: ${pathCheck.error}` };
  }

  const task = meta.pipeline_tag || "text-generation";
  const arch = (meta.config?.architectures && meta.config.architectures[0]) ||
    meta.config?.model_type ||
    (tags.includes("gguf") ? "GGUF" : "Transformer");

  return {
    ok: true,
    repoId: cleanRepo,
    licenseRaw: repoLicenseRaw,
    licenseSpdx: repoLicCheck.spdx,
    licenseLabel: repoLicCheck.label,
    task,
    architecture: arch,
    tags,
    files,
    downloads: Number(meta.downloads || 0),
    likes: Number(meta.likes || 0),
  };
}
