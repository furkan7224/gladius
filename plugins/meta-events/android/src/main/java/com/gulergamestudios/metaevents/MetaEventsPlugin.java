package com.gulergamestudios.metaevents;

import android.os.Bundle;
import com.facebook.FacebookSdk;
import com.facebook.appevents.AppEventsLogger;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.math.BigDecimal;
import java.util.Currency;

/**
 * Meta SDK: açılışta SDK'yı başlatır ve "uygulama açıldı" olayını gönderir
 * (uygulama yükleme kampanyalarında yüklemelerin ölçülmesi için).
 * Ayarlar AndroidManifest meta-data: com.facebook.sdk.ApplicationId / ClientToken.
 */
@CapacitorPlugin(name = "MetaEvents")
public class MetaEventsPlugin extends Plugin {
    private AppEventsLogger logger;

    @Override
    public void load() {
        try {
            FacebookSdk.sdkInitialize(getContext().getApplicationContext());
            AppEventsLogger.activateApp(getActivity().getApplication());
            logger = AppEventsLogger.newLogger(getContext());
        } catch (Exception e) {
            android.util.Log.w("MetaEvents", "Meta SDK başlatılamadı", e);
        }
    }

    @PluginMethod
    public void logEvent(PluginCall call) {
        String ad = call.getString("name");
        if (ad == null || ad.isEmpty()) { call.reject("name gerekli"); return; }
        if (logger != null) logger.logEvent(ad);
        call.resolve();
    }

    @PluginMethod
    public void logPurchase(PluginCall call) {
        Double tutar = call.getDouble("amount", 0.0);
        String para = call.getString("currency", "TRY");
        if (logger != null) logger.logPurchase(BigDecimal.valueOf(tutar), Currency.getInstance(para), new Bundle());
        call.resolve();
    }
}
