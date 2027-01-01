// Midas Mesh Durable Object Tracker:
// - BEP 3 HTTP Announce (/announce) with compact & dict peer lists
// - BEP 48 HTTP Scrape (/scrape)
// - WebTorrent WebSocket Tracker (/ws) with WebRTC SDP offer/answer relay
import { bencode, bytesToHex, hexToBytes } from "./bencode";

interface HttpPeer {
  peerId: string;
  ip: string;
  port: number;
  left: number;
  uploaded: number;
  downloaded: number;
  lastSeen: number;
  userId?: number;
}

interface WsPeer {
  peerId: string;
  ws: WebSocket;
  left: number;
  lastSeen: number;
  userId?: number;
}

interface SwarmState {
  httpPeers: Map<string, HttpPeer>;
  wsPeers: Map<string, WsPeer>;
  completed: number;
}

const PEER_TTL_MS = 30 * 60 * 1000; // 30 minutes
const ANNOUNCE_INTERVAL = 120;

// Parse raw percent-encoded query param (info_hash / peer_id are arbitrary 20-byte binary strings)
function extractRawParamBytes(rawQuery: string, key: string): Uint8Array | null {
  const prefix = key + "=";
  for (const part of rawQuery.split("&")) {
    if (!part.startsWith(prefix)) continue;
    const val = part.slice(prefix.length);
    // If 40-char hex string was passed directly, accept it
    if (/^[0-9a-fA-F]{40}$/.test(val)) return hexToBytes(val);
    const bytes: number[] = [];
    for (let i = 0; i < val.length; i++) {
      if (val[i] === "%" && i + 2 < val.length) {
        bytes.push(parseInt(val.slice(i + 1, i + 3), 16));
        i += 2;
      } else if (val[i] === "+") {
        bytes.push(0x20);
      } else {
        bytes.push(val.charCodeAt(i) & 0xff);
      }
    }
    return new Uint8Array(bytes);
  }
  return null;
}

function ipv4ToBytes(ip: string): Uint8Array | null {
  const m = ip.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return null;
  const parts = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
  if (parts.some(p => p > 255)) return null;
  return new Uint8Array(parts);
}

export class TrackerSwarm {
  private swarms = new Map<string, SwarmState>();
  private wsToPeer = new Map<WebSocket, { peerId: string; infoHashes: Set<string> }>();
  private wsOwner = new Map<WebSocket, { userId: number; interval: number }>();
  private kickedUntil = new Map<number, number>();

  private isKicked(userId: number): boolean {
    const until = this.kickedUntil.get(userId) || 0;
    if (until > Date.now()) return true;
    if (until) this.kickedUntil.delete(userId);
    return false;
  }

  constructor(private state: DurableObjectState, private env: any) {}

  private getSwarm(infoHashHex: string): SwarmState {
    const key = infoHashHex.toLowerCase();
    let s = this.swarms.get(key);
    if (!s) {
      s = { httpPeers: new Map(), wsPeers: new Map(), completed: 0 };
      this.swarms.set(key, s);
    }
    this.prune(s);
    return s;
  }

  private prune(s: SwarmState): void {
    const now = Date.now();
    for (const [k, p] of s.httpPeers) {
      if (now - p.lastSeen > PEER_TTL_MS) s.httpPeers.delete(k);
    }
    for (const [k, p] of s.wsPeers) {
      if (now - p.lastSeen > PEER_TTL_MS || p.ws.readyState !== 1) s.wsPeers.delete(k);
    }
  }

  private counts(s: SwarmState): { complete: number; incomplete: number; downloaded: number } {
    this.prune(s);
    let complete = 0;
    let incomplete = 0;
    for (const p of s.httpPeers.values()) {
      if (p.left === 0) complete++; else incomplete++;
    }
    for (const p of s.wsPeers.values()) {
      if (p.left === 0) complete++; else incomplete++;
    }
    return { complete, incomplete, downloaded: s.completed };
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === "/admin/peers") {
      const torrents: any[] = [];
      for (const [ih, swarm] of this.swarms) {
        this.prune(swarm);
        const peers: any[] = [];
        for (const p of swarm.httpPeers.values()) peers.push({ type: "http", peerId: p.peerId, userId: p.userId || 0, ip: p.ip, port: p.port, seeder: p.left === 0, lastSeen: p.lastSeen });
        for (const p of swarm.wsPeers.values()) peers.push({ type: "websocket", peerId: p.peerId, userId: p.userId || 0, ip: "", port: 0, seeder: p.left === 0, lastSeen: p.lastSeen });
        if (peers.length) torrents.push({ infohash: ih, downloaded: swarm.completed, peers });
      }
      return Response.json({ torrents });
    }
    if (path === "/admin/kick") {
      const body = await request.json() as any;
      const userId = Number(body.userId);
      let kicked = 0;
      for (const swarm of this.swarms.values()) {
        for (const [k, p] of swarm.httpPeers) if (p.userId === userId) { swarm.httpPeers.delete(k); kicked++; }
        for (const [k, p] of swarm.wsPeers) if (p.userId === userId) { swarm.wsPeers.delete(k); kicked++; }
      }
      for (const [ws, owner] of this.wsOwner) {
        if (owner.userId === userId) {
          this.wsOwner.delete(ws);
          this.wsToPeer.delete(ws);
          try { ws.close(1008, "Disconnected by administrator"); } catch {}
        }
      }
      if (Number(body.cooldownMs) > 0) this.kickedUntil.set(userId, Date.now() + Number(body.cooldownMs));
      return Response.json({ ok: true, kicked });
    }
    if (path === "/admin/remove-torrent") {
      const body = await request.json() as any;
      const ih = String(body.infohash || "").toLowerCase();
      const swarm = this.swarms.get(ih);
      if (swarm) {
        for (const p of swarm.wsPeers.values()) {
          this.wsOwner.delete(p.ws);
          this.wsToPeer.delete(p.ws);
          try { p.ws.close(1008, "Torrent unavailable"); } catch {}
        }
        this.swarms.delete(ih);
      }
      return Response.json({ ok: true });
    }

    if (path === "/ws" || request.headers.get("Upgrade") === "websocket") {
      return this.handleWebSocket(request);
    }
    if (path === "/announce") {
      return this.handleAnnounce(request, url);
    }
    if (path === "/scrape") {
      return this.handleScrape(url);
    }
    if (path === "/stats") {
      const out: Record<string, { complete: number; incomplete: number; downloaded: number }> = {};
      for (const [ih, swarm] of this.swarms) {
        out[ih] = this.counts(swarm);
      }
      return Response.json({ swarms: out, swarmCount: this.swarms.size });
    }
    return new Response("Not Found", { status: 404 });
  }

  private handleAnnounce(request: Request, url: URL): Response {
    const userId = Number(request.headers.get("X-Midas-User") || 0);
    const announceInterval = Number(request.headers.get("X-Midas-Interval") || ANNOUNCE_INTERVAL);
    if (userId && this.isKicked(userId)) {
      return new Response(bencode({ "failure reason": "Disconnected by administrator. Try again later." }), { status: 403, headers: { "Content-Type": "text/plain" } });
    }
    const rawQuery = url.search.startsWith("?") ? url.search.slice(1) : "";
    const ihBytes = extractRawParamBytes(rawQuery, "info_hash");
    const peerIdBytes = extractRawParamBytes(rawQuery, "peer_id");

    if (!ihBytes || ihBytes.length !== 20) {
      return new Response(bencode({ "failure reason": "Missing or invalid 20-byte info_hash" }), {
        status: 400,
        headers: { "Content-Type": "text/plain" },
      });
    }

    const infoHashHex = bytesToHex(ihBytes);
    const peerIdHex = peerIdBytes ? bytesToHex(peerIdBytes) : crypto.randomUUID();
    const port = Number(url.searchParams.get("port") || 6881);
    const left = Number(url.searchParams.get("left") ?? 0);
    const uploaded = Number(url.searchParams.get("uploaded") || 0);
    const downloaded = Number(url.searchParams.get("downloaded") || 0);
    const event = (url.searchParams.get("event") || "").toLowerCase();
    const compact = url.searchParams.get("compact") !== "0";
    const numwant = Math.min(Number(url.searchParams.get("numwant") || 50), 100);

    // Client IP (allow explicit ip= for localhost/LAN testing)
    const explicitIp = url.searchParams.get("ip");
    const cfIp = request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() || "127.0.0.1";
    const ip = explicitIp || (cfIp === "::1" ? "127.0.0.1" : cfIp);

    const swarm = this.getSwarm(infoHashHex);
    if (event === "stopped") {
      swarm.httpPeers.delete(peerIdHex);
    } else {
      if (event === "completed") swarm.completed++;
      swarm.httpPeers.set(peerIdHex, {
        peerId: peerIdHex,
        ip,
        port,
        left,
        uploaded,
        downloaded,
        lastSeen: Date.now(),
        userId,
      });
    }

    const peerList = Array.from(swarm.httpPeers.values())
      .filter(p => p.peerId !== peerIdHex)
      .slice(0, numwant);

    const { complete, incomplete } = this.counts(swarm);

    let peersField: Uint8Array | { "peer id": string; ip: string; port: number }[];
    if (compact) {
      const compactChunks: Uint8Array[] = [];
      for (const p of peerList) {
        const ipBytes = ipv4ToBytes(p.ip);
        if (!ipBytes) continue;
        const entry = new Uint8Array(6);
        entry.set(ipBytes, 0);
        entry[4] = (p.port >> 8) & 0xff;
        entry[5] = p.port & 0xff;
        compactChunks.push(entry);
      }
      const flat = new Uint8Array(compactChunks.length * 6);
      compactChunks.forEach((c, idx) => flat.set(c, idx * 6));
      peersField = flat;
    } else {
      peersField = peerList.map(p => ({ "peer id": p.peerId, ip: p.ip, port: p.port }));
    }

    const body = bencode({
      interval: announceInterval,
      "min interval": Math.min(30, announceInterval),
      complete,
      incomplete,
      peers: peersField,
    });

    return new Response(body, {
      headers: {
        "Content-Type": "text/plain",
        "Access-Control-Allow-Origin": "*",
      },
    });
  }

  private handleScrape(url: URL): Response {
    const rawQuery = url.search.startsWith("?") ? url.search.slice(1) : "";
    const ihBytes = extractRawParamBytes(rawQuery, "info_hash");
    const files: Record<string, { complete: number; downloaded: number; incomplete: number }> = {};

    if (ihBytes && ihBytes.length === 20) {
      const hex = bytesToHex(ihBytes);
      const swarm = this.getSwarm(hex);
      const c = this.counts(swarm);
      // Key by latin1 raw 20 bytes for BEP 48 compliance
      const key = String.fromCharCode(...ihBytes);
      files[key] = c;
    } else {
      for (const [hex, swarm] of this.swarms) {
        const raw = hexToBytes(hex);
        const key = String.fromCharCode(...raw);
        files[key] = this.counts(swarm);
      }
    }

    return new Response(bencode({ files }), {
      headers: {
        "Content-Type": "text/plain",
        "Access-Control-Allow-Origin": "*",
      },
    });
  }

  private handleWebSocket(request: Request): Response {
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    server.accept();
    const wsUser = Number(request.headers.get("X-Midas-User") || 0);
    if (wsUser && this.isKicked(wsUser)) server.close(1008, "Disconnected by administrator");
    this.wsOwner.set(server, { userId: wsUser, interval: Number(request.headers.get("X-Midas-Interval") || ANNOUNCE_INTERVAL) });

    server.addEventListener("message", (evt) => {
      try {
        if (!this.wsOwner.has(server)) return;
        const msg = JSON.parse(typeof evt.data === "string" ? evt.data : new TextDecoder().decode(evt.data as ArrayBuffer));
        this.onWsMessage(server, msg);
      } catch {
        // Ignore malformed messages
      }
    });

    const cleanup = () => {
      this.wsOwner.delete(server);
      const meta = this.wsToPeer.get(server);
      if (meta) {
        for (const ih of meta.infoHashes) {
          this.swarms.get(ih)?.wsPeers.delete(meta.peerId);
        }
        this.wsToPeer.delete(server);
      }
    };
    server.addEventListener("close", cleanup);
    server.addEventListener("error", cleanup);

    return new Response(null, { status: 101, webSocket: client });
  }

  private onWsMessage(ws: WebSocket, msg: any): void {
    const action = msg.action || "announce";
    if (action === "scrape") {
      const ihs = Array.isArray(msg.info_hash) ? msg.info_hash : (msg.info_hash ? [msg.info_hash] : []);
      const files: Record<string, { complete: number; incomplete: number; downloaded: number }> = {};
      for (const ih of ihs) {
        const hex = String(ih).length === 40 ? String(ih).toLowerCase() : bytesToHex(new TextEncoder().encode(String(ih)));
        files[ih] = this.counts(this.getSwarm(hex));
      }
      ws.send(JSON.stringify({ action: "scrape", files }));
      return;
    }

    if (action === "announce") {
      const rawIh = String(msg.info_hash || "");
      const infoHashHex = /^[0-9a-fA-F]{40}$/.test(rawIh) ? rawIh.toLowerCase() : bytesToHex(new TextEncoder().encode(rawIh)).slice(0, 40);
      const peerId = String(msg.peer_id || "");
      if (!infoHashHex || !peerId) return;

      const swarm = this.getSwarm(infoHashHex);
      if (msg.event === "stopped") {
        swarm.wsPeers.delete(peerId);
        return;
      }
      if (msg.event === "completed") swarm.completed++;

      swarm.wsPeers.set(peerId, {
        peerId,
        ws,
        userId: this.wsOwner.get(ws)?.userId || 0,
        left: Number(msg.left ?? 0),
        lastSeen: Date.now(),
      });
      let meta = this.wsToPeer.get(ws);
      if (!meta) {
        meta = { peerId, infoHashes: new Set() };
        this.wsToPeer.set(ws, meta);
      }
      meta.infoHashes.add(infoHashHex);

      // Route WebRTC answer to target peer
      if (msg.answer && msg.to_peer_id) {
        const target = swarm.wsPeers.get(String(msg.to_peer_id));
        if (target && target.ws.readyState === 1) {
          target.ws.send(JSON.stringify({
            action: "announce",
            info_hash: rawIh,
            peer_id: peerId,
            offer_id: msg.offer_id,
            answer: msg.answer,
          }));
        }
        return;
      }

      // Route WebRTC offers to other peers in swarm
      if (Array.isArray(msg.offers) && msg.offers.length > 0) {
        const others = Array.from(swarm.wsPeers.values()).filter(p => p.peerId !== peerId && p.ws.readyState === 1);
        for (let i = 0; i < Math.min(msg.offers.length, others.length); i++) {
          const offerObj = msg.offers[i];
          others[i].ws.send(JSON.stringify({
            action: "announce",
            info_hash: rawIh,
            peer_id: peerId,
            offer_id: offerObj.offer_id,
            offer: offerObj.offer,
          }));
        }
      }

      const { complete, incomplete } = this.counts(swarm);
      ws.send(JSON.stringify({
        action: "announce",
        interval: this.wsOwner.get(ws)?.interval || ANNOUNCE_INTERVAL,
        info_hash: rawIh,
        complete,
        incomplete,
      }));
    }
  }
}
