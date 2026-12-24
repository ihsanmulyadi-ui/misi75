package id.ihsan.misi75;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

/**
 * Pengingat harian Misi 75: menjadwalkan alarm, menampilkan notifikasi,
 * dan menjadwal ulang setelah HP dinyalakan ulang atau aplikasi diperbarui.
 * Daftar pengingat dikirim dari aplikasi web lewat Android.setReminders(json).
 */
public class ReminderReceiver extends BroadcastReceiver {

    static final String ACTION = "id.ihsan.misi75.REMIND";
    static final String CHANNEL = "misi75_reminder";
    private static final String PREFS = "misi75_reminders";

    @Override
    public void onReceive(Context ctx, Intent intent) {
        String a = intent.getAction();
        if (ACTION.equals(a)) {
            int id = intent.getIntExtra("id", -1);
            JSONObject r = find(ctx, id);
            if (r == null) return;
            if (!skippedToday(r)) {
                show(ctx, id, r.optString("title", "Misi 75"), r.optString("text", ""));
            }
            schedule(ctx, r);
        } else if (Intent.ACTION_BOOT_COMPLETED.equals(a) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) {
            scheduleAll(ctx);
        }
    }

    /** Simpan daftar baru, batalkan alarm lama, jadwalkan yang baru. */
    static void save(Context ctx, String json) {
        SharedPreferences p = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        JSONArray old = list(ctx);
        for (int i = 0; i < old.length(); i++) {
            cancel(ctx, old.optJSONObject(i).optInt("id"));
        }
        p.edit().putString("list", json == null ? "[]" : json).apply();
        scheduleAll(ctx);
    }

    static void scheduleAll(Context ctx) {
        JSONArray arr = list(ctx);
        for (int i = 0; i < arr.length(); i++) {
            JSONObject r = arr.optJSONObject(i);
            if (r != null) schedule(ctx, r);
        }
    }

    private static JSONArray list(Context ctx) {
        try {
            String s = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("list", "[]");
            return new JSONArray(s);
        } catch (Exception e) {
            return new JSONArray();
        }
    }

    private static JSONObject find(Context ctx, int id) {
        JSONArray arr = list(ctx);
        for (int i = 0; i < arr.length(); i++) {
            JSONObject r = arr.optJSONObject(i);
            if (r != null && r.optInt("id") == id) return r;
        }
        return null;
    }

    /** Pengingat minum dilewati selama rentang tanggal tertentu (mis. Ramadan). */
    private static boolean skippedToday(JSONObject r) {
        String from = r.optString("skipFrom", ""), to = r.optString("skipTo", "");
        if (from.isEmpty() || to.isEmpty()) return false;
        String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
        return today.compareTo(from) >= 0 && today.compareTo(to) <= 0;
    }

    private static PendingIntent pending(Context ctx, int id) {
        Intent i = new Intent(ctx, ReminderReceiver.class).setAction(ACTION).putExtra("id", id);
        return PendingIntent.getBroadcast(ctx, id, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void cancel(Context ctx, int id) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.cancel(pending(ctx, id));
    }

    /** Jadwalkan kemunculan berikutnya (hari dalam "days": 0 = Minggu … 6 = Sabtu). */
    private static void schedule(Context ctx, JSONObject r) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        JSONArray days = r.optJSONArray("days");
        int h = r.optInt("h", 8), m = r.optInt("m", 0);
        Calendar now = Calendar.getInstance();
        for (int add = 0; add <= 7; add++) {
            Calendar c = (Calendar) now.clone();
            c.add(Calendar.DAY_OF_YEAR, add);
            c.set(Calendar.HOUR_OF_DAY, h);
            c.set(Calendar.MINUTE, m);
            c.set(Calendar.SECOND, 0);
            c.set(Calendar.MILLISECOND, 0);
            if (c.getTimeInMillis() <= now.getTimeInMillis() + 1000) continue;
            int dow = c.get(Calendar.DAY_OF_WEEK) - 1;
            if (days != null && !contains(days, dow)) continue;
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, c.getTimeInMillis(), pending(ctx, r.optInt("id")));
            return;
        }
    }

    private static boolean contains(JSONArray a, int v) {
        for (int i = 0; i < a.length(); i++) if (a.optInt(i, -1) == v) return true;
        return false;
    }

    static void show(Context ctx, int id, String title, String text) {
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "Pengingat harian", NotificationManager.IMPORTANCE_DEFAULT);
            ch.setDescription("Latihan, minum air, dan timbang");
            nm.createNotificationChannel(ch);
            b = new Notification.Builder(ctx, CHANNEL);
        } else {
            b = new Notification.Builder(ctx);
        }
        Intent open = new Intent(ctx, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(ctx, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        b.setSmallIcon(R.drawable.ic_notif)
                .setContentTitle(title)
                .setContentText(text)
                .setStyle(new Notification.BigTextStyle().bigText(text))
                .setContentIntent(pi)
                .setAutoCancel(true);
        nm.notify(id, b.build());
    }
}
