# DataBloom implementation plan

## Purpose and current boundary

DataBloom is an Android-only Expo SDK 58 starter for a private mobile-data usage dashboard. The checked-in UI is a deterministic demo, not a device monitor. It uses `src/features/usage/demo-repository.ts`, and its fictional labels and byte counts must never be represented as device measurements. There is no native usage reader, persistence, account, network service, or scheduled collection in the current scaffold.

The intended product is a local-first Android app. It may query combined mobile data through Android `NetworkStatsManager` only after a physical-device feasibility spike and explicit special Usage Access/AppOps consent. It must not claim per-SIM or VPN usage. Query with a null subscriber ID where the API supports it. Attribute by UID, show unresolved/shared attribution as unknown or grouped, and do not add broad package visibility by default. Results can be approximate, stale, denied, empty, or unavailable; these are meaningful states, not zero or exact current totals.

Current app routes: Home, Apps, and Plan under `src/app/(tabs)/`. Theme source is `src/theme/index.ts` (Paper MD3 light/dark roles, typography, shape, and spacing). The usage seam is `src/features/usage/`. Expo development-client scripts and Android EAS profiles are present. Android package `com.databloom.app` is provisional. Node 24/npm is the expected JS toolchain. Native Android build and physical-device validation are not established by JS checks.

## Experimental live-data decision (LIVE-001)

The maintainer approved integrating a manually tested Android build before
DB-008 so they can exercise the real app on a physical device. This changes the
implementation order for the test build only; DB-007/G04, DB-008/G06 and all
native, privacy, accessibility and release acceptance gates still require
their recorded evidence. The alternatives were a standalone feasibility probe
first or deferring all native work. Revisit after grant/deny/revoke, bounded
mobile/Wi-Fi traffic and attribution tests on the physical device.

The test build starts in device mode, with an explicit separate demo option.
It queries separate combined-mobile and Wi-Fi usage on demand on Android 10+ using a null
subscriber ID. The query is scoped to the Android user. No usage is saved or
sent off-device. Only the optional user-entered plan is saved locally and
excluded from backup. Reads use the device's current local time zone; changing
the plan or traveling may change the next read's boundaries. There is no
persisted history, background collection or notification delivery in this
test build. These are experimental choices until device and policy review.

## Product principles and non-goals

### Product principles

- **Tell the truth about the measurement.** Android network accounting is not necessarily carrier billing. Label intervals, freshness, and approximation; never present unavailable data as zero.
- **Ask only when useful.** Explain Usage Access at the point it is needed, allow decline, and retain an honest limited/demo experience rather than repeatedly prompting.
- **Minimize collection.** Query the smallest interval and data shape that supports the screen. Keep usage on device unless a separately reviewed feature explicitly changes that decision.
- **Include unattributed bytes.** UID-to-package resolution can be partial or many-to-one. Preserve accounting totals and label uncertainty; do not hide bytes to make a chart look tidy.
- **Design for interruption.** AppOps may change in Settings, background work can be deferred, the process can die, and the device may travel across time zones. Re-check capabilities and derive state from durable facts.
- **Make every chart readable without a chart.** Give a text summary, labels, units, and ordering that work with TalkBack, large fonts, and reduced motion.
- **Separate demo and device sources.** Demo fixtures are deterministic and visibly labeled. They are never a fallback masquerading as actual usage.

### Non-goals and explicit exclusions

- iOS usage collection or a cross-platform parity promise.
- Per-SIM reporting, VPN attribution, Wi-Fi-as-mobile totals, subscriber identity storage, or carrier invoice reconciliation.
- Broad package visibility solely to improve app names/icons. No speculative manifest query expansion.
- Account creation, cloud sync, analytics upload, advertising profiles, or remote storage of raw usage in this phase.
- Exact real-time totals, exact alarm delivery, guaranteed background execution, or precise notification timing.
- Claiming that plan limits are supplied by a carrier. A user-entered allowance/reset day is a local planning aid.
- Treating usage access as an ordinary runtime permission or claiming an Android Settings result means access was granted.

### Decision record format

For any change to these principles, record: decision ID/date, question, alternatives, user/privacy impact, compatibility impact, chosen behavior, evidence, and revisiting trigger. A policy or technical uncertainty is a blocker to the relevant gate, not a reason to silently broaden collection.

## Reference documentation

These are primary documentation starting points. Recheck version-specific behavior and Play policy at implementation and submission time; documentation alone does not substitute for physical-device observations.

### Android platform and privacy

- [NetworkStatsManager](https://developer.android.com/reference/android/app/usage/NetworkStatsManager) - query APIs, access requirements, bucket semantics, subscriber ID argument.
- [NetworkStats.Bucket](https://developer.android.com/reference/android/app/usage/NetworkStats.Bucket) - bucket fields, byte counters, and time interval.
- [UsageStatsManager](https://developer.android.com/reference/android/app/usage/UsageStatsManager) - Usage Access related APIs and access checks.
- [AppOpsManager](https://developer.android.com/reference/android/app/AppOpsManager) - operation model; verify supported operation names and modes per API.
- [Settings.ACTION_USAGE_ACCESS_SETTINGS](https://developer.android.com/reference/android/provider/Settings#ACTION_USAGE_ACCESS_SETTINGS) - user-managed special access settings destination.
- [Request special permissions](https://developer.android.com/training/permissions/requesting-special) - explain and request special access.
- [Package visibility filtering](https://developer.android.com/training/package-visibility) - default visibility and narrowly scoped queries.
- [Android background tasks](https://developer.android.com/develop/background-work/background-tasks) and [WorkManager](https://developer.android.com/topic/libraries/architecture/workmanager) - deferred work and constraints.
- [Android notification runtime permission](https://developer.android.com/develop/ui/views/notifications/notification-permission) - API 33+ user permission behavior.
- [Android accessibility principles](https://developer.android.com/guide/topics/ui/accessibility) - semantics and assistive technology.
- [Android time zones and date-time](https://developer.android.com/reference/java/time/package-summary) - use `java.time` concepts for local cycle boundaries, with explicit zone policy.

### Expo and native module integration

- [Expo SDK 58 documentation](https://docs.expo.dev/versions/v58.0.0/) - project-version-specific API reference.
- [Expo development builds](https://docs.expo.dev/develop/development-builds/introduction/) - dev-client development workflow.
- [Expo Modules API](https://docs.expo.dev/modules/overview/) - local module architecture.
- [Android Expo module guide](https://docs.expo.dev/modules/native-module-tutorial/) - native module implementation and JS interface.
- [Continuous Native Generation](https://docs.expo.dev/workflow/continuous-native-generation/) - generated native projects and config plugins.
- [EAS Build profiles](https://docs.expo.dev/build/eas-json/) - profile configuration and artifact workflow.

### Material and Play

- [Material 3 expressive](https://m3.material.io/blog/building-with-m3-expressive) - expressive design direction and principles.
- [Material 3 color roles](https://m3.material.io/styles/color/roles) - semantic role definitions.
- [Material 3 typography](https://m3.material.io/styles/typography/overview) - hierarchy and type roles.
- [Material 3 shape](https://m3.material.io/styles/shape/overview) - shape system.
- [Material motion](https://m3.material.io/styles/motion/overview) - motion principles; respect reduced-motion settings.
- [Google Play User Data policy](https://support.google.com/googleplay/android-developer/answer/10144311) - personal and sensitive data handling.
- [Google Play prominent disclosure and consent](https://support.google.com/googleplay/android-developer/answer/11150561) - disclosure expectations.
- [Google Play Data safety](https://support.google.com/googleplay/android-developer/answer/10787469) - store form and data-practice declarations.
- [Google Play permissions policy](https://support.google.com/googleplay/android-developer/answer/9888170) - permissions and API use policy.

## Native capability and result contract

This contract is a design target, not a statement that the current repository has implemented native types. Keep the module result explicit and serializable across Kotlin/JS. Avoid overloaded nullable fields whose meaning depends on guessing.

### Proposed typed result

```text
UsageReadResult =
  | { kind: "available",
      source: "android-network-stats",
      scope: "mobile-combined",
      startEpochMs: integer,
      endEpochMs: integer,
      queriedAtEpochMs: integer,
      accuracy: "approximate" | "platform-reported",
      bytes: nonnegative-integer-string,
      attribution: "uid" | "aggregate",
      buckets: UsageBucket[] }
  | { kind: "empty", scope, startEpochMs, endEpochMs, queriedAtEpochMs }
  | { kind: "denied", access: "usage-access", queriedAtEpochMs }
  | { kind: "unsupported", capability: string, apiLevel: integer }
  | { kind: "error", code: stable-code, retryable: boolean }

UsageBucket = {
  uid: integer | null,
  packageNames: string[],
  label: string | null,
  rxBytes: nonnegative-integer-string,
  txBytes: nonnegative-integer-string,
  attribution: "resolved" | "shared-uid" | "unknown" | "aggregate"
}
```

- Use decimal integer strings at the JS bridge if native counters could exceed JS safe integer range. Convert to `bigint` for arithmetic and only format at the display edge. Do not cast a large native `Long` to JS `number` without an explicit safe bound.
- `bytes` is a documented total for the query interval. If derived from buckets, test sum reconciliation and avoid counting the same aggregate and per-UID results twice.
- `queriedAtEpochMs` is the read timestamp; interval end is not necessarily a live point-in-time measure. UI freshness must derive from timestamps and known API semantics.
- `accuracy` should never say exact unless the platform contract and observed behavior justify it. Default phrasing should communicate approximate accounting.
- Empty means a successful query returned no accounted data for that interval. Denied means access is absent. Unsupported means a capability/API cannot be used. Error means query failed. None of these imply a numeric zero reading.
- If the Android API omits per-UID detail, return an aggregate bucket with aggregate attribution, not an invented app breakdown.
- Every native exception must map to a stable error code safe for user display and diagnostics. Do not put package lists, usage counters, or personal details in logs by default.

### Capability contract

At app start and whenever the app returns to foreground, obtain a fresh capability snapshot:

```text
CapabilitySnapshot = {
  apiLevel: integer,
  usageAccess: "granted" | "not-granted" | "unknown",
  aggregateMobileQuery: "supported" | "unsupported" | "unknown",
  uidBreakdown: "supported" | "unsupported" | "unknown",
  nullSubscriberQuery: "supported" | "unsupported" | "unknown",
  checkedAtEpochMs: integer
}
```

- Capability results are observations, not permanent promises. Recheck after Settings return, on resume, and before a protected read.
- Keep API availability separate from permission state and query outcome. A supported API with denied access is not unsupported; a granted setting with OEM query failure is not an empty result.
- Native module absence in a web/JS-only environment maps to unsupported. It must not fall through to the demo repository unless the UI is explicitly in demo mode.
- Record only capability booleans/state required to select behavior; do not persist a device fingerprint or detailed OEM identity without a reviewed need.

### Permission and read state transitions

1. `unknown` on cold start - perform a capability/access check. Render a neutral loading state; do not request access automatically.
2. `not-granted` - show an explanation and a user-triggered "Open Usage Access settings" action. Keep a "Not now" path.
3. `settings-open` - launch the Android settings action in a try/catch. If unavailable, show manual Settings directions and retain the screen.
4. `awaiting-return` - do not infer a grant from activity result. On app resume, re-check AppOps/capability.
5. `granted` - enable a user-visible refresh/read. Query the selected interval and convert native result to typed success, empty, or error.
6. `revoked` - on resume or pre-read check, stop protected queries, cancel or pause dependent scheduled work, mark cached readings stale, and explain recovery.
7. `unsupported` - state that this device/configuration is unsupported; do not loop the user into Settings.
8. `query-error` - preserve the last value only as stale with its timestamp, if policy permits; expose retry when safe. Never silently relabel it current.
9. `demo` - only when the user/build has selected demo mode, keep a persistent demo label and do not combine fixture and device totals.

Tests must cover every transition, app process recreation during Settings, repeated resume callbacks, access revocation before a queued worker runs, and Settings intents that throw or resolve without actual access.

## Physical-device feasibility protocol and matrix

No physical device is currently validated. Do not close DB-008 with emulator-only evidence, screenshots without steps, a successful JS export, or a single observed total. This protocol is intended to bound collection and prevent accidental capture of personal usage.

### Test preparation and bounded traffic

- Use a dedicated test device/SIM or a consenting test operator. Record OS/API, OEM/model, carrier class, data saver state, mobile-data state, time zone, and whether Usage Access was already enabled. Do not record a phone number, subscriber ID, account name, or real package activity list.
- Use a short isolated test interval (target 10-20 minutes), with a known baseline and an operator-controlled mobile-data transfer target of approximately 20-50 MB. Disable Wi-Fi during the controlled mobile test and use a local test endpoint under the operator's control. Stop once sufficient signal exists; do not generate large traffic or test on an unsuspecting user's device.
- Use separate short phases: baseline read; deny access; grant Usage Access; controlled foreground transfer; wait for counters to settle; query same interval; revoke; return to app and re-read. Repeat only if the result is ambiguous. Record bytes shown by the endpoint and Android/system UI as context, not as a ground-truth equivalence claim.
- If comparing per-UID, use one known test app and one second app in separate sub-intervals. Include an unknown/unresolvable UID case only with synthetic or disposable test packages. Avoid collecting unrelated installed-package inventory.
- Capture query interval, timestamps, raw aggregate byte counts, state, and a redacted screen/log reference. Do not capture subscriber ID, actual app names unrelated to the test, or user traffic destinations.
- Do not call this a carrier billing accuracy test. Difference may be caused by rounding, protocol overhead, delayed buckets, shared system traffic, or API semantics.

### Go/no-go criteria

**Proceed** only if (a) access can be explained and checked reliably, (b) a useful combined-mobile interval can be queried on the intended support floor, (c) behavior is stable enough to label appropriately, (d) unresolved attribution can be retained without broad visibility, and (e) privacy/policy review accepts the intended use.

**Narrow support** if behavior is reliable only on a documented subset of API/OEM combinations. The app must detect or safely handle the excluded cases and not imply broad support.

**Stop native collection** if a meaningful query cannot be obtained without disallowed scope, broad package visibility, subscriber identity, hidden APIs, an inaccurate claim, or an unacceptable privacy/policy posture. Keep the product as a clearly identified local planning/demo tool or select a separately reviewed data source; do not simulate readings.

### Compatibility matrix template

| Run | Device/model (redacted) | Android/API | OEM build | Usage Access check | Aggregate query | UID detail | Null subscriber | Freshness/interval | Observed limitation | Decision |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Pending | | | | | | | | | | |

For each row, attach test steps and a bounded-traffic record using the evidence template. Include at least the minimum supported API, a current Android release, and distinct OEM families if the product claims those families. State explicitly when a column is not testable. The final DB-008 record contains go/narrow/stop, evidence IDs, supported interval semantics, and unresolved risks.

## Storage, billing-cycle, and arithmetic rules

### Storage contract

- Prefer on-demand native reads and in-memory presentation until repeated-read behavior, retention needs, and privacy review justify a cache.
- If caching is justified, store only cycle totals/buckets necessary for trends, source timestamp, interval, schema version, and an explicit stale marker. Avoid storing raw network identities, subscriber identifiers, traffic destinations, or unneeded package inventory.
- Store counters as integer decimal bytes. In Kotlin use `Long` with overflow checks; at JS serialization use decimal strings; in domain logic use `bigint` where needed. Reject negative counters and guard additions/multiplications.
- Make writes atomic and versioned. A malformed/migrated cache becomes unavailable with an explanation, not a zero. A fresh native read may replace stale cache; failed reads cannot advance timestamps.
- Encrypting app-private data is not a substitute for minimization. Define whether Android backup can include it; default to excluding sensitive usage cache from cloud/device backup unless the user explicitly chooses an understood export.
- Reset is idempotent: clear local usage history/cache, plan preferences if the user chooses, and notification dedupe state. It must not revoke Android's system-level Usage Access; explain that separately.

### Cycle boundary policy

- Distinguish the Android query interval from the user's billing/planning cycle. Do not assume `NetworkStatsManager` buckets align with carrier billing periods.
- Store a reset day `r` in 1..31 and an IANA/Android `ZoneId` policy. Default to the device's current zone at cycle computation, but decide explicitly whether a cycle locks its zone at creation or follows travel. Recommended: record the zone used for each cycle and do not silently rewrite historical boundaries after travel.
- For a month with fewer than `r` days, clamp the cycle boundary to that month's final day. A cycle begins at the local start of that boundary date and ends at the next local boundary (exclusive). Use zone-aware calendar arithmetic, not `24 * 60 * 60 * 1000` additions.
- Convert local boundary instants through the selected zone. DST days can be 23 or 25 hours; the calendar date boundary still applies. Handle invalid/ambiguous local midnight according to `java.time` zone rules and test the result.
- Keep input counters and all sums in integer bytes. Decimal display uses 1000-based units (KB/MB/GB), deterministic rounding, and a textual exact byte count where useful. Display rounding must not feed calculations.

### Worked boundary examples

Assume reset day 31 and zone `America/Los_Angeles` unless a row states otherwise:

| Example | Expected boundary behavior |
| --- | --- |
| Non-leap February 2025 | February's boundary clamps to Feb 28 local start; next cycle boundary is Mar 31 local start. No synthetic Feb 31 instant. |
| Leap February 2024 | February boundary clamps to Feb 29 local start; next boundary is Mar 31 local start. |
| Reset day 30 in April | April boundary is Apr 30; May boundary is May 30. The monthly interval is calendar-based, not 30*24h. |
| Reset day 1 across spring DST | Boundary at local midnight on the first of each month. The interval may contain one 23-hour calendar day; do not add a fixed 24 hours to derive next day. |
| Reset day 1 across fall DST | The interval may contain one 25-hour calendar day. No duplicate/missing date should result from elapsed-time arithmetic. |
| Travel from Los Angeles to Tokyo mid-cycle | Under the recommended recorded-zone policy, current cycle keeps its recorded `America/Los_Angeles` boundaries until rollover. At rollover, adopt the new zone only with a documented user-facing policy; never shift historical totals invisibly. |
| Counter moves backward after source reset | Start a new source epoch/reading state or mark discontinuity; do not subtract into a negative cycle total. Keep prior cycle and timestamp context. |

Tests must cover all examples above, zone database transitions, month-end rollover, user changing reset day, device clock moving backward/forward, and addition overflow. A product decision is still required for explicit user-driven zone changes; migration must be testable and visible.

## Privacy, retention, backup, and reset table

This table defines intended treatment, not current implementation. DB-016 must turn each row into verified behavior and ensure Play declarations match.

| Data | Purpose | Collection/storage rule | Retention and deletion | Backup / diagnostics |
| --- | --- | --- | --- | --- |
| Aggregate mobile byte counters | Current-cycle and daily totals | Read on explicit refresh or approved scheduled check; local only by default | Keep only as long as the user-visible trend requires; reset clears it | Exclude from backup by default; never log raw values by default |
| UID/package attribution | Apps breakdown | Resolve only enough to label returned UIDs; keep unknown/grouped bytes | Follow same usage-history retention; reset clears labels and mappings | No broad installed-app inventory; redact package list in diagnostics |
| Read timestamps and interval | Freshness and window explanation | Store with any retained counter | Delete with associated counter | Safe diagnostic metadata only if it reveals no personal activity |
| Plan allowance/reset day | User's local planning context | Explicit user entry; not claimed as carrier-provided | Preserve until user edits/resets; reset choice must be explicit | May be backed up only after reviewed and disclosed; no network transfer by default |
| Usage Access state | Determine whether a read is permitted | Re-check system state; do not treat as durable consent proof | Do not cache as permanent grant; refresh on resume/read | No sensitive value in logs |
| Notification dedupe key | Prevent duplicate threshold alert | Store minimal cycle + threshold key locally if notifications ship | Clear on cycle rollover and user reset/opt-out | Exclude from exported diagnostic payload |
| Synthetic fixture data | UI/test demonstration | Repository fixture only, visibly demo-labeled | No user history created | May appear in source/tests; never mixed with native data |

Privacy behavior checklist:

- Explain the data source, scope, local processing, limitations, retention, and reset before first sensitive read.
- Trigger a prominent disclosure and affirmative consent before requesting Usage Access if required by applicable policy; a system settings grant is not a replacement for product disclosure.
- Provide user-accessible reset/delete controls and a confirmation that names what is removed and what remains in Android Settings.
- Audit crash reports, analytics, support bundles, backups, and logs before release. The default is no usage values or package list in any remote diagnostics.
- Review privacy policy and Play Data safety based on shipped behavior, including optional background reads and notification-related data.
- Revisit retention whenever daily trends, exports, or workers are added. Do not keep indefinite history because it is convenient.

## WorkManager and alert lifecycle decisions

Notifications are optional, best-effort, and not implemented in the current scaffold. DB-019/018 must decide whether a worker is valuable after observing OS behavior and policy constraints.

### Worker lifecycle

1. Schedule unique work only after user opt-in, a valid plan/threshold, and supported Usage Access. Use a stable unique work name per app/user plan; choose constraints that avoid unnecessary network use (the reader itself is local).
2. Worker starts by rechecking opt-in, AppOps, plan version, cycle identity, and device capability. If access is denied/revoked, exit without querying and update a local status for next foreground display.
3. Query only the minimum interval needed for threshold evaluation. Respect WorkManager's deferral, battery restrictions, and retry/backoff. Do not use exact alarms to promise a delivery time.
4. Compute threshold crossing from integer bytes using a stable cycle identifier. Repeated reads at/above a threshold do not repeatedly alert.
5. Before enqueueing a notification, atomically persist a dedupe record keyed by `(cycleId, thresholdId, planVersion)`. Handle process death around persistence/notify idempotently; prefer at-most-once alert behavior over duplicate bursts.
6. On plan edit, reset, access revocation, opt-out, or uninstall, cancel/reconcile scheduled work and dedupe records. A cycle rollover creates a new key space.
7. On transient native errors, use bounded WorkManager retry only where appropriate. Do not notify an error as a usage threshold. On stale results, skip threshold evaluation and mark the last data stale.

### Alert state table

| State/event | Worker behavior | User-facing behavior |
| --- | --- | --- |
| Opted out | No new work; cancel unique work and clear alert dedupe | No notification; settings show off |
| Opted in, permission absent | Do not query; stop/retry only after foreground permission flow | Explain alerts paused until access restored |
| Fresh total below threshold | Save latest cycle state; no notification | Dashboard reflects current read |
| First fresh crossing | Save dedupe key and enqueue one notification | Concise approximate-use alert; tap opens relevant screen |
| Already alerted this cycle | No repeat for same threshold | No duplicate notification |
| Stale/empty/error | Do not evaluate crossing; bounded retry only for transient errors | Show stale/unavailable state in app, not a misleading threshold alert |
| Cycle rollover/reset/plan change | Recompute unique work and dedupe namespace | Explain plan/cycle changes; old-cycle alert not replayed |
| Android suppresses or delays notification | Do not spin or claim delivery | App remains source of current status; notification is best-effort |

Test duplicate execution, worker cancellation races, app force-stop/restart, access revocation while queued, time-zone/cycle rollover, threshold decrease, and opt-out while work is active. Notifications must not expose more usage detail on the lock screen than the user has chosen.

## Material 3 Expressive and screen specifications

Use the existing token module as the source of truth. The following is a product specification for future implementation, not a claim that all components exist now.

### Token roles, variants, and metrics

- **Color roles:** use `primary` for the main action and key emphasis; `onPrimary` for its foreground; `primaryContainer`/`onPrimaryContainer` for the usage hero; `secondary` for supporting emphasis; `tertiary` for a secondary data series or category accent; `surface` for standard cards; `surfaceVariant` for secondary information; `background` for page canvas; `outline`/`outlineVariant` for boundaries; `error`/`errorContainer` for failures. Keep paired on-colors legible in both themes.
- **No semantic overloading:** do not use green as the only signal for "safe" or red as the only signal for "over limit." Pair color with text/icon/state labels. Demo badge uses a distinct container plus explicit "Demo data" copy.
- **Variants:** favor one filled/tonal hero, supporting elevated or flat surfaces, and outlined controls; do not stack elevation as decoration. Light/dark variants should preserve hierarchy rather than simply invert raw hex values.
- **Typography:** use display for one dominant total; headline for screen title; title for cards/sections; body for explanatory content; label for units, badges, and control descriptors. Allow system font scaling and wrapping; avoid fixed-height text containers.
- **Shape:** use a consistent rounded family (existing small 8, medium 16, large 24, extraLarge 32 dp tokens) and apply larger radii only to high-level hero surfaces. Do not use shape as the only distinction between state types.
- **Spacing and touch:** use existing 4/8/16/24/32/48 dp spacing rhythm. Ensure interactive targets meet Android accessibility touch-size guidance (at least 48 dp); maintain visual grouping and comfortable screen edge insets.
- **Motion:** use short, purposeful transitions for tab/state changes, avoid continuously animated usage charts, and honor Android remove/reduce animation preferences. No important information may depend on animation.
- **Data marks:** assign stable series/category colors from semantic roles; add direct labels/legend and textual values. A screen reader and a no-chart layout expose the same totals, order, period, and uncertainty.

Contrast must be tested on actual rendered role pairs in light and dark modes, including disabled/error/stale states. Do not infer compliance from a palette alone.

### Onboarding hierarchy and state mapping

1. Intro screen: one sentence explaining combined mobile usage and that it is approximate/Android-dependent.
2. Scope disclosure: list what is and is not read (combined mobile, no per-SIM/VPN, UID app grouping may be unknown, no account/cloud by default).
3. Local privacy/retention explanation with reset path and links to policy where required.
4. Primary action "Continue to Usage Access"; secondary "Not now" and "Use demo" only if demo mode is explicitly labeled.
5. System settings action; after return, show a checking state while AppOps is re-read.
6. Granted state leads to a first read and interval/freshness explanation. Denied/revoked state offers one retry and instructions, never a permission loop.
7. Unsupported or query-failed state says why data is unavailable and provides a non-destructive route back to Plan/help.

Expected mapping:

| Condition | Title/message | Action | Data presentation |
| --- | --- | --- | --- |
| First launch, access unknown | Checking access | Wait | Skeleton only; no zero total |
| Access not granted | Access needed to read usage | Explain / open settings / not now | No current total; demo separate |
| Settings return, still denied | Access is still off | Retry settings or continue without it | No stale value labeled current |
| Granted, first read pending | Reading mobile usage | Refresh/cancel if supported | Progress, no fabricated value |
| Read empty | No mobile usage found for this period | Adjust period/help | Explicit empty, not permission error |
| Stale cached value | Last updated timestamp + stale notice | Retry | Previous total visibly stale |
| Unsupported/API error | Usage unavailable on this device | Details/help | No synthetic substitution |

### Home screen component hierarchy

1. Safe-area page and top-level title; a persistent source badge (`Device data`, `Demo data`, or unavailable) belongs in the header.
2. Usage hero surface: current-cycle total, unit, period boundaries, approximation label, allowance comparison if user entered a plan, and remaining amount only when mathematically meaningful.
3. Freshness row: last successful read time and a refresh affordance; refresh disabled with accessible reason if access is absent.
4. Daily trend section with direct day labels, selected period, textual range/summary, and a list/table alternative. The alternative must convey every plotted value and uncertainty.
5. Threshold/status card only when a user-defined plan exists; avoid carrier-plan language.
6. Explanation/disclosure link for measurement limits, plus recoverable empty/error action.

Home state acceptance:

- Loading: stable placeholder shapes with accessible "Loading usage" status, no jumping value.
- Available: total plus interval/freshness and approximation.
- Empty: distinct illustration/icon and text; zero is reserved for an actual successful zero if supported and evidenced.
- Denied/revoked: explicit access state and settings action, no stale total presented as current.
- Stale: keep timestamp and mark old result; retry is not the only explanation.
- Demo: persistent demo label and fictional-data statement on the screen.
- Error/unsupported: recovery/help, stable user-facing text, technical code not exposed as raw exception.

### Apps screen component hierarchy

1. Title, interval context, and source/freshness badge.
2. Total reconciliation summary: aggregate total, attributed total, and unknown/grouped total. If platform only exposes aggregate, state that per-app detail is unavailable.
3. Ranked list rows: rank, app label/icon only when resolvable, formatted bytes, share of interval with denominator stated, and accessible progress description.
4. Unknown/shared UID group remains a normal row with explanatory label; never discard its bytes.
5. Sorting and optional filter controls use accessible names and announce result count/order.
6. Empty, denied, stale, and demo states match the Home source state without silently changing repository.

Test sum reconciliation (including unknown), stable tie ordering, shared UID grouping, package rename/uninstall between reads, and a no-icon/no-label case. TalkBack should announce rank, label/group, bytes, percent, and period without requiring color or bar length.

### Plan screen component hierarchy

1. Plan status: "User-entered plan" or "Sample plan"; never imply carrier integration.
2. Allowance editor and decimal unit selection with validation; plan may be absent.
3. Reset day selector (1-31) with clear short-month behavior and next boundary preview in the chosen zone.
4. Notifications section: opt-in state, threshold selection, Android notification access status, and best-effort explanation.
5. Usage Access status and settings route, privacy/retention summary, reset/delete action, and policy/about links.
6. Confirmation for destructive reset; describe exactly which local settings/history/dedupe state are removed and that system Usage Access is unchanged.

Plan tests include invalid/large allowance, reset-day changes within a cycle, short-month preview, time-zone/travel decision, notification off/denied, and reset confirmation/cancel. Ensure form controls remain usable at 200% text scaling.

## Manual device, accessibility, and release scenarios

### Manual Android scenarios

Run each scenario on every claimed API/OEM class. Record app version, device/API, steps, expected/observed state, logs, and evidence ID. Use synthetic or bounded test traffic; redact real package/usage details.

1. Fresh install with no Usage Access: open each tab, see no false total, read disclosure, select Not now, and navigate without a forced loop.
2. Consent and grant: follow explanation to Android Settings, enable access, return using Back and task switch, verify AppOps re-check and first read.
3. Decline then grant later: cold restart, open Plan/settings, grant, return, and verify one state transition rather than duplicate prompts.
4. Revoke while app is backgrounded: grant then background app, revoke in Settings, resume, verify immediate stale/denied presentation and no protected read.
5. Settings intent failure or OEM variant: simulate unavailable intent where feasible; manual directions remain, app remains usable.
6. Controlled mobile transfer: bounded 20-50 MB test with Wi-Fi off, baseline and post-settlement query, record interval and approximate variance without asserting carrier equality.
7. Wi-Fi-only transfer: verify mobile combined result does not claim Wi-Fi bytes as mobile.
8. UID breakdown: isolate known test app traffic, shared/unknown fallback, and aggregate-only platform response; reconcile totals.
9. No traffic/empty interval: show an empty result distinct from denied and from a genuine supported zero.
10. Stale/error path: introduce a native failure or stale fixture; retain timestamp, mark stale, and recover on successful refresh.
11. Cycle boundaries: verify reset day 31 in February, leap year, DST spring/fall, user reset-day edit, and travel policy.
12. Device clock change: move clock forward/back in a controlled test; do not duplicate or erase cycle history silently.
13. Process death: kill/restart during refresh or settings handoff; recover state without corrupting cache or repeating onboarding.
14. Notification path (if shipped): opt in, cross threshold once, run worker twice, revoke access, opt out, and verify dedupe/cancellation; test OS-delayed delivery.
15. Data reset: reset usage cache and user plan as separately selected; verify retained/deleted fields against the privacy table and system permission remains unchanged.
16. Offline: all local usage display and settings behave without network; no remote fallback or upload occurs.

### Accessibility manual scenarios

- TalkBack: swipe through each screen in logical order; verify source, period, unit, freshness, approximation, disabled reason, chart summary, list ordering, and dialogs. No focus traps or decorative repeated announcements.
- Font scale 1.0, 1.3, and 2.0: verify wrapping, no clipped totals/actions, scroll access, controls still operable, and no critical information truncated.
- Display size increased: ensure tap targets and navigation remain usable; test landscape only if the app supports it, otherwise verify portrait behavior is intentional.
- Reduced animations / remove animations: transitions become static or minimal; no live chart animation or motion-only status.
- Contrast and color vision: inspect primary/containers, disabled controls, stale/error states, chart series, and focus indicators in light and dark. Check grayscale/high-contrast perception; text/icon/shape must supplement color.
- Keyboard/switch access where available: verify focus order, action labels, dialog dismissal, and all settings choices can be reached.
- Chart alternative: navigate with TalkBack and with chart hidden; read all daily values and selected range without data loss.

### Release scenario checklist

- Confirm final application ID and signing ownership; `com.databloom.app` remains provisional until that decision.
- Build an authorized preview artifact from the reviewed EAS profile; install and launch it on a physical device. Verify version, package, permissions, deep link/scheme, and native module presence.
- Confirm production build type, signing credentials, version increment policy, source revision, and reproducibility. Never place secrets in source control or this plan.
- Inspect merged manifest for only necessary permissions and package visibility. Verify Usage Access disclosure and settings handoff reflect actual native behavior.
- Complete Play policy review for Usage Access/sensitive data, prominent disclosure/consent, notifications/background behavior, privacy policy, Data safety, deletion/reset, and store listing. Save review date and references.
- Validate crash-free permission denial/revocation, offline behavior, stale data, and native module absence. Confirm safe behavior after upgrade and cache schema migration.
- Confirm user support route, known limitations, and device/API support list are public and consistent with observed QA.
- Release gate remains blocked if any required DB-029/030 physical evidence, privacy decision, or policy review is absent. Do not infer release readiness from CI green checks.

## Status and evidence rules

Statuses describe actual work, not expectations: `planned`, `in progress`, `blocked`, or `done`. Do not mark an item done based on source review alone when its DoD requires a runtime/device observation. Mark the checkbox only after recording the evidence. Dependencies are gates: a downstream item can be prototyped, but cannot be called accepted while its prerequisite is unresolved. Preserve the stable DB-NNN identifiers and their meanings below.

Gate checkboxes are evidence gates, not a substitute for task status. A checked gate must link to a command, artifact, device record, or review note. Keep failure output and limitations, not just green summaries. Do not claim native validation based on Metro bundling, public config, or export.

## Work plan

### Control and scaffold gates

- [ ] **DB-000 - Project control and decision log** - Status: in progress - Depends on: none. Maintain this plan as the source of scope, dependencies, status, evidence, risks, and next action. Record product decisions and changes without silently moving the Android-only boundary. Keep app ID provisional until release ownership confirms it. Evidence: [K01](#k01-kickoff-baseline-and-toolchain-inspection). **DoD:** every DB-000..DB-036 item has stable identity, owner/status/dependency/acceptance evidence; open risks and next action remain visible. The owner/evidence inventory remains incomplete.
- [x] **DB-001 - Expo baseline and project identity** - Status: done - Depends on: DB-000. Confirm Expo SDK 58, Router entry and typed routes, React Native/Paper versions, app name/slug/scheme, Android-only platforms, and provisional package ID. Avoid generator reruns and preserve existing files. Evidence: [K01](#k01-kickoff-baseline-and-toolchain-inspection). **DoD:** cleanly documented baseline and config inspection; no accidental iOS target or unreviewed identity change.
- [ ] **DB-002 - Home, Apps, and Plan navigation** - Status: in progress - Depends on: DB-001. Establish and maintain the three tab route structure under `src/app/(tabs)/`; ensure labels, selected state, safe areas, and navigation destinations remain coherent. Evidence: [K12](#k12-floating-navigation-and-android-build-checks). **DoD:** all three routes load in the dev client and each has a clear demo/real-data boundary.
- [ ] **DB-003 - Paper MD3 Expressive design tokens** - Status: in progress - Depends on: DB-001. Centralize light/dark color roles, typography, shape, and spacing in `src/theme/index.ts`; use semantic tokens in screens rather than local color literals. Evidence: [K15](#k15-data-monitor-design-implementation-checks). **DoD:** light/dark theme behavior is consistent and token use has no missing contrast-critical roles.
- [x] **DB-004 - Demo repository seam** - Status: done - Depends on: DB-001. Keep UI consumption behind a repository boundary in `src/features/usage/`; fixture values remain deterministic and clearly labeled. Define the path to a native repository without mixing native calls into screen components. Evidence: [K03](#k03-coding-only-demo-repository-seam), [K06](#k06-js-verification-resumed). **DoD:** fixture behavior is testable and screens do not imply that demo values came from the device.
- [x] **DB-005 - Development client and EAS profiles** - Status: done - Depends on: DB-001. Preserve `expo-dev-client` and development, preview, and production Android EAS profiles. Confirm intended APK/AAB distribution behavior and state that `com.databloom.app` is provisional. Evidence: [K01](#k01-kickoff-baseline-and-toolchain-inspection). **DoD:** public config and profile review matches the documented development/preview/production workflow. This is config/profile review only, not evidence of an EAS or native build.
- [x] **DB-006 - Clean-install validation** - Status: done - Depends on: DB-001, DB-005. Validate Node 24/npm with the lockfile via `npm ci` in an appropriate clean environment; do not delete a contributor's existing `node_modules` as a shortcut. Evidence: [K02](#k02-clean-room-install). **DoD:** clean install succeeds with recorded versions and no lockfile mutation; any platform-specific install issue is recorded.
- [ ] **DB-007 - Android development-client launch** - Status: blocked - Depends on: DB-005, DB-006. Run the app on Android through the development-client workflow, not only Expo Go. Record Android SDK/build-tools, device or emulator, launch outcome, and logs. Evidence: [K07](#k07-android-sandbox-prebuild-and-export), [K08](#k08-android-host-provisioning-partial), [K09](#k09-android-sdk-preflight-blocker), [K10](#k10-local-android-test-apk-packaging-attempt), [K12](#k12-floating-navigation-and-android-build-checks). **DoD:** app launches and the three demo tabs are reachable on an Android runtime; this is not yet the usage-access acceptance gate.

### Feasibility and native source

- [ ] **DB-008 - Physical-device NetworkStatsManager go/no-go** - Status: planned - Depends on: DB-007. On actual supported physical devices, determine whether `NetworkStatsManager` provides useful combined mobile data history, what precision/latency it has, and whether Usage Access/AppOps grant enables the expected query. Check relevant Android API documentation and validate behavior empirically. Decide proceed, narrow support, or stop before native integration. **DoD:** recorded physical-device findings, privacy/policy implications, known limitations, and explicit go/no-go decision. Emulators alone do not satisfy this item.
- [ ] **DB-009 - Android API and OEM compatibility matrix** - Status: planned - Depends on: DB-008. Map supported API levels and OEM differences for permission settings intents, AppOps checks, query windows, attribution and background restrictions. Distinguish known behavior from untested assumptions. **DoD:** version/OEM matrix lists tested devices, observed capabilities, and unsupported/fallback behavior; support floor is explicit.
- [ ] **DB-010 - Local Kotlin Expo module** - Status: planned - Depends on: DB-008, DB-009. Implement the Android query behind a local Kotlin Expo module compatible with Expo SDK 58 and CNG/prebuild. Keep native code source-controlled as module source, not hand-maintained generated native output. Expose a narrow typed interface to JS and fail safely if unavailable. **DoD:** reproducible prebuild/native compilation and bridge test on supported Android; no native validation claim until this passes.
- [ ] **DB-011 - Usage Access and AppOps lifecycle** - Status: planned - Depends on: DB-009, DB-010. Treat Usage Access as a special user-granted access setting, explain why it is needed, open the appropriate Settings page, and inspect the relevant AppOps/access state. Re-check when the app resumes because users can revoke access while away. **DoD:** grant, deny, return, later revocation, and unsupported Settings-route cases yield correct, non-crashing UI states on device.
- [ ] **DB-012 - Aggregate mobile usage query** - Status: planned - Depends on: DB-010, DB-011. Query only aggregate mobile usage with documented interval semantics. Pass null subscriber ID where supported. Do not add per-SIM, VPN, Wi-Fi-as-mobile, or subscriber identity collection. **DoD:** query output is validated against Android-visible behavior on the device matrix, including interval and reset boundaries, and documented as approximate where applicable.
- [ ] **DB-013 - UID attribution and package visibility** - Status: planned - Depends on: DB-010, DB-012. Attribute network totals by UID, account for shared UIDs and missing packages, and group unknown values honestly. Resolve labels/icons only through appropriately permitted APIs; do not request broad package visibility by default. **DoD:** representative attribution cases and unknown/grouped fallbacks are tested; totals reconcile without silently dropping unresolved bytes.
- [ ] **DB-014 - Approximation, freshness, and confidence** - Status: in progress - Depends on: DB-012, DB-013. Model sample time, query interval, precision/approximation, stale threshold, and unavailable source explicitly. Avoid false exactness or treating stale data as current. Evidence: [K05](#k05-coding-only-usage-result-and-plan-cycle-prototypes), [K14](#k14-non-device-product-implementation-checks). **DoD:** contract and UI can represent approximate, stale, denied, empty, unsupported, and current results distinctly, with test cases for transitions.

### Data model, privacy, and notification foundation

- [ ] **DB-015 - Data models and local storage boundary** - Status: in progress - Depends on: DB-004, DB-012, DB-014. Define integer-byte usage records, cycle metadata, source timestamps, app attribution, and error/state types. Specify whether any cache is necessary; make local storage the default and keep raw data minimal. Evidence: [K05](#k05-coding-only-usage-result-and-plan-cycle-prototypes). **DoD:** versionable model and repository contract with migration/cache policy; no implicit network/account dependency.
- [ ] **DB-016 - Privacy, retention, and reset controls** - Status: planned - Depends on: DB-015. Document data inventory, collection trigger, purpose, on-device storage, retention, deletion/reset, backups, diagnostics, and any future export. Minimize sensitive data and avoid sending usage values off-device. **DoD:** user-facing privacy explanation and implemented deletion/retention behavior are verified; policy disclosures match actual behavior.
- [ ] **DB-017 - Billing cycle and byte arithmetic** - Status: in progress - Depends on: DB-015. Use integer decimal-byte math (1000-based units) without floating-point totals. Define local-time cycle boundaries, user-selected reset day, short-month clamping, time zone changes, DST ambiguity, and persisted cycle identity. Evidence: [K04](#k04-coding-only-calendar-and-demo-analytics-scope), [K05](#k05-coding-only-usage-result-and-plan-cycle-prototypes). **DoD:** boundary tests cover leap and non-leap February, month ends, DST transitions, large counters, and stable display rounding.
- [ ] **DB-018 - Threshold calculation and notification deduplication** - Status: planned - Depends on: DB-015, DB-017. Define threshold percentages/byte triggers, behavior when the counter moves backward or data is stale, and stable deduplication keys per cycle/threshold. Avoid duplicate alert storms after restarts or refreshes. **DoD:** deterministic tests cover threshold crossing, repeated reads, cycle rollover, stale/revoked access, and reset.
- [ ] **DB-019 - WorkManager scheduling design** - Status: planned - Depends on: DB-011, DB-016, DB-018. Decide whether scheduled checks are technically and policy-appropriate. If used, schedule best-effort WorkManager jobs with constraints, cancellation, access re-checks, deduplication, and no exact-time promises. **DoD:** documented worker lifecycle and battery/privacy limits; implementation does not claim delivery at a specific time.

### User experience and accessibility

- [ ] **DB-020 - Usage Access onboarding** - Status: in progress - Depends on: DB-011, DB-014, DB-016. Explain what is queried, why Android requires special access, what the app cannot measure, and how local data is retained/reset. Request access only after user intent and preserve a usable demo/unavailable path when declined. Evidence: [K14](#k14-non-device-product-implementation-checks). **DoD:** onboarding is accurate, understandable with assistive technology, and does not imply permission was granted until rechecked.
- [ ] **DB-021 - Home usage hero and daily trend** - Status: in progress - Depends on: DB-003, DB-014, DB-017, DB-020. Show current-cycle mobile total, plan/allowance context when configured, remaining amount, source/freshness, and a daily trend. Use clear approximate/stale language and do not overstate source precision. Evidence: [K04](#k04-coding-only-calendar-and-demo-analytics-scope), [K14](#k14-non-device-product-implementation-checks), [K15](#k15-data-monitor-design-implementation-checks). **DoD:** real state distinctions and non-chart textual summary are present; fixture mode is visibly identified.
- [ ] **DB-022 - Apps breakdown** - Status: in progress - Depends on: DB-003, DB-013, DB-014, DB-021. Present app usage ranked by bytes with unknown/grouped totals retained and explained. Make labels and percentages meaningful and accessible; avoid suggesting a package identity when unresolved. Evidence: [K04](#k04-coding-only-calendar-and-demo-analytics-scope), [K14](#k14-non-device-product-implementation-checks), [K15](#k15-data-monitor-design-implementation-checks). **DoD:** attribution caveats, sort stability, empty/loading/error cases, and total reconciliation are verified.
- [ ] **DB-023 - Plan and settings experience** - Status: in progress - Depends on: DB-003, DB-016, DB-017, DB-020. Provide editable plan/reset preferences only when implemented, plus permission/access status, privacy/reset controls, and notification preferences. Until then, keep plan values explicitly read-only/sample. Evidence: [K05](#k05-coding-only-usage-result-and-plan-cycle-prototypes), [K14](#k14-non-device-product-implementation-checks). **DoD:** user edits persist according to the documented local policy and cycle calculation; no demo setting is represented as an active carrier plan.
- [ ] **DB-024 - Complete UI state coverage** - Status: in progress - Depends on: DB-014, DB-020, DB-021, DB-022, DB-023. Cover initial loading, refresh, permission denied/revoked, unsupported device, empty account/window, stale cache, approximate totals, native failure, and demo mode. Offer recoverable actions without looping or hiding uncertainty. Evidence: [K14](#k14-non-device-product-implementation-checks), [K15](#k15-data-monitor-design-implementation-checks). **DoD:** state-to-copy/action mapping reviewed and exercised; state transitions do not display misleading zeroes.
- [ ] **DB-025 - Expressive and accessibility QA** - Status: planned - Depends on: DB-003, DB-021, DB-022, DB-023, DB-024. Verify light/dark colors and semantic roles, expressive typography/shape, motion restraint, TalkBack order/labels, large text, reduced motion, contrast, touch targets, and chart alternatives. **DoD:** device or accessibility tooling evidence and resolved critical findings are recorded; no color-only or chart-only meaning.
- [ ] **DB-026 - Notification opt-in UX** - Status: planned - Depends on: DB-018, DB-019, DB-023, DB-025. Notifications are optional and best-effort. Explain value and limitations, request platform permission only in context, expose controls, and respect opt-out immediately. **DoD:** opt-in/deny/disable behavior and notification copy verified; deduplication is honored and no exact timing is promised.
- [ ] **DB-027 - Synthetic fixtures and edge scenarios** - Status: in progress - Depends on: DB-004, DB-014, DB-017, DB-018, DB-024. Maintain synthetic fixtures for typical totals, high usage, unknown UID, empty, denied, stale, approximate, cycle boundaries, and threshold crossings. Never use fabricated fixtures as production fallback without a demo label. Evidence: [K14](#k14-non-device-product-implementation-checks). **DoD:** reproducible UI and domain tests exercise each fixture and clearly separate it from native data.

### Quality, device acceptance, and release

- [ ] **DB-028 - Automated quality checks** - Status: in progress - Depends on: DB-004, DB-015, DB-017, DB-018, DB-027. Keep lint, TypeScript, unit tests, and Expo dependency/config/export checks runnable using the project scripts and Node 24/npm. Add tests for repository contracts and correctness-sensitive calculations. Evidence: [K11](#k11-hosted-ci-cd-workflow-source-configuration), [K14](#k14-non-device-product-implementation-checks), [K15](#k15-data-monitor-design-implementation-checks). **DoD:** exact commands and outcomes recorded; failures fixed or explicitly accepted with rationale, and test scope is not overstated.
- [ ] **DB-029 - Device QA matrix** - Status: planned - Depends on: DB-009, DB-010, DB-011, DB-012, DB-013, DB-025. Exercise supported API/OEM/device combinations, network use cases, Usage Access grant/deny/revoke/resume, attribution, stale/empty/approximate states, billing boundaries, accessibility settings, and notification constraints. **DoD:** reproducible matrix with OS/build/device, steps, expected vs observed results, defects, and support decisions.
- [ ] **DB-030 - Completed physical Android end-to-end loop** - Status: planned - Depends on: DB-020, DB-021, DB-022, DB-023, DB-024, DB-026, DB-029. Install a built development or candidate app on a physical Android device; complete onboarding, grant special access, return/resume, inspect Home and Apps, change a plan setting if supported, revoke access, and verify recovery. Capture evidence while protecting personal usage information. **DoD:** the full loop is completed on a recorded device/build with expected state changes and no unresolved release-blocking issue.
- [ ] **DB-031 - Repository and contributor checks** - Status: planned - Depends on: DB-028. Confirm documented Node/npm requirements, clean install, scripts, code conventions, lockfile behavior, and contribution expectations. **DoD:** README/AGENTS instructions match actual project scripts and a clean checkout can follow them without undocumented setup.
- [ ] **DB-032 - Android export boundary** - Status: planned - Depends on: DB-005, DB-028. Validate `CI=1 npx expo export --platform android` as a JS bundle/export check only. Separately identify what it does not prove: native Kotlin compilation, permission configuration, EAS credentials, installability, or physical behavior. Evidence: [K11](#k11-hosted-ci-cd-workflow-source-configuration) pending hosted-run evidence; the CD APK remains a separate packaging artifact. **DoD:** export evidence is recorded and never substituted for DB-007, DB-010, DB-029, or DB-030.
- [ ] **DB-033 - Play policy and privacy review** - Status: planned - Depends on: DB-008, DB-016, DB-019, DB-026, DB-029. Review current Play requirements for usage access, sensitive data, prominent disclosure/consent, background work, notifications, data safety, deletion, and store listing. Recheck requirements before submission rather than assuming policy interpretation. **DoD:** reviewer/date, policy links or review references, required disclosures, and resolved blockers are documented.
- [ ] **DB-034 - EAS release setup** - Status: planned - Depends on: DB-005, DB-022, DB-031, DB-032. Verify development/preview/production profiles, signing and credentials ownership, app ID finalization, versioning, artifact types, and reproducible build inputs. Keep secrets out of source and docs. The hosted CD test APK is an explicit non-EAS, non-production boundary and does not satisfy the EAS preview/signing DoD; see pending [K11](#k11-hosted-ci-cd-workflow-source-configuration). **DoD:** authorized preview build/install verified and production profile reviewed; final identifier decision recorded.
- [ ] **DB-035 - Release gates** - Status: planned - Depends on: DB-016, DB-025, DB-029, DB-030, DB-033, DB-034. Do not release until privacy/retention, Usage Access copy, device support, accessibility, crash/permission recovery, Play policy, and release artifacts pass documented acceptance. **DoD:** all required gates below are evidenced and signed off; unresolved limitations are disclosed, not hidden.
- [ ] **DB-036 - Documentation and handoff** - Status: planned - Depends on: DB-000, DB-031, DB-033, DB-035. Keep README setup and demo-only statement, AGENTS conventions, and this end-to-end plan aligned with implementation. Document support limits, permission flow, privacy behavior, checks, and device QA outcomes. **DoD:** a new contributor can install/run/check the app and understand what is demo, what is native, and what remains unsupported.

## Thirty release and validation gates

 Record the evidence reference beside each check when closing it. A gate is intentionally unchecked until its evidence exists. Items below are acceptance gates, not current claims.

- [x] G01 - Node 24 and npm versions recorded. Evidence: [K01](#k01-kickoff-baseline-and-toolchain-inspection).
- [x] G02 - `npm ci` succeeds from the committed lockfile in a clean environment. Evidence: [K02](#k02-clean-room-install).
- [x] G03 - Expo SDK/platform/app identity reviewed; Android-only and provisional ID understood. Evidence: `npx expo config --type public` exit 0; resolved SDK 58.0.0, Android-only, `com.databloom.app` (provisional).
- [ ] G04 - Home, Apps, and Plan routes load in Android development client.
- [ ] G05 - MD3 light/dark token roles reviewed on device.
- [ ] G06 - Physical-device NetworkStatsManager feasibility decision recorded.
- [ ] G07 - API/OEM support matrix and support floor approved.
- [ ] G08 - Local Kotlin Expo module compiles through CNG/prebuild.
- [ ] G09 - Usage Access/AppOps grant and Settings return path tested.
- [ ] G10 - Revocation and app-resume re-check tested.
- [ ] G11 - Aggregate mobile query semantics validated; no per-SIM/VPN claim.
- [ ] G12 - Null subscriber ID used where supported and verified.
- [ ] G13 - UID attribution, shared UID, and unknown grouping reconcile.
- [ ] G14 - Approximate, stale, denied, empty, and unsupported states verified.
- [ ] G15 - Integer byte arithmetic and short-month/DST cycle tests pass.
- [ ] G16 - Local storage inventory, retention, deletion, and reset verified.
- [ ] G17 - Home trend and summary accessible without chart interpretation.
- [ ] G18 - Apps breakdown retains and explains unresolved usage.
- [ ] G19 - Plan/settings behavior matches persisted policy and demo boundary.
- [ ] G20 - Loading, refresh, error, permission, and stale UI states reviewed.
- [ ] G21 - TalkBack navigation and labels verified.
- [ ] G22 - Large text, reduced motion, contrast, and touch targets reviewed.
- [ ] G23 - Notification opt-in/opt-out and deduplication tested, if shipped.
- [ ] G24 - Synthetic fixtures cover expected edge scenarios.
- [x] G25 - Lint, typecheck, and automated tests pass with evidence. Historical evidence: `npm run lint`, `npm run typecheck`, and `npm test` exit 0; 2 tests passed, Node emitted the recorded module-type warning. Current baseline: [K06](#k06-js-verification-resumed) records lint, typecheck, and test outcomes, including the initial lint failure and subsequent passing runs; `npm test` reports 23 passed, 0 failed, with existing module-type warnings.
- [x] G26 - Expo dependency check and public config inspection recorded. Historical evidence: `npx expo install --check` exit 0 (`Dependencies are up to date`); `npx expo config --type public` exit 0. Current baseline: [K06](#k06-js-verification-resumed).
- [x] G27 - Android export succeeds and is explicitly treated as JS-only evidence. Evidence: `CI=1 npx expo export --platform android` exit 0, Android bundle exported to `dist`; not native/device evidence. Current sandbox export: [K07](#k07-android-sandbox-prebuild-and-export).
- [ ] G28 - Physical device matrix, including OEM/API limitations, is documented.
- [ ] G29 - Full physical Android onboarding-to-revocation loop is complete.
- [ ] G30 - Play policy/privacy, EAS profile/signing, and release checklist approved.

## Verification command evidence

Commands requested for the current scaffold were run after restoring these docs. The results below are verbatim outcomes in substance; config output is shortened to the resolved identifying fields. These are JS/tooling checks only and do not complete native or device gates.

| Command | Exit | Evidence |
| --- | ---: | --- |
| `npm run typecheck` | 0 | `tsc --noEmit` completed with no diagnostics. |
| `npm run lint` | 0 | `expo lint` completed with no diagnostics. |
| `npm test` | 0 | 2 tests passed, 0 failed. Node emitted `[MODULE_TYPELESS_PACKAGE_JSON]` warning for the test file; no package change was made. |
| `npx expo install --check` | 0 | `Dependencies are up to date`. |
| `npx expo config --type public` | 0 | Resolved `DataBloom`, slug `databloom`, SDK `58.0.0`, Android only, package `com.databloom.app`, typed routes true. |
| `CI=1 npx expo export --platform android` | 0 | Metro bundled Android entry (1484 modules); export completed to `dist`. This is not native Android build/device evidence. |
| `npm ci` (initial scaffold record) | Not run at that time | Historical record: the first scaffold review preserved the existing workspace `node_modules`; see K02 for the later successful clean-room install from committed source. |
| Android native build / physical-device QA | Not run | Native toolchain validation unavailable/not performed. No native or device validation claim. |
| Node/npm and kickoff baseline inspection | 0 | Node `v24.11.1`; npm `11.6.2`; see [K01](#k01-kickoff-baseline-and-toolchain-inspection) for exact results and scope. |
| Clean-room `npm ci` and supplemental JS checks | 0 | See [K02](#k02-clean-room-install); checks ran outside the workspace from committed source. |

### K01 - Kickoff baseline and toolchain inspection

Evidence template format: [evidence template](#evidence-template).

```text
Evidence ID: K01
Related DB item / gate: DB-000, DB-001, DB-005, G01
Date: 2027-01-01
Operator: Project maintainer
Device / emulator and Android API / OEM (if applicable): Not applicable; configuration/toolchain inspection only
Node / npm / Expo versions (if applicable): Node v24.11.1; npm 11.6.2; resolved Expo SDK 58.0.0 (package dependency expo ~58.1.5)
Exact command or reproducible steps: git status --short --branch; node --version; npm --version; npm run typecheck; npx expo config --type public; npx expo install --check; inspect package.json, package-lock.json, app.json, eas.json, and README.md
Exit code / observed result: git status 0 (unborn main; project files untracked); node --version 0; npm --version 0; npm run typecheck 0; npx expo config --type public 0; npx expo install --check 0. Main-agent reruns: npm run lint 0; npm test 0 (2 tests passed; existing module type warning).
Expected result: Expo SDK 58 / Router entry and typed routes confirmed; Android-only provisional identity and EAS artifact profiles match documented workflow; Node 24/npm versions recorded.
Observed result and limitations: Public config resolved DataBloom, slug databloom, scheme databloom, SDK 58.0.0, platforms [android], Android package com.databloom.app (provisional), and experiments.typedRoutes true. package.json main is expo-router/entry; expo-router ~58.1.2, React Native 0.88.2, React Native Paper ^5.15.5, and expo-dev-client ~58.0.23. EAS development and preview use internal APKs; production uses an Android app bundle (AAB). README documents Node 24/npm and development/preview/production profiles. Typecheck and Expo dependency check passed. No native/EAS build was run. G01 is met. At the time of K01, DB-006 awaited the initial commit and clean-room install; K02 records its later completion.
Artifact / log reference (redacted): Command output recorded in kickoff session; no artifacts or secrets collected.
Follow-up issue / owner: K02 subsequently resolved the initial-commit and clean-install follow-up for DB-006; Android/device checks remain separate.
```

### K02 - Clean-room install

Evidence template format: [evidence template](#evidence-template).

```text
Evidence ID: K02
Related DB item / gate: DB-006, G02
Date: 2027-01-01
Operator: Project maintainer
Device / emulator and Android API / OEM (if applicable): Not applicable; clean-room JavaScript dependency install
Node / npm / Expo versions (if applicable): Node v24.11.1; npm 11.6.2; source commit f1c265b3688e7b46335358a4d28319ee8e1aef0d
Exact command or reproducible steps: Confirm `git rev-parse HEAD` is f1c265b3688e7b46335358a4d28319ee8e1aef0d; create a unique clean directory with `mktemp -d /private/var/folders/n5/0ywwltp54y12_s3629d4tpxr0000gn/T/opencode/databloom-db006.XXXXXX`; run `git archive --format=tar HEAD | tar -xf - -C "$tmpdir"`; confirm `$tmpdir/node_modules` does not exist; record `node --version` and `npm --version`; record `shasum -a 256 package-lock.json` in workspace and clean room; run plain `npm ci` in `$tmpdir`; compare lockfile hashes; then run `npm run lint`, `npm run typecheck`, and `npm test` in `$tmpdir`.
Exit code / observed result: archive/extract 0; no pre-existing clean-room node_modules; Node/npm 0; `npm ci` 0, real 9.81s (added 824 packages, audited 825); lint 0; typecheck 0; test 0 (2 passed, 0 failed; existing MODULE_TYPELESS_PACKAGE_JSON warning). Workspace and clean-room package-lock SHA-256 before and after: 4590d2439e14cab1ff7df9b57f6c2ef87aa48b0b449a7f9a2903b1a84e749f07; `cmp` exit 0.
Expected result: Plain clean-room install succeeds from the committed lockfile without changing it.
Observed result and limitations: G02 and DB-006 criteria met. npm reported deprecated eslint@9.39.5 and 3 moderate vulnerabilities; no audit fix or alternate install was attempted. The supplemental lint, typecheck, and test results are JavaScript checks only and do not establish native compilation, Android installability, or device behavior.
Artifact / log reference (redacted): Command output recorded in kickoff session; clean-room directory was `/private/var/folders/n5/0ywwltp54y12_s3629d4tpxr0000gn/T/opencode/databloom-db006.6qHqqP`.
Follow-up issue / owner: Project maintainer to proceed with DB-007 using the Android toolchain; address dependency advisory/deprecation findings separately without changing this verified lockfile.
```

### K03 - Coding-only demo repository seam

Evidence template format: [evidence template](#evidence-template).

```text
Evidence ID: K03
Related DB item / gate: DB-004
Date: 2027-01-01
Operator: Project maintainer
Device / emulator and Android API / OEM (if applicable): Not run; coding-only pass
Node / npm / Expo versions (if applicable): Not checked for this pass
Exact command or reproducible steps: Run `git diff --` and `git diff --check`; read `src/features/usage/demo-usage-provider.tsx` and `src/features/usage/types.ts`.
Exit code / observed result: `git diff --check` exit 0 (no whitespace errors). Tests, lint, typecheck, build, Expo checks/exports, app launch, and device runs were not run per user direction.
Expected result: Screens consume repository snapshots, demo data remains explicit, and unavailable/loading states are textual without native fallback.
Observed result and limitations: Static review confirmed the single explicitly demo provider wraps all tabs, ready states use repository data, there is no fallback, and fixtures/format values are unchanged. Runtime acceptance is not verified. G04, G05, and G06 remain open. Prior G25-G27 evidence pertains to the earlier scaffold, not this diff. No new gates are claimed.
Artifact / log reference (redacted): Reviewed source diff and `src/features/usage/demo-usage-provider.tsx` plus `src/features/usage/types.ts`; no runtime artifacts.
Follow-up issue / owner: Project maintainer to run deferred checks when allowed; continue Android validation for DB-007/G04 and DB-008/G06 before native data-source work.
```

### K04 - Coding-only calendar and demo analytics scope

Evidence template format: [evidence template](#evidence-template).

```text
Evidence ID: K04
Related DB item / gate: DB-017, DB-021, DB-022
Date: 2027-01-01
Operator: Project maintainer
Device / emulator and Android API / OEM (if applicable): Not run; coding-only pass
Node / npm / Expo versions (if applicable): Not checked for this pass
Exact command or reproducible steps: Run `git diff --`; read the new helper(s); run `git diff --check -- PLAN.md`.
Exit code / observed result: Static source inspection only; `git diff --check -- PLAN.md` exit 0 (no whitespace errors). Newly authored tests were not run. No lint, typecheck, build, Expo checks/exports, app launch, or device checks were run.
Expected result: DB-017 prototype implements pure Gregorian civil date boundaries only; it explicitly excludes midnight time-zone resolution. Demo byte calculations use exact bigint arithmetic. DB-021 prototype covers seven sample days with a textual equivalent. DB-022 prototype presents shares of the sample interval. No native or runtime acceptance is implied.
Observed result and limitations: The coding-only prototype scope is DB-017/021/022 only. The Gregorian civil boundary source was implemented (commit c07eb1b statically reviewed), but was not runtime verified. Timezone/instant resolution, DST, clock/travel behavior, and persisted cycle identity are not implemented by this prototype. Demo byte calculations are exact bigint calculations, not device measurements. The Home prototype uses seven sample days and text; the Apps prototype shows shares of the sample interval. There are no device queries, accounts, storage, permission or notification work in this scope. G04, G06, G15, G17, and G18 remain open. Nothing is accepted, and all three linked DB items remain unchecked with their existing dependencies and DoD unchanged.
Artifact / log reference (redacted): Source-only static review; no runtime artifacts.
Follow-up issue / owner: Project maintainer to obtain permission before running checks. Keep the Android-validation pause: DB-007/G04 and DB-008/G06 remain deferred, and DB-008 physical-device feasibility is required before native data-source work. The user has not made physical device access available.
```

### K05 - Coding-only usage result and Plan cycle prototypes

Evidence template format: [evidence template](#evidence-template).

```text
Evidence ID: K05
Related DB item / gate: DB-014, DB-015, DB-017, DB-023
Date: 2027-01-01
Operator: Project maintainer
Device / emulator and Android API / OEM (if applicable): Not run; source-only prototypes
Node / npm / Expo versions (if applicable): Not checked for this pass
Exact command or reproducible steps: Static reread of the prototype source and this plan; run `git diff --check -- PLAN.md`.
Exit code / observed result: `git diff --check -- PLAN.md` exit 0 (no whitespace errors). Tests were authored but not run. No lint, typecheck, build, Expo checks/exports, app launch, or device/app commands were run.
Expected result: Draft synthetic usage result validation uses checked bigint totals, preserves distinct result kinds, and accepts freshness age from its caller. The read-only Plan computes an example billing cycle using civil dates only. No storage or native integration is introduced.
Observed result and limitations: Source-only changes cover draft synthetic usage result validation with checked bigint totals, distinct result kinds, and caller-supplied freshness age, plus a computed example billing cycle on the read-only Plan using civil dates only. The age rule is read freshness only, not freshness of Android accounting, and it is not wired into the app. No storage or native integration is included. Tests were authored only and were not run. This is not code acceptance or Android validation; all affected DB items remain unchecked and retain their existing dependencies and DoD. The complete path remains blocked on DB-007/G04 launching the Android development client, then DB-008/G06 recording physical-device feasibility before native work. No new carrier or time-zone policy is established.
Artifact / log reference (redacted): Static source reread only; no runtime artifacts.
Follow-up issue / owner: Complete DB-007/G04, then DB-008/G06 physical-device feasibility before native work; maintain all applicable gates unchecked until their required evidence exists.
```

### K06 - JS verification resumed

Evidence template format: [evidence template](#evidence-template).

```text
Evidence ID: K06
Related DB item / gate: DB-004, G25, G26
Date: 2027-01-01
Operator: Project maintainer and main agent
Device / emulator and Android API / OEM (if applicable): Not run; JavaScript/tooling checks only
Node / npm / Expo versions (if applicable): Node v24.11.1; npm 11.6.2; resolved Expo SDK 58.0.0
Exact command or reproducible steps: Run `npm run lint`, `npm run typecheck`, `npm test`, `npx expo install --check`, and `npx expo config --type public`. After the initial lint finding, apply the copy-only fix in source commit 16c4403 and rerun `npm run lint` twice independently.
Exit code / observed result: Initial `npm run lint` exit 1 with `react/no-unescaped-entities` at `src/app/(tabs)/index.tsx:138`. After the copy-only fix in 16c4403, `npm run lint` exit 0, independently repeated. `npm run typecheck` exit 0. `npm test` exit 0, 23 passed and 0 failed; main-agent repeat also exit 0 with existing `MODULE_TYPELESS_PACKAGE_JSON` warnings. `npx expo install --check` exit 0 (`Dependencies are up to date`). `npx expo config --type public` exit 0.
Expected result: The deterministic demo repository fixture behavior remains testable and visibly labeled; current JS lint, typecheck, tests, Expo dependency check, and public config inspection are recorded without implying native validation.
Observed result and limitations: The demo repository fixture tests passed and their source labels remain. DB-004 DoD is met without a native runtime requirement. G25/G26 JS/tooling evidence is recorded. Public config resolves Android only, provisional package ID `com.databloom.app`, and typed routes enabled. These checks do not establish Android native compilation, installability, permissions, or device behavior. Android toolchain/emulator validation has resumed by user request; native preflight remains in progress.
Artifact / log reference (redacted): Command results recorded in the verification session; no device artifacts.
Follow-up issue / owner: Project maintainer to complete the ongoing Android toolchain/emulator preflight and record the actual environment and outcome in a follow-up; keep native/device gates unchecked until their required evidence exists.
```

### K07 - Android sandbox prebuild and export

Evidence template format: [evidence template](#evidence-template).

```text
Evidence ID: K07
Related DB item / gate: DB-007, G27
Date: 2027-01-01
Operator: Project maintainer
Device / emulator and Android API / OEM (if applicable): No emulator or physical device run; sandbox preparation only. Host: Apple Silicon macOS 27.0.
Node / npm / Expo versions (if applicable): Project Node 24 / npm; resolved Expo SDK 58.0.0
Exact command or reproducible steps: From clean source commit 16c4403edc7c1500448cd6dfcf998b37d06c45a0, run `git archive --format=tar HEAD | tar -xf - -C "$sandbox"`; run `npm ci`; run `CI=1 npx expo prebuild --platform android --no-install`; run `CI=1 npx expo export --platform android`. Sandbox: `/private/var/folders/n5/0ywwltp54y12_s3629d4tpxr0000gn/T/opencode/databloom-db007.7VAn2J`.
Exit code / observed result: Archive/extract exit 0. `npm ci` exit 0 with 824 packages installed and 3 moderate audit notices. `CI=1 npx expo prebuild --platform android --no-install` exit 0 and generated `android`. `CI=1 npx expo export --platform android` exit 0 and exported to `dist`.
Expected result: Clean source installs, Expo Android prebuild and JS export complete. These preparation checks do not substitute for Gradle compilation or an Android runtime launch.
Observed result and limitations: Resolved Android project configuration reports Gradle 9.4.1, AGP 9.2.1, compile/target/min SDK 37/36/24, Build Tools 37.0.0, NDK 27.1.12297006, and CMake 3.30.5. Project uses Node 24/npm and Expo SDK 58.0.0. No Gradle compilation or emulator run was performed; no physical device was available. Host JDK/Android SDK installation state has not been verified. G27 is supported only by the JS export result; DB-007 remains in progress and G04 remains unchecked.
Artifact / log reference (redacted): Sandbox path recorded above; generated Android and `dist` artifacts are in that temporary sandbox.
Follow-up issue / owner: Finish Android SDK/toolchain installation and run the DB-007 development-client launch on an emulator, recording actual host/runtime details. DB-008 physical-device feasibility needs a separately opted-in physical device.
```

### K08 - Android host provisioning partial

Evidence template format: [evidence template](#evidence-template).

```text
Evidence ID: K08
Related DB item / gate: DB-007; G04 remains unchecked; G06 unchanged
Date: 2027-01-01
Operator: Project maintainer
Device / emulator and Android API / OEM (if applicable): No emulator or physical-device run. Host: Apple Silicon arm64 macOS 27.0.
Node / npm / Expo versions (if applicable): Not applicable to host provisioning; K07 records project Node 24/npm and Expo SDK 58.0.0.
Exact command or reproducible steps: Install/openjdk@17 and android-commandlinetools via Homebrew; inspect `java -version`, `sdkmanager --version`, `adb version`, `emulator -version`, and `sdkmanager --list_installed`. Attempt Android platform and system-image installation via sdkmanager. Install Android Studio with `HOMEBREW_NO_AUTO_UPDATE=1 brew install --cask android-studio`. In the K07 generated sandbox Android directory, run `JAVA_HOME=/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home ANDROID_HOME="$HOME/Library/Android/sdk" ./gradlew --no-daemon --version`.
Exit code / observed result: Homebrew 7.0.13; installed openjdk@17 17.0.21.1 and android-commandlinetools cask 17093898. `sdkmanager --version` reported Android CLI 1.1.17205650; `adb version` reported 37.0.3; `emulator -version` reported 37.3.10.0. `sdkmanager --list_installed` confirmed platform-tools 37.0.3, emulator 37.3.10, and Build Tools 37.0.0. The candidate sdkmanager installation command returned 0 but logged `platforms/android-37 not found` and `system-images/android-37/google_apis/arm64-v8a not found`; inventory verified the exact candidates `platforms;android-37.0`, `ndk;27.1.12297006`, `cmake;3.30.5`, and `system-images;android-37.0;google_apis;arm64-v8a`. Gradle wrapper version command exited 0, verified Gradle 9.4.1 running JDK 17.0.21.1. `/opt/homebrew/share/android-commandlinetools/cmdline-tools/latest/bin/sdkmanager --help` exited 0 and did not list `--licenses`; `android sdk --help` exited 0 and provided no interactive license-review command. `HOMEBREW_NO_AUTO_UPDATE=1 brew install --cask android-studio` exited 0; Homebrew reports `android-studio 2026.2.3.7,rabbit3-patch1`.
Expected result: Record only verified host tooling and provisioning state. No license acceptance, native build, emulator launch, or physical-device acceptance is implied.
Observed result and limitations: Default SDK path is `$HOME/Library/Android/sdk`. Required platform, NDK 27.1.12297006, CMake 3.30.5, and ARM64 emulator system image are still not installed. The manager unexpectedly created a new SDK license marker without a prompt; that newly created marker was removed, and no terms were accepted on the user's behalf. The installed CLI help did not expose a license-review command. Android Studio is installed at `/Applications/Android Studio.app`; Homebrew cask version is 2026.2.3.7,rabbit3-patch1 (Info.plist short version 2026.2, build AI-262.10968.63.2623.17261753). The IDE was not opened and no licenses were accepted; it is ready for user-interactive license review. Gradle was queried with `--version` only; no compilation, emulator run, or device run occurred. DB-007 remains blocked and G04/G06 remain unchecked.
Artifact / log reference (redacted): SDK inventory and command output recorded in the provisioning session; Gradle command ran in the K07 sandbox Android directory.
Follow-up issue / owner: Use Android Studio first-run/SDK Manager interactively to review and accept applicable SDK licenses; do not use an undocumented CLI `--licenses` command. Then install the pinned packages and create the AVD.
```

### K09 - Android SDK preflight blocker

Evidence template format: [evidence template](#evidence-template).

```text
Evidence ID: K09
Related DB item / gate: DB-007; G04 remains unchecked; G06 unchanged
Date: 2027-01-01
Operator: Project maintainer
Device / emulator and Android API / OEM (if applicable): No emulator or physical-device run. Host: Apple Silicon arm64 macOS 27.0.
Node / npm / Expo versions (if applicable): Project lint/test environment; Node 24/npm as configured.
Exact command or reproducible steps: Android SDK preflight and local JDK registration. Register per-user `$HOME/Library/Java/JavaVirtualMachines/databloom-openjdk-17.jdk` as a symlink to `/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk` (no shell profile changes); check `/usr/libexec/java_home -v 17`, `/usr/bin/java -version`, and `$HOME/Library/Android/sdk/emulator/emulator -accel-check`; run `sdkmanager --list_installed` under the installed JDK; inspect the SDK inventory, license directory, available AVD names, and active runtime processes; run `npm run lint` and `npm test`.
Exit code / observed result: Before per-user JDK registration, `/usr/libexec/java_home -v 17` and `/usr/bin/java -version` each exited 1; after registration, each exited 0 and selected Homebrew OpenJDK 17.0.21.1. `$HOME/Library/Android/sdk/emulator/emulator -accel-check` exit 0; Hypervisor.Framework is available on macOS 27.0. `sdkmanager --list_installed` exit 0. Installed Android packages: Build Tools 37.0.0, Emulator 37.3.10, and Platform-Tools 37.0.3 only. `npm run lint` exit 0. `npm test` exit 0: 23 passed; existing `MODULE_TYPELESS_PACKAGE_JSON` warnings emitted.
Expected result: Identify missing Android host prerequisites without installing packages, accepting terms, launching an IDE/emulator, or changing DB-007 acceptance.
Observed result and limitations: Missing `platforms/android-37.0`, `ndk/27.1.12297006`, `cmake/3.30.5`, and `system-images/android-37.0/google_apis/arm64-v8a`. No SDK licenses directory was present. `emulator -list-avds` returned no names, and the preflight found no active runtime process. Per-user JDK registration now makes Java 17 selectable without shell profile changes, and the emulator acceleration check reports Hypervisor.Framework available; no emulator was booted. DB-007 remains blocked; G04 remains unchecked. Lint and tests are JavaScript checks only. No native build, emulator launch, or physical-device behavior was verified.
Artifact / log reference (redacted): Read-only preflight and JavaScript check results recorded in the setup session; no device artifacts.
Follow-up issue / owner: Project maintainer to complete SDK terms review and required component setup in Android Studio, then retry DB-007 development-client launch.
```

### K10 - Local Android test APK packaging attempt

Evidence template format: [evidence template](#evidence-template).

```text
Evidence ID: K10
Related DB item / gate: DB-007; linked packaging evidence only; G04 remains unchecked; DB-008/G06 unchanged
Date: 2027-01-01
Operator: Project maintainer
Device / emulator and Android API / OEM (if applicable): No emulator or physical-device run. Host: Apple Silicon arm64 macOS 27.0.
Node / npm / Expo versions (if applicable): K07 sandbox project toolchain: Node 24/npm; Expo SDK 58. The Gradle settings invoke Node for Expo autolinking.
Exact command or reproducible steps: Confirm workspace HEAD `9181f5d88ea0c1f0e445737db27832589967b5ee`; `git diff --name-only 16c4403..HEAD` showed only `PLAN.md` and `README.md`, and compared sandbox `app.json`, `package.json`, `package-lock.json`, `tsconfig.json`, and `eslint.config.js` matched the workspace. In `/private/var/folders/n5/0ywwltp54y12_s3629d4tpxr0000gn/T/opencode/databloom-db007.7VAn2J/android`, set `JAVA_HOME="$(/usr/libexec/java_home -v 17)"`, `ANDROID_HOME="$HOME/Library/Android/sdk"`, prepend `$JAVA_HOME/bin:$ANDROID_HOME/platform-tools` to PATH, then run `./gradlew --no-daemon -Pandroid.builder.sdkDownload=false :app:assembleRelease`.
Exit code / observed result: Java 17 lookup exited 0 and selected OpenJDK 17.0.21.1. Gradle command exited 1 after project configuration, before APK tasks: root project `android/build.gradle` line 25; applying `com.facebook.react.rootproject` failed while configuring `:app` with `NDK not configured. Download it with SDK manager. Preferred NDK version is '28.2.13676358'.` The sandbox build used 32 Gradle tasks, all executed, then failed. No APK was produced.
Expected result: Build a local release-mode test APK with the project's bundled Android JS bundle, without Metro or cloud build; this is a packaging attempt only, not production signing or DB-007 runtime acceptance.
Observed result and limitations: The sandbox was created for K07 at base revision `16c4403`; app/config source comparisons above matched, while only documentation changed in the current workspace since that base. The SDK inventory has Build Tools 37.0.0, emulator binaries, and Platform-Tools; no emulator system image is installed. Android SDK Platform 37.0, NDK, and CMake 3.30.5 are missing. The generated project explicitly pins NDK 27.1.12297006 in `ExpoRootProjectPlugin.kt` and `app/build.gradle`; the Gradle diagnostic reports preferred NDK version 28.2.13676358, which is not a second proven source-level pin. No SDK was downloaded, and Android SDK license markers are absent. APK signature, bundled assets/index.android.bundle, package ID, and included ABIs are not verifiable because there is no artifact. An emulator image and physical device are not prerequisites to APK compilation; neither was used. This failed native packaging attempt does not establish Android installation/launch or demo-tab coverage; DB-007 remains blocked, G04 remains unchecked, and it is not evidence for the separate physical-device DB-008/G06 gate.
Artifact / log reference (redacted): No APK artifact. Gradle output was returned directly by the command in `/private/var/folders/n5/0ywwltp54y12_s3629d4tpxr0000gn/T/opencode/databloom-db007.7VAn2J/android`; no artifact path or checksum exists.
Follow-up issue / owner: Project maintainer to review/accept SDK terms interactively in Android Studio, install the required platform and native build components (including the NDK version required by the configured build), then rerun this local APK packaging command. Separately, use an authorized Android runtime for DB-007/G04 launch coverage; an emulator image is needed only for emulator testing, and DB-008/G06 still requires physical-device evidence.
```

### CI/CD scope decision - 2027-01-01

- **Decision ID/date:** CI-CD-001 / 2027-01-01
- **Question:** Should DataBloom add a hosted quality workflow and a hosted
  native Android test-APK workflow while Android runtime and release gates
  remain open?
- **Alternatives:** Keep all checks local; use EAS for a hosted build; or use
  GitHub Actions with Expo CNG and a test-signed release variant.
- **User/privacy impact:** No usage data, account data, secrets, or remote
  usage transfer is introduced. The artifact is a demo/test APK only.
- **Compatibility impact:** CI uses Node 24/npm and the existing Expo SDK 58
  project. CD generates the Android project with prebuild and does not make
  generated native output source of truth.
- **Chosen behavior:** Add separate Ubuntu CI quality/unit jobs and a CD job
  that installs the runner-provisioned Android SDK components, builds the
  generated release APK, verifies its signature/package/bundled asset, and
  uploads the APK plus checksum for 14 days. Do not use EAS, Play, tags as a
  release mechanism, production signing, emulator images, or runtime claims.
  The `ci/android-builds` push trigger permits bootstrap and retry hosted
  builds while the topic workflow is being verified.
- **Evidence:** Source configuration is pending hosted-run evidence in
  [K11](#k11-hosted-ci-cd-workflow-source-configuration). This decision does
  not close DB-028, DB-032, DB-034, DB-035, G30, DB-007, or DB-008.
- **Revisiting trigger:** Revisit when hosted build output, Android runtime
  evidence, physical-device feasibility, project identity, or release
  signing/policy requirements change.

### K11 - Hosted CI/CD workflow source configuration

Evidence template format: [evidence template](#evidence-template).

```text
Evidence ID: K11
Related DB item / gate: DB-028, DB-032, DB-034 boundary; G25, G26, and G27 remain source/JS evidence; G30 unchanged
Date: 2027-01-01
Operator: Project maintainer
Device / emulator and Android API / OEM (if applicable): No device or emulator run; hosted workflow source configuration only
Node / npm / Expo versions (if applicable): Workflow pins Node 24 and uses the existing Expo SDK 58 project
Exact command or reproducible steps: Review `.github/workflows/ci.yml` and `.github/workflows/cd.yml`; run `npm run lint`, `npm run typecheck`, `npm test`, `git diff --check`, `actionlint .github/workflows/ci.yml .github/workflows/cd.yml`, and Ruby YAML/static event-job examination; trigger the authorized topic branch only when ready
Exit code / observed result: `npm run lint` exit 0 (`expo lint`); `npm run typecheck` exit 0 (`tsc --noEmit`); `npm test` exit 0 (23 passed, 0 failed, existing module-type warnings); `git diff --check` exit 0; `actionlint .github/workflows/ci.yml .github/workflows/cd.yml` unavailable (exit 127); Ruby YAML/static event-job examination exit 0 for both workflows. Hosted GitHub Actions run and artifact remain pending; no hosted success is claimed by source configuration alone
Expected result: CI runs separate quality and unit jobs; CD generates an Expo CNG Android project, builds and verifies a non-production test APK, and uploads the APK and relative checksum
Observed result and limitations: Workflows are source-configured with read-only contents permissions, no EAS/Play/publishing/signing secrets, and no emulator/system image. A hosted success is required before treating the APK as available. The standalone release APK may receive an optional smoke test, but it cannot satisfy DB-007/G04, which requires a separately verified Android development-client flow when an authorized runtime and SDK are ready. The artifact cannot close DB-008/G06 physical feasibility, DB-034 EAS preview/signing evidence, DB-035, or G30.
Artifact / log reference (redacted): None until a hosted run produces the `DataBloom-demo-apk` artifact
Follow-up issue / owner: Project maintainer to run or retry the topic workflow, download/unzip the artifact, optionally smoke-test the standalone APK, then separately verify the Android development-client flow when authorized and the SDK is ready; record actual hosted logs/artifact
```

Whitespace and file-presence check for `PLAN.md`, `AGENTS.md`, and `README.md`: all present; `grep -n '[[:blank:]]$'` returned no matches.

### K12 - Floating navigation and Android build checks

```text
Evidence ID: K12
Related DB item / gate: DB-002, DB-003, DB-007, DB-008, DB-032; G04–G06, G21–G22 remain open; current JS evidence for G25–G27
Date: 2027-01-01
Operator: Project contributor
Device / emulator and Android API / OEM (if applicable): No runtime connected (`$HOME/Library/Android/sdk/platform-tools/adb devices -l` exit 0, empty list); local Apple Silicon macOS with JDK 17 and Gradle 9.4.1. Hosted packaging used ubuntu-latest and JDK 17.
Node / npm / Expo versions (if applicable): Node 24.11.1, npm 11.6.2, Expo SDK 58.0.0 locally; Node 24 in hosted workflow.
Exact command or reproducible steps: Run `npx expo install react-native-svg lucide-react-native`, `npm run lint`, `npm run typecheck`, `npm test`, `npx expo install --check`, `npx expo config --type public`, and `CI=1 npx expo export --platform android`. Copy tracked workspace files to a temporary sandbox, then run `npm ci`, `CI=1 npx expo prebuild --platform android --no-install`, and from its `android` directory `./gradlew --no-daemon -Pandroid.builder.sdkDownload=false :app:assembleRelease` with Java 17 and ANDROID_HOME set. Inspect GitHub Actions run 53171321002, its jobs and artifact listing via the public API; try the artifact ZIP endpoint.
Exit code / observed result: Dependency install, clean `npm ci`, lint, typecheck, tests (23 passed, existing module-type warnings), Expo dependency check, public config, JS export and sandbox CNG prebuild exit 0. npm reported 8 advisories (6 moderate, 2 high), including transitive dependencies of the Expo-compatible react-native-svg; the bar renders only bundled icon paths. Gradle exit 1 during app configuration (`NDK not configured`), before app compilation. Hosted run concluded success at 9e0eff88b99ea1c5bd141469820655cfa2fc5b5e; build and artifact-upload steps succeeded. Artifact download via unauthenticated API returned HTTP 401.
Expected result: Home, Apps and Plan show a floating Material 3 Expressive–style tab bar with Lucide icons, selected semantics, and bottom safe-area clearance. Demo usage remains explicitly labeled. Android runtime and device feasibility require separate checks.
Observed result and limitations: Tabs use a themed, inset bar in normal layout flow, so it does not overlay scroll content. A new native build is required for react-native-svg; the hosted test APK is from before the navigation diff. The current CD workflow uploads only the APK, without the checksum described by the original K11 configuration. No local APK, artifact inspection, Android dev-client launch, accessibility observation, or physical usage test was completed. Live mobile usage remains gated by DB-007 and DB-008.
Artifact / log reference (redacted): https://github.com/zaid-abu/data-bloom/actions/runs/53171321002/artifacts/18415730543 (earlier hosted build); local JS export `dist`; sandbox `databloom-floating.8Y3ozU`, Gradle report under `android/build/reports/problems/`.
Follow-up issue / owner: Maintainer to build the updated revision with the required Android SDK, verify the three tabs and accessibility on an authorized Android runtime, then complete the NetworkStatsManager go/no-go on an authorized physical device before integrating live reads.
```

### K13 - Experimental live reader and UI

```text
Evidence ID: K13
Related DB item / gate: LIVE-001, DB-002, DB-010, DB-011, DB-012, DB-013, DB-014, DB-020, DB-021, DB-022, DB-023; G04, G06–G24 remain open
Date: 2027-01-01
Operator: Project contributor
Device / emulator and Android API / OEM (if applicable): No Android runtime connected; native source and JS checks only
Node / npm / Expo versions (if applicable): Node 24.11.1, npm 11.6.2, Expo SDK 58.0.0
Exact command or reproducible steps: Add `modules/databloom-usage` Kotlin Expo module; run `npx expo-modules-autolinking resolve --platform android`, `CI=1 npx expo prebuild --platform android --no-install`, `npm run lint`, `npm run typecheck`, `npm test`, and `CI=1 npx expo export --platform android`.
Exit code / observed result: Local module appears in Expo autolinking as `expo.modules.databloomusage.DataBloomUsageModule`; prebuild, lint, typecheck, 23 tests, and Android export passed. No native Gradle compile was possible because the local Android NDK is not installed.
Expected result: Device mode starts without fictional totals, explains Usage Access, reads combined mobile bytes on explicit refresh, retains unknown/shared attribution, supports stale/empty/denied/unsupported/error states, and exposes a local plan editor plus explicitly separate demo mode.
Observed result and limitations: The Kotlin module queries mobile data with a null subscriber ID, checks AppOps before and after reads, opens Usage Access Settings, supports aggregate and best-effort UID rows, and uses checked Long arithmetic/decimal strings. The JS layer converts counters to bigint, derives local cycle/daily windows, and keeps no usage history. No Android runtime behavior, permission grant, query usefulness, OEM behavior, or physical-device result is claimed.
Artifact / log reference (redacted): `modules/databloom-usage/`; local Android bundle `dist`; autolinking command output.
Follow-up issue / owner: Build the current revision on the authorized Android device, grant Usage Access manually, run bounded mobile and Wi-Fi tests, test revoke/resume and app attribution, then record DB-007/DB-008 evidence and fix device findings.
```

### K14 - Non-device product implementation checks

Evidence template format: [evidence template](#evidence-template).

```text
Evidence ID: K14
Related DB item / gate: DB-014, DB-015, DB-017, DB-020, DB-023, DB-028; device gates remain open
Date: 2027-01-02
Operator: Project contributor
Device / emulator and Android API / OEM (if applicable): Not run
Node / npm / Expo versions (if applicable): Node v24.11.1; npm 11.6.2; Expo SDK 58.0.0
Exact command or reproducible steps: Implement typed UsageReadResult/repository validation, local plan validation and persistence boundary, local-zone calendar windows, BigInt arithmetic, stale/discontinuity handling, explicit Usage Access/settings states, attribution reconciliation, privacy/reset copy, and demo/device separation. Run `npm run typecheck`, `npm run lint`, `npm test`, `npx expo install --check`, `npx expo config --type public`, and `CI=1 npx expo export --platform android`.
Exit code / observed result: All commands exited 0. Typecheck and lint completed without diagnostics. Unit tests: 24 passed, 0 failed. Expo dependencies were up to date; public config remained Android-only with provisional `com.databloom.app`; Android JS export completed to `dist`.
Expected result: Product implementation is complete for non-device scope; notifications/background work remain explicitly disabled because they are not approved for implementation.
Observed result and limitations: Implemented source-level handling for approximate/current/stale/empty/denied/unsupported/error states, checked decimal byte strings and BigInt display arithmetic, cycle IDs with device-zone boundaries and short-month clamping, local MB/GB plan validation, reset/privacy messaging, unknown/shared UID reconciliation, and explicit demo mode. No native compilation, emulator, physical-device, accessibility tooling, OEM, policy, Play, or release validation was run. No device-dependent gate is closed.
Artifact / log reference (redacted): `dist` JS export; command output from the implementation session.
Follow-up issue / owner: Project maintainer to perform the separately required Android runtime and physical-device evidence for DB-007/DB-008 and downstream gates.
```

### K15 - Data monitor design implementation checks

Evidence template format: [evidence template](#evidence-template).

```text
Evidence ID: K15
Related DB item / gate: DB-003, DB-021, DB-022, DB-024, DB-028; G05, G17–G22 remain open
Date: 2027-01-02
Operator: Project contributor
Device / emulator and Android API / OEM (if applicable): Not run
Node / npm / Expo versions (if applicable): Node v24.11.1; npm 11.6.2; Expo SDK 58.0.0
Exact command or reproducible steps: Translate the `data-monitor.html` visual design into the shared Expo usage layout; add semantic dark theme roles, mobile/Wi-Fi transport switching, refresh wiring, accessible SVG daily charts with textual summaries, demo app search/ranking, and state/source copy. Run `npm run typecheck`, `npm run lint`, `npm test`, `npx expo install --check`, `npx expo config --type public`, and `CI=1 npx expo export --platform android`.
Exit code / observed result: All commands exited 0. Typecheck and lint completed without diagnostics. Unit tests: 28 passed, 0 failed, with the existing Node module-type warnings. Expo dependencies were up to date; public config remained Android-only with provisional `com.databloom.app`; Android JS export bundled 3,852 modules and completed to `dist`.
Expected result: The monitor design is implemented in the real Home, Apps, and shared usage layout without replacing native/device state handling or presenting demo fixtures as device measurements.
Observed result and limitations: Home now has the monitor-style hero, transport selector, plan context, daily SVG trend, chart text alternative, range controls, metrics, and sample app summary. Apps has source-aware sample totals, ranked app rows, and search. Device mode uses the same layout, transport selector, refresh action, real state copy, and separate mobile/Wi-Fi results. No native compilation, Android runtime, accessibility tooling, or physical-device behavior was run; no device gate is closed.
Artifact / log reference (redacted): `src/features/usage/usage-screen-layout.tsx`, `src/app/(tabs)/index.tsx`, `src/app/(tabs)/apps.tsx`, `src/features/usage/device-usage-screen.tsx`, `src/theme/index.ts`, and `dist` JS export.
Follow-up issue / owner: Project maintainer to review the rendered screens on Android, test TalkBack/large text/contrast, and complete DB-007/DB-008 and downstream device evidence.
```

## Evidence template

Use this block for each verification or device observation. Include exact environment, command/steps, exit/result, and artifacts or logs; redact personal usage data and secrets.

```text
Evidence ID:
Related DB item / gate:
Date:
Operator:
Device / emulator and Android API / OEM (if applicable):
Node / npm / Expo versions (if applicable):
Exact command or reproducible steps:
Exit code / observed result:
Expected result:
Observed result and limitations:
Artifact / log reference (redacted):
Follow-up issue / owner:
```

## Risks and next action

- Android Usage Access and aggregate mobile accounting behavior may vary by Android version, OEM, carrier, and query interval. DB-008 is an explicit go/no-go gate; no implementation should imply reliable carrier-billing equivalence before evidence.
- UID-to-app labels can be incomplete or ambiguous. Unknown/grouped bytes must remain visible and totals must reconcile.
- Background execution and notifications are best-effort and subject to OS scheduling and policy. Do not promise precise delivery.
- The Android application ID is provisional and must be confirmed before production signing/distribution.
- Clean-room `npm ci` passed (K02); native Android compilation and physical-device QA remain unverified.
- **Out-of-plan request (2027-01-02):** Add a source-controlled DataBloom visual asset pack (launcher/splash mark, dashboard hero, and empty-state artwork) and wire the launcher/splash paths into Expo config. This is decorative branding only; it does not change usage scope, native capability, privacy, or acceptance-gate status. AI image generation was unavailable because the configured provider account has no credits, so the pack uses locally authored SVG artwork plus a locally rasterized PNG mark.

**Next action:** Build the current revision on the authorized Android device. Verify Usage Access grant/deny/revoke, Home refresh, Apps reconciliation, Plan persistence, Wi-Fi exclusion and bounded mobile traffic. Record DB-007/G04 and DB-008/G06 evidence; the current source is an experimental test integration, not accepted device support or release readiness.
