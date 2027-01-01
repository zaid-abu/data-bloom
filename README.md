# DataBloom

DataBloom is an Android-first Expo starter for a mobile-data usage dashboard. The current app is a demo-only shell: it displays deterministic, fictional values from `src/features/usage/demo-repository.ts`. It does not read device usage, persist usage data, run background collection, or connect to an account.

## Prerequisites

- Node.js 24
- npm
- Android Studio and an Android SDK for local native Android runs
- A physical Android device or emulator; Usage Access behavior must ultimately be checked on physical devices

The starter uses Expo SDK 58, Expo Router, React Native Paper MD3 light/dark themes, and an Expo development client. `com.databloom.app` is a provisional Android application ID. EAS has development, preview, and production profiles; there is no iOS target.

### Android local SDK setup

For the local Android development-client workflow, install JDK 17 and these Android SDK components, matching the generated Expo SDK 58 Android configuration:

- Android SDK Platform 37.0 (compile SDK); target SDK 36 and minimum SDK 24 are generated app settings, not a promise of device support.
- Android SDK Build-Tools 37.0.0
- NDK 27.1.12297006 and CMake 3.30.5
- Android SDK Platform-Tools and Android Emulator
- An emulator system image matching the host architecture. On this Apple Silicon host, use the API 37.0 Google APIs ARM64 image (`arm64-v8a`); on other hosts, select an image matching that host's architecture.

Use Android Studio's SDK Manager to install the components into the existing `$HOME/Library/Android/sdk` on this Apple Silicon host. To review and accept the Android SDK terms during initial setup, use the first-run setup wizard, or open SDK Manager from **More Actions > SDK Manager** on the welcome screen or **Tools > SDK Manager** with a project open. In SDK Manager, select **Show Package Details** to choose NDK 27.1.12297006 and CMake 3.30.5. The installed Homebrew Android CLI offers no documented `--licenses` flow, so review applicable terms in Android Studio before proceeding and avoid automatic acceptance. Do not assume licenses or any particular SDK components are already present. On other hosts, use that host's Android SDK location and select the matching emulator architecture.

On Apple Silicon, these optional settings can be used in the current shell. They do not require permanent shell configuration. Set `ANDROID_HOME` only if it is not already set:

```sh
export JAVA_HOME="$(brew --prefix openjdk@17)/libexec/openjdk.jdk/Contents/Home"
if [ -z "${ANDROID_HOME:-}" ]; then
  export ANDROID_HOME="$HOME/Library/Android/sdk"
fi
export PATH="$JAVA_HOME/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
```

Launch an authorized emulator, then confirm it is visible with `adb devices`. Run the existing `npm run android` development-client workflow and verify the demo Home, Apps, and Plan tabs. Continuous Native Generation (CNG) output is generated and ignored; native compilation and emulator launch are distinct from physical-device validation. An emulator run does not satisfy DB-008, which still requires physical-device evidence.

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

## GitHub Actions checks and demo APK

The repository mirrors the verified
[`zaid-abu/splt` workflows](https://github.com/zaid-abu/splt/tree/main/.github/workflows)
without using EAS. `CI` runs separate quality and unit jobs on Ubuntu for
pushes to `main` or `ci/**`, pull requests targeting `main`, and manual
dispatches. `CD` is a native Expo CNG release-mode test-APK workflow for `v*`
tags and manual dispatches. Pushes to `ci/android-builds` bootstrap or retry
hosted builds while the topic workflow is being verified.

After a successful CD run, download the `DataBloom-demo-apk` artifact from the
workflow summary and unzip it. It contains `app-release.apk` and its
`app-release.apk.sha256` checksum. The APK is a non-production, test-signed
release variant using the existing Android template debug key, so it bundles
the JavaScript and does not require Metro. A standalone APK smoke test is
optional and is not DB-007 acceptance: DB-007 requires the Android development
client flow, which must be verified separately when an authorized runtime and
SDK are ready. Tag builds are build triggers only; this workflow does not
create releases, publish to Play, use EAS, or establish production signing.
The artifact is only a packaging/runtime-test aid, and physical device
usage-access feasibility still requires the separate DB-008 evidence.

## Current screens

Expo Router tabs are Home, Apps, and Plan under `src/app/(tabs)/`. Home presents a sample usage hero and a Jan 1-7, 2026 fictional daily trend; Apps shows the same interval total and ranked app shares of that interval. Plan remains a read-only sample plan and previews sample civil cycle boundaries without time-zone conversion. Theme roles, typography, and shape tokens live in `src/theme/index.ts`.

## Product direction

The intended Android data source is a local Kotlin Expo module using `NetworkStatsManager` with the special Usage Access AppOps flow and an explicit route to Android Settings. The app must re-check access on resume and handle revocation. See `PLAN.md` for the staged plan and privacy/device requirements. No native integration is implemented yet.

All three tabs currently receive one explicitly selected snapshot from the demo-only usage provider. The provider reads the demo repository once per mount and does not silently fall back to fixture values on failure. A future native adapter is out of scope until the physical-device feasibility decision at DB-008; it must be selected explicitly rather than used as an implicit fallback.
