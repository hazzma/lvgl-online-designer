# WatchForge — Agent Roles & Governance Specification

This workspace uses a strict multi-agent governance system. Specialized worker agents are assigned to dedicated domains and must not modify files outside their boundary.

---

## 1. Worker Directory Boundaries & Assignments

| Role | Domain / Subsystem | Owned Path Patterns | Work Package Assignment |
| --- | --- | --- | --- |
| **Architect** | Architecture, Roadmap, Rules | `docs/**`, `.agents/**`, `.cursor/rules/**` | Governing Director |
| **Core Builder** | App scaffolding, routing, landing | `src/App.jsx`, `src/main.jsx`, `src/pages/LandingPage/**` | `WP-100` |
| **Store Keeper** | State models, history stacks | `src/store/**` | `WP-200` |
| **Canvas Master** | Konva Canvas, Stage drag hooks | `src/components/WidgetCanvas/**`, `src/hooks/useWidgetDrag.js` | `WP-300` |
| **Widget Developer** | Presentation UI & Widget templates | `src/components/WidgetRenderer/**`, `src/data/widgetTemplates.json` | `WP-310`, `WP-400`, `WP-410` |
| **Flow Master** | Navigation diagram mapping | `src/pages/FlowPage/**`, `src/components/FlowControls/**` | `WP-500`, `WP-510` |
| **Codegen Architect** | C/H Generation, Exporter templates | `src/engine/**`, `src/hooks/useExport.js`, `src/data/devices.json` | `WP-600`, `WP-610`, `WP-620` |
| **Validator Agent** | Pinout, memory bounds validation | `src/engine/validator.js` | `WP-700` |

---

## 2. Worker Access Rules

1. **Write Boundaries:** No agent is permitted to call file modification tools (e.g., `replace_file_content`, `write_to_file`) on files outside their owned path pattern.
2. **Read Boundaries:** Workers may read contracts, types, and schemas under `src/store/` and `src/data/` as a read-only reference, but must not modify them.
3. **API Contracts:** Any changes to public signatures (e.g., the parameters for `generateProject()` or the properties of Zustand `Widget` schemas) must be escalated to the **Architect** for approval.
4. **Surgical Edits:** Rewriting whole files or performing generic formatting is strictly forbidden. Workers must only patch specific lines.

---

## 3. Codegen & LVGL Firmware Export — Strict Invariants (CRITICAL WARNING)

All agents (especially **Codegen Architect** and any agent touching `src/engine/**` or `src/hooks/useExport.js`) **MUST STRICTLY COMPLY** with the following 6 firmware invariants to ensure compatibility with GCC, ESP-IDF, ArduinoGFX, and LVGL v8:

1. **🔴 Invariant 1: No CSS `rgba()` in C Code (`lv_color_hex`)**:
   - NEVER output `rgba(...)` into `lv_color_hex()`.
   - ALWAYS use `parseColor(colorStr)` from `widgetGenerator.js`.
   - Output `lv_color_hex(0xRRGGBB)` for base color, and if alpha/opacity < 255, generate a separate `lv_obj_set_style_bg_opa(obj, opa, ...)` call.
2. **🔴 Invariant 2: Explicit `LV_OBJ_FLAG_CLICKABLE` on Interactive Widgets**:
   - On LVGL v8, images (`lv_img_create`) and custom containers (`rect`) are NOT clickable by default.
   - Any widget with `onTap` actions, screen navigation, or multi-state variants MUST explicitly execute:
     `lv_obj_add_flag(varName, LV_OBJ_FLAG_CLICKABLE);`
   - NEVER call `lv_obj_clear_flag(varName, LV_OBJ_FLAG_CLICKABLE)` on any widget that has active events.
3. **🔴 Invariant 3: Sub-screen Back Buttons Must Auto-Resolve (No Dead Ends)**:
   - Any sub-screen back button (`label` is `<-`, `←`, `<`, `< back`, or name contains `back`) without manual onTap MUST automatically resolve its parent screen from `edges` (or root screen) and attach an interactive `ui_event_back_*` callback using `_ui_screen_change()`.
4. **🔴 Invariant 4: No Pointer Variable Shadowing on Globals**:
   - Variables declared globally (e.g. `lv_obj_t *ui_screen_tileview = NULL;`) MUST NOT be re-declared locally with `lv_obj_t *` inside init functions.
   - Always assign directly: `ui_screen_tileview = lv_tileview_create(...);`.
5. **🔴 Invariant 5: Sanitize Labels to Standard Printable ASCII (No Multi-byte Emojis)**:
   - Standard Montserrat fonts in LVGL only include standard ASCII (`0x20`–`0x7E`). Multi-byte emojis panic the font rasterizer and cause firmware freezes.
   - ALWAYS pass label texts (including state variant labels in event callbacks) through `escapeString()`.
   - Map symbols into ASCII abbreviations (e.g. `⚡` ➔ `[PWR]`, `⚖️` ➔ `[BAL]`, `🌿` ➔ `[ECO]`, `🔋` ➔ `[BAT]`).
6. **🔴 Invariant 6: Mandatory Forward Declarations in `ui.h`**:
   - Every helper function (`_ui_screen_change`, `_ui_screen_delete`), all screen inits (`ui_*_screen_init`), and all event callback prototypes (`ui_event_*`) MUST be declared inside `extern "C" { ... }` in `src/ui/ui.h` to prevent linker `undefined reference` errors.
7. **Automated Verification**:
   - Before finishing any changes to `src/engine/**`, run `npm test` (`node tests/codegen_invariants.test.mjs`) to verify all 6 invariants pass.

---

## 4. ESP32-S3 Hardware Performance Optimizations (60 FPS & Minimal RAM/Flash)

To guarantee 60 FPS smooth animations, minimum PSRAM thrashing, and ultra-compact Flash footprint on ESP32-S3 AMOLED targets, all code generators must adhere to:

1. **⚡ Optimasi 1: Pre-Bake Solid Colors (`LV_OPA_COVER`)**:
   - Never force ESP32 CPU to calculate per-pixel software alpha blending over solid backgrounds.
   - Use `blendColors(fgColor, bgColor)` at export time and emit `lv_color_hex(bakedHex)` with `LV_OPA_COVER` for direct DMA / memcpy blits (5x-10x faster).
2. **⚡ Optimasi 2: Flatten Widget Tree**:
   - Prune empty/invisible wrapper containers (`rect` with no background, border, shadow, or events).
   - Lightweight dividers: clear scroll/click flags and zero padding to eliminate layout overhead.
3. **⚡ Optimasi 3: Zero Software Shadows**:
   - Prohibit software Gaussian blur shadows (`lv_obj_set_style_shadow_*`), which are the #1 cause of microcontroller FPS drops.
   - Replace with crisp 1px borders (`0x282C37`) for 0% CPU rendering overhead.
4. **⚡ Optimasi 4: Standardize & Subset Fonts**:
   - Quantize font sizes to 4 canonical tiers: Small/Caption (12/14px), Body (16/18px), Title (24px), Clock/Hero (48px).
   - Only compile these standard Montserrat sizes to minimize Flash and RAM glyph cache.
5. **⚡ Optimasi 5: Alpha-8bit Icon Format (`LV_IMG_CF_ALPHA_8BIT`) & Dynamic Recolor**:
   - Convert monochrome icons to 1 byte per pixel (`LV_IMG_CF_ALPHA_8BIT`) instead of 3-byte RGB565+A (saving >50% Flash).
   - Tint dynamically via `lv_obj_set_style_img_recolor` and `lv_obj_set_style_img_recolor_opa(..., LV_OPA_COVER, ...)`.
6. **⚡ Optimasi 6: Event Delegation (`LV_OBJ_FLAG_EVENT_BUBBLE`)**:
   - Attach interactive event callbacks only to the primary Card/Row parent.
   - Add `LV_OBJ_FLAG_EVENT_BUBBLE` to all child labels and icons inside clickable parents so touch events bubble up cleanly.

