package com.ratchetkrewelabs.midasmesh;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Restarts seeding after reboot or app update when there are stored downloads and the user is signed in. */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        String a = intent == null ? "" : String.valueOf(intent.getAction());
        if (!Intent.ACTION_BOOT_COMPLETED.equals(a) && !Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) return;
        if (EngineHolder.prefs(context).getString("token", "").isEmpty()) return;
        MidasTorrentEngine engine = EngineHolder.engine(context);
        if (engine.snapshot().isEmpty()) return;
        SeedService.start(context);
    }
}
