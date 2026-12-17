package tz.co.hugotech.hugokid

import android.app.AppOpsManager
import android.app.admin.DevicePolicyManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.os.Process
import android.provider.Settings
import androidx.core.content.ContextCompat
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

object LearningMode {
    private const val PREFS = "hk_learning_mode"
    const val HOME_ALIAS = "tz.co.hugotech.hugokid.HomeAlias"

    private fun prefs(ctx: Context) = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    fun isOn(ctx: Context): Boolean = prefs(ctx).getBoolean("on", false)

    fun setOn(ctx: Context, on: Boolean) {
        prefs(ctx).edit().putBoolean("on", on).remove("pause_until").apply()
        val state = if (on) PackageManager.COMPONENT_ENABLED_STATE_ENABLED
        else PackageManager.COMPONENT_ENABLED_STATE_DISABLED
        try {
            ctx.packageManager.setComponentEnabledSetting(
                ComponentName(ctx.packageName, HOME_ALIAS), state, PackageManager.DONT_KILL_APP
            )
        } catch (e: Exception) {
        }
        val svc = Intent(ctx, GuardService::class.java)
        if (on) ContextCompat.startForegroundService(ctx, svc) else ctx.stopService(svc)
    }

    /* Apps that could switch off or remove the protection. They stay blocked even if a parent allows them by mistake. */
    private val controlApps = setOf(
        "com.transsion.phonemaster", "com.transsion.phonemanager",      // Tecno, Infinix, itel
        "com.samsung.android.lool", "com.samsung.android.sm.devicesecurity",
        "com.miui.securitycenter", "com.miui.cleanmaster", "com.xiaomi.misettings",
        "com.coloros.safecenter", "com.oplus.safecenter", "com.coloros.phonemanager", "com.oplus.phonemanager",
        "com.huawei.systemmanager", "com.hihonor.systemmanager", "com.vivo.permissionmanager", "com.iqoo.secure",
        "com.android.shell",
    )

    fun restrictedApp(ctx: Context, pkg: String): Boolean {
        if (pkg in controlApps) return true
        if (pkg.endsWith(".settings") || pkg.endsWith(".packageinstaller") || pkg.endsWith(".permissioncontroller")) return true
        val homes = ctx.packageManager.queryIntentActivities(Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME), 0)
        return homes.any { it.activityInfo.packageName == pkg }
    }

    fun allowed(ctx: Context): JSONObject =
        try { JSONObject(prefs(ctx).getString("allowed", "{}") ?: "{}") } catch (e: Exception) { JSONObject() }

    fun setAllowed(ctx: Context, json: String) {
        val ok = try { JSONObject(json); true } catch (e: Exception) { false }
        if (ok) prefs(ctx).edit().putString("allowed", json).apply()
    }

    private fun today(): String = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())

    fun usage(ctx: Context): JSONObject {
        val p = prefs(ctx)
        if (p.getString("usage_day", "") != today()) return JSONObject()
        return try { JSONObject(p.getString("usage", "{}") ?: "{}") } catch (e: Exception) { JSONObject() }
    }

    /** Add to today’s app usage and return the total. */
    fun addUsage(ctx: Context, pkg: String, secs: Int): Int {
        val u = usage(ctx)
        val total = u.optInt(pkg, 0) + secs
        u.put(pkg, total)
        prefs(ctx).edit().putString("usage_day", today()).putString("usage", u.toString()).apply()
        return total
    }

    /* For a few minutes, allow only the apps needed for one task (a web link, the camera or choosing a photo),
       instead of switching the whole protection off. Settings and other control apps are never included. */
    fun allowForTask(ctx: Context, packages: Collection<String>, minutes: Int) {
        val until = System.currentTimeMillis() + minutes * 60_000L
        val json = JSONObject()
        packages.filter { it.isNotBlank() && it != ctx.packageName && !restrictedApp(ctx, it) }.forEach { json.put(it, until) }
        prefs(ctx).edit().putString("task_allowed", json.toString()).putLong("task_set_at", System.currentTimeMillis()).apply()
    }
    /* Called when HUGO KID is back in front. A task that started a moment ago (for example right after the
       camera permission question) is still opening, so it is not cleared yet. */
    fun clearTaskApps(ctx: Context) {
        if (System.currentTimeMillis() - prefs(ctx).getLong("task_set_at", 0L) < 4000) return
        prefs(ctx).edit().remove("task_allowed").apply()
    }
    fun taskApps(ctx: Context): List<String> {
        val json = try { JSONObject(prefs(ctx).getString("task_allowed", "{}") ?: "{}") } catch (e: Exception) { JSONObject() }
        val now = System.currentTimeMillis()
        return json.keys().asSequence().filter { json.optLong(it, 0L) > now }.toList()
    }
    fun handlers(ctx: Context, intent: Intent): List<String> = try {
        ctx.packageManager.queryIntentActivities(intent, PackageManager.MATCH_DEFAULT_ONLY).map { it.activityInfo.packageName }.distinct()
    } catch (e: Exception) { emptyList() }

    /* The phone must not put the protection to sleep to save battery. */
    fun ignoresBattery(ctx: Context): Boolean {
        val pm = ctx.getSystemService(Context.POWER_SERVICE) as android.os.PowerManager
        return pm.isIgnoringBatteryOptimizations(ctx.packageName)
    }

    fun pauseUntil(ctx: Context): Long = prefs(ctx).getLong("pause_until", 0L)
    fun pause(ctx: Context, minutes: Int) {
        prefs(ctx).edit().putLong("pause_until", System.currentTimeMillis() + minutes * 60_000L).apply()
    }

    /* ----- Permissions ----- */
    fun hasUsageAccess(ctx: Context): Boolean {
        val ops = ctx.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
        val mode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            ops.unsafeCheckOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), ctx.packageName)
        } else {
            @Suppress("DEPRECATION")
            ops.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), ctx.packageName)
        }
        return mode == AppOpsManager.MODE_ALLOWED
    }

    fun hasOverlay(ctx: Context): Boolean = Settings.canDrawOverlays(ctx)

    fun isDefaultHome(ctx: Context): Boolean {
        val i = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME)
        val r = ctx.packageManager.resolveActivity(i, PackageManager.MATCH_DEFAULT_ONLY)
        return r?.activityInfo?.packageName == ctx.packageName
    }

    fun adminComponent(ctx: Context) = ComponentName(ctx, AdminReceiver::class.java)

    fun isAdmin(ctx: Context): Boolean {
        val dpm = ctx.getSystemService(Context.DEVICE_POLICY_SERVICE) as DevicePolicyManager
        return dpm.isAdminActive(adminComponent(ctx))
    }
}
