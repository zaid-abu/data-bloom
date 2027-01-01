# DataBloom

DataBloom is an Android-first Expo starter for a mobile-data usage dashboard. The current app is a demo-only shell: it displays deterministic, fictional values from `src/features/usage/demo-repository.ts`. It does not read device usage, persist usage data, run background collection, or connect to an account.

## Prerequisites

- Node.js 24
- npm
- Android Studio and an Android SDK for local native Android runs
- A physical Android device or emulator; Usage Access behavior must ultimately be checked on physical devices

The starter uses Expo SDK 58, Expo Router, React Native Paper MD3 light/dark themes, and an Expo development client. `com.databloom.app` is a provisional Android application ID. EAS has development, preview, and production profiles; there is no iOS target.

## Install and run

```sh
npm ci
npm start
```

Open the project with an installed development build. To create/run the local Android native app:

```sh
npm run android
```

## Checks

```sh
npm run lint
npm run typecheck
npm test
npx expo install --check
npx expo config --type public
CI=1 npx expo export --platform android
```

`npm run android` and an EAS native build require the Android toolchain. The web export is not the target app.

## Current screens

Expo Router tabs are Home, Apps, and Plan under `src/app/(tabs)/`. Home presents a sample usage hero and a Jan 1-7, 2026 fictional daily trend; Apps shows the same interval total and ranked app shares of that interval. Plan remains a read-only sample plan and previews sample civil cycle boundaries without time-zone conversion. Theme roles, typography, and shape tokens live in `src/theme/index.ts`.

## Product direction

The intended Android data source is a local Kotlin Expo module using `NetworkStatsManager` with the special Usage Access AppOps flow and an explicit route to Android Settings. The app must re-check access on resume and handle revocation. See `PLAN.md` for the staged plan and privacy/device requirements. No native integration is implemented yet.

All three tabs currently receive one explicitly selected snapshot from the demo-only usage provider. The provider reads the demo repository once per mount and does not silently fall back to fixture values on failure. A future native adapter is out of scope until the physical-device feasibility decision at DB-008; it must be selected explicitly rather than used as an implicit fallback.
