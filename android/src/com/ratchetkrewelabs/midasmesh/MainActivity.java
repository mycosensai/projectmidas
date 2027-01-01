package com.ratchetkrewelabs.midasmesh;

import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.File;

public class MainActivity extends Activity {
    private static final int FILE_CHOOSER_REQ = 4101;
    private WebView webView;
    private MidasTorrentEngine engine;
    private ValueCallback<Uri[]> filePathCallback;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        engine = EngineHolder.engine(this);

        webView = new WebView(this);
        WebSettings ws = webView.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setAllowFileAccess(true);
        ws.setAllowContentAccess(true);
        ws.setAllowUniversalAccessFromFileURLs(true);
        webView.setWebViewClient(new WebViewClient());
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (filePathCallback != null) {
                    filePathCallback.onReceiveValue(null);
                }
                filePathCallback = callback;
                Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("*/*");
                intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                try {
                    startActivityForResult(Intent.createChooser(intent, "Choose Model File(s)"), FILE_CHOOSER_REQ);
                    return true;
                } catch (Exception e) {
                    filePathCallback = null;
                    return false;
                }
            }
        });
        webView.addJavascriptInterface(new MidasBridge(), "MidasNative");
        if (android.os.Build.VERSION.SDK_INT >= 33 && checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{ android.Manifest.permission.POST_NOTIFICATIONS }, 1302);
        }
        setContentView(webView);
        webView.loadUrl("file:///android_asset/www/index.html");
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == FILE_CHOOSER_REQ && filePathCallback != null) {
            Uri[] results = null;
            if (resultCode == RESULT_OK && data != null) {
                ClipData clip = data.getClipData();
                if (clip != null && clip.getItemCount() > 0) {
                    results = new Uri[clip.getItemCount()];
                    for (int i = 0; i < clip.getItemCount(); i++) {
                        results[i] = clip.getItemAt(i).getUri();
                    }
                } else if (data.getData() != null) {
                    results = new Uri[]{ data.getData() };
                }
            }
            filePathCallback.onReceiveValue(results);
            filePathCallback = null;
        }
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }

    public class MidasBridge {
        @JavascriptInterface
        public void setAuthToken(String token) {
            engine.setAuthToken(token);
            EngineHolder.prefs(MainActivity.this).edit().putString("token", token == null ? "" : token).apply();
        }

        /** Called by the website with the current server URL so the native catalog uses the same server. */
        @JavascriptInterface
        public void setServerUrl(String url) {
            if (url != null && url.startsWith("http")) EngineHolder.prefs(MainActivity.this).edit().putString("server", url.replaceAll("/+$", "")).apply();
        }

        @JavascriptInterface
        public void openCatalog() {
            runOnUiThread(() -> startActivity(new Intent(MainActivity.this, CatalogActivity.class)));
        }

        @JavascriptInterface
        public void startDownload(String slug, String torrentUrl, String magnetUri) {
            engine.startDownload(slug, torrentUrl);
            SeedService.start(MainActivity.this);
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
                org.json.JSONObject o = new org.json.JSONObject(jsonCfg);
                EngineHolder.prefs(MainActivity.this).edit().putString("autoSeed", o.optBoolean("autoSeed", true) ? "1" : "0")
                    .putInt("maxDlKbps", o.optInt("maxDlKbps", 0)).putInt("maxUlKbps", o.optInt("maxUlKbps", 0)).apply();
                engine.updateSettings(
                    o.optInt("maxDlKbps", 0),
                    o.optInt("maxUlKbps", 0),
                    o.optDouble("seedRatio", 2.0),
                    o.optBoolean("autoSeed", true)
                );
            } catch (Exception ignored) {}
        }
    }
}
