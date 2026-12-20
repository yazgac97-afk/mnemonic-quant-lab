package com.kumcap.mnemonicquantlab;

import android.content.SharedPreferences;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/**
 * The user's Anthropic API key, encrypted with an AES-GCM key held in the Android Keystore.
 * Only the ciphertext and IV are stored (app-private preferences, excluded from backup in the manifest);
 * the AES key itself cannot be exported from the keystore.
 */
@CapacitorPlugin(name = "SecureKey")
public class SecureKey extends Plugin {
    private static final String ALIAS = "mql_ai_api_key";
    private static final String PREFS = "mql_secure";

    private SecretKey key() throws Exception {
        KeyStore ks = KeyStore.getInstance("AndroidKeyStore");
        ks.load(null);
        if (ks.containsAlias(ALIAS)) return ((KeyStore.SecretKeyEntry) ks.getEntry(ALIAS, null)).getSecretKey();
        KeyGenerator g = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
        g.init(new KeyGenParameterSpec.Builder(ALIAS, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .setKeySize(256)
            .build());
        return g.generateKey();
    }

    private SharedPreferences prefs() { return getContext().getSharedPreferences(PREFS, android.content.Context.MODE_PRIVATE); }

    @PluginMethod
    public void set(PluginCall call) {
        try {
            String v = call.getString("value", "");
            if (v == null || v.isEmpty()) { prefs().edit().clear().apply(); call.resolve(); return; }
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.ENCRYPT_MODE, key());
            byte[] ct = c.doFinal(v.getBytes(StandardCharsets.UTF_8));
            prefs().edit()
                .putString("ct", Base64.encodeToString(ct, Base64.NO_WRAP))
                .putString("iv", Base64.encodeToString(c.getIV(), Base64.NO_WRAP))
                .apply();
            call.resolve();
        } catch (Exception e) {
            call.reject("secure store unavailable");
        }
    }

    @PluginMethod
    public void get(PluginCall call) {
        JSObject o = new JSObject();
        try {
            String ct = prefs().getString("ct", ""), iv = prefs().getString("iv", "");
            if (ct.isEmpty() || iv.isEmpty()) { o.put("value", ""); call.resolve(o); return; }
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.DECRYPT_MODE, key(), new GCMParameterSpec(128, Base64.decode(iv, Base64.NO_WRAP)));
            o.put("value", new String(c.doFinal(Base64.decode(ct, Base64.NO_WRAP)), StandardCharsets.UTF_8));
            call.resolve(o);
        } catch (Exception e) {
            call.reject("secure store unavailable");
        }
    }

    @PluginMethod
    public void remove(PluginCall call) {
        prefs().edit().clear().apply();
        call.resolve();
    }
}
