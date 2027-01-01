// Midas Mesh Cloudflare Worker:
// - TPB-style Open AI Model Torrent Index & Companion App Backend
// - D1 catalog, R2 .torrent storage, Durable Object HTTP/WebSocket BitTorrent tracker
// - Strict no-piracy license gate, HF license verification, file-type allowlist, hash blocklist
import { TrackerSwarm } from "./tracker";
import { ALLOWED_LICENSES, validateLicense, validateFilePaths, validateHuggingFaceRepo } from "./license";
import { buildHybridTorrent, parseTorrentInfo } from "./torrent";
import { renderAppHtml } from "./ui";

export { TrackerSwarm };

export interface Env {
  DB: D1Database;
  TORRENTS: R2Bucket;
  TRACKER: DurableObjectNamespace;
  APP_NAME: string;
  APP_VERSION: string;
}

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS },
  });
}

function getTrackerStub(env: Env): DurableObjectStub {
  const id = env.TRACKER.idFromName("global-swarm-v1");
  return env.TRACKER.get(id);
}

function defaultTrackers(origin: string): string[] {
  const wsOrigin = origin.replace(/^https:/, "wss:").replace(/^http:/, "ws:");
  return [
    origin + "/announce",
    wsOrigin + "/ws",
    "wss://tracker.openwebtorrent.com",
    "wss://tracker.btorrent.xyz",
  ];
}

function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9/._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120);
}

function bytesFromBase64(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function inferParamCount(repoId: string): string {
  const m = repoId.match(/(\d+(?:\.\d+)?[bBmM])/);
  return m ? m[1].toUpperCase() : "Compact";
}

export default {
  async fetch(request: Request, env: Env, _ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (path === "/announce" || path === "/scrape" || path === "/ws") {
      return getTrackerStub(env).fetch(request);
    }

    if (path === "/api/health") {
      return json({
        ok: true,
        name: env.APP_NAME || "Midas Mesh",
        version: env.APP_VERSION || "1.0.0",
        tracker: {
          http: url.origin + "/announce",
          scrape: url.origin + "/scrape",
          ws: url.origin.replace(/^https:/, "wss:").replace(/^http:/, "ws:") + "/ws",
        },
        policy: "open-ai-models-only-no-piracy",
      });
    }

    if (path === "/api/licenses") {
      return json({ licenses: ALLOWED_LICENSES });
    }

    if (path === "/api/stats") {
      const row = await env.DB.prepare(
        "SELECT COUNT(*) as totalModels, COALESCE(SUM(total_size_bytes),0) as totalBytes, COALESCE(SUM(seeders),0) as dbSeeders, COALESCE(SUM(leechers),0) as dbLeechers, COALESCE(SUM(downloads),0) as totalDownloads FROM models WHERE status = 'active'"
      ).first<any>();
      let liveSwarms: Record<string, { complete: number; incomplete: number; downloaded: number }> = {};
      try {
        const trRes = await getTrackerStub(env).fetch("https://tracker.internal/stats");
        if (trRes.ok) liveSwarms = ((await trRes.json()) as any).swarms || {};
      } catch {}
      let liveSeeders = 0;
      let liveLeechers = 0;
      for (const s of Object.values(liveSwarms)) {
        liveSeeders += s.complete;
        liveLeechers += s.incomplete;
      }
      return json({
        totalModels: Number(row?.totalModels || 0),
        totalBytes: Number(row?.totalBytes || 0),
        seeders: Math.max(Number(row?.dbSeeders || 0), liveSeeders),
        leechers: Math.max(Number(row?.dbLeechers || 0), liveLeechers),
        liveTrackerPeers: liveSeeders + liveLeechers,
        activeSwarms: Object.keys(liveSwarms).length,
        totalDownloads: Number(row?.totalDownloads || 0),
        trackerHttp: url.origin + "/announce",
        trackerWs: url.origin.replace(/^https:/, "wss:").replace(/^http:/, "ws:") + "/ws",
      });
    }

    if (path === "/api/models" && request.method === "GET") {
      const q = (url.searchParams.get("q") || "").trim();
      const arch = (url.searchParams.get("architecture") || "").trim();
      const task = (url.searchParams.get("task") || "").trim();
      const quant = (url.searchParams.get("quantization") || "").trim();
      const license = (url.searchParams.get("license") || "").trim();
      const maxSize = Number(url.searchParams.get("maxSize") || 0);
      const minSize = Number(url.searchParams.get("minSize") || 0);
      const sort = (url.searchParams.get("sort") || "seeders").toLowerCase();
      const limit = Math.min(Math.max(Number(url.searchParams.get("limit") || 50), 1), 100);
      const offset = Math.max(Number(url.searchParams.get("offset") || 0), 0);

      const where: string[] = ["status = 'active'"];
      const binds: unknown[] = [];
      if (q) {
        where.push("(name LIKE ? OR slug LIKE ? OR author LIKE ? OR description LIKE ? OR architecture LIKE ? OR task LIKE ?)");
        const like = "%" + q + "%";
        binds.push(like, like, like, like, like, like);
      }
      if (arch) { where.push("LOWER(architecture) LIKE LOWER(?)"); binds.push("%" + arch + "%"); }
      if (task) { where.push("LOWER(task) = LOWER(?)"); binds.push(task); }
      if (quant) { where.push("LOWER(quantization) LIKE LOWER(?)"); binds.push("%" + quant + "%"); }
      if (license) { where.push("LOWER(license_spdx) = LOWER(?)"); binds.push(license); }
      if (minSize > 0) { where.push("total_size_bytes >= ?"); binds.push(minSize); }
      if (maxSize > 0) { where.push("total_size_bytes <= ?"); binds.push(maxSize); }

      const orderMap: Record<string, string> = {
        seeders: "seeders DESC, downloads DESC",
        leechers: "leechers DESC, seeders DESC",
        downloads: "downloads DESC, seeders DESC",
        newest: "created_at DESC, id DESC",
        size: "total_size_bytes ASC",
        size_desc: "total_size_bytes DESC",
        rating: "(CASE WHEN rating_count > 0 THEN CAST(rating_sum AS REAL)/rating_count ELSE 0 END) DESC, seeders DESC",
      };
      const orderBy = orderMap[sort] || orderMap.seeders;
      const sql = "SELECT id, slug, name, author, description, architecture, param_count, quantization, task, license, license_spdx, source_url, hf_repo, infohash_v1, infohash_v2, magnet_uri, total_size_bytes, piece_length, file_count, web_seeds_json, seeders, leechers, downloads, rating_sum, rating_count, verified_license, piece_verified, created_at FROM models WHERE " + where.join(" AND ") + " ORDER BY " + orderBy + " LIMIT ? OFFSET ?";
      const { results } = await env.DB.prepare(sql).bind(...binds, limit, offset).all();

      let liveSwarms: Record<string, { complete: number; incomplete: number }> = {};
      try {
        const trRes = await getTrackerStub(env).fetch("https://tracker.internal/stats");
        if (trRes.ok) liveSwarms = ((await trRes.json()) as any).swarms || {};
      } catch {}

      const models = (results || []).map((m: any) => {
        const live = liveSwarms[String(m.infohash_v1 || "").toLowerCase()];
        return {
          ...m,
          web_seeds: JSON.parse(m.web_seeds_json || "[]"),
          live_seeders: live ? live.complete : 0,
          live_leechers: live ? live.incomplete : 0,
          seeders: Math.max(Number(m.seeders || 0), live ? live.complete : 0),
          leechers: Math.max(Number(m.leechers || 0), live ? live.incomplete : 0),
          avg_rating: m.rating_count > 0 ? Number((m.rating_sum / m.rating_count).toFixed(2)) : 0,
        };
      });
      return json({ models, count: models.length, limit, offset });
    }

    if (path === "/api/models/import-hf" && request.method === "POST") {
      const body = await request.json().catch(() => null) as any;
      if (!body || !body.hf_repo) return json({ error: "hf_repo is required" }, 400);
      const hf = await validateHuggingFaceRepo(String(body.hf_repo), body.license ? String(body.license) : undefined);
      if (!hf.ok) return json({ error: hf.error, rejectedBy: "no-piracy-license-gate" }, 403);

      for (const f of hf.files) {
        if (!f.sha256) continue;
        const blocked = await env.DB.prepare("SELECT reason FROM hash_blocklist WHERE hash_value = ?").bind(f.sha256.toLowerCase()).first<any>();
        if (blocked) return json({ error: "File matched hash blocklist: " + blocked.reason, rejectedBy: "hash-blocklist" }, 403);
      }

      const [author, repoName] = hf.repoId.split("/");
      const slug = slugify(body.slug || hf.repoId);
      const name = String(body.name || repoName);
      const webSeeds = ["https://huggingface.co/" + hf.repoId + "/resolve/main/"];
      const trackers = defaultTrackers(url.origin);
      const built = await buildHybridTorrent({
        name, files: hf.files, trackers, webSeeds, license: hf.licenseSpdx, sourceUrl: "https://huggingface.co/" + hf.repoId,
      });

      const ihBlocked = await env.DB.prepare("SELECT reason FROM hash_blocklist WHERE hash_value IN (?, ?)").bind(built.infohashV1, built.infohashV2).first<any>();
      if (ihBlocked) return json({ error: "Torrent infohash matched blocklist: " + ihBlocked.reason, rejectedBy: "hash-blocklist" }, 403);

      await env.TORRENTS.put(slug + ".torrent", built.torrentBytes, { httpMetadata: { contentType: "application/x-bittorrent" } });

      const quant = String(body.quantization || (hf.tags.includes("gguf") ? "GGUF" : hf.tags.includes("onnx") ? "ONNX" : "FP16"));
      const paramCount = String(body.param_count || inferParamCount(hf.repoId));
      const description = String(body.description || ("Open-weight " + hf.architecture + " model (" + hf.licenseSpdx + ") mirrored from Hugging Face with BEP 19 web seeds."));
      const modelCard = String(body.model_card || ("# " + name + "\n\nSource: https://huggingface.co/" + hf.repoId + "\nLicense: " + hf.licenseSpdx));

      await env.DB.prepare(
        "INSERT INTO models (slug, name, author, description, architecture, param_count, quantization, task, license, license_spdx, source_url, hf_repo, infohash_v1, infohash_v2, magnet_uri, total_size_bytes, piece_length, file_count, manifest_json, model_card, web_seeds_json, seeders, leechers, downloads, verified_license, piece_verified, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, 0, 1, 0, 'active') ON CONFLICT(slug) DO UPDATE SET infohash_v1=excluded.infohash_v1, infohash_v2=excluded.infohash_v2, magnet_uri=excluded.magnet_uri, total_size_bytes=excluded.total_size_bytes, file_count=excluded.file_count, manifest_json=excluded.manifest_json, web_seeds_json=excluded.web_seeds_json, updated_at=datetime('now')"
      ).bind(
        slug, name, author, description, hf.architecture, paramCount, quant, hf.task,
        hf.licenseLabel, hf.licenseSpdx, "https://huggingface.co/" + hf.repoId, hf.repoId,
        built.infohashV1, built.infohashV2, built.magnetUri,
        built.totalSize, built.pieceLength, hf.files.length,
        JSON.stringify(hf.files), modelCard, JSON.stringify(webSeeds)
      ).run();

      return json({
        ok: true, slug, name, license_spdx: hf.licenseSpdx,
        infohash_v1: built.infohashV1, infohash_v2: built.infohashV2,
        magnet_uri: built.magnetUri,
        torrent_url: url.origin + "/api/models/" + encodeURIComponent(slug) + "/torrent",
        file_count: hf.files.length, total_size_bytes: built.totalSize,
      }, 201);
    }

    if (path === "/api/models" && request.method === "POST") {
      const body = await request.json().catch(() => null) as any;
      if (!body) return json({ error: "Invalid JSON body" }, 400);

      const licCheck = validateLicense(body.license);
      if (!licCheck.ok) return json({ error: licCheck.error, rejectedBy: "no-piracy-license-gate" }, 403);

      if (body.hf_repo && !body.skip_hf_fetch) {
        const hfCheck = await validateHuggingFaceRepo(String(body.hf_repo), licCheck.spdx);
        if (!hfCheck.ok) return json({ error: hfCheck.error, rejectedBy: "no-piracy-hf-verification" }, 403);
      }

      let files: { path: string; size: number; sha256: string }[] = Array.isArray(body.files) ? body.files : [];
      let torrentBytes: Uint8Array | null = null;
      let infohashV1 = String(body.infohash_v1 || "").toLowerCase();
      let infohashV2 = String(body.infohash_v2 || "").toLowerCase();
      let pieceLength = Number(body.piece_length || 262144);
      let totalSize = Number(body.total_size_bytes || 0);
      let webSeeds: string[] = Array.isArray(body.web_seeds) ? body.web_seeds : [];
      let pieceVerified = body.piece_verified ? 1 : 0;

      if (body.torrent_base64) {
        torrentBytes = bytesFromBase64(String(body.torrent_base64));
        const parsed = await parseTorrentInfo(torrentBytes);
        infohashV1 = parsed.infohashV1;
        infohashV2 = parsed.infohashV2;
        pieceLength = parsed.pieceLength;
        totalSize = parsed.totalSize;
        if (!files.length) files = parsed.files.map(f => ({ path: f.path, size: f.size, sha256: "" }));
        if (!webSeeds.length && parsed.webSeeds.length) webSeeds = parsed.webSeeds;
        pieceVerified = 1;
      }

      const pathCheck = validateFilePaths(files.map(f => f.path));
      if (!pathCheck.ok) return json({ error: pathCheck.error, rejectedBy: "content-type-gate" }, 403);

      const slug = slugify(body.slug || ((body.author || "community") + "/" + (body.name || "model")));
      const name = String(body.name || slug);
      const author = String(body.author || slug.split("/")[0] || "community");
      const trackers = defaultTrackers(url.origin);

      if (!torrentBytes) {
        const built = await buildHybridTorrent({
          name, files, trackers, webSeeds, license: licCheck.spdx, sourceUrl: String(body.source_url || ""),
        });
        torrentBytes = built.torrentBytes;
        infohashV1 = built.infohashV1;
        infohashV2 = built.infohashV2;
        pieceLength = built.pieceLength;
        totalSize = built.totalSize;
      }

      const hashesToCheck = [infohashV1, infohashV2, ...files.map(f => (f.sha256 || "").toLowerCase())].filter(Boolean);
      for (const h of hashesToCheck) {
        const blocked = await env.DB.prepare("SELECT reason FROM hash_blocklist WHERE hash_value = ?").bind(h).first<any>();
        if (blocked) return json({ error: "Blocked hash detected: " + blocked.reason, rejectedBy: "hash-blocklist" }, 403);
      }

      const magnetUri = String(body.magnet_uri || ("magnet:?xt=urn:btih:" + infohashV1 + (infohashV2 ? "&xt=urn:btmh:1220" + infohashV2 : "") + "&dn=" + encodeURIComponent(name) + trackers.map(t => "&tr=" + encodeURIComponent(t)).join("") + webSeeds.map(w => "&ws=" + encodeURIComponent(w)).join("")));

      await env.TORRENTS.put(slug + ".torrent", torrentBytes, { httpMetadata: { contentType: "application/x-bittorrent" } });

      await env.DB.prepare(
        "INSERT INTO models (slug, name, author, description, architecture, param_count, quantization, task, license, license_spdx, source_url, hf_repo, infohash_v1, infohash_v2, magnet_uri, total_size_bytes, piece_length, file_count, manifest_json, model_card, web_seeds_json, seeders, leechers, downloads, verified_license, piece_verified, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 'active') ON CONFLICT(slug) DO UPDATE SET name=excluded.name, description=excluded.description, infohash_v1=excluded.infohash_v1, infohash_v2=excluded.infohash_v2, magnet_uri=excluded.magnet_uri, total_size_bytes=excluded.total_size_bytes, piece_length=excluded.piece_length, file_count=excluded.file_count, manifest_json=excluded.manifest_json, web_seeds_json=excluded.web_seeds_json, piece_verified=excluded.piece_verified, updated_at=datetime('now')"
      ).bind(
        slug, name, author, String(body.description || ""), String(body.architecture || "Transformer"),
        String(body.param_count || "Unknown"), String(body.quantization || "FP16"), String(body.task || "text-generation"),
        licCheck.label, licCheck.spdx, String(body.source_url || ""), String(body.hf_repo || ""),
        infohashV1, infohashV2, magnetUri, totalSize, pieceLength, files.length,
        JSON.stringify(files), String(body.model_card || ""), JSON.stringify(webSeeds),
        Number(body.seeders ?? 1), Number(body.leechers ?? 0), Number(body.downloads ?? 0), pieceVerified
      ).run();

      return json({
        ok: true, slug, infohash_v1: infohashV1, infohash_v2: infohashV2, magnet_uri: magnetUri,
        torrent_url: url.origin + "/api/models/" + encodeURIComponent(slug) + "/torrent",
      }, 201);
    }

    const modelMatch = path.match(/^\/api\/models\/(.+?)(?:\/(torrent|comments|report|download))?$/);
    if (modelMatch) {
      const slug = decodeURIComponent(modelMatch[1]);
      const sub = modelMatch[2] || "";
      const model = await env.DB.prepare("SELECT * FROM models WHERE slug = ? AND status = 'active'").bind(slug).first<any>();
      if (!model) return json({ error: "Model not found" }, 404);

      if (sub === "torrent" && request.method === "GET") {
        const obj = await env.TORRENTS.get(slug + ".torrent");
        if (!obj) return json({ error: "Torrent file not found in R2" }, 404);
        const filename = slug.replace(/[^a-zA-Z0-9._-]+/g, "_") + ".torrent";
        return new Response(obj.body, {
          headers: { "Content-Type": "application/x-bittorrent", "Content-Disposition": "attachment; filename=\"" + filename + "\"", ...CORS_HEADERS },
        });
      }

      if (sub === "download" && request.method === "POST") {
        await env.DB.prepare("UPDATE models SET downloads = downloads + 1 WHERE id = ?").bind(model.id).run();
        return json({ ok: true, downloads: Number(model.downloads || 0) + 1 });
      }

      if (sub === "comments" && request.method === "POST") {
        const body = await request.json().catch(() => null) as any;
        if (!body || !String(body.body || "").trim()) return json({ error: "Comment body is required" }, 400);
        const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating || 5))));
        const author = String(body.author || "Anonymous").trim().slice(0, 64) || "Anonymous";
        const text = String(body.body).trim().slice(0, 2000);
        await env.DB.prepare("INSERT INTO comments (model_id, author, body, rating) VALUES (?, ?, ?, ?)").bind(model.id, author, text, rating).run();
        await env.DB.prepare("UPDATE models SET rating_sum = rating_sum + ?, rating_count = rating_count + 1 WHERE id = ?").bind(rating, model.id).run();
        return json({ ok: true, author, body: text, rating }, 201);
      }

      if (sub === "report" && request.method === "POST") {
        const body = await request.json().catch(() => null) as any;
        if (!body || !String(body.reason || "").trim()) return json({ error: "Report reason is required" }, 400);
        await env.DB.prepare("INSERT INTO reports (model_id, reason, details, reporter) VALUES (?, ?, ?, ?)")
          .bind(model.id, String(body.reason).trim().slice(0, 120), String(body.details || "").trim().slice(0, 2000), String(body.reporter || "Anonymous").trim().slice(0, 80)).run();
        return json({ ok: true, message: "Takedown/abuse report logged for review." }, 201);
      }

      if (!sub && request.method === "GET") {
        const { results: comments } = await env.DB.prepare("SELECT id, author, body, rating, created_at FROM comments WHERE model_id = ? ORDER BY created_at DESC LIMIT 50").bind(model.id).all();
        let live = { complete: 0, incomplete: 0, downloaded: 0 };
        try {
          const trRes = await getTrackerStub(env).fetch("https://tracker.internal/stats");
          if (trRes.ok) {
            const data = await trRes.json() as any;
            if (data.swarms && data.swarms[model.infohash_v1]) live = data.swarms[model.infohash_v1];
          }
        } catch {}
        return json({
          ...model,
          files: JSON.parse(model.manifest_json || "[]"),
          web_seeds: JSON.parse(model.web_seeds_json || "[]"),
          live_seeders: live.complete,
          live_leechers: live.incomplete,
          seeders: Math.max(Number(model.seeders || 0), live.complete),
          leechers: Math.max(Number(model.leechers || 0), live.incomplete),
          avg_rating: model.rating_count > 0 ? Number((model.rating_sum / model.rating_count).toFixed(2)) : 0,
          torrent_url: url.origin + "/api/models/" + encodeURIComponent(model.slug) + "/torrent",
          comments: comments || [],
        });
      }
    }

    if (request.method === "GET" && (path === "/" || path === "/index.html" || path.startsWith("/model/") || path === "/upload" || path === "/policy" || path === "/swarms")) {
      return new Response(renderAppHtml(url.origin), { headers: { "Content-Type": "text/html; charset=utf-8" } });
    }

    return json({ error: "Not found" }, 404);
  },
};