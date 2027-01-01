package com.ratchetkrewelabs.midasmesh;

import java.io.ByteArrayOutputStream;
import java.io.DataInputStream;
import java.io.DataOutputStream;
import java.io.EOFException;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.RandomAccessFile;
import java.net.HttpURLConnection;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Midas Mesh download + seed engine.
 * - Downloads from BEP 19 web seeds (single-file and multi-file torrents) and verifies every piece against the torrent SHA-1 hashes.
 * - Runs the Swarm Security Audit on downloaded bytes.
 * - Auto-seeds by default: verified pieces are served while downloading, and completed verified downloads keep seeding.
 * - Announces to the private tracker (the torrent announce URL carries the user's passkey).
 * - Persists state so seeding resumes after app restart or reboot.
 * Uses only java.* APIs so it can run in a JVM test harness as well as on Android.
 */
public class MidasTorrentEngine {
    public static class SwarmStatus {
        public String slug;
        public String infohashV1;
        public volatile String state = "QUEUED";
        public long totalBytes;
        public volatile long downloaded;
        public volatile long uploaded;
        public int pieceLength;
        public volatile int verifiedPieces;
        public int totalPieces;
        public volatile boolean paused = false;
        public volatile boolean complete = false;
        public volatile boolean hashVerified = false;
        public volatile boolean auditPassed = false;
        public String message = "";
        public File dir;
        public File dataFile; // single-file payload or concatenated multi-file payload
        public byte[] infohashBytes;
        public byte[] piecesConcat;
        public String announce = "";
        public String torrentUrl = "";
        public boolean[] have = new boolean[0];
        public List<FileEntry> files = new ArrayList<>();
        public volatile boolean running = false;
    }

    public static class FileEntry {
        public String path;
        public long size;
        public File file;
    }

    public interface Listener { void onChange(); }

    private volatile File modelsDir;
    private final byte[] peerId;
    private final ExecutorService pool = Executors.newCachedThreadPool();
    private final ConcurrentHashMap<String, SwarmStatus> swarms = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, SwarmStatus> swarmsByHash = new ConcurrentHashMap<>();
    private volatile int listenPort = 6881;
    private volatile int maxDlKbps = 0;
    private volatile int maxUlKbps = 0;
    private volatile double targetSeedRatio = 0.0; // 0 = unlimited
    private volatile boolean autoSeed = true;
    private volatile String authToken = "";
    private volatile Listener listener;
    private ServerSocket seederSocket;
    private Thread scheduler;
    private volatile boolean stopped = false;

    public MidasTorrentEngine(File modelsDir) {
        this.modelsDir = modelsDir;
        if (!modelsDir.exists()) modelsDir.mkdirs();
        String id = "-MM1300-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
        this.peerId = id.getBytes(StandardCharsets.US_ASCII);
        startSeederListener();
        startScheduler();
    }

    public void setListener(Listener l) { this.listener = l; }
    private void changed() { Listener l = listener; if (l != null) { try { l.onChange(); } catch (Exception ignored) {} } }

    public void setAuthToken(String t) { this.authToken = t == null ? "" : t; }
    public String getAuthToken() { return authToken; }
    public int getListenPort() { return listenPort; }
    public File getModelsDir() { return modelsDir; }
    public boolean isAutoSeed() { return autoSeed; }

    public synchronized void setStorageDir(File dir) {
        if (dir == null) return;
        if (!dir.exists()) dir.mkdirs();
        this.modelsDir = dir;
    }

    public void updateSettings(int maxDlKbps, int maxUlKbps, double seedRatio, boolean autoSeed) {
        this.maxDlKbps = Math.max(0, maxDlKbps);
        this.maxUlKbps = Math.max(0, maxUlKbps);
        this.targetSeedRatio = Math.max(0.0, seedRatio);
        setAutoSeed(autoSeed);
    }

    public void setAutoSeed(boolean on) {
        boolean was = this.autoSeed;
        this.autoSeed = on;
        for (SwarmStatus s : swarms.values()) {
            if (s.complete && s.hashVerified && s.auditPassed) {
                if (on && !was) { s.state = "SEEDING"; announceAsync(s, "started"); }
                if (!on && s.state.equals("SEEDING")) { s.state = "COMPLETED"; announceAsync(s, "stopped"); }
            }
        }
        saveState();
        changed();
    }

    // ---------------- persistence ----------------
    private File stateFile() { return new File(modelsDir, "midas-state.json"); }

    public synchronized void saveState() {
        try {
            StringBuilder b = new StringBuilder("[");
            boolean first = true;
            for (SwarmStatus s : swarms.values()) {
                if (!first) b.append(",");
                first = false;
                b.append("{\"slug\":\"").append(esc(s.slug)).append("\",\"torrentUrl\":\"").append(esc(s.torrentUrl))
                 .append("\",\"state\":\"").append(esc(s.state)).append("\",\"dir\":\"").append(esc(s.dir == null ? "" : s.dir.getAbsolutePath())).append("\"}");
            }
            b.append("]");
            File tmp = new File(modelsDir, "midas-state.json.tmp");
            try (java.io.FileOutputStream fo = new java.io.FileOutputStream(tmp)) { fo.write(b.toString().getBytes(StandardCharsets.UTF_8)); }
            tmp.renameTo(stateFile());
        } catch (Exception ignored) {}
    }

    private static String esc(String s) { return s == null ? "" : s.replace("\\", "\\\\").replace("\"", "\\\""); }

    /** Reloads stored downloads: completed verified files resume seeding, unfinished ones are queued again. */
    @SuppressWarnings("unchecked")
    public void restoreState() {
        File f = stateFile();
        if (!f.exists()) return;
        try {
            byte[] data = readAll(new FileInputStream(f));
            Object root = CatalogLogic.parseJson(new String(data, StandardCharsets.UTF_8));
            if (!(root instanceof List)) return;
            for (Object o : (List<Object>) root) {
                Map<String, Object> m = CatalogLogic.obj(o);
                String slug = CatalogLogic.str(m, "slug");
                String url = CatalogLogic.str(m, "torrentUrl");
                String state = CatalogLogic.str(m, "state");
                if (slug.isEmpty() || url.isEmpty()) continue;
                if (swarms.containsKey(slug)) continue;
                SwarmStatus st = new SwarmStatus();
                st.slug = slug;
                st.torrentUrl = url;
                st.state = state.equals("PAUSED") ? "PAUSED" : "QUEUED";
                swarms.put(slug, st);
            }
            changed();
        } catch (Exception ignored) {}
    }

    // ---------------- queue ----------------
    public void startDownload(String slug, String torrentUrl) {
        enqueue(slug, torrentUrl);
    }

    public synchronized void enqueue(String slug, String torrentUrl) {
        SwarmStatus st = swarms.get(slug);
        if (st != null && (st.running || st.complete)) return;
        if (st == null) { st = new SwarmStatus(); st.slug = slug; swarms.put(slug, st); }
        if (torrentUrl != null && !torrentUrl.isEmpty()) st.torrentUrl = torrentUrl;
        st.paused = false;
        st.state = "QUEUED";
        saveState();
        changed();
    }

    private void startScheduler() {
        scheduler = new Thread(() -> {
            while (!stopped) {
                try {
                    SwarmStatus next = null;
                    synchronized (this) {
                        boolean busy = false;
                        for (SwarmStatus s : swarms.values()) if (s.running && !s.complete) busy = true;
                        if (!busy) for (SwarmStatus s : swarms.values()) if (s.state.equals("QUEUED") && !s.running) { next = s; break; }
                    }
                    if (next != null) {
                        final SwarmStatus job = next;
                        job.running = true;
                        pool.submit(() -> runJob(job));
                    }
                    Thread.sleep(500);
                } catch (InterruptedException e) {
                    return;
                } catch (Exception ignored) {}
            }
        }, "midas-queue");
        scheduler.setDaemon(true);
        scheduler.start();

        Thread announcer = new Thread(() -> {
            while (!stopped) {
                try {
                    Thread.sleep(120000);
                    for (SwarmStatus s : swarms.values()) {
                        if (s.infohashBytes == null || s.announce.isEmpty()) continue;
                        if (s.state.equals("SEEDING") || s.state.equals("DOWNLOADING")) announceToTracker(s.announce, s, "");
                    }
                } catch (InterruptedException e) {
                    return;
                } catch (Exception ignored) {}
            }
        }, "midas-announce");
        announcer.setDaemon(true);
        announcer.start();
    }

    public void pauseSwarm(String slug) {
        SwarmStatus s = swarms.get(slug);
        if (s != null && !s.complete) { s.paused = true; s.state = "PAUSED"; saveState(); changed(); }
    }

    public void resumeSwarm(String slug) {
        SwarmStatus s = swarms.get(slug);
        if (s != null && !s.complete) { s.paused = false; if (!s.running) s.state = "QUEUED"; saveState(); changed(); }
    }

    public void removeSwarm(String slug, boolean deleteFiles) {
        SwarmStatus s = swarms.remove(slug);
        if (s == null) return;
        s.paused = true;
        if (s.infohashV1 != null) swarmsByHash.remove(s.infohashV1);
        if (!s.announce.isEmpty() && s.infohashBytes != null) announceAsync(s, "stopped");
        if (deleteFiles && s.dir != null) deleteRecursive(s.dir);
        saveState();
        changed();
    }

    private static void deleteRecursive(File f) {
        File[] kids = f.listFiles();
        if (kids != null) for (File k : kids) deleteRecursive(k);
        f.delete();
    }

    public int activeCount() {
        int n = 0;
        for (SwarmStatus s : swarms.values()) if (!s.complete && !s.state.equals("PAUSED") && !s.state.startsWith("ERROR") && !s.state.startsWith("BLOCKED")) n++;
        return n;
    }

    public int seedingCount() {
        int n = 0;
        for (SwarmStatus s : swarms.values()) if (s.state.equals("SEEDING")) n++;
        return n;
    }

    // ---------------- job ----------------
    @SuppressWarnings("unchecked")
    private void runJob(SwarmStatus st) {
        try {
            st.state = "FETCHING_TORRENT";
            changed();
            byte[] torrentBytes = httpGetBytes(st.torrentUrl);
            File dir = st.dir != null ? st.dir : new File(modelsDir, st.slug.replaceAll("[^a-zA-Z0-9._-]", "_"));
            dir.mkdirs();
            st.dir = dir;
            try (java.io.FileOutputStream fo = new java.io.FileOutputStream(new File(dir, "model.torrent"))) { fo.write(torrentBytes); }

            Map<String, Object> root = (Map<String, Object>) Bencode.decode(torrentBytes);
            Map<String, Object> info = (Map<String, Object>) root.get("info");
            byte[] infoEncoded = Bencode.encode(info);
            st.infohashBytes = MessageDigest.getInstance("SHA-1").digest(infoEncoded);
            st.infohashV1 = Bencode.toHex(st.infohashBytes);
            st.pieceLength = ((Number) info.get("piece length")).intValue();
            st.piecesConcat = (byte[]) info.get("pieces");
            st.totalPieces = st.piecesConcat.length / 20;
            st.have = new boolean[st.totalPieces];
            swarmsByHash.put(st.infohashV1, st);

            String torrentName = str(info.get("name"));
            st.files = new ArrayList<>();
            if (info.containsKey("files")) {
                long total = 0;
                for (Object fo : (List<Object>) info.get("files")) {
                    Map<String, Object> fm = (Map<String, Object>) fo;
                    StringBuilder p = new StringBuilder();
                    for (Object seg : (List<Object>) fm.get("path")) { if (p.length() > 0) p.append('/'); p.append(str(seg)); }
                    FileEntry fe = new FileEntry();
                    fe.path = p.toString();
                    fe.size = ((Number) fm.get("length")).longValue();
                    if (fe.path.contains("..") || fe.path.startsWith("/")) throw new IOException("unsafe path in torrent");
                    fe.file = new File(new File(dir, "files"), fe.path);
                    st.files.add(fe);
                    total += fe.size;
                }
                st.totalBytes = total;
                st.dataFile = new File(dir, "model.payload");
            } else {
                FileEntry fe = new FileEntry();
                fe.path = torrentName;
                fe.size = ((Number) info.get("length")).longValue();
                fe.file = new File(dir, "model.payload");
                st.files.add(fe);
                st.totalBytes = fe.size;
                st.dataFile = fe.file;
            }
            st.announce = root.containsKey("announce") ? str(root.get("announce")) : "";

            // Already downloaded? Verify and resume seeding.
            if (filesPresent(st) && verifyAll(st)) {
                String auditErr = auditFiles(st);
                st.auditPassed = auditErr == null;
                st.hashVerified = true;
                st.complete = true;
                st.downloaded = st.totalBytes;
                if (!st.auditPassed) { st.state = "BLOCKED"; st.message = auditErr; }
                else if (CatalogLogic.shouldSeed(autoSeed, true, true, true)) { st.state = "SEEDING"; announceAsync(st, "started"); }
                else st.state = "COMPLETED";
                return;
            }

            if (!st.announce.isEmpty()) announceToTracker(st.announce, st, "started");
            List<String> webSeeds = webSeeds(root);
            if (webSeeds.isEmpty()) throw new IOException("torrent has no web seed");
            st.state = "DOWNLOADING";
            changed();
            downloadFiles(st, webSeeds, torrentName, info.containsKey("files"));

            st.state = "VERIFYING";
            changed();
            boolean ok = verifyAll(st);
            st.hashVerified = ok;
            if (!ok) {
                st.state = "ERROR: piece hash verification failed (" + st.verifiedPieces + "/" + st.totalPieces + ")";
                if (!st.announce.isEmpty()) announceToTracker(st.announce, st, "stopped");
                return;
            }
            String auditErr = auditFiles(st);
            st.auditPassed = auditErr == null;
            if (!st.auditPassed) {
                st.state = "BLOCKED";
                st.message = auditErr;
                for (FileEntry fe : st.files) fe.file.delete();
                return;
            }
            st.complete = true;
            st.downloaded = st.totalBytes;
            if (CatalogLogic.shouldSeed(autoSeed, true, true, true)) {
                st.state = "SEEDING";
                if (!st.announce.isEmpty()) announceToTracker(st.announce, st, "completed");
            } else {
                st.state = "COMPLETED";
                if (!st.announce.isEmpty()) announceToTracker(st.announce, st, "completed");
            }
        } catch (PausedException p) {
            st.state = "PAUSED";
        } catch (Exception e) {
            st.state = "ERROR: " + e.getMessage();
        } finally {
            st.running = false;
            saveState();
            changed();
        }
    }

    private static class PausedException extends IOException {}

    private static String str(Object o) {
        if (o instanceof byte[]) return new String((byte[]) o, StandardCharsets.UTF_8);
        return o == null ? "" : String.valueOf(o);
    }

    private boolean filesPresent(SwarmStatus st) {
        for (FileEntry fe : st.files) if (!fe.file.exists() || fe.file.length() != fe.size) return false;
        return !st.files.isEmpty();
    }

    @SuppressWarnings("unchecked")
    private static List<String> webSeeds(Map<String, Object> root) {
        List<String> out = new ArrayList<>();
        Object ul = root.get("url-list");
        if (ul instanceof byte[]) out.add(str(ul));
        else if (ul instanceof List) for (Object o : (List<Object>) ul) out.add(str(o));
        return out;
    }

    private void downloadFiles(SwarmStatus st, List<String> seeds, String torrentName, boolean multi) throws Exception {
        IOException last = null;
        for (String seed : seeds) {
            try {
                long done = 0;
                for (FileEntry fe : st.files) {
                    String url;
                    if (!multi) url = seed.endsWith("/") ? seed + encodePath(fe.path) : seed;
                    else url = (seed.endsWith("/") ? seed : seed + "/") + encodePath(torrentName) + "/" + encodePath(fe.path);
                    fe.file.getParentFile().mkdirs();
                    done = downloadOne(st, url, fe, done);
                }
                if (multi) concat(st);
                return;
            } catch (PausedException p) {
                throw p;
            } catch (IOException e) {
                last = e;
            }
        }
        throw last != null ? last : new IOException("download failed");
    }

    private static String encodePath(String p) {
        StringBuilder b = new StringBuilder();
        for (String seg : p.split("/")) {
            if (b.length() > 0) b.append('/');
            try { b.append(java.net.URLEncoder.encode(seg, "UTF-8").replace("+", "%20")); } catch (Exception e) { b.append(seg); }
        }
        return b.toString();
    }

    /** Downloads one file, resuming from an existing partial file when the server supports Range. Returns total bytes done across files. */
    private long downloadOne(SwarmStatus st, String url, FileEntry fe, long doneBefore) throws Exception {
        long have = fe.file.exists() ? fe.file.length() : 0;
        if (have == fe.size) { verifyAvailablePieces(st); return doneBefore + have; }
        if (have > fe.size) { fe.file.delete(); have = 0; }
        HttpURLConnection conn = (HttpURLConnection) new URL(url).openConnection();
        conn.setConnectTimeout(15000);
        conn.setReadTimeout(60000);
        if (have > 0) conn.setRequestProperty("Range", "bytes=" + have + "-");
        int code = conn.getResponseCode();
        if (code == 200 && have > 0) have = 0; // server ignored Range
        else if (code != 200 && code != 206) throw new IOException("HTTP " + code + " for " + url);
        long written = have;
        try (InputStream in = conn.getInputStream(); RandomAccessFile raf = new RandomAccessFile(fe.file, "rw")) {
            if (have == 0) raf.setLength(0);
            raf.seek(have);
            byte[] buf = new byte[65536];
            int n;
            while ((n = in.read(buf)) > 0) {
                while (st.paused) { st.state = "PAUSED"; changed(); Thread.sleep(300); }
                if (!st.state.equals("DOWNLOADING") && !st.state.equals("PAUSED")) throw new PausedException();
                if (st.state.equals("PAUSED")) st.state = "DOWNLOADING";
                raf.write(buf, 0, n);
                written += n;
                st.downloaded = doneBefore + written;
                throttle(n, maxDlKbps);
                if (st.files.size() == 1) verifyAvailablePieces(st);
                changed();
            }
        } finally {
            conn.disconnect();
        }
        if (written != fe.size) throw new IOException("incomplete download of " + fe.path);
        return doneBefore + written;
    }

    private void concat(SwarmStatus st) throws IOException {
        try (RandomAccessFile out = new RandomAccessFile(st.dataFile, "rw")) {
            out.setLength(0);
            byte[] buf = new byte[1 << 20];
            for (FileEntry fe : st.files) {
                try (InputStream in = new FileInputStream(fe.file)) {
                    int n;
                    while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                }
            }
        }
    }

    /** Verifies every piece not yet verified whose bytes are fully present (single-file downloads). */
    private void verifyAvailablePieces(SwarmStatus st) {
        if (st.files.size() != 1 || st.dataFile == null || !st.dataFile.exists()) return;
        try (RandomAccessFile raf = new RandomAccessFile(st.dataFile, "r")) {
            long len = raf.length();
            for (int i = 0; i < st.totalPieces; i++) {
                if (st.have[i]) continue;
                long start = (long) i * st.pieceLength;
                long end = Math.min(st.totalBytes, start + st.pieceLength);
                if (len < end) break;
                if (checkPiece(raf, st, i)) markHave(st, i);
            }
        } catch (Exception ignored) {}
    }

    private void markHave(SwarmStatus st, int i) {
        st.have[i] = true;
        int c = 0;
        for (boolean h : st.have) if (h) c++;
        st.verifiedPieces = c;
    }

    private boolean checkPiece(RandomAccessFile raf, SwarmStatus st, int i) throws Exception {
        long start = (long) i * st.pieceLength;
        int len = (int) Math.min(st.pieceLength, st.totalBytes - start);
        byte[] buf = new byte[len];
        raf.seek(start);
        raf.readFully(buf);
        byte[] got = MessageDigest.getInstance("SHA-1").digest(buf);
        for (int j = 0; j < 20; j++) if (got[j] != st.piecesConcat[i * 20 + j]) return false;
        return true;
    }

    public boolean verifyAll(SwarmStatus st) {
        if (st.dataFile == null || !st.dataFile.exists() || st.dataFile.length() != st.totalBytes) return false;
        int verified = 0;
        try (RandomAccessFile raf = new RandomAccessFile(st.dataFile, "r")) {
            st.have = new boolean[st.totalPieces];
            for (int i = 0; i < st.totalPieces; i++) {
                if (checkPiece(raf, st, i)) { st.have[i] = true; verified++; }
            }
        } catch (Exception e) {
            return false;
        }
        st.verifiedPieces = verified;
        return verified == st.totalPieces && st.totalPieces > 0;
    }

    private String auditFiles(SwarmStatus st) throws IOException {
        for (FileEntry fe : st.files) {
            int n = (int) Math.min(fe.file.length(), 262144);
            byte[] buf = new byte[n];
            try (RandomAccessFile raf = new RandomAccessFile(fe.file, "r")) { raf.readFully(buf); }
            String err = SwarmAudit.check(fe.path, buf);
            if (err != null) return err;
        }
        return null;
    }

    // ---------------- seeding ----------------
    private void startSeederListener() {
        pool.submit(() -> {
            try {
                seederSocket = new ServerSocket(0);
                listenPort = seederSocket.getLocalPort();
                while (!seederSocket.isClosed()) {
                    Socket sock = seederSocket.accept();
                    pool.submit(() -> handleIncomingPeer(sock));
                }
            } catch (Exception ignored) {}
        });
    }

    private void handleIncomingPeer(Socket sock) {
        try (Socket s = sock) {
            s.setSoTimeout(120000);
            DataInputStream in = new DataInputStream(s.getInputStream());
            DataOutputStream out = new DataOutputStream(s.getOutputStream());
            int pstrlen = in.readUnsignedByte();
            byte[] pstr = new byte[pstrlen];
            in.readFully(pstr);
            byte[] reserved = new byte[8];
            in.readFully(reserved);
            byte[] ih = new byte[20];
            in.readFully(ih);
            byte[] remotePeer = new byte[20];
            in.readFully(remotePeer);

            SwarmStatus sw = swarmsByHash.get(Bencode.toHex(ih));
            if (sw == null || !autoSeed || sw.dataFile == null || !sw.dataFile.exists()) return;
            boolean seedingWhole = sw.complete && sw.hashVerified && sw.auditPassed;
            if (!seedingWhole && !(CatalogLogic.shouldSeedPartial(autoSeed, sw.verifiedPieces) && !sw.state.startsWith("BLOCKED"))) return;

            out.writeByte(19);
            out.write("BitTorrent protocol".getBytes(StandardCharsets.US_ASCII));
            out.write(new byte[8]);
            out.write(ih);
            out.write(peerId);
            byte[] bf = bitfield(sw, seedingWhole);
            out.writeInt(1 + bf.length);
            out.writeByte(5);
            out.write(bf);
            out.writeInt(1);
            out.writeByte(1); // unchoke
            out.flush();

            try (RandomAccessFile raf = new RandomAccessFile(sw.dataFile, "r")) {
                while (!s.isClosed() && autoSeed) {
                    if (targetSeedRatio > 0 && sw.totalBytes > 0 && ((double) sw.uploaded / sw.totalBytes) >= targetSeedRatio) break;
                    int len;
                    try { len = in.readInt(); } catch (EOFException eof) { break; }
                    if (len == 0) continue;
                    if (len < 0 || len > 1 << 17) break;
                    int msgId = in.readUnsignedByte();
                    if (msgId == 6 && len == 13) {
                        int idx = in.readInt();
                        int begin = in.readInt();
                        int reqLen = Math.min(in.readInt(), 32768);
                        boolean avail = idx >= 0 && idx < sw.totalPieces && (sw.complete ? sw.hashVerified : sw.have[idx]);
                        long offset = (long) idx * sw.pieceLength + begin;
                        if (avail && offset >= 0 && offset + reqLen <= sw.totalBytes) {
                            byte[] block = new byte[reqLen];
                            raf.seek(offset);
                            raf.readFully(block);
                            throttle(block.length, maxUlKbps);
                            out.writeInt(9 + block.length);
                            out.writeByte(7);
                            out.writeInt(idx);
                            out.writeInt(begin);
                            out.write(block);
                            out.flush();
                            sw.uploaded += block.length;
                        }
                    } else if (len > 1) {
                        in.skipBytes(len - 1);
                    }
                }
            }
        } catch (Exception ignored) {}
    }

    private byte[] bitfield(SwarmStatus sw, boolean whole) {
        byte[] bf = new byte[(sw.totalPieces + 7) / 8];
        for (int i = 0; i < sw.totalPieces; i++) {
            if (whole || sw.have[i]) bf[i / 8] |= (byte) (0x80 >> (i % 8));
        }
        return bf;
    }

    // ---------------- tracker ----------------
    private void announceAsync(SwarmStatus s, String event) {
        if (s.announce.isEmpty() || s.infohashBytes == null) return;
        pool.submit(() -> announceToTracker(s.announce, s, event));
    }

    private void announceToTracker(String announceUrl, SwarmStatus st, String event) {
        try {
            long left = st.complete ? 0 : Math.max(0, st.totalBytes - st.downloaded);
            String qs = "info_hash=" + percentEncodeBytes(st.infohashBytes)
                + "&peer_id=" + percentEncodeBytes(peerId)
                + "&port=" + listenPort
                + "&uploaded=" + st.uploaded
                + "&downloaded=" + st.downloaded
                + "&left=" + left
                + "&compact=1" + (event.isEmpty() ? "" : "&event=" + event);
            String sep = announceUrl.contains("?") ? "&" : "?";
            httpGetBytes(announceUrl + sep + qs);
        } catch (Exception ignored) {}
    }

    private static String percentEncodeBytes(byte[] b) {
        StringBuilder sb = new StringBuilder();
        for (byte x : b) sb.append(String.format("%%%02X", x & 0xff));
        return sb.toString();
    }

    private byte[] httpGetBytes(String urlStr) throws IOException {
        HttpURLConnection conn = (HttpURLConnection) new URL(urlStr).openConnection();
        conn.setConnectTimeout(15000);
        conn.setReadTimeout(30000);
        if (authToken != null && !authToken.isEmpty() && urlStr.contains("/api/")) conn.setRequestProperty("Authorization", "Bearer " + authToken);
        try {
            int code = conn.getResponseCode();
            if (code != 200) throw new IOException("HTTP " + code + " for " + urlStr.replaceAll("passkey=[0-9a-f]+", "passkey=***"));
            return readAll(conn.getInputStream());
        } finally {
            conn.disconnect();
        }
    }

    private static byte[] readAll(InputStream in) throws IOException {
        try (InputStream i = in; ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            byte[] buf = new byte[16384];
            int n;
            while ((n = i.read(buf)) > 0) out.write(buf, 0, n);
            return out.toByteArray();
        }
    }

    private static void throttle(int bytes, int kbps) {
        if (kbps <= 0) return;
        long ms = (bytes * 1000L) / (kbps * 1024L);
        if (ms > 0) {
            try { Thread.sleep(ms); } catch (InterruptedException ignored) {}
        }
    }

    public List<SwarmStatus> snapshot() { return new ArrayList<>(swarms.values()); }

    public String getSwarmsJson() {
        StringBuilder arr = new StringBuilder("[");
        boolean first = true;
        for (SwarmStatus s : swarms.values()) {
            int pct = s.totalBytes > 0 ? (int) Math.min(100, (s.downloaded * 100L) / s.totalBytes) : (s.complete ? 100 : 0);
            String ratio = s.totalBytes > 0 ? String.format(Locale.US, "%.2f", (double) s.uploaded / s.totalBytes) : "0.00";
            if (!first) arr.append(",");
            first = false;
            arr.append("{\"slug\":\"").append(esc(s.slug)).append("\"")
               .append(",\"state\":\"").append(esc(s.state)).append("\"")
               .append(",\"progressPct\":").append(pct)
               .append(",\"downloaded\":").append(s.downloaded)
               .append(",\"uploaded\":").append(s.uploaded)
               .append(",\"verifiedPieces\":").append(s.verifiedPieces)
               .append(",\"totalPieces\":").append(s.totalPieces)
               .append(",\"ratio\":\"").append(ratio).append("\"}");
        }
        return arr.append("]").toString();
    }
}
