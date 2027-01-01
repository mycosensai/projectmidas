package com.ratchetkrewelabs.midasmesh;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/** Pure-Java catalog parsing, filtering, sorting, selection and download queue (no Android APIs, unit tested on the JVM). */
public final class CatalogLogic {
    private CatalogLogic() {}

    public static final class Model {
        public String slug = "";
        public String name = "";
        public String author = "";
        public String task = "";
        public String format = "";
        public String description = "";
        public String torrentUrl = "";
        public String magnet = "";
        public String infohash = "";
        public String createdAt = "";
        public long size = 0;
        public int seeders = 0;
        public int leechers = 0;
        public int fileCount = 0;
        public String audit = "";
    }

    // ---------------- minimal JSON parser ----------------
    public static Object parseJson(String s) {
        JsonParser p = new JsonParser(s);
        Object v = p.value();
        p.ws();
        if (p.i != s.length()) throw new IllegalArgumentException("Trailing JSON content");
        return v;
    }

    private static final class JsonParser {
        final String s;
        int i = 0;
        JsonParser(String s) { this.s = s == null ? "" : s; }
        void ws() { while (i < s.length() && Character.isWhitespace(s.charAt(i))) i++; }
        Object value() {
            ws();
            if (i >= s.length()) throw new IllegalArgumentException("Unexpected end of JSON");
            char c = s.charAt(i);
            if (c == '{') {
                i++;
                Map<String, Object> m = new LinkedHashMap<>();
                ws();
                if (i < s.length() && s.charAt(i) == '}') { i++; return m; }
                while (true) {
                    ws();
                    String k = string();
                    ws();
                    if (i >= s.length() || s.charAt(i) != ':') throw new IllegalArgumentException("Expected ':'");
                    i++;
                    m.put(k, value());
                    ws();
                    if (i < s.length() && s.charAt(i) == ',') { i++; continue; }
                    if (i < s.length() && s.charAt(i) == '}') { i++; return m; }
                    throw new IllegalArgumentException("Expected ',' or '}'");
                }
            }
            if (c == '[') {
                i++;
                List<Object> l = new ArrayList<>();
                ws();
                if (i < s.length() && s.charAt(i) == ']') { i++; return l; }
                while (true) {
                    l.add(value());
                    ws();
                    if (i < s.length() && s.charAt(i) == ',') { i++; continue; }
                    if (i < s.length() && s.charAt(i) == ']') { i++; return l; }
                    throw new IllegalArgumentException("Expected ',' or ']'");
                }
            }
            if (c == '"') return string();
            if (s.startsWith("true", i)) { i += 4; return Boolean.TRUE; }
            if (s.startsWith("false", i)) { i += 5; return Boolean.FALSE; }
            if (s.startsWith("null", i)) { i += 4; return null; }
            int start = i;
            while (i < s.length() && "+-0123456789.eE".indexOf(s.charAt(i)) >= 0) i++;
            if (start == i) throw new IllegalArgumentException("Invalid JSON at " + start);
            return Double.parseDouble(s.substring(start, i));
        }
        String string() {
            if (i >= s.length() || s.charAt(i) != '"') throw new IllegalArgumentException("Expected string");
            i++;
            StringBuilder b = new StringBuilder();
            while (i < s.length()) {
                char c = s.charAt(i++);
                if (c == '"') return b.toString();
                if (c == '\\') {
                    if (i >= s.length()) break;
                    char e = s.charAt(i++);
                    switch (e) {
                        case 'n': b.append('\n'); break;
                        case 't': b.append('\t'); break;
                        case 'r': b.append('\r'); break;
                        case 'b': b.append('\b'); break;
                        case 'f': b.append('\f'); break;
                        case 'u': b.append((char) Integer.parseInt(s.substring(i, i + 4), 16)); i += 4; break;
                        default: b.append(e);
                    }
                } else b.append(c);
            }
            throw new IllegalArgumentException("Unterminated string");
        }
    }

    @SuppressWarnings("unchecked")
    static Map<String, Object> obj(Object o) { return o instanceof Map ? (Map<String, Object>) o : new LinkedHashMap<String, Object>(); }
    static String str(Map<String, Object> m, String k) { Object v = m.get(k); return v == null ? "" : String.valueOf(v); }
    static long num(Map<String, Object> m, String k) {
        Object v = m.get(k);
        if (v instanceof Number) return ((Number) v).longValue();
        try { return v == null ? 0 : (long) Double.parseDouble(String.valueOf(v)); } catch (Exception e) { return 0; }
    }

    /** Parses the /api/models list response. */
    @SuppressWarnings("unchecked")
    public static List<Model> parseCatalog(String json) {
        Object root = parseJson(json);
        List<Object> arr;
        if (root instanceof List) arr = (List<Object>) root;
        else {
            Object m = obj(root).get("models");
            arr = m instanceof List ? (List<Object>) m : new ArrayList<Object>();
        }
        List<Model> out = new ArrayList<>();
        for (Object o : arr) {
            if (!(o instanceof Map)) continue;
            out.add(toModel(obj(o)));
        }
        return out;
    }

    /** Parses a /api/models/<slug> detail response. */
    public static Model parseDetail(String json) {
        Map<String, Object> m = obj(parseJson(json));
        if (m.get("model") instanceof Map) m = obj(m.get("model"));
        return toModel(m);
    }

    static Model toModel(Map<String, Object> m) {
        Model x = new Model();
        x.slug = str(m, "slug");
        x.name = str(m, "name");
        if (x.name.isEmpty()) x.name = x.slug;
        x.author = str(m, "author");
        x.task = str(m, "task");
        x.format = str(m, "quantization");
        x.description = str(m, "description");
        x.torrentUrl = str(m, "torrent_url");
        x.magnet = str(m, "magnet_uri");
        x.infohash = str(m, "infohash_v1");
        x.createdAt = str(m, "created_at");
        x.size = num(m, "total_size_bytes");
        x.seeders = (int) num(m, "seeders");
        x.leechers = (int) num(m, "leechers");
        x.fileCount = (int) num(m, "file_count");
        x.audit = str(m, "audit_status");
        return x;
    }

    // ---------------- filter / sort ----------------
    public static final long MB = 1024L * 1024L;
    public static final long GB = 1024L * MB;

    /** sizeBucket: 0 any, 1 < 1 GB, 2 1-10 GB, 3 > 10 GB */
    public static List<Model> filter(List<Model> in, String query, String task, String format, int sizeBucket) {
        String q = query == null ? "" : query.trim().toLowerCase(Locale.US);
        List<Model> out = new ArrayList<>();
        for (Model m : in) {
            if (!q.isEmpty() && !(m.name.toLowerCase(Locale.US).contains(q) || m.slug.toLowerCase(Locale.US).contains(q) || m.author.toLowerCase(Locale.US).contains(q))) continue;
            if (task != null && !task.isEmpty() && !task.equalsIgnoreCase(m.task)) continue;
            if (format != null && !format.isEmpty() && !m.format.toLowerCase(Locale.US).contains(format.toLowerCase(Locale.US))) continue;
            if (sizeBucket == 1 && m.size >= GB) continue;
            if (sizeBucket == 2 && (m.size < GB || m.size > 10 * GB)) continue;
            if (sizeBucket == 3 && m.size <= 10 * GB) continue;
            out.add(m);
        }
        return out;
    }

    /** sort: seeders | size | size_desc | newest | name */
    public static List<Model> sort(List<Model> in, String sort) {
        List<Model> out = new ArrayList<>(in);
        Comparator<Model> c;
        if ("size".equals(sort)) c = (a, b) -> Long.compare(a.size, b.size);
        else if ("size_desc".equals(sort)) c = (a, b) -> Long.compare(b.size, a.size);
        else if ("newest".equals(sort)) c = (a, b) -> b.createdAt.compareTo(a.createdAt);
        else if ("name".equals(sort)) c = (a, b) -> a.name.compareToIgnoreCase(b.name);
        else c = (a, b) -> Integer.compare(b.seeders, a.seeders);
        Collections.sort(out, c);
        return out;
    }

    public static List<String> distinct(List<Model> in, boolean task) {
        Set<String> s = new LinkedHashSet<>();
        for (Model m : in) {
            String v = task ? m.task : m.format;
            if (v != null && !v.isEmpty()) s.add(v);
        }
        List<String> l = new ArrayList<>(s);
        Collections.sort(l, String.CASE_INSENSITIVE_ORDER);
        return l;
    }

    // ---------------- selection ----------------
    public static final class Selection {
        private final LinkedHashSet<String> slugs = new LinkedHashSet<>();
        public void toggle(String slug) { if (!slugs.remove(slug)) slugs.add(slug); }
        public void set(String slug, boolean on) { if (on) slugs.add(slug); else slugs.remove(slug); }
        public boolean contains(String slug) { return slugs.contains(slug); }
        public int size() { return slugs.size(); }
        public void clear() { slugs.clear(); }
        public List<String> list() { return new ArrayList<>(slugs); }
        public void selectAll(List<Model> visible) { for (Model m : visible) slugs.add(m.slug); }
    }

    // ---------------- download queue ----------------
    public static final class Job {
        public String slug;
        public String torrentUrl;
        public String state = "QUEUED"; // QUEUED DOWNLOADING PAUSED VERIFYING SEEDING COMPLETED ERROR
        public long downloaded = 0;
        public long total = 0;
        public String message = "";
        public Job(String slug, String torrentUrl) { this.slug = slug; this.torrentUrl = torrentUrl; }
        public int pct() { return total > 0 ? (int) Math.min(100, downloaded * 100 / total) : 0; }
        public boolean active() { return state.equals("QUEUED") || state.equals("DOWNLOADING") || state.equals("PAUSED") || state.equals("VERIFYING"); }
    }

    public static final class DownloadQueue {
        private final LinkedHashMap<String, Job> jobs = new LinkedHashMap<>();

        /** Adds jobs for the selection; returns how many were newly queued. Existing unfinished jobs are kept. */
        public synchronized int enqueue(List<Model> selected) {
            int n = 0;
            for (Model m : selected) {
                Job j = jobs.get(m.slug);
                if (j != null && !j.state.equals("ERROR")) continue;
                jobs.put(m.slug, new Job(m.slug, m.torrentUrl));
                n++;
            }
            return n;
        }

        /** Next job to run, or null if one is already downloading or nothing is queued. */
        public synchronized Job next() {
            for (Job j : jobs.values()) if (j.state.equals("DOWNLOADING") || j.state.equals("VERIFYING")) return null;
            for (Job j : jobs.values()) if (j.state.equals("QUEUED")) return j;
            return null;
        }

        public synchronized Job get(String slug) { return jobs.get(slug); }
        public synchronized List<Job> all() { return new ArrayList<>(jobs.values()); }

        public synchronized void pause(String slug) {
            Job j = jobs.get(slug);
            if (j != null && (j.state.equals("DOWNLOADING") || j.state.equals("QUEUED"))) j.state = "PAUSED";
        }
        public synchronized void resume(String slug) {
            Job j = jobs.get(slug);
            if (j != null && j.state.equals("PAUSED")) j.state = "QUEUED";
        }
        public synchronized void remove(String slug) { jobs.remove(slug); }
        public synchronized int pending() {
            int n = 0;
            for (Job j : jobs.values()) if (j.active()) n++;
            return n;
        }
    }

    // ---------------- auto-seed decision ----------------
    /** Auto-seed is on by default; only an explicit off (false / 0) disables it. */
    public static boolean autoSeedEnabled(String stored) {
        if (stored == null) return true;
        String s = stored.trim().toLowerCase(Locale.US);
        return !(s.equals("0") || s.equals("false") || s.equals("off") || s.equals("no"));
    }

    /** Seed only verified, audited, complete downloads, and only when auto-seed is enabled. */
    public static boolean shouldSeed(boolean autoSeed, boolean complete, boolean hashVerified, boolean auditPassed) {
        return autoSeed && complete && hashVerified && auditPassed;
    }

    /** While downloading, verified pieces may be uploaded only when auto-seed is enabled. */
    public static boolean shouldSeedPartial(boolean autoSeed, int verifiedPieces) {
        return autoSeed && verifiedPieces > 0;
    }

    public static String fmtBytes(long b) {
        if (b >= GB) return String.format(Locale.US, "%.2f GB", b / (double) GB);
        if (b >= MB) return String.format(Locale.US, "%.1f MB", b / (double) MB);
        if (b >= 1024) return String.format(Locale.US, "%.1f KB", b / 1024.0);
        return b + " B";
    }
}
