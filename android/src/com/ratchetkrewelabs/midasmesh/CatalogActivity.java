package com.ratchetkrewelabs.midasmesh;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.text.InputType;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.AdapterView;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.CheckBox;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.ScrollView;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.util.ArrayList;
import java.util.List;

/** Native catalog: browse, search, filter, sort, multi-select download, queue progress, My Models. */
public class CatalogActivity extends Activity {
    private static final int GOLD = Color.parseColor("#D4AF37");
    private static final int BG = Color.parseColor("#0B0B0D");
    private static final int PANEL = Color.parseColor("#16161A");
    private static final int TEXT = Color.parseColor("#F2E9D0");
    private static final int MUTED = Color.parseColor("#9A917A");

    private final Handler ui = new Handler(Looper.getMainLooper());
    private MidasTorrentEngine engine;
    private final List<CatalogLogic.Model> all = new ArrayList<>();
    private final CatalogLogic.Selection selection = new CatalogLogic.Selection();
    private List<CatalogLogic.Model> visible = new ArrayList<>();

    private LinearLayout root;
    private LinearLayout listBox;
    private TextView status;
    private EditText search;
    private Spinner taskSpin, formatSpin, sizeSpin, sortSpin;
    private Button downloadBtn;
    private boolean myModels = false;
    private final Runnable refresh = new Runnable() {
        @Override public void run() {
            if (myModels) renderMine(); else updateQueueLabels();
            ui.postDelayed(this, 1000);
        }
    };

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        engine = EngineHolder.engine(this);
        root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(BG);
        root.setPadding(dp(10), dp(10), dp(10), dp(10));
        setContentView(root);
        if (EngineHolder.prefs(this).getString("token", "").isEmpty()) showLogin();
        else showCatalog();
    }

    @Override protected void onResume() { super.onResume(); ui.post(refresh); }
    @Override protected void onPause() { super.onPause(); ui.removeCallbacks(refresh); }

    private int dp(int v) { return (int) (v * getResources().getDisplayMetrics().density); }

    private TextView text(String s, int color, float size) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextColor(color);
        t.setTextSize(size);
        return t;
    }

    private Button button(String s, boolean primary) {
        Button b = new Button(this);
        b.setText(s);
        b.setAllCaps(false);
        b.setTextColor(primary ? Color.BLACK : GOLD);
        b.setBackgroundColor(primary ? GOLD : PANEL);
        return b;
    }

    private LinearLayout row() {
        LinearLayout l = new LinearLayout(this);
        l.setOrientation(LinearLayout.HORIZONTAL);
        l.setGravity(Gravity.CENTER_VERTICAL);
        return l;
    }

    // ---------------- login ----------------
    private void showLogin() {
        root.removeAllViews();
        TextView title = text("Midas Mesh", GOLD, 26);
        root.addView(title);
        root.addView(text("Sign in to browse and download models", MUTED, 14));
        final EditText server = new EditText(this);
        server.setHint("Server URL");
        server.setText(EngineHolder.server(this));
        server.setTextColor(TEXT);
        server.setHintTextColor(MUTED);
        final EditText user = new EditText(this);
        user.setHint("Username or email");
        user.setTextColor(TEXT);
        user.setHintTextColor(MUTED);
        final EditText pass = new EditText(this);
        pass.setHint("Password");
        pass.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
        pass.setTextColor(TEXT);
        pass.setHintTextColor(MUTED);
        root.addView(server);
        root.addView(user);
        root.addView(pass);
        final TextView err = text("", Color.parseColor("#E05A5A"), 13);
        Button login = button("Sign In", true);
        root.addView(login);
        root.addView(err);
        Button web = button("Open website / create account", false);
        root.addView(web);
        web.setOnClickListener(v -> startActivity(new Intent(this, MainActivity.class)));
        login.setOnClickListener(v -> {
            final String base = server.getText().toString().trim().replaceAll("/+$", "");
            final String u = user.getText().toString().trim();
            final String p = pass.getText().toString();
            err.setText("Signing in...");
            new Thread(() -> {
                try {
                    String body = "{\"username\":\"" + jsonEsc(u) + "\",\"password\":\"" + jsonEsc(p) + "\"}";
                    HttpURLConnection c = (HttpURLConnection) new URL(base + "/api/auth/login").openConnection();
                    c.setRequestMethod("POST");
                    c.setDoOutput(true);
                    c.setConnectTimeout(15000);
                    c.setReadTimeout(20000);
                    c.setRequestProperty("Content-Type", "application/json");
                    try (OutputStream o = c.getOutputStream()) { o.write(body.getBytes("UTF-8")); }
                    int code = c.getResponseCode();
                    String resp = read(code < 400 ? c.getInputStream() : c.getErrorStream());
                    if (code != 200) throw new Exception("Sign in failed (HTTP " + code + ")");
                    java.util.Map<String, Object> m = CatalogLogic.obj(CatalogLogic.parseJson(resp));
                    final String token = CatalogLogic.str(m, "token");
                    String passkey = "";
                    if (m.get("user") instanceof java.util.Map) passkey = CatalogLogic.str(CatalogLogic.obj(m.get("user")), "passkey");
                    if (token.isEmpty()) throw new Exception("No session token returned");
                    EngineHolder.prefs(this).edit().putString("token", token).putString("passkey", passkey).putString("server", base).apply();
                    engine.setAuthToken(token);
                    ui.post(this::showCatalog);
                } catch (Exception e) {
                    ui.post(() -> err.setText(e.getMessage()));
                }
            }).start();
        });
    }

    private static String jsonEsc(String s) { return s.replace("\\", "\\\\").replace("\"", "\\\""); }

    private static String read(InputStream in) throws Exception {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[16384];
        int n;
        while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
        in.close();
        return out.toString("UTF-8");
    }

    private String api(String path) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(EngineHolder.server(this) + path).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(30000);
        c.setRequestProperty("Authorization", "Bearer " + EngineHolder.prefs(this).getString("token", ""));
        int code = c.getResponseCode();
        if (code == 401) {
            EngineHolder.prefs(this).edit().remove("token").apply();
            ui.post(this::showLogin);
            throw new Exception("Sign in required");
        }
        String body = read(code < 400 ? c.getInputStream() : c.getErrorStream());
        if (code >= 400) throw new Exception("HTTP " + code);
        return body;
    }

    // ---------------- catalog ----------------
    private void showCatalog() {
        root.removeAllViews();
        myModels = false;
        LinearLayout top = row();
        TextView title = text("Midas Mesh Catalog", GOLD, 20);
        top.addView(title, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        Button web = button("Website", false);
        Button settings = button("Settings", false);
        top.addView(web);
        top.addView(settings);
        root.addView(top);
        web.setOnClickListener(v -> startActivity(new Intent(this, MainActivity.class)));
        settings.setOnClickListener(v -> showSettings());

        LinearLayout tabs = row();
        Button cat = button("Catalog", true);
        Button mine = button("My Models", false);
        tabs.addView(cat);
        tabs.addView(mine);
        root.addView(tabs);
        mine.setOnClickListener(v -> showMine());

        LinearLayout searchRow = row();
        search = new EditText(this);
        search.setHint("Search models");
        search.setTextColor(TEXT);
        search.setHintTextColor(MUTED);
        search.setSingleLine(true);
        Button searchBtn = button("Search", true);
        searchRow.addView(search, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        searchRow.addView(searchBtn);
        root.addView(searchRow);
        searchBtn.setOnClickListener(v -> loadCatalog());

        LinearLayout filters = row();
        taskSpin = spinner(filters);
        formatSpin = spinner(filters);
        sizeSpin = spinner(filters);
        sortSpin = spinner(filters);
        root.addView(filters);
        setSpinner(sizeSpin, new String[]{"Any size", "< 1 GB", "1-10 GB", "> 10 GB"});
        setSpinner(sortSpin, new String[]{"Seeders", "Size", "Largest", "Newest", "Name"});
        setSpinner(taskSpin, new String[]{"All tasks"});
        setSpinner(formatSpin, new String[]{"All formats"});
        AdapterView.OnItemSelectedListener relisten = new AdapterView.OnItemSelectedListener() {
            @Override public void onItemSelected(AdapterView<?> p, View v, int pos, long id) { renderCatalog(); }
            @Override public void onNothingSelected(AdapterView<?> p) {}
        };
        for (Spinner s : new Spinner[]{taskSpin, formatSpin, sizeSpin, sortSpin}) s.setOnItemSelectedListener(relisten);

        LinearLayout actions = row();
        Button allBtn = button("Select all", false);
        Button noneBtn = button("Clear", false);
        downloadBtn = button("Download selected", true);
        actions.addView(allBtn);
        actions.addView(noneBtn);
        actions.addView(downloadBtn);
        root.addView(actions);
        allBtn.setOnClickListener(v -> { selection.selectAll(visible); renderCatalog(); });
        noneBtn.setOnClickListener(v -> { selection.clear(); renderCatalog(); });
        downloadBtn.setOnClickListener(v -> downloadSelected());

        status = text("Loading...", MUTED, 13);
        root.addView(status);
        ScrollView sv = new ScrollView(this);
        listBox = new LinearLayout(this);
        listBox.setOrientation(LinearLayout.VERTICAL);
        sv.addView(listBox);
        root.addView(sv, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1));
        loadCatalog();
    }

    private Spinner spinner(LinearLayout parent) {
        Spinner s = new Spinner(this);
        parent.addView(s, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        return s;
    }

    private void setSpinner(Spinner s, String[] items) {
        ArrayAdapter<String> a = new ArrayAdapter<String>(this, android.R.layout.simple_spinner_item, items) {
            @Override public View getView(int pos, View convert, ViewGroup parent) {
                TextView t = (TextView) super.getView(pos, convert, parent);
                t.setTextColor(TEXT);
                t.setTextSize(12);
                return t;
            }
        };
        a.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        int sel = s.getSelectedItemPosition();
        s.setAdapter(a);
        if (sel > 0 && sel < items.length) s.setSelection(sel);
    }

    private void loadCatalog() {
        final String q = search == null ? "" : search.getText().toString().trim();
        status.setText("Loading...");
        new Thread(() -> {
            try {
                List<CatalogLogic.Model> loaded = new ArrayList<>();
                for (int offset = 0; offset < 5000; offset += 100) {
                    String body = api("/api/models?limit=100&offset=" + offset + (q.isEmpty() ? "" : "&q=" + URLEncoder.encode(q, "UTF-8")));
                    List<CatalogLogic.Model> page = CatalogLogic.parseCatalog(body);
                    loaded.addAll(page);
                    if (page.size() < 100) break;
                }
                ui.post(() -> {
                    all.clear();
                    all.addAll(loaded);
                    List<String> tasks = CatalogLogic.distinct(all, true);
                    List<String> formats = CatalogLogic.distinct(all, false);
                    tasks.add(0, "All tasks");
                    formats.add(0, "All formats");
                    setSpinner(taskSpin, tasks.toArray(new String[0]));
                    setSpinner(formatSpin, formats.toArray(new String[0]));
                    renderCatalog();
                });
            } catch (Exception e) {
                ui.post(() -> status.setText("Could not load catalog: " + e.getMessage()));
            }
        }).start();
    }

    private String spinVal(Spinner s, String allLabel) {
        Object o = s == null ? null : s.getSelectedItem();
        String v = o == null ? "" : o.toString();
        return v.equals(allLabel) ? "" : v;
    }

    private void renderCatalog() {
        if (myModels || listBox == null || taskSpin == null) return;
        String task = spinVal(taskSpin, "All tasks");
        String format = spinVal(formatSpin, "All formats");
        int size = Math.max(0, sizeSpin.getSelectedItemPosition());
        String[] sorts = {"seeders", "size", "size_desc", "newest", "name"};
        String sort = sorts[Math.max(0, Math.min(sorts.length - 1, sortSpin.getSelectedItemPosition()))];
        visible = CatalogLogic.sort(CatalogLogic.filter(all, "", task, format, size), sort);
        listBox.removeAllViews();
        for (final CatalogLogic.Model m : visible) {
            LinearLayout r = row();
            r.setBackgroundColor(PANEL);
            r.setPadding(dp(6), dp(6), dp(6), dp(6));
            CheckBox cb = new CheckBox(this);
            cb.setChecked(selection.contains(m.slug));
            cb.setOnCheckedChangeListener((v, on) -> { selection.set(m.slug, on); updateDownloadBtn(); });
            r.addView(cb);
            LinearLayout info = new LinearLayout(this);
            info.setOrientation(LinearLayout.VERTICAL);
            info.addView(text(m.name, TEXT, 15));
            MidasTorrentEngine.SwarmStatus st = findSwarm(m.slug);
            String sub = m.author + " | " + m.task + " | " + m.format + " | " + CatalogLogic.fmtBytes(m.size) + " | SE " + m.seeders;
            if (st != null) sub += " | " + st.state + (st.complete ? "" : " " + pct(st) + "%");
            info.addView(text(sub, MUTED, 12));
            r.addView(info, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
            r.setOnClickListener(v -> showDetail(m));
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            lp.bottomMargin = dp(4);
            listBox.addView(r, lp);
        }
        status.setText(visible.size() + " models | " + selection.size() + " selected | " + EngineHolder.server(this));
        updateDownloadBtn();
    }

    private void updateQueueLabels() {
        if (myModels || visible.isEmpty()) return;
        // refresh state text cheaply by re-rendering only when a job state changed
        String sig = signature();
        if (!sig.equals(lastSig)) { lastSig = sig; renderCatalog(); }
    }
    private String lastSig = "";
    private String signature() {
        StringBuilder b = new StringBuilder();
        for (MidasTorrentEngine.SwarmStatus s : engine.snapshot()) b.append(s.slug).append(s.state).append(pct(s)).append(';');
        return b.toString();
    }

    private static int pct(MidasTorrentEngine.SwarmStatus s) {
        if (s.complete) return 100;
        return s.totalBytes > 0 ? (int) Math.min(100, s.downloaded * 100 / s.totalBytes) : 0;
    }

    private MidasTorrentEngine.SwarmStatus findSwarm(String slug) {
        for (MidasTorrentEngine.SwarmStatus s : engine.snapshot()) if (s.slug.equals(slug)) return s;
        return null;
    }

    private void updateDownloadBtn() {
        if (downloadBtn != null) downloadBtn.setText("Download selected (" + selection.size() + ")");
    }

    private String torrentUrlFor(CatalogLogic.Model m) {
        if (m.torrentUrl != null && m.torrentUrl.startsWith("http")) return m.torrentUrl;
        try { return EngineHolder.server(this) + "/api/models/" + URLEncoder.encode(m.slug, "UTF-8").replace("+", "%20") + "/torrent"; }
        catch (Exception e) { return EngineHolder.server(this) + "/api/models/" + m.slug + "/torrent"; }
    }

    private void downloadSelected() {
        List<String> slugs = selection.list();
        if (slugs.isEmpty()) { toast("Select at least one model"); return; }
        engine.setAuthToken(EngineHolder.prefs(this).getString("token", ""));
        int n = 0;
        for (CatalogLogic.Model m : all) {
            if (slugs.contains(m.slug)) { engine.enqueue(m.slug, torrentUrlFor(m)); n++; }
        }
        selection.clear();
        SeedService.start(this);
        toast("Queued " + n + " download(s)");
        renderCatalog();
    }

    private void showDetail(final CatalogLogic.Model m) {
        new Thread(() -> {
            String detail;
            try {
                String body = api("/api/models/" + URLEncoder.encode(m.slug, "UTF-8").replace("+", "%20"));
                java.util.Map<String, Object> d = CatalogLogic.obj(CatalogLogic.parseJson(body));
                StringBuilder sb = new StringBuilder();
                sb.append(m.author).append("\n");
                sb.append("Task: ").append(m.task).append("\nFormat: ").append(m.format).append("\nSize: ").append(CatalogLogic.fmtBytes(m.size));
                sb.append("\nFiles: ").append(m.fileCount).append("\nSeeders: ").append(m.seeders).append("  Leechers: ").append(m.leechers);
                sb.append("\nAudit: ").append(CatalogLogic.str(d, "audit_status")).append(" ").append(CatalogLogic.str(d, "audit_summary"));
                sb.append("\nLicense: ").append(CatalogLogic.str(d, "license_spdx"));
                sb.append("\nInfohash: ").append(m.infohash);
                sb.append("\n\n").append(CatalogLogic.str(d, "description"));
                detail = sb.toString();
            } catch (Exception e) {
                detail = m.author + "\n" + CatalogLogic.fmtBytes(m.size) + "\n" + m.description;
            }
            final String msg = detail;
            ui.post(() -> new AlertDialog.Builder(this)
                .setTitle(m.name)
                .setMessage(msg)
                .setPositiveButton("Download", (d, w) -> { engine.enqueue(m.slug, torrentUrlFor(m)); SeedService.start(this); toast("Queued " + m.name); })
                .setNeutralButton(selection.contains(m.slug) ? "Unselect" : "Select", (d, w) -> { selection.toggle(m.slug); renderCatalog(); })
                .setNegativeButton("Close", null)
                .show());
        }).start();
    }

    // ---------------- my models ----------------
    private void showMine() {
        myModels = true;
        root.removeAllViews();
        LinearLayout top = row();
        Button back = button("Catalog", false);
        top.addView(back);
        top.addView(text("  My Models", GOLD, 20));
        root.addView(top);
        back.setOnClickListener(v -> showCatalog());
        status = text("", MUTED, 13);
        root.addView(status);
        ScrollView sv = new ScrollView(this);
        listBox = new LinearLayout(this);
        listBox.setOrientation(LinearLayout.VERTICAL);
        sv.addView(listBox);
        root.addView(sv, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1));
        renderMine();
    }

    private String mineSig = "";
    private void renderMine() {
        if (!myModels || listBox == null) return;
        StringBuilder sig = new StringBuilder();
        for (MidasTorrentEngine.SwarmStatus s : engine.snapshot()) sig.append(s.slug).append(s.state).append(pct(s)).append(s.uploaded).append(';');
        if (sig.toString().equals(mineSig) && listBox.getChildCount() > 0) return;
        mineSig = sig.toString();
        listBox.removeAllViews();
        List<MidasTorrentEngine.SwarmStatus> list = engine.snapshot();
        status.setText(list.size() + " model(s) | storage: " + engine.getModelsDir().getAbsolutePath() + " | auto-seed " + (engine.isAutoSeed() ? "on" : "off"));
        for (final MidasTorrentEngine.SwarmStatus s : list) {
            LinearLayout box = new LinearLayout(this);
            box.setOrientation(LinearLayout.VERTICAL);
            box.setBackgroundColor(PANEL);
            box.setPadding(dp(8), dp(6), dp(8), dp(6));
            box.addView(text(s.slug, TEXT, 15));
            box.addView(text(s.state + " | " + pct(s) + "% | " + CatalogLogic.fmtBytes(s.downloaded) + " / " + CatalogLogic.fmtBytes(s.totalBytes)
                + " | pieces " + s.verifiedPieces + "/" + s.totalPieces + " | uploaded " + CatalogLogic.fmtBytes(s.uploaded)
                + (s.message.isEmpty() ? "" : " | " + s.message), MUTED, 12));
            ProgressBar pb = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
            pb.setMax(100);
            pb.setProgress(pct(s));
            box.addView(pb);
            LinearLayout btns = row();
            if (!s.complete) {
                boolean paused = s.state.equals("PAUSED");
                Button pr = button(paused ? "Resume" : "Pause", false);
                pr.setOnClickListener(v -> { if (paused) engine.resumeSwarm(s.slug); else engine.pauseSwarm(s.slug); mineSig = ""; renderMine(); });
                btns.addView(pr);
                if (s.state.startsWith("ERROR")) {
                    Button retry = button("Retry", false);
                    retry.setOnClickListener(v -> { engine.resumeSwarm(s.slug); mineSig = ""; });
                    btns.addView(retry);
                }
            }
            Button rm = button("Remove", false);
            rm.setOnClickListener(v -> new AlertDialog.Builder(this).setMessage("Remove " + s.slug + " and delete its files?")
                .setPositiveButton("Delete", (d, w) -> { engine.removeSwarm(s.slug, true); mineSig = ""; renderMine(); })
                .setNegativeButton("Cancel", null).show());
            btns.addView(rm);
            box.addView(btns);
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            lp.bottomMargin = dp(4);
            listBox.addView(box, lp);
        }
    }

    // ---------------- settings ----------------
    private void showSettings() {
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(dp(16), dp(8), dp(16), dp(8));
        final EditText server = new EditText(this);
        server.setHint("Server URL");
        server.setText(EngineHolder.server(this));
        final CheckBox seed = new CheckBox(this);
        seed.setText("Auto-seed downloads (default on)");
        seed.setChecked(CatalogLogic.autoSeedEnabled(EngineHolder.prefs(this).getString("autoSeed", "1")));
        final Spinner storage = new Spinner(this);
        setSpinner(storage, new String[]{"Storage: external app folder", "Storage: internal app folder"});
        storage.setSelection("internal".equals(EngineHolder.prefs(this).getString("storage", "external")) ? 1 : 0);
        box.addView(text("Server URL", MUTED, 13));
        box.addView(server);
        box.addView(seed);
        box.addView(storage);
        new AlertDialog.Builder(this).setTitle("Settings").setView(box)
            .setPositiveButton("Save", (d, w) -> {
                String url = server.getText().toString().trim().replaceAll("/+$", "");
                if (url.isEmpty()) url = EngineHolder.DEFAULT_SERVER;
                String st = storage.getSelectedItemPosition() == 1 ? "internal" : "external";
                EngineHolder.prefs(this).edit().putString("server", url).putString("autoSeed", seed.isChecked() ? "1" : "0").putString("storage", st).apply();
                engine.setAutoSeed(seed.isChecked());
                engine.setStorageDir(EngineHolder.storageDir(this));
                renderCatalog();
            })
            .setNeutralButton("Sign out", (d, w) -> { EngineHolder.prefs(this).edit().remove("token").apply(); showLogin(); })
            .setNegativeButton("Cancel", null).show();
    }

    private void toast(String s) { Toast.makeText(this, s, Toast.LENGTH_SHORT).show(); }
}
