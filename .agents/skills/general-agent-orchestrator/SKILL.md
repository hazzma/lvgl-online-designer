---
name: general-agent-orchestrator
description: >
  Master governance, orchestration, and task delegation protocol for WatchForge.
  Equips the General Agent with strict anti-overlap boundary rules, work package (WP) boundaries,
  and a comprehensive index of all codebase files for instantaneous task dispatch without reading files one-by-one.
triggers:
  - "assign task"
  - "delegasi"
  - "general agent"
  - "orchestrator"
  - "bagi tugas"
  - "work package"
  - "daftar file"
  - "arsitektur proyek"
---

# General Agent Orchestrator & Task Dispatch Protocol

> **Mandate**: Sebagai **General Agent / Master Orchestrator**, tugas utama Anda adalah mengatur arsitektur, memecah instruksi besar user menjadi work package (WP) yang presisi, menugaskan ke sub-agent yang tepat, dan **mencegah overlap/tabrakan antar agent**.

---

## 1. Governance & Aturan Anti-Overlap (Strict Isolation)

### 1.1 Prinsip Zero-Overlap
1. **Single Owner per File Pattern**: Setiap file di repo hanya boleh dimodifikasi oleh role yang berwenang (lihat Matriks Boundaries).
2. **Tidak Boleh Dua Agent Bekerja di File yang Sama**: Jika ada task yang menyentuh Store dan UI, task **WAJIB dipecah berurutan (Pipeline)**, bukan paralel di file yang sama.
3. **Contract First (Pembekuan Kontrak)**:
   - Jika UI atau Codegen membutuhkan field baru di state, Store Keeper harus menyelesaikan `src/store/**` terlebih dahulu.
   - Setelah contract disetujui General Agent, barulah agent UI / Codegen boleh membaca contract tersebut.
4. **Surgical Edits Only**:
   - Dilarang keras rewrite seluruh file atau auto-formatting yang mengubah baris yang tidak relevan.
   - Hanya patch baris spesifik (`replace_file_content` / `multi_replace_file_content`).
5. **Quality Gate & Invariant Check**:
   - Setiap kali Codegen (`src/engine/**`) atau Export (`src/hooks/useExport.js`) dimodifikasi, **WAJIB** verifikasi dengan:
     `cmd /c npm test` (`node tests/codegen_invariants.test.mjs`). Semua 21 invariant test wajib PASS.

---

## 2. Matriks Role & Boundaries Pekerja

| Role Agent | Kode WP | Owned Path Patterns (Hanya Boleh Tulis Disini) | Tanggung Jawab Utama |
|---|---|---|---|
| **General Agent / Architect** | `GOV-000` | `.agents/**`, `docs/**`, `.cursor/rules/**` | Orkestrasi, pembagian task, review PR, arsitektur, verifikasi invariant. |
| **Core Builder** | `WP-100` | `src/App.jsx`, `src/main.jsx`, `src/pages/LandingPage/**`, `src/components/TopBar.jsx`, `src/components/BottomBar.jsx` | App shell, router, landing page, layout bar global. |
| **Store Keeper** | `WP-200` | `src/store/**` | Zustand stores: project, widgets, flow, device settings, undo/redo history. |
| **Canvas Master** | `WP-300` | `src/components/WidgetCanvas/**`, `src/components/CanvasToolbar.jsx`, `src/components/AlignmentToolbar.jsx`, `src/components/EditorWorkspace.jsx`, `src/components/RightPanel.jsx`, `src/components/LeftSidebar.jsx`, `src/hooks/useWidgetDrag.js` | Konva Stage, drag-drop, resize transformer, zoom/pan, multi-selection, alignment snaps. |
| **Widget Developer** | `WP-310`<br>`WP-400`<br>`WP-410` | `src/components/WidgetRenderer/**`, `src/components/IconLibrary/**`, `src/components/Bundle*`, `src/data/widgetPackages.js`, `src/data/smartwatchTemplates.js`, `src/data/styleBundles*.js`, `src/data/premium*.js`, `src/utils/widgetDefaults.js` | Visual preview renderers (Konva), template smartwatch, icon gallery, bundle previewer, theme tokens. |
| **Flow Master** | `WP-500`<br>`WP-510` | `src/pages/FlowPage/**`, `src/components/FlowControls/**` | Multi-screen navigation graph (@xyflow/react), screen nodes, gesture edges (swipe up/down/left/right). |
| **Codegen Architect** | `WP-600`<br>`WP-610`<br>`WP-620` | `src/engine/codegen/**`, `src/engine/templates/**`, `src/hooks/useExport.js`, `src/pages/ExportPage/**` | C/H source code generation (LVGL v8), smart bake images, font converter, PlatformIO/IDF exporter. |
| **Validator Agent** | `WP-700` | `src/engine/validator.js`, `src/engine/codegen/flashBudgetTracker.js`, `tests/**` | Validasi GPIO/pinout, memory bounds, flash budget accounting, regression test suite. |

---

## 3. Fast-Dispatch Cheat Sheet (Matriks Penugasan Instan)

Gunakan tabel ini untuk memutuskan penugasan tugas dalam hitungan detik:

| Kategori Permintaan User | Role yang Ditugaskan | File Target Utama | Hal Kritis / Invariant yang Harus Diingat |
|---|---|---|---|
| Tambah widget baru di canvas preview | **Widget Developer** | `src/components/WidgetRenderer/[Nama]Widget.jsx`, `src/utils/widgetDefaults.js` | Tambahkan Konva component, sinkronkan default props |
| Tambah generator C untuk widget baru | **Codegen Architect** | `src/engine/codegen/widgetGenerator.js`, `src/engine/codegen/layerClassifier.js` | Invariant 1 (No rgba), Invariant 2 (LV_OBJ_FLAG_CLICKABLE), Invariant 4 (No pointer shadow) |
| Tambah / ubah template smartwatch | **Widget Developer** | `src/data/smartwatchTemplates.js`, `src/data/styleBundlesTemplates.js` | Non-destructive: jangan hapus template existing! |
| Tambah field baru di widget schema / screen | **Store Keeper** | `src/store/useWidgetStore.js`, `src/store/useProjectStore.js` | Tetapkan schema contract sebelum agent UI / Codegen bekerja |
| Fix bug seleksi / drag / alignment canvas | **Canvas Master** | `src/components/WidgetCanvas/WidgetCanvas.jsx`, `src/components/AlignmentToolbar.jsx` | Konva Stage coordinates & scale offset handling |
| Ubah diagram navigasi / transisi layar | **Flow Master** | `src/pages/FlowPage/index.jsx`, `src/components/FlowControls/TransitionEdge.jsx` | Invariant 3 (Sub-screen back button auto-resolve) |
| Tambah IC Display / Touch baru (e.g. ST7789) | **Codegen Architect** | `src/engine/codegen/displayDriverGenerator.js`, `src/engine/templates/display/` | PlatformIO & ESP-IDF compatibility |
| Perbaiki icon / font / image baking | **Codegen Architect** | `src/engine/codegen/imageConverter.js`, `src/engine/codegen/fontGenerator.js` | LV_IMG_CF_TRUE_COLOR_ALPHA vs TRUE_COLOR, Montserrat font sizes |
| Export ZIP rusak atau file C error compile | **Codegen Architect** | `src/hooks/useExport.js`, `src/engine/codegen/index.js`, `src/engine/codegen/screenGenerator.js` | Invariant 6 (ui.h forward declarations) |
| Verifikasi Flash RAM / Hardware test | **Validator Agent** | `src/engine/validator.js`, `tests/codegen_invariants.test.mjs` | Wajib `cmd /c npm test` PASS 100% |

---

## 4. Daftar Isi File Lengkap (Master Codebase Index)

*Daftar ini mencakup fungsi, ukuran, dan role pemilik setiap file agar General Agent tidak perlu membaca file satu per satu.*

### 4.1 Root & App Core (`Core Builder` / `WP-100`)
- `package.json` (990 B): Definisi dependensi (React 18, Konva, @xyflow/react, Lucide, Shiki, Handlebars, JSZip, Vite, Tailwind).
- `vite.config.js` (175 B): Konfigurasi Vite + React plugin.
- `tailwind.config.js` (183 B) & `postcss.config.js` (80 B): Setup Tailwind CSS.
- `index.html` (364 B): HTML entry point dengan font preload.
- `src/main.jsx` (229 B): Mount React DOM ke `#root`.
- `src/App.jsx` (3.1 KB): Client-side routing (`react-router-dom`), route landing, editor, flow, export, settings.
- `src/App.css` (2.9 KB) & `src/index.css` (4.3 KB): Reset CSS global, theme custom scrollbars, styling root.
- `src/pages/LandingPage/index.jsx` (40 KB): Halaman depan WatchForge (hero, feature grid, preset showcase, CTA).
- `src/pages/SettingsPage/index.jsx` (18.6 KB): Halaman konfigurasi board ESP32, resolusi, display controller, driver touch.
- `src/components/TopBar.jsx` (13.2 KB): Header atas editor: nama project, active device info, mode view, navigasi halaman, export trigger.
- `src/components/BottomBar.jsx` (10.1 KB): Footer editor: status bar, zoom controls, coordinate readout, flash memory meter preview.

### 4.2 State Management & Stores (`Store Keeper` / `WP-200`)
- `src/store/useProjectStore.js` (23.8 KB):
  - State project (`projectName`, `screens`, `activeScreenId`, `zoom`, `activePageId`).
  - Actions: `addScreen`, `removeScreen`, `setActiveScreen`, `addPageToScreen`, `duplicateScreen`.
- `src/store/useWidgetStore.js` (47 KB):
  - Core Canvas State: kamus `widgets` (`Record<string, Widget>`), `selectedWidgetIds`, `history` (undo/redo stack).
  - Actions: `addWidget`, `updateWidget`, `removeWidgets`, `reorderWidget`, `undo`, `redo`, `alignWidgets`, `distributeWidgets`.
- `src/store/useFlowStore.js` (4.6 KB):
  - ReactFlow nodes & transition edges mapping state (`nodes`, `edges`, `sourceScreen`, `targetScreen`, `gestureType`).
  - Actions: `addEdge`, `removeEdge`, `updateEdgeAnimation`, `syncScreensToNodes`.
- `src/store/useDeviceStore.js` (3.1 KB):
  - Target hardware spec: model board (ESP32-S3 AMOLED, Round GC9A01, dll), lebar/tinggi layar, shape (`round`/`rect`), touch controller, pinout.

### 4.3 Canvas & Workspace (`Canvas Master` / `WP-300`)
- `src/pages/EditorPage/index.jsx` (6.6 KB): Wrapper workspace editor utama (Sidebar, Canvas, RightPanel).
- `src/components/EditorWorkspace.jsx` (73.4 KB): Layout container interaktif penengah canvas, split panes, floating modals.
- `src/components/WidgetCanvas/WidgetCanvas.jsx` (121.5 KB):
  - Jantung visual editor: Konva Stage & Layer rendering, Device Bezel / Screen Masking (round & square).
  - Konva Transformer untuk resize & rotate, drag bounding box, guideline snaps.
- `src/components/CanvasToolbar.jsx` (10.6 KB): Quick action bar di atas canvas (undo, redo, zoom in/out, fit to screen, delete).
- `src/components/AlignmentToolbar.jsx` (14 KB): Tool align widget (kiri, tengah, kanan, atas, bawah, distribute H/V).
- `src/components/LeftSidebar.jsx` (61.6 KB): Sidebar panel kiri untuk list widget templates, layer tree hierarchy, dan screen management.
- `src/components/RightPanel.jsx` (224.5 KB): Inspector properties panel: posisi X/Y, W/H, warna, typography, borders, events onTap, state variants.
- `src/components/LivePreviewModal.jsx` (20.7 KB): Modal simulasi interaktif runtime UI tanpa compile ke C.
- `src/components/WallpaperCropperModal.jsx` (8.5 KB): Modal pemotong & resize background wallpaper sesuai resolusi target device.
- `src/hooks/useWidgetDrag.js`: Hook kalkulasi delta drag, snap to grid, dan multi-select drag handler.

### 4.4 Presentation Widgets & Templates (`Widget Developer` / `WP-310`, `WP-400`)
#### A. Widget Renderers (`src/components/WidgetRenderer/`):
- `ActivityRingsWidget.jsx` (6 KB): Triple concentric ring progress (Fitness / Health) via Konva Arc.
- `ArcWidget.jsx` (3.2 KB): Single circular arc progress gauge.
- `BarWidget.jsx` (1.4 KB): Horizontal linear progress bar.
- `ButtonWidget.jsx` (5.5 KB): Tombol interaktif dengan label text atau icon, rounded corners, dan active state.
- `CheckboxWidget.jsx` (1.3 KB): Togle checkbox dengan label.
- `ClockWidget.jsx` (12.5 KB): Full digital clock face dengan format jam, menit, detik, AM/PM.
- `ClockHourWidget.jsx`, `ClockMinuteWidget.jsx`, `ClockSeparatorWidget.jsx` (~690 B each): Split clock units untuk layout modular custom.
- `DateWidget.jsx` (1 KB): Format tanggal (Day, Month, Date).
- `DropdownWidget.jsx` (1.3 KB): Dropdown selector mockup.
- `ImageWidget.jsx` (1.9 KB): Image placeholder & custom asset loader via Konva Image.
- `KeyboardWidget.jsx` (3.5 KB): On-screen virtual QWERTY keyboard layout.
- `NavBarWidget.jsx` (958 B): Bottom/Top navigation bar container.
- `NotificationBarWidget.jsx` (5.5 KB): Toast / banner notifikasi smartwatch dengan icon, title, subtitle.
- `RectWidget.jsx` (1.6 KB): Container background, card panel dengan fill color, gradient, atau border.
- `SliderWidget.jsx` (2.4 KB): Dragable slider bar (brightness, volume).
- `SpinnerWidget.jsx` (1 KB): Loading spinner animation.
- `StatusBatteryWidget.jsx` (2.8 KB): Battery level indicator (icon + percentage bar).
- `StatusClockWidget.jsx` (691 B): Mini status bar time indicator.
- `StatusWifiWidget.jsx` (1.9 KB): Wi-Fi signal indicator icon.
- `SwitchWidget.jsx` (1.7 KB): Toggle switch ON/OFF slider.
- `TextAreaWidget.jsx` (2.6 KB): Multiline text input box.
- `TextWidget.jsx` (856 B): Static typography label.

#### B. Data Bundles, Templates, & Assets (`src/data/`):
- `smartwatchTemplates.js` (402.4 KB): Full smartwatch OS templates (Flagship, Tactile Neumorphic, OLED Sport, Cyber Matrix, Health, etc.).
- `widgetPackages.js` (100 KB): Kompilasi 19+ paket modular widget (Status bars, Health cards, Music players, Controls).
- `styleBundlesPackages.js` (58.6 KB) & `styleBundlesTemplates.js` (46 KB): Style bundle packages untuk preview & 1-click install.
- `styleBundlesTokens.js` (7.1 KB) & `premiumThemeTokens.js` (3.4 KB): Color palettes, font weights, radius tokens.
- `premiumWidgetBundle.js` (53.6 KB): Dual-Mood UI bundles (Minimal Dark & Vibrant Modern).
- `iconLibrary.js` (39.3 KB): Database icon Lucide & vector path yang didukung firmware LVGL.
- `src/components/PackageWidgetsPanel.jsx` (14.7 KB): UI panel browser untuk paket widget.
- `src/components/BundlePreviewModal.jsx` (38.5 KB) & `BundleMiniPreview.jsx` (11.8 KB): Modal preview bundle & visual cards.
- `src/components/IconLibrary/IconGalleryPanel.jsx` (8.6 KB) & `IconPickerModal.jsx` (6.7 KB): Dialog pemilih icon interaktif.
- `src/utils/widgetDefaults.js` (7.6 KB): Default props, ukuran standar, dan initial styling setiap tipe widget.

### 4.5 Navigation & Flow Graph (`Flow Master` / `WP-500`)
- `src/pages/FlowPage/index.jsx` (12.2 KB): Workspace diagram flow multi-layar berbasis ReactFlow.
- `src/components/FlowControls/ScreenNode.jsx` (5.7 KB): Visual node representasi miniatur screen di canvas diagram.
- `src/components/FlowControls/TransitionEdge.jsx` (2.4 KB): Garis transisi interaktif antar screen dengan indikator gesture (Swipe Left/Right/Up/Down, Tap).

### 4.6 Firmware Codegen Engine (`Codegen Architect` / `WP-600`)
- `src/pages/ExportPage/index.jsx` (12.4 KB): Halaman export code, C source code syntax viewer (Shiki), download ZIP.
- `src/hooks/useExport.js` (23.9 KB): Orchestrator bundling: menjalankan engine codegen, mengemas file via JSZip, trigger download ZIP.
- `src/engine/codegen/index.js` (19.8 KB): Entry point codegen: orchestrate file generation (`ui.c`, `ui.h`, screens, events, fonts, drivers).
- `src/engine/codegen/widgetGenerator.js` (74.9 KB):
  - Generator instansiasi widget LVGL v8 (`lv_btn_create`, `lv_label_create`, `lv_slider_create`, `lv_arc_create`, dll).
  - Parser warna (`parseColor`), pre-baking solid color (`LV_OPA_COVER`), styling, event callback builder.
- `src/engine/codegen/screenGenerator.js` (36.6 KB):
  - Generator screen (`lv_obj_create`, `lv_tileview_create`), layer ordering (bg -> dynamic -> overlay).
  - Hierarchy management, sub-screen auto back-navigation handler.
- `src/engine/codegen/layerClassifier.js` (10.7 KB):
  - Smart Bake analyzer: klasifikasi widget static vs dynamic, occlusion detection, transparansi canvas.
- `src/engine/codegen/imageConverter.js` (30.6 KB):
  - Konversi gambar & kanvas HTML ke array C raw LVGL (`LV_IMG_CF_TRUE_COLOR`, `LV_IMG_CF_TRUE_COLOR_ALPHA`, `LV_IMG_CF_ALPHA_8BIT`).
- `src/engine/codegen/fontGenerator.js` (3 KB) & `fontsData.js` (6.8 MB):
  - Generator font C array Montserrat berbagai ukuran.
- `src/engine/codegen/displayDriverGenerator.js` (4.2 KB) & `touchDriverGenerator.js` (6.3 KB):
  - Generator C/C++ hardware display (CO5300, GC9A01) & I2C touch (CST816S, CST9217).
- `src/engine/codegen/mainGenerator.js` (1.8 KB) & `platformioIniGenerator.js` (765 B):
  - Generator entry point firmware (`main.c` / `sketch.ino`) dan build config (`platformio.ini`).
- `src/engine/codegen/animGenerator.js` (1.3 KB): Generator transisi screen animasi LVGL.
- `src/engine/templates/`:
  - Handlebars template display (`co5300.c.hbs`, `co5300.h.hbs`, `gc9a01.c.hbs`, `gc9a01.h.hbs`).
  - Handlebars template touch (`cst816s.c.hbs`, `cst816s.h.hbs`, `cst9217.c.hbs`, `cst9217.h.hbs`).
  - Font source files C (`templates/fonts/ui_font_montserrat_*.c`).

### 4.7 Validation & Testing (`Validator Agent` / `WP-700`)
- `src/engine/validator.js` (3.4 KB): Validasi GPIO konflik, resolusi overflow, unsupported widget combination.
- `src/engine/codegen/flashBudgetTracker.js` (3.4 KB): Perhitungan konsumsi Flash/RAM firmware dari gambar dan font, laporan budget.
- `tests/codegen_invariants.test.mjs` (110.8 KB):
  - Automated test suite 21 regression testing untuk 6 Invariant LVGL & ESP32-S3 Hardware Performance.
  - Command: `cmd /c npm test` atau `node tests/codegen_invariants.test.mjs`.

### 4.8 Dokumentasi & Referensi (`Architect` / `docs/**`)
- `docs/architecture.md` (11.5 KB): Arsitektur sistem lengkap, modular layout, state schema contracts.
- `docs/LVGL_VISUAL_BUILDER_PRD.md` (93.5 KB): Product Requirement Document detail.
- `docs/PREMIUM_BUNDLE_GUIDE.md` (4.6 KB): Panduan pembuatan template dan paket widget premium.
- `docs/roadmap.md` (6.1 KB) & `docs/improvement.md` (5.7 KB): Roadmap rilis dan improvement backlog.
- `docs/WARNING.md` (6.2 KB): Catatan bahaya teknis LVGL v8 dan ArduinoGFX pitfalls.
- `docs/walkthrough.md` (17.3 KB): Walkthrough dan milestone riwayat pengembangan.

---

## 5. Prosedur Delegasi Tugas (Task Assignment Protocol)

Ketika General Agent menerima tugas dari USER:
1. **Analisis Scope**: Tentukan apakah tugas membutuhkan perubahan di 1 role atau multi-role.
2. **Jika Single Role**:
   - Tentukan Role dan target file dari Daftar Isi di atas.
   - Siapkan prompt spesifik dengan batasan owned paths.
   - Peringatkan batasan invariant jika menyentuh codegen.
3. **Jika Multi-Role (Contoh: Menambah Widget Baru end-to-end)**:
   - **Step 1 (Store Keeper)**: Update `widgetDefaults.js` / store schema jika butuh properti baru.
   - **Step 2 (Widget Developer)**: Buat `[Widget]Widget.jsx` di `src/components/WidgetRenderer/`.
   - **Step 3 (Codegen Architect)**: Buat code emitter di `src/engine/codegen/widgetGenerator.js`.
   - **Step 4 (Validator Agent)**: Jalankan `cmd /c npm test` dan tambahkan regression test jika perlu.
4. **Verifikasi Pasca-Kerja**:
   - Pastikan tidak ada file di luar owned path yang terubah.
   - Pastikan test invariant PASS.
   - Laporkan hasil ke USER secara ringkas dan terstruktur.
