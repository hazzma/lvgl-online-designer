# WatchForge Premium Widget Bundle v2 — User & Developer Guide

Welcome to the **WatchForge Premium Widget Bundle v2**, a production-grade UI suite engineered specifically for high-density AMOLED smartwatches (such as the 410×502 CO5300 / RM69090 on ESP32-S3).

---

## 1. Dual-Mood Theme Token System

Both themes share an **identical layout grid (8px modular grid with 40px margins)**, allowing seamless 1-click theme switching without any layout drift.

### Theme Moods
1. **`MINIMAL_DARK_ELEGANT`** (Default):
   - **Inspiration**: Apple Watch Ultra / Nordic Minimalist.
   - **Palette**: Deep OLED true-black (`#000000`), Zinc-900 neutral cards (`#18181B`), and muted Titanium / Soft Nordic Blue accents (`#4A9EFF`, `#E8DCC8`).
   - **Ideal For**: Battery conservation, executive/formal everyday wear.
2. **`VIBRANT_COLORFUL_MODERN`**:
   - **Inspiration**: Wear OS Material You / Dynamic Fitness.
   - **Palette**: Near-black base (`#0A0A0C`), elevated containers (`#1C1C1E`), and high-energy Saturated Coral (`#FF6B5B`), Electric Teal (`#00D9C0`), and Golden Amber (`#FFC857`) accents.
   - **Ideal For**: Sports, high-visibility daylight tracking, dynamic youth aesthetics.

### How to Switch Theme Moods
In code (`src/data/premiumWidgetBundle.js`):
```javascript
import { createPremiumSmartwatchTemplate } from './src/data/premiumWidgetBundle.js';

// Minimal Dark Elegant (default)
const minimalTemplate = createPremiumSmartwatchTemplate('minimal');

// Vibrant Colorful Modern
const vibrantTemplate = createPremiumSmartwatchTemplate('vibrant');
```

---

## 2. Catalog of the 11 Production Screens

All components in this bundle are prefixed with `premium_` to ensure strict non-destructive isolation from legacy project assets.

### 11 Production-Ready Screens & Packages

| Screen ID | Category / Package ID | Canonical Dimensions | Key Performance Invariant |
|---|---|---|---|
| `premium_watchface` | `pkg-premium-watchface` | 330×400 | Live clock & date, battery & step complication pill, zero static overdraw. |
| `premium_activity_rings` | `pkg-premium-activity-rings` | 330×430 | Triple concentric arcs with center goal (82%), plus 3 metric cards each with dedicated icon badges (`ICON_FIRE`, `ICON_WORKOUT`, `ICON_ARROW_UP`). |
| `premium_music_player` | `pkg-premium-music` | 330×350 | **Native Card (80,520 px) + `LV_OPA_COVER`**, album art rect, scrubber slider. |
| `premium_health` | `pkg-premium-health` | 330×400 | 3 stacked biometric cards (HR, SpO2, Stress) with 1px border. |
| `premium_control_center` | `pkg-premium-control-center` | 330×370 | 2 horizontal sliders + 2×3 grid of Smart-Baked buttons (`LV_OBJ_FLAG_CLICKABLE`). |
| `premium_notification_center` | `pkg-premium-notifications` | 330×380 | Stacked notification cards with sender pill and message previews. |
| `premium_weather` | `pkg-premium-weather` | 330×390 | Current weather hero, 4-day forecast card strip, and sensor metrics. |
| `premium_sleep` | `pkg-premium-sleep` | 330×400 | Sleep score hero, 4-phase sleep stage distribution bar, bedtime analytics. |
| `premium_timer_stopwatch` | `pkg-premium-timer` | 330×410 | Hero digital readout, 4 quick preset countdown chips, dual Reset/Start controls. |
| `premium_calendar_agenda` | `pkg-premium-calendar` | 330×380 | Daily schedule timeline with 3 event cards (time badge, title, location). |
| `premium_app_launcher` | `pkg-premium-launcher` | 330×390 | 2×3 grid of app launcher tiles with interactive navigation. |

---

## 3. Hardware Performance Invariants Enforced

To maintain **60 FPS smooth animations**, low PSRAM utilization, and zero screen tearing on ESP32-S3 AMOLED targets:

1. **Card Solid Besar (`luas > 16.384 px`)**:
   - Always rendered natively via `lv_obj_create` with `LV_OPA_COVER`.
   - Bypasses redrawing the high-resolution wallpaper underneath the card, cutting frame render time from 48 ms to under 15 ms.
2. **Canonical Corner Radii**:
   - Quantized to `0` (flat/dividers), `8` (chips/toggles), `16` (medium cards), and `20`–`22` (large cards).
3. **Zero Software Shadows**:
   - Software Gaussian blur is prohibited (`lv_obj_set_style_shadow_*`). Crisp 1px borders (`#27272A` / `#2C2C2E`) provide elevation with 0% CPU rendering penalty.
4. **Smart Bake for Small Toggles**:
   - 102×80 buttons are baked as `LV_IMG_CF_TRUE_COLOR_ALPHA` with `LV_OBJ_FLAG_CLICKABLE` and child `LV_OBJ_FLAG_EVENT_BUBBLE`.
5. **Printable ASCII String Sanitization**:
   - All text labels avoid non-standard emojis and use `LV_SYMBOL` macros or standardized ASCII tokens (e.g. `[BAT]`, `[STEPS]`, `[INFO]`) to avoid font engine panics.
