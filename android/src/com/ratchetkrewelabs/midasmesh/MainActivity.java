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
        File modelsDir = getExternalFilesDir("models");
        if (modelsDir == null) modelsDir = new File(getFilesDir(), "models");
        engine = new MidasTorrentEngine(modelsDir);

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
        }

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
                org.json.JSONObject o = new org.json.JSONObject(jsonCfg);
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
