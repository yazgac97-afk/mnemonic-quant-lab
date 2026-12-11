package com.kumcap.mnemonicquantlab;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

/** Home-screen widget: today's cards, mistake retries and streak (written by the app); tap opens Today's training. */
public class TodayWidget extends AppWidgetProvider {
    public static final String ACTION_OPEN = "com.kumcap.mql.OPEN_TODAY";

    @Override
    public void onUpdate(Context ctx, AppWidgetManager manager, int[] ids) {
        for (int id : ids) manager.updateAppWidget(id, views(ctx));
    }

    static RemoteViews views(Context ctx) {
        SharedPreferences p = ctx.getSharedPreferences(WidgetBridge.PREFS, Context.MODE_PRIVATE);
        RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.widget_today);
        String title = p.getString("title", "");
        v.setTextViewText(R.id.widget_title, title.isEmpty() ? ctx.getString(R.string.app_name) : title);
        String l1 = p.getString("line1", "");
        v.setTextViewText(R.id.widget_line1, l1.isEmpty() ? ctx.getString(R.string.widget_empty) : l1);
        v.setTextViewText(R.id.widget_line2, p.getString("line2", ""));
        Intent i = new Intent(ctx, MainActivity.class);
        i.setAction(ACTION_OPEN);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(ctx, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        v.setOnClickPendingIntent(R.id.widget_root, pi);
        return v;
    }

    static void updateAll(Context ctx) {
        AppWidgetManager m = AppWidgetManager.getInstance(ctx);
        int[] ids = m.getAppWidgetIds(new ComponentName(ctx, TodayWidget.class));
        for (int id : ids) m.updateAppWidget(id, views(ctx));
    }
}
