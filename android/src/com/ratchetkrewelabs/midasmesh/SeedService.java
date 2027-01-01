package com.ratchetkrewelabs.midasmesh;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.IBinder;

/** Foreground service that keeps downloads and seeding running with a notification. */
public class SeedService extends Service {
    private static final String CHANNEL = "midas_seed";

    public static void start(Context c) {
        try {
            Intent i = new Intent(c, SeedService.class);
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i);
        } catch (Exception ignored) {}
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        MidasTorrentEngine engine = EngineHolder.engine(this);
        startForeground(1301, buildNotification(engine));
        engine.setListener(() -> {
            try {
                NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
                nm.notify(1301, buildNotification(engine));
            } catch (Exception ignored) {}
        });
        return START_STICKY;
    }

    private Notification buildNotification(MidasTorrentEngine engine) {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26 && nm.getNotificationChannel(CHANNEL) == null) {
            nm.createNotificationChannel(new NotificationChannel(CHANNEL, "Midas Mesh seeding", NotificationManager.IMPORTANCE_LOW));
        }
        Intent open = new Intent(this, CatalogActivity.class);
        int piFlags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        PendingIntent pi = PendingIntent.getActivity(this, 0, open, piFlags);
        String text = engine.activeCount() + " downloading, " + engine.seedingCount() + " seeding" + (engine.isAutoSeed() ? "" : " (auto-seed off)");
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CHANNEL) : new Notification.Builder(this);
        return b.setContentTitle("Midas Mesh")
            .setContentText(text)
            .setSmallIcon(android.R.drawable.stat_sys_download_done)
            .setContentIntent(pi)
            .setOngoing(true)
            .build();
    }

    @Override
    public IBinder onBind(Intent intent) { return null; }
}
