package com.ratchetkrewelabs.midasmesh;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.File;

public class MainActivity extends Activity {
    private WebView webView;
    private MidasTorrentEngine engine;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        File modelsDir = getExternalFilesDir("models");
        if (modelsDir == null) modelsDir = new File(getFilesDir(), "models");
        engine = new MidasTorrentEngine(modelsDir);

        webView = new WebView(this);
        WebSettings ws = webView.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setAllowFileAccess(true);
        ws.setAllowUniversalAccessFromFileURLs(true);
        webView.setWebViewClient(new WebViewClient());
        webView.addJavascriptInterface(new MidasBridge(), "MidasNative");
        setContentView(webView);
        webView.loadUrl("file:///android_asset/www/index.html");
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }

    public class MidasBridge {
        @JavascriptInterface
        public void startDownload(String slug, String torrentUrl, String magnetUri) {
            engine.startDownload(slug, torrentUrl);
        }

        @JavascriptInterface
        public void pauseSwarm(String slug) {
            engine.pauseSwarm(slug);
        }

        @JavascriptInterface
        public String getSwarmsJson() {
            return engine.getSwarmsJson();
        }

        @JavascriptInterface
        public void updateSettings(String jsonCfg) {
            try {
                int maxDl = extractInt(jsonCfg, "maxDlKbps", 0);
                int maxUl = extractInt(jsonCfg, "maxUlKbps", 0);
                double ratio = extractDouble(jsonCfg, "seedRatio", 2.0);
                boolean autoSeed = !jsonCfg.contains("\"autoSeed\":false");
                engine.updateSettings(maxDl, maxUl, ratio, autoSeed);
            } catch (Exception ignored) {}
        }

        private int extractInt(String s, String key, int def) {
            int i = s.indexOf("\"" + key + "\":");
            if (i < 0) return def;
            i += key.length() + 3;
            int j = i;
            while (j < s.length() && (Character.isDigit(s.charAt(j)) || s.charAt(j) == '-')) j++;
            return Integer.parseInt(s.substring(i, j));
        }

        private double extractDouble(String s, String key, double def) {
            int i = s.indexOf("\"" + key + "\":");
            if (i < 0) return def;
            i += key.length() + 3;
            int j = i;
            while (j < s.length() && (Character.isDigit(s.charAt(j)) || s.charAt(j) == '.')) j++;
            return Double.parseDouble(s.substring(i, j));
        }
    }
}
