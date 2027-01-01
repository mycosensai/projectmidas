// Midas Mesh v1.1.0 Source Metadata & Optional License Helper
// License is optional so public community, distilled, and abliterated models can be shared
// whenever the uploader owns/hosts the file and passes the Swarm Security Audit.

export const KNOWN_LICENSES = [
  "Apache-2.0", "MIT", "BSD-2-Clause", "BSD-3-Clause", "CC-BY-4.0", "CC0-1.0",
  "OpenRAIL", "Llama-3-Community", "Gemma", "Qwen", "DeepSeek", "Community / Public",
];

export function normalizeOptionalLicense(raw?: string | null): { spdx: string; label: string } {
  const s = (raw || "").trim();
  if (!s) return { spdx: "Community", label: "Community / Public" };
  return { spdx: s.slice(0, 48), label: s.slice(0, 64) };
}

export interface HfMetadataResult {
  ok: true;
  repoId: string;
  licenseSpdx: string;
  licenseLabel: string;
  task: string;
  architecture: string;
  tags: string[];
  files: { path: string; size: number; sha256: string }[];
}

export async function fetchHuggingFaceMetadata(repoOrUrl: string): Promise<HfMetadataResult | { ok: false; error: string }> {
  const cleanRepo = repoOrUrl.trim()
    .replace(/^https?:\/\/(www\.)?huggingface\.co\//i, "")
    .replace(/\/(tree|blob|resolve)\/.*$/i, "")
    .replace(/\/+$/, "");
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(cleanRepo)) {
    return { ok: false, error: "Invalid Hugging Face repo ID" };
  }
  const metaRes = await fetch(`https://huggingface.co/api/models/${cleanRepo}`, {
    headers: { "User-Agent": "MidasMesh/1.1" },
  });
  if (!metaRes.ok) {
    return { ok: false, error: `Hugging Face repo "${cleanRepo}" returned HTTP ${metaRes.status}` };
  }
  const meta = await metaRes.json() as any;
  if (meta.private) return { ok: false, error: `Repo "${cleanRepo}" is private.` };

  const tags: string[] = Array.isArray(meta.tags) ? meta.tags : [];
  const licTag = tags.find(t => t.startsWith("license:"));
  const cardLic = typeof meta.cardData?.license === "string" ? meta.cardData.license : "";
  const rawLic = cardLic || (licTag ? licTag.slice("license:".length) : "");
  const lic = normalizeOptionalLicense(rawLic);

  const treeRes = await fetch(`https://huggingface.co/api/models/${cleanRepo}/tree/main?recursive=true`, {
    headers: { "User-Agent": "MidasMesh/1.1" },
  });
  const files: { path: string; size: number; sha256: string }[] = [];
  if (treeRes.ok) {
    const entries = await treeRes.json() as any[];
    for (const e of entries) {
      if (e.type !== "file" || e.path.startsWith(".")) continue;
      files.push({
        path: e.path,
        size: Number(e.lfs?.size ?? e.size ?? 0),
        sha256: String(e.lfs?.oid ?? e.oid ?? ""),
      });
    }
  }

  return {
    ok: true,
    repoId: cleanRepo,
    licenseSpdx: lic.spdx,
    licenseLabel: lic.label,
    task: meta.pipeline_tag || "text-generation",
    architecture: (meta.config?.architectures && meta.config.architectures[0]) || meta.config?.model_type || (tags.includes("gguf") ? "GGUF" : "Transformer"),
    tags,
    files,
  };
}
