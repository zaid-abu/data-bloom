package expo.modules.databloomusage

import android.app.AppOpsManager
import android.app.usage.NetworkStats
import android.app.usage.NetworkStatsManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.ConnectivityManager
import android.os.Build
import android.os.Process
import android.provider.Settings
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

@Suppress("DEPRECATION") // NetworkStatsManager takes ConnectivityManager.TYPE_MOBILE.
class DataBloomUsageModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("DataBloomUsage")

    AsyncFunction("getAccess") { access(requireContext()) }

    AsyncFunction("openUsageSettings") {
      val context = requireContext()
      context.startActivity(Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }

    AsyncFunction("readUsage") { start: Double, end: Double, includeApps: Boolean, scope: String ->
      readUsage(requireContext(), start.toLong(), end.toLong(), includeApps, scope)
    }

    AsyncFunction("loadPlan") { preferences().getString("plan", null) }

    AsyncFunction("savePlan") { plan: String? ->
      check(preferences().edit().putString("plan", plan).commit())
    }
  }

  private fun requireContext() =
    checkNotNull(appContext.reactContext) { "Android context unavailable" }

  private fun preferences() =
    requireContext().getSharedPreferences("databloom-plan", Context.MODE_PRIVATE)

  private fun access(context: Context): String {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q ||
      context.getSystemService(NetworkStatsManager::class.java) == null
    ) return "unsupported"

    val appOps = context.getSystemService(AppOpsManager::class.java) ?: return "unsupported"
    val mode = appOps.unsafeCheckOpNoThrow(
      AppOpsManager.OPSTR_GET_USAGE_STATS,
      Process.myUid(),
      context.packageName
    )
    return if (mode == AppOpsManager.MODE_ALLOWED) "granted" else "denied"
  }

  private fun readUsage(
    context: Context,
    start: Long,
    end: Long,
    includeApps: Boolean,
    scope: String
  ): Map<String, Any> {
    val now = System.currentTimeMillis()
    if (start < 0 || start >= end || end > now) return error("invalid-window", true)

    return try {
      if (scope != "mobile-combined" && scope != "wifi") return error("invalid-scope", false)
      when (access(context)) {
        "denied" -> return denied()
        "unsupported" -> return unsupported()
      }
      val manager = context.getSystemService(NetworkStatsManager::class.java) ?: return unsupported()
      val networkType = if (scope == "wifi") ConnectivityManager.TYPE_WIFI else ConnectivityManager.TYPE_MOBILE
      val total = manager.querySummaryForUser(networkType, null, start, end)
        ?.let { Counters(it.rxBytes, it.txBytes) }
        ?: return error("summary-unavailable", true)
      val breakdown = if (includeApps && total.bytes > 0L && access(context) == "granted") {
        readBreakdown(context.packageManager, manager, start, end, total, networkType)
      } else null

      if (access(context) != "granted") return denied()
      val queriedAt = System.currentTimeMillis()
      if (queriedAt < end) return error("clock-changed", true)
      val window = mapOf(
        "scope" to scope,
        "startEpochMs" to start.toDouble(),
        "endEpochMs" to end.toDouble(),
        "queriedAtEpochMs" to queriedAt.toDouble()
      )
      if (total.bytes == 0L) {
        window + ("kind" to "empty")
      } else {
        window + mapOf(
          "kind" to "available",
          "source" to "android-network-stats",
          "accuracy" to "approximate",
          "bytes" to total.bytes.toString(),
          "attribution" to if (breakdown == null) "aggregate" else "uid",
          "buckets" to (breakdown ?: listOf(total.toBucket(null, null, "aggregate")))
        )
      }
    } catch (_: SecurityException) {
      if (access(context) == "denied") denied() else error("query-not-permitted", true)
    } catch (_: ArithmeticException) {
      error("invalid-counters", true)
    } catch (_: Exception) {
      error("query-failed", true)
    }
  }

  private fun readBreakdown(
    packages: PackageManager,
    manager: NetworkStatsManager,
    start: Long,
    end: Long,
    total: Counters,
    networkType: Int
  ): List<Map<String, Any?>>? {
    // A missing or inconsistent breakdown does not invalidate the user's aggregate.
    return try {
      val byUid = mutableMapOf<Int, Counters>()
      val stats = manager.querySummary(networkType, null, start, end) ?: return null
      stats.use {
        val bucket = NetworkStats.Bucket()
        while (stats.hasNextBucket()) {
          if (!stats.getNextBucket(bucket)) return null
          val counters = Counters(bucket.rxBytes, bucket.txBytes)
          if (counters.bytes == 0L) continue
          val uid = bucket.uid.coerceAtLeast(-1)
          byUid[uid] = (byUid[uid] ?: Counters(0, 0)) + counters
        }
      }
      if (byUid.isEmpty()) return null
      val sum = byUid.values.fold(Counters(0, 0)) { current, counters -> current + counters }
      if (sum.rx > total.rx || sum.tx > total.tx) return null
      val remainder = Counters(total.rx - sum.rx, total.tx - sum.tx)
      val rows = byUid.map { (uid, counters) -> resolveBucket(packages, uid, counters) }
      if (remainder.bytes == 0L) rows else rows + remainder.toBucket(null, null, "unknown")
    } catch (_: Exception) {
      null
    }
  }

  private fun resolveBucket(packages: PackageManager, uid: Int, counters: Counters): Map<String, Any?> {
    val names = if (uid >= 0) packages.getPackagesForUid(uid).orEmpty() else emptyArray()
    if (names.size > 1) return counters.toBucket(uid, null, "shared-uid")
    val name = names.singleOrNull() ?: return counters.toBucket(uid, null, "unknown")
    return try {
      val info = packages.getPackageInfo(name, 0)
      val app = info.applicationInfo
      when {
        app == null || app.uid != uid -> counters.toBucket(uid, null, "unknown")
        info.sharedUserId != null -> counters.toBucket(uid, null, "shared-uid")
        else -> counters.toBucket(uid, app.loadLabel(packages).toString(), "resolved")
      }
    } catch (_: PackageManager.NameNotFoundException) {
      counters.toBucket(uid, null, "unknown")
    } catch (_: SecurityException) {
      counters.toBucket(uid, null, "unknown")
    }
  }

  private data class Counters(val rx: Long, val tx: Long) {
    init {
      if (rx < 0 || tx < 0) throw ArithmeticException("Negative counter")
    }

    val bytes: Long = Math.addExact(rx, tx)

    operator fun plus(other: Counters) =
      Counters(Math.addExact(rx, other.rx), Math.addExact(tx, other.tx))

    fun toBucket(uid: Int?, label: String?, attribution: String) = mapOf(
      "uid" to uid,
      "label" to label,
      "packageNames" to emptyList<String>(),
      "rxBytes" to rx.toString(),
      "txBytes" to tx.toString(),
      "attribution" to attribution
    )
  }

  private fun denied() = mapOf(
    "kind" to "denied",
    "access" to "usage-access",
    "queriedAtEpochMs" to System.currentTimeMillis().toDouble()
  )

  private fun unsupported() = mapOf(
    "kind" to "unsupported",
    "capability" to "mobile-network-stats",
    "apiLevel" to Build.VERSION.SDK_INT
  )

  private fun error(code: String, retryable: Boolean) =
    mapOf("kind" to "error", "code" to code, "retryable" to retryable)
}
