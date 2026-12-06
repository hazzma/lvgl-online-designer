# ESP32-S3 AMOLED High-FPS Optimization Report & Exporter Blueprint (`v1-optimization-high-fps`)

> **Target Hardware:** ESP32-S3 N16R8 (Xtensa LX7 Dual-Core @ 240 MHz, 320 KB Internal SRAM, 8 MB OPI PSRAM @ 80 MHz, 16 MB Flash, no 2D GPU/PPA)  
> **Display / Touch:** CO5300 410×502 AMOLED (QSPI @ 80 MHz, async DMA `queue_size=8`, `MAX_DMA_CHUNK=32000`, Hardware TE V-Sync on GPIO 21 @ 60 Hz) + CST9217 (`I2C_MASTER_FREQ_HZ 100000`)  
> **UI Target:** 11-screen CMF Watch Pro OS (`CMF_WATCH_PRO_OS_TEMPLATE` in `src/data/cmfWatchProBundle.js`)  
> **Branch / Checkpoint:** `v1-optimization-high-fps`

---

## 1. Executive Summary

At the start of our hardware-in-the-loop optimization pass on `COM24`, the QSPI display bus was **not** the bottleneck: full-screen 410×502 QSPI DMA transfer completed in **10.93 ms** (`94.2%` theoretical line rate efficiency) with only **0.28 ms** buffer ownership wait. **91.4% (`45.90 ms`)** of every frame was spent inside LVGL v8 software CPU rendering (`11.7 - 18.2 FPS` during full-screen 2-tile swipes).

Through 4 controlled experiments (`COM24`, `N = 500` frames), we reduced LVGL CPU render time by **40.5%** (`45.90 ms` ➔ `27.32 ms`) and total frame time by **36.1%** (`50.24 ms` ➔ `32.12 ms`), pushing full-screen 2-tile swipe performance to **`16.6 - 26.3 FPS`** with **`0.0 FPS / 0% CPU`** during idle.

---

## 2. Measured Benchmark Progression (`COM24`, `N = 500` Swipe Frames)

| Stage | Configuration | LVGL CPU Render | TE Sync Wait | Total Frame (`FRAME END`) | Real Flush FPS (Swipe) | Idle FPS / CPU |
| --- | --- | --- | --- | --- | --- | --- |
| **Baseline** | `LV_USE_LOG=1`, shadowed `lv_conf.h` (no `IRAM_ATTR`), 60-line DMA | `45.90 ms` (91.4%)<br>`[min: 7.50, max: 67.19, std: 10.20]` | `3.08 ms` (6.1%) | `50.24 ms` | `11.7 - 18.2 FPS` | `0.0 FPS / 0%` |
| **Exp 1** | `LV_MEM_CUSTOM 0` (64 KB Internal SRAM TLSF) + 24-line DMA | — | — | — | `11.4 - 15.2 FPS` *(regressed)* | `0.0 - 29.0 FPS` |
| **Exp 2** | Active `components/lvgl/src/lv_conf.h` fixed (`IRAM_ATTR`, `LV_USE_LOG 0`, `LV_MEM_CUSTOM 1`) + 64-line DMA | `33.83 ms` (87.8%)<br>`(-26.3% vs Baseline)` | `3.63 ms` (9.4%) | `38.54 ms`<br>`(-23.3%)` | `13.9 - 21.8 FPS` | `0.0 - 29.0 FPS` |
| **Exp 3** | Exp 2 + `border_width = 0` on cards (eliminated 45 double-mask borders) | `30.08 ms` (86.9%)<br>`(-11.1% vs Exp 2)` | `3.48 ms` (10.0%) | `34.61 ms`<br>`(-10.2%)` | `15.6 - 24.7 FPS` | `0.0 FPS / 0%` |
| **Exp 4** | Exp 3 + `map_normal` in `IRAM_ATTR` + card `radius = 14px` | **`27.32 ms` (85.0%)**<br>**`(-40.5% vs Baseline)`** | `3.72 ms` (11.6%) | **`32.12 ms`**<br>**`(-36.1%)`** | **`16.6 - 26.3 FPS`** | **`0.0 FPS / 0%`** |

### Final Timeline Budget Breakdown (Exp 4, `N = 500` frames)
- **LVGL handler / render CPU:** `27.32 ms` (`85.0%`, `min: 0.00`, `max: 36.67`, `std: 5.32`)
- **Hardware TE sync wait:** `3.72 ms` (`11.6%`, `min: 0.00`, `max: 10.59`, `std: 3.25`)
- **Flush submission / cmd setup:** `0.55 ms` (`1.7%`, `0x2A/0x2B/0x2C`)
- **Queue blocking / wait space:** `0.30 ms` (`0.9%`)
- **Buffer ownership wait:** `0.23 ms` (`0.7%`)
- **FRAME END (RECONCILED TOTAL):** `32.12 ms` (`100.0%`)
- **Concurrent Hardware QSPI DMA Transfer:** `10.78 ms` full frame (`95.5%` bus efficiency)
- **Free Internal SRAM / DMA Heap:** `27 KB / 20 KB`

---

## 3. Root Causes Found & Exact Fixes

1. **Shadowed `lv_conf.h` (`components/lvgl/src/lv_conf.h`):**
   - `lv_conf_internal.h` includes `"lv_conf.h"` from `components/lvgl/src/` first, shadowing `main/lv_conf.h` and `components/lv_conf.h`.
   - Updating `components/lvgl/src/lv_conf.h` with `LV_ATTRIBUTE_FAST_MEM IRAM_ATTR`, `LV_USE_LOG 0`, and cleaning `.pio/build/esp32s3_n16r8/components/lvgl` yielded an immediate **-26.3%** CPU reduction.
2. **DMA Draw Buffer Size > Internal SRAM Object Heap:**
   - `LV_MEM_CUSTOM 0` (32 KB) crashed `ui_init()` (`LoadProhibited`), while `64 KB` shrunk contiguous DMA buffers to `24 lines` (21 bands/frame, regressing to `11.4 - 15.2 FPS`).
   - Keeping `LV_MEM_CUSTOM 1` (PSRAM for LVGL object structs) allowed **`64-line`** double buffers (`52,480 bytes × 2` in Internal DMA SRAM, ~8 bands/frame).
3. **`IRAM_ATTR` Function Definitions Only:**
   - Enabled `LV_ATTRIBUTE_FAST_MEM` on `fill_normal` and `map_normal` definitions in `lv_draw_sw_blend.c` (prototypes must remain commented to avoid `.iram1.X` section conflicts).
4. **Eliminated `draw_border()` Double-Mask Passes (`border_width = 0`):**
   - Removed 45 `1px` rounded borders on `#141416` cards over `#000000`, cutting CPU render by **-11.1%** (`33.83 ms` ➔ `30.08 ms`).
5. **Clamped Card Corner Radius (`radius = 14px`):**
   - Reduced `22`/`24`/`999` card radii to `14px`, halving `lv_draw_mask_radius` corner scanlines and cutting CPU render another **-9.2%** (`30.08 ms` ➔ `27.32 ms`).
6. **Zero-Idle Redraws (`0.0 FPS`):**
   - Dirty-check caching in `ui_update_time()`, `ui_update_battery()`, and `ui_update_health()` ensures `0% CPU` when static.

---

## 4. Blueprint for `LVGL_ONLINE_HK` Exporter & New UI/UX Designs

1. **In `src/engine/codegen/widgetGenerator.js` & Firmware Templates:**
   - Automatically omit `1px` rounded borders (`border_width = 0`) on dark cards over `#000000`.
   - Clamp large card/button `borderRadius` to `<= 14px` in performance mode.
   - Keep `LV_OPA_COVER` pre-baked colors, zero software shadows, `LV_OBJ_FLAG_EVENT_BUBBLE`, and transparent `tileview`/tile backgrounds.
   - Generate a **single** authoritative `lv_conf.h` with `LV_ATTRIBUTE_FAST_MEM IRAM_ATTR`, `LV_USE_LOG 0`, and `LV_MEM_CUSTOM 1` + `LVGL_BUF_LINES 80` (64+ lines allocated in Internal DMA SRAM).
2. **Design Rules for New Watch Faces / UIs:**
   - Target `8–12` widgets per tile (instead of 20–30) to push full-screen swipes to `35–45+ FPS`.
   - Keep `#000000` pure black backgrounds during swipes (avoid full-screen wallpapers on tileviews).
   - Use `TRUE_COLOR` RGB565 pre-baked `lv_img` (`LV_OPA_COVER`) for complex static cards with gradients/borders so rendering becomes a single IRAM `map_normal` blit.
