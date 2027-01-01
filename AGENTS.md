# DataBloom contributor and agent operating guide

## Authority and scope

- Read [PLAN.md](PLAN.md) before planning, editing, or validating project work.
  Following it is mandatory.
- [README.md](README.md) is the entry point for project setup and run instructions;
  this guide is not a replacement.
- PLAN.md is the source of product scope, decisions, task dependencies, acceptance
  criteria, status, evidence, risks, and next action.
- This guide provides operating rules. PLAN.md contains the full product
  specification and task list; do not duplicate or drift that list here.
- User or higher-priority instructions govern. If they conflict with PLAN.md,
  surface the conflict and ask for resolution; do not silently override the plan
  or invent scope.
- Keep the product Android-only unless scope is explicitly changed.
  `com.databloom.app` is provisional.
- Preserve existing user changes. Inspect the worktree and relevant files before
  editing; never overwrite, reset, or clean work you did not create.

## Start workflow - mandatory

1. Read PLAN.md first, then read README.md for setup relevant to the request.
2. Identify the requested stable task ID in [DB-000..DB-036](PLAN.md#L401) and
   its acceptance/DoD wording. If no task covers the request, log proposed
   out-of-plan work and its rationale in PLAN.md before treating it as accepted
   scope; ask when approval is needed.
3. Review that task's status, dependencies, and relevant acceptance gates in
   [G01..G30](PLAN.md#L455). Resolve blockers in dependency order; downstream
   prototypes do not equal acceptance.
4. Read the [evidence template](PLAN.md#L503) and determine what evidence the
   DoD and gates require before implementation.
5. Inspect the current worktree, requested files, and nearby conventions. Honor
   user modifications and narrow the edit to the approved scope.
6. DB-008 is a physical-device feasibility go/no-go gate. Do not bypass it,
   claim it from emulator/JS evidence, or begin native usage integration as
   accepted work before its required evidence and decision.

## During work

- Keep screen routes under `src/app/(tabs)/`, usage-domain/repository code under
  `src/features/usage/`, and shared theme roles in `src/theme/index.ts`.
- The current `demo-repository.ts` is deterministic fictional data. Keep it
  visibly labeled; never present it as device data or silently use it as a live
  fallback.
- Native usage work belongs in a source-controlled local Kotlin Expo module
  integrated through Expo SDK 58 prebuild/CNG. Do not treat generated native
  directories as source of truth or hand-maintain their output.
- Keep the boundary narrow: combined mobile usage only, null subscriber ID where
  supported, no per-SIM/VPN claims, no broad package visibility by default, and
  no account/cloud or remote usage transfer without a separately reviewed
  decision.
- Treat Usage Access as special user-granted access, not a runtime permission.
  Explain it in context; re-check capability/AppOps after Settings return, on
  resume, and before protected reads. A Settings result alone does not prove
  access.
- Keep available, empty, denied, unsupported, error, stale, approximate, and
  demo states distinct. Unknown or shared UID attribution stays visible and
  reconciles; never turn unavailable into zero or stale into current.
- Preserve integer byte counters. Use checked Kotlin `Long` arithmetic and
  decimal strings over the JS bridge when needed; use `bigint` for domain
  arithmetic and format only at display edges. Units are decimal (1000-based);
  display rounding never feeds calculations.
- Define cycle boundaries with calendar and zone-aware logic. Cover reset-day
  clamping, DST, travel/zone policy, clock changes, and counter discontinuity;
  do not add fixed 24-hour milliseconds to derive calendar boundaries.
- Minimize and keep data local by default. Before persistence, export,
  diagnostics, background work, or notifications, follow PLAN privacy/retention
  decisions and document why the dependency and data are necessary.
- Use Paper MD3 Expressive semantic roles and shared tokens in light and dark
  themes. Preserve readable role pairs; do not encode meaning by color alone.
- Support TalkBack semantics and logical order, text scaling/wrapping, at least
  48 dp targets, reduced-motion preferences, contrast, and a textual/non-chart
  equivalent for every chart value.
- Notifications, if approved and implemented, are opt-in and best-effort.
  Recheck access, deduplicate, respect cancellation, and never promise exact
  delivery.
- Follow README setup and the plan's Node 24/npm expectations. Preserve the
  lockfile; do not delete existing `node_modules` to simulate a clean install.
- Add or update focused tests for behavior and edge cases. Select checks
  appropriate to the change, and distinguish JS checks, export, native
  compilation, emulator runs, and physical-device evidence.

## Closeout - mandatory

- For future actual project work, update the relevant task status, gate,
  evidence, risk, and/or next action in PLAN.md. Do not mark anything done or
  check a gate without its required evidence; never fabricate status or imply
  unrun validation.
- Record exact commands, exit/results, environment, and limitations using the
  [evidence template](PLAN.md#L503). Include failed checks and checks not run,
  with reason and follow-up owner/action where known.
- A lint, typecheck, test, config check, or
  `CI=1 npx expo export --platform android` is not evidence of Kotlin
  compilation, installability, permissions, or physical-device behavior.
- Native/device acceptance requires the specific Android runtime and evidence
  in the corresponding DoD. DB-008 requires physical-device observations;
  DB-029/DB-030 likewise require their defined device evidence.
- Final reports name the DB task and gate IDs addressed, summarize actual
  changes and check outcomes, identify remaining blockers, and state the next
  action. Do not claim broader acceptance than evidence supports.

## Useful plan references

- [Work plan and DB-000..DB-036](PLAN.md#L397)
- [Thirty gates G01..G30](PLAN.md#L451)
- [Verification command evidence](PLAN.md#L486)
- [Evidence template](PLAN.md#L503)
- [Risks and next action](PLAN.md#L522)
