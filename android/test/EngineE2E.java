import com.ratchetkrewelabs.midasmesh.MidasTorrentEngine;
import java.io.File;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.util.Arrays;

/** End-to-end: download a seeded model from the local self-host stack with the app engine, then check it seeds and appears on the tracker. */
public class EngineE2E {
    static final String BASE = System.getenv().getOrDefault("MIDAS_URL", "http://127.0.0.1:8798");
    static final HttpClient HTTP = HttpClient.newHttpClient();
    static int fails = 0;

    static void check(String name, boolean ok, String extra) {
        System.out.println((ok ? "[PASS] " : "[FAIL] ") + name + (extra == null || extra.isEmpty() ? "" : " " + extra));
        if (!ok) fails++;
    }

    static HttpResponse<String> post(String path, String body, String token, String admin) throws Exception {
        HttpRequest.Builder b = HttpRequest.newBuilder(URI.create(BASE + path)).header("Content-Type", "application/json").POST(HttpRequest.BodyPublishers.ofString(body));
        if (token != null) b.header("Authorization", "Bearer " + token);
        if (admin != null) b.header("X-Midas-Admin-Token", admin);
        return HTTP.send(b.build(), HttpResponse.BodyHandlers.ofString());
    }

    static HttpResponse<String> get(String path, String token, String admin) throws Exception {
        HttpRequest.Builder b = HttpRequest.newBuilder(URI.create(BASE + path)).GET();
        if (token != null) b.header("Authorization", "Bearer " + token);
        if (admin != null) b.header("X-Midas-Admin-Token", admin);
        return HTTP.send(b.build(), HttpResponse.BodyHandlers.ofString());
    }

    static String field(String json, String key) {
        int i = json.indexOf("\"" + key + "\"");
        if (i < 0) return "";
        int c = json.indexOf(':', i) + 1;
        while (json.charAt(c) == ' ') c++;
        if (json.charAt(c) == '"') { int e = json.indexOf('"', c + 1); return json.substring(c + 1, e); }
        int e = c;
        while (e < json.length() && ",}]".indexOf(json.charAt(e)) < 0) e++;
        return json.substring(c, e).trim();
    }

    static MidasTorrentEngine.SwarmStatus waitDone(MidasTorrentEngine e, String slug, long ms) throws Exception {
        long end = System.currentTimeMillis() + ms;
        while (System.currentTimeMillis() < end) {
            for (MidasTorrentEngine.SwarmStatus s : e.snapshot()) {
                if (s.slug.equals(slug) && (s.complete || s.state.startsWith("ERROR") || s.state.equals("BLOCKED"))) return s;
            }
            Thread.sleep(250);
        }
        for (MidasTorrentEngine.SwarmStatus s : e.snapshot()) if (s.slug.equals(slug)) return s;
        return null;
    }

    public static void main(String[] args) throws Exception {
        String slug = "cyberdash/tiny-test";
        String user = "apk" + Long.toHexString(System.nanoTime());
        String pass = "Pw" + Long.toHexString(System.nanoTime()) + "x";
        HttpResponse<String> r = post("/api/auth/signup", "{\"username\":\"" + user + "\",\"email\":\"" + user + "@example.com\",\"password\":\"" + pass + "\"}", null, null);
        check("test account created", r.statusCode() == 201, "HTTP " + r.statusCode());
        String token = field(r.body(), "token");

        File dir = Files.createTempDirectory("midas-engine-").toFile();
        MidasTorrentEngine engine = new MidasTorrentEngine(dir);
        engine.setAuthToken(token);
        String torrentUrl = BASE + "/api/models/" + URLEncoder.encode(slug, "UTF-8") + "/torrent";
        engine.enqueue(slug, torrentUrl);
        MidasTorrentEngine.SwarmStatus st = waitDone(engine, slug, 60000);
        check("engine downloaded the seeded test model", st != null && st.complete, st == null ? "missing" : st.state);
        byte[] disk = Files.readAllBytes(new File("/tmp/mm-selfhost-test/data/models/tiny-test.safetensors").toPath());
        byte[] got = st != null && st.dataFile != null && st.dataFile.exists() ? Files.readAllBytes(st.dataFile.toPath()) : new byte[0];
        check("downloaded bytes match the seeded file", Arrays.equals(disk, got), got.length + " bytes");
        check("all pieces hash-verified", st != null && st.hashVerified && st.verifiedPieces == st.totalPieces, st == null ? "" : st.verifiedPieces + "/" + st.totalPieces);
        check("download auto-seeds without a toggle", st != null && st.state.equals("SEEDING"), st == null ? "" : st.state);

        String adminPw = Files.readString(new File("/home/box/secrets/midas-mesh-admin.txt").toPath()).trim();
        r = post("/api/admin/login", "{\"password\":" + quote(adminPw) + "}", null, null);
        String admin = field(r.body(), "token");
        check("admin login for tracker view", r.statusCode() == 200 && !admin.isEmpty(), "HTTP " + r.statusCode());
        String ih = st == null ? "" : st.infohashV1;
        boolean listed = false;
        String view = "";
        for (int i = 0; i < 20 && !listed; i++) {
            view = get("/api/admin/tracker", null, admin).body();
            listed = peerIsSeeder(view, ih);
            if (!listed) Thread.sleep(500);
        }
        check("downloaded model appears as a seeder peer on the tracker", listed, "infohash " + ih);

        // A second engine instance fetches the piece from the first over the BitTorrent protocol.
        java.net.Socket s = new java.net.Socket("127.0.0.1", engine.getListenPort());
        java.io.DataOutputStream out = new java.io.DataOutputStream(s.getOutputStream());
        java.io.DataInputStream in = new java.io.DataInputStream(s.getInputStream());
        byte[] ihb = hex(ih);
        out.writeByte(19); out.write("BitTorrent protocol".getBytes()); out.write(new byte[8]); out.write(ihb); out.write("-TESTPEER00000000000".getBytes());
        out.flush();
        byte[] hs = new byte[68];
        in.readFully(hs);
        boolean handshake = hs[0] == 19 && Arrays.equals(Arrays.copyOfRange(hs, 28, 48), ihb);
        // read bitfield + unchoke
        int len = in.readInt(); byte id = in.readByte(); byte[] bf = new byte[len - 1]; in.readFully(bf);
        boolean unchoked = false;
        if (id == 5) { int l2 = in.readInt(); unchoked = in.readByte() == 1; } else unchoked = id == 1;
        out.writeInt(13); out.writeByte(6); out.writeInt(0); out.writeInt(0); out.writeInt(disk.length); out.flush();
        int pl = in.readInt(); int pid = in.readByte(); in.readInt(); in.readInt();
        byte[] block = new byte[pl - 9]; in.readFully(block);
        s.close();
        check("seeding engine answers BitTorrent handshake, bitfield and piece request", handshake && unchoked && pid == 7 && Arrays.equals(block, disk), "");

        // Restart: new engine restores state and resumes seeding.
        MidasTorrentEngine restarted = new MidasTorrentEngine(dir);
        restarted.setAuthToken(token);
        restarted.restoreState();
        MidasTorrentEngine.SwarmStatus rs = waitDone(restarted, slug, 30000);
        check("after restart, stored download is restored and seeds again", rs != null && rs.state.equals("SEEDING"), rs == null ? "missing" : rs.state);

        // Auto-seed off is respected.
        MidasTorrentEngine off = new MidasTorrentEngine(Files.createTempDirectory("midas-engine-off-").toFile());
        off.setAuthToken(token);
        off.setAutoSeed(false);
        off.enqueue(slug, torrentUrl);
        MidasTorrentEngine.SwarmStatus os = waitDone(off, slug, 60000);
        check("auto-seed off leaves download completed but not seeding", os != null && os.complete && os.state.equals("COMPLETED"), os == null ? "missing" : os.state);

        System.out.println(fails == 0 ? "ENGINE E2E PASSED" : "ENGINE E2E FAILED: " + fails);
        System.exit(fails == 0 ? 0 : 1);
    }

    static String quote(String s) {
        return "\"" + s.replace("\\", "\\\\").replace("\"", "\\\"") + "\"";
    }

    static byte[] hex(String h) {
        byte[] b = new byte[h.length() / 2];
        for (int i = 0; i < b.length; i++) b[i] = (byte) Integer.parseInt(h.substring(i * 2, i * 2 + 2), 16);
        return b;
    }

    /** Looks for the torrent in the admin tracker view and checks a peer with left == 0. */
    static boolean peerIsSeeder(String view, String ih) {
        if (ih.isEmpty()) return false;
        int i = view.indexOf(ih);
        if (i < 0) return false;
        int next = view.indexOf("\"infohash\"", i + ih.length());
        String seg = next < 0 ? view.substring(i) : view.substring(i, next);
        return seg.contains("\"seeder\":true");
    }
}
