import com.ratchetkrewelabs.midasmesh.CatalogLogic;
import com.ratchetkrewelabs.midasmesh.SwarmAudit;
import java.util.List;

public class CatalogLogicTest {
    static int passed = 0, failed = 0;
    static void check(String name, boolean ok) {
        if (ok) { passed++; System.out.println("[PASS] " + name); }
        else { failed++; System.out.println("[FAIL] " + name); }
    }

    public static void main(String[] args) {
        String json = "{\"models\":["
            + "{\"slug\":\"a/one\",\"name\":\"One\",\"author\":\"a\",\"task\":\"text-generation\",\"quantization\":\"GGUF\",\"total_size_bytes\":500000000,\"seeders\":3,\"created_at\":\"2026-01-01 00:00:00\",\"torrent_url\":\"http://x/1\"},"
            + "{\"slug\":\"b/two\",\"name\":\"Two \\\"quoted\\\"\",\"author\":\"b\",\"task\":\"embedding\",\"quantization\":\"FP16\",\"total_size_bytes\":5000000000,\"seeders\":9,\"created_at\":\"2026-06-01 00:00:00\"},"
            + "{\"slug\":\"c/three\",\"name\":\"Three\",\"author\":\"c\",\"task\":\"text-generation\",\"quantization\":\"Q4 GGUF\",\"total_size_bytes\":20000000000,\"seeders\":1,\"created_at\":\"2026-03-01 00:00:00\"}"
            + "],\"total\":3}";
        List<CatalogLogic.Model> all = CatalogLogic.parseCatalog(json);
        check("catalog parsing returns all models", all.size() == 3);
        check("catalog parsing handles escaped quotes", all.get(1).name.equals("Two \"quoted\""));
        check("catalog parsing reads size and seeders", all.get(1).size == 5000000000L && all.get(1).seeders == 9);
        check("catalog parsing keeps torrent url", all.get(0).torrentUrl.equals("http://x/1"));
        check("detail parsing", CatalogLogic.parseDetail("{\"slug\":\"a/one\",\"name\":\"One\",\"total_size_bytes\":12}").size == 12);

        check("search filter", CatalogLogic.filter(all, "two", "", "", 0).size() == 1);
        check("task filter", CatalogLogic.filter(all, "", "text-generation", "", 0).size() == 2);
        check("format filter", CatalogLogic.filter(all, "", "", "gguf", 0).size() == 2);
        check("size filter < 1 GB", CatalogLogic.filter(all, "", "", "", 1).size() == 1);
        check("size filter 1-10 GB", CatalogLogic.filter(all, "", "", "", 2).get(0).slug.equals("b/two"));
        check("size filter > 10 GB", CatalogLogic.filter(all, "", "", "", 3).get(0).slug.equals("c/three"));
        check("combined filters", CatalogLogic.filter(all, "", "text-generation", "gguf", 3).size() == 1);

        check("sort by seeders", CatalogLogic.sort(all, "seeders").get(0).slug.equals("b/two"));
        check("sort by size ascending", CatalogLogic.sort(all, "size").get(0).slug.equals("a/one"));
        check("sort by newest", CatalogLogic.sort(all, "newest").get(0).slug.equals("b/two"));

        CatalogLogic.Selection sel = new CatalogLogic.Selection();
        sel.toggle("a/one"); sel.toggle("b/two"); sel.toggle("a/one");
        check("checkbox multi-select toggles", sel.size() == 1 && sel.contains("b/two") && !sel.contains("a/one"));
        sel.selectAll(all);
        check("select all", sel.size() == 3);
        sel.clear();
        check("clear selection", sel.size() == 0);

        CatalogLogic.DownloadQueue q = new CatalogLogic.DownloadQueue();
        sel.selectAll(all);
        List<CatalogLogic.Model> chosen = new java.util.ArrayList<>();
        for (CatalogLogic.Model m : all) if (sel.contains(m.slug)) chosen.add(m);
        check("download selected queues each selected model", q.enqueue(chosen) == 3 && q.pending() == 3);
        check("duplicate enqueue ignored", q.enqueue(chosen) == 0);
        CatalogLogic.Job j1 = q.next();
        check("queue returns first job", j1 != null && j1.slug.equals("a/one"));
        j1.state = "DOWNLOADING";
        check("queue runs one download at a time", q.next() == null);
        q.pause("a/one");
        check("pause", q.get("a/one").state.equals("PAUSED"));
        CatalogLogic.Job j2 = q.next();
        check("paused job skipped, next starts", j2 != null && j2.slug.equals("b/two"));
        q.resume("a/one");
        check("resume requeues", q.get("a/one").state.equals("QUEUED"));
        j2.total = 200; j2.downloaded = 50;
        check("progress percent", j2.pct() == 25);

        check("auto-seed on by default", CatalogLogic.autoSeedEnabled(null) && CatalogLogic.autoSeedEnabled("1"));
        check("auto-seed off respected for 0/false/off", !CatalogLogic.autoSeedEnabled("0") && !CatalogLogic.autoSeedEnabled("false") && !CatalogLogic.autoSeedEnabled("off"));
        check("auto-seed trigger after verified audited download", CatalogLogic.shouldSeed(true, true, true, true));
        check("no seeding when auto-seed off", !CatalogLogic.shouldSeed(false, true, true, true));
        check("no seeding before completion", !CatalogLogic.shouldSeed(true, false, true, true));
        check("no seeding when hash verification fails", !CatalogLogic.shouldSeed(true, true, false, true));
        check("no seeding when audit fails", !CatalogLogic.shouldSeed(true, true, true, false));
        check("partial pieces seed while downloading when enabled", CatalogLogic.shouldSeedPartial(true, 2) && !CatalogLogic.shouldSeedPartial(false, 2) && !CatalogLogic.shouldSeedPartial(true, 0));

        check("audit passes safetensors header", SwarmAudit.check("model.safetensors", new byte[]{8,0,0,0,0,0,0,0,'{','}'}) == null);
        check("audit blocks embedded ELF", SwarmAudit.check("model.safetensors", new byte[]{0, 0x7f, 'E', 'L', 'F'}) != null);
        check("audit blocks executables", SwarmAudit.check("run.exe", new byte[]{1}) != null);

        System.out.println("Unit tests: " + passed + " passed, " + failed + " failed");
        if (failed > 0) System.exit(1);
    }
}
