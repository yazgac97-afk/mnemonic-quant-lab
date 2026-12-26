package com.kumcap.mnemonicquantlab;

import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.os.Bundle;
import android.webkit.WebView;
import androidx.core.content.pm.PackageInfoCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // the app's own theme before anything touches the window (no splash background or title bar left on views)
        setTheme(R.style.AppTheme_NoActionBar);
        registerPlugin(WidgetBridge.class);
        registerPlugin(SecureKey.class);
        noteWidgetOpen(getIntent());
        // After an app update, drop the WebView's HTTP disk cache so the new build's files are used.
        // This does not touch localStorage / IndexedDB, so saved progress is kept.
        try {
            PackageInfo info = getPackageManager().getPackageInfo(getPackageName(), 0);
            long code = PackageInfoCompat.getLongVersionCode(info);
            SharedPreferences prefs = getSharedPreferences("mql_boot", MODE_PRIVATE);
            if (prefs.getLong("lastVersionCode", -1L) != code) {
                new WebView(getApplicationContext()).clearCache(true); // app context: the activity window is not involved
                prefs.edit().putLong("lastVersionCode", code).apply();
            }
        } catch (Exception ignored) {
            // never block start-up
        }
        super.onCreate(savedInstanceState);
        try {
            if (getSupportActionBar() != null) getSupportActionBar().hide();
        } catch (Exception ignored) {
        }
        // Keep the app's own type sizes: do not let the system font scale enlarge the whole web UI
        // (text size is adjustable inside the app, Settings → Text size).
        try {
            if (getBridge() != null && getBridge().getWebView() != null) getBridge().getWebView().getSettings().setTextZoom(100);
        } catch (Exception ignored) {
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        noteWidgetOpen(intent);
    }

    /** A tap on the home-screen widget asks the web app to open Today's training (read via WidgetBridge.consumeRoute). */
    private void noteWidgetOpen(Intent intent) {
        if (intent != null && TodayWidget.ACTION_OPEN.equals(intent.getAction())) {
            getSharedPreferences(WidgetBridge.PREFS, MODE_PRIVATE).edit().putString("route", "today").apply();
        }
    }
}
