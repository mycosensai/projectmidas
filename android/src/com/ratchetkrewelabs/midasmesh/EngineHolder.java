package com.ratchetkrewelabs.midasmesh;

import android.content.Context;
import android.content.SharedPreferences;
import java.io.File;

/** Process-wide engine and settings shared by the activities, service and boot receiver. */
public final class EngineHolder {
    public static final String DEFAULT_SERVER = "http://cyberdash.tailc1349b.ts.net:8790";
    private static MidasTorrentEngine engine;

    private EngineHolder() {}

    public static SharedPreferences prefs(Context c) {
        return c.getApplicationContext().getSharedPreferences("midas", Context.MODE_PRIVATE);
    }

    public static synchronized MidasTorrentEngine engine(Context c) {
        if (engine == null) {
            Context app = c.getApplicationContext();
            engine = new MidasTorrentEngine(storageDir(app));
            SharedPreferences p = prefs(app);
            engine.setAuthToken(p.getString("token", ""));
            engine.updateSettings(p.getInt("maxDlKbps", 0), p.getInt("maxUlKbps", 0),
                Double.longBitsToDouble(p.getLong("seedRatio", Double.doubleToLongBits(0.0))),
                CatalogLogic.autoSeedEnabled(p.getString("autoSeed", "1")));
            engine.restoreState();
        }
        return engine;
    }

    public static File storageDir(Context c) {
        String choice = prefs(c).getString("storage", "external");
        File dir = null;
        if ("external".equals(choice)) dir = c.getExternalFilesDir("models");
        if (dir == null) dir = new File(c.getFilesDir(), "models");
        if (!dir.exists()) dir.mkdirs();
        return dir;
    }

    public static String server(Context c) {
        String s = prefs(c).getString("server", DEFAULT_SERVER);
        if (s != null && s.trim().replaceAll("/+$", "").equals("http://cyberdash.tailc1349b.ts.net:8787")) {
            // Old default; 8787 on cyberdash is now Agorasgard Office. Other saved URLs are kept.
            s = DEFAULT_SERVER;
            prefs(c).edit().putString("server", DEFAULT_SERVER).apply();
        }
        return s == null || s.trim().isEmpty() ? DEFAULT_SERVER : s.trim().replaceAll("/+$", "");
    }
}
