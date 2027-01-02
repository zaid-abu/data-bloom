# DataBloom asset pack

These source assets are the visual identity for the Android app. Native
launcher and splash resources are generated from them during Expo prebuild;
the generated `android/` resources are not the source of truth.

| File | Use | Notes |
| --- | --- | --- |
| `databloom-logo.png` | Expo app icon, adaptive icon foreground, splash mark | Square brand mark; no text |
| `databloom-dashboard-hero.png` | Optional dashboard decorative artwork | Never use as a data visualization or measurement |
| `databloom-empty-state.png` | Optional empty/unavailable state artwork | Pair with explicit state text |

The artwork is decorative only. It must not be used to imply that fictional
demo values are device measurements, or that a chart is more precise than the
underlying Android accounting.
