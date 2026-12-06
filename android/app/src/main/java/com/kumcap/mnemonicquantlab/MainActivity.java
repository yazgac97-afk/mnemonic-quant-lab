package com.kumcap.mnemonicquantlab;

import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.os.Bundle;
import android.webkit.WebView;
import androidx.core.content.pm.PackageInfoCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // After an app update, drop the WebView's HTTP disk cache so the new build's files are used.
        // This does not touch localStorage / IndexedDB, so saved progress is kept.
        try {
            PackageInfo info = getPackageManager().getPackageInfo(getPackageName(), 0);
            long code = PackageInfoCompat.getLongVersionCode(info);
            SharedPreferences prefs = getSharedPreferences("mql_boot", MODE_PRIVATE);
            if (prefs.getLong("lastVersionCode", -1L) != code) {
                new WebView(this).clearCache(true);
                prefs.edit().putLong("lastVersionCode", code).apply();
            }
        } catch (Exception ignored) {
            // never block start-up
        }
        super.onCreate(savedInstanceState);
        // Keep the app's own type sizes: do not let the system font scale enlarge the whole web UI
        // (text size is adjustable inside the app, Settings → Text size).
        try {
            if (getBridge() != null && getBridge().getWebView() != null) getBridge().getWebView().getSettings().setTextZoom(100);
        } catch (Exception ignored) {
        }
    }
}
