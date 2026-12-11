package com.kumcap.mnemonicquantlab;

import android.content.Context;
import android.content.SharedPreferences;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Bridge from the web app to the home-screen widget: stores today's lines and redraws every widget instance. */
@CapacitorPlugin(name = "WidgetBridge")
public class WidgetBridge extends Plugin {
    static final String PREFS = "mql_widget";

    @PluginMethod
    public void update(PluginCall call) {
        Context ctx = getContext();
        ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
            .putString("title", call.getString("title", ""))
            .putString("line1", call.getString("line1", ""))
            .putString("line2", call.getString("line2", ""))
            .apply();
        TodayWidget.updateAll(ctx);
        call.resolve();
    }

    /** The route the widget asked to open ("today"), cleared once read. */
    @PluginMethod
    public void consumeRoute(PluginCall call) {
        SharedPreferences p = getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String r = p.getString("route", "");
        p.edit().remove("route").apply();
        JSObject o = new JSObject();
        o.put("route", r);
        call.resolve(o);
    }
}
