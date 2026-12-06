// ═══════════════════════════════════════════════════════════════════════════
// NOTHING / CMF THEME PACK & OS TEMPLATE — WatchForge LVGL v8
// Kanvas 330px (centered on 410x502 AMOLED) · True-black · Satu aksen merah
// Font display: Ndot 55 (subset '0123456789:') · Font body: NType 82
// Fallback web preview: Workbench / Handjet / DotGothic16 / Silkscreen
// ═══════════════════════════════════════════════════════════════════════════

const NDOT_FONT_STACK = "'Ndot 55', 'Workbench', 'Handjet', 'DotGothic16', 'Silkscreen', monospace";
const NTYPE_FONT_STACK = "'NType 82', 'Inter', system-ui, sans-serif";

// ── 0 · THEME TOKENS ───────────────────────────────────────────────────────
export const NOTHING_THEME = {
  id: 'theme-nothing-cmf',
  name: 'Nothing / CMF Edition',
  category: 'system',
  icon: 'N',
  badge: 'Theme Pack',
  accentColor: '#F23B0C',
  description: 'Set tema bergaya Nothing OS: true-black, Ndot dot-matrix, glyph stripes, satu merah per layar.',
  palette: {
    black: '#000000',
    surface: '#0C101C',
    card: '#161B26',
    line: '#1E293B',
    white: '#FFFFFF',
    grey: '#94A3B8',
    nothingRed: '#D71921',
    cmfRed: '#F23B0C',
  },
  typography: {
    display: { name: 'Ndot 55', usage: 'semua widget type clock + angka besar', lvglSubset: '0123456789:' },
    body: { name: 'NType 82', usage: 'label, tanggal, microcopy' },
    webPreviewStack: NDOT_FONT_STACK,
  },
  rules: [
    'Background true-black #000000; merah hanya sebagai SATU aksen per layar',
    'Glyph stripe = deret rect putih 4-5px, satu elemen merah di antaranya',
    'Radius 0 untuk garis/glyph stripe, 22 untuk dot dan card besar',
    'Tanggal uppercase ASCII: SUN MON TUE, tanpa simbol non-ASCII',
  ],
};

// ── 1 · KAIJU RED (Poster monster siluet + dot clock di atas merah CMF) ────
export const VOLTA_NDOT_KAIJU = {
  id: 'pkg-nothing-ndot-kaiju',
  name: 'Nothing Kaiju Red',
  category: 'nothing',
  series: 'nothing',
  categoryGroup: 'nothing',
  icon: '👹',
  badge: 'Kaiju Dot Face',
  accentColor: '#F23B0C',
  fonts: { clock: 'Ndot 55', label: 'NType 82' },
  description: 'Poster kaiju abstrak: siluet siram hitam di atas merah CMF, jam dot-matrix putih, footer blok piksel.',
  width: 330,
  height: 350,
  widgets: [
    { subId: 'bg-card', name: 'card_bg', type: 'rect', x: 0, y: 0, width: 330, height: 350, zIndex: 0,
      props: { bgColor: '#F23B0C', borderColor: '#F23B0C', borderSize: 0, borderRadius: 22, opacity: 1 } },
    { subId: 'fin-1', name: 'spike_col_1', type: 'rect', x: 0, y: 0, width: 41, height: 64, zIndex: 1,
      props: { bgColor: '#000000', borderColor: '#000000', borderSize: 0, borderRadius: 0, opacity: 1 } },
    { subId: 'fin-2', name: 'spike_col_2', type: 'rect', x: 41, y: 0, width: 41, height: 44, zIndex: 2,
      props: { bgColor: '#000000', borderColor: '#000000', borderSize: 0, borderRadius: 0, opacity: 1 } },
    { subId: 'fin-3', name: 'spike_col_3', type: 'rect', x: 82, y: 0, width: 41, height: 88, zIndex: 3,
      props: { bgColor: '#000000', borderColor: '#000000', borderSize: 0, borderRadius: 0, opacity: 1 } },
    { subId: 'fin-4', name: 'spike_col_4', type: 'rect', x: 123, y: 0, width: 41, height: 56, zIndex: 4,
      props: { bgColor: '#000000', borderColor: '#000000', borderSize: 0, borderRadius: 0, opacity: 1 } },
    { subId: 'fin-5', name: 'spike_col_5', type: 'rect', x: 164, y: 0, width: 41, height: 116, zIndex: 5,
      props: { bgColor: '#000000', borderColor: '#000000', borderSize: 0, borderRadius: 0, opacity: 1 } },
    { subId: 'fin-6', name: 'spike_col_6', type: 'rect', x: 205, y: 0, width: 41, height: 76, zIndex: 6,
      props: { bgColor: '#000000', borderColor: '#000000', borderSize: 0, borderRadius: 0, opacity: 1 } },
    { subId: 'fin-7', name: 'spike_col_7', type: 'rect', x: 246, y: 0, width: 41, height: 148, zIndex: 7,
      props: { bgColor: '#000000', borderColor: '#000000', borderSize: 0, borderRadius: 0, opacity: 1 } },
    { subId: 'fin-8', name: 'spike_col_8', type: 'rect', x: 287, y: 0, width: 43, height: 104, zIndex: 8,
      props: { bgColor: '#000000', borderColor: '#000000', borderSize: 0, borderRadius: 0, opacity: 1 } },
    { subId: 'clock-main', name: 'live_clock', type: 'clock', x: 0, y: 176, width: 330, height: 56, zIndex: 10,
      props: { format: '24h', color: '#FFFFFF', fontSize: 48, showSeconds: false, fontFamily: NDOT_FONT_STACK } },
    { subId: 't-date', name: 'date_label', type: 'text', x: 0, y: 238, width: 330, height: 20, zIndex: 11,
      props: { text: 'SUN 21', color: '#FFFFFF', fontSize: 16, fontStyle: 'normal', align: 'center', fontFamily: NTYPE_FONT_STACK } },
    { subId: 'div-1', name: 'hairline_black', type: 'rect', x: 65, y: 272, width: 200, height: 1, zIndex: 12,
      props: { bgColor: '#000000', borderColor: '#000000', borderSize: 0, borderRadius: 0, opacity: 1 } },
    { subId: 'blk-pixel', name: 'pixel_block', type: 'rect', x: 147, y: 288, width: 36, height: 10, zIndex: 13,
      props: { bgColor: '#FFFFFF', borderColor: '#FFFFFF', borderSize: 0, borderRadius: 0, opacity: 1 } },
    { subId: 't-foot', name: 'footer_label', type: 'text', x: 0, y: 306, width: 330, height: 14, zIndex: 14,
      props: { text: 'KAIJU 01 - VOLTA', color: '#000000', fontSize: 11, fontStyle: 'bold', align: 'center', fontFamily: NTYPE_FONT_STACK } },
  ],
};

// ── 2 · NDOT CLASSIC (Face default Nothing: glyph stripes + jam dot raksasa)
export const VOLTA_NDOT_CLASSIC = {
  id: 'pkg-nothing-ndot-classic',
  name: 'Nothing Ndot Classic',
  category: 'nothing',
  series: 'nothing',
  categoryGroup: 'nothing',
  icon: '🔴',
  badge: 'Dot Matrix Face',
  accentColor: '#D71921',
  fonts: { clock: 'Ndot 55', label: 'NType 82' },
  description: 'Watchface default Nothing OS: glyph stripes putih, satu dot merah, jam Ndot raksasa, bar baterai.',
  width: 330,
  height: 350,
  widgets: [
    { subId: 'bg-card', name: 'card_bg', type: 'rect', x: 0, y: 0, width: 330, height: 350, zIndex: 0,
      props: { bgColor: '#000000', borderColor: '#1E293B', borderSize: 1, borderRadius: 22, opacity: 1 } },
    { subId: 'glyph-1', name: 'glyph_dash_1', type: 'rect', x: 24, y: 36, width: 46, height: 5, zIndex: 1,
      props: { bgColor: '#FFFFFF', borderColor: '#FFFFFF', borderSize: 0, borderRadius: 0, opacity: 1 } },
    { subId: 'glyph-2', name: 'glyph_dash_2', type: 'rect', x: 24, y: 49, width: 46, height: 5, zIndex: 2,
      props: { bgColor: '#FFFFFF', borderColor: '#FFFFFF', borderSize: 0, borderRadius: 0, opacity: 1 } },
    { subId: 'glyph-3', name: 'glyph_dash_3', type: 'rect', x: 24, y: 62, width: 46, height: 5, zIndex: 3,
      props: { bgColor: '#FFFFFF', borderColor: '#FFFFFF', borderSize: 0, borderRadius: 0, opacity: 1 } },
    { subId: 'dot-rec', name: 'red_rec_dot', type: 'rect', x: 82, y: 44, width: 14, height: 14, zIndex: 4,
      props: { bgColor: '#D71921', borderColor: '#D71921', borderSize: 0, borderRadius: 22, opacity: 1 } },
    { subId: 'clock-main', name: 'live_clock', type: 'clock', x: 0, y: 112, width: 330, height: 64, zIndex: 10,
      props: { format: '24h', color: '#FFFFFF', fontSize: 48, showSeconds: false, fontFamily: NDOT_FONT_STACK } },
    { subId: 't-date', name: 'date_label', type: 'text', x: 0, y: 184, width: 330, height: 20, zIndex: 11,
      props: { text: 'SUN 21', color: '#94A3B8', fontSize: 16, fontStyle: 'normal', align: 'center', fontFamily: NTYPE_FONT_STACK } },
    { subId: 'lbl-batt', name: 'label_battery', type: 'text', x: 24, y: 240, width: 120, height: 14, zIndex: 12,
      props: { text: 'BATTERY', color: '#94A3B8', fontSize: 11, fontStyle: 'normal', align: 'left', fontFamily: NTYPE_FONT_STACK } },
    { subId: 'val-batt', name: 'value_battery', type: 'text', x: 206, y: 238, width: 100, height: 18, zIndex: 13,
      props: { text: '86%', color: '#FFFFFF', fontSize: 16, fontStyle: 'bold', align: 'right', fontFamily: NDOT_FONT_STACK } },
    { subId: 'bar-batt', name: 'battery_bar', type: 'bar', x: 24, y: 268, width: 282, height: 6, zIndex: 14,
      props: { value: 86, bgColor: '#161B26', barColor: '#FFFFFF', borderRadius: 8 } },
    { subId: 'lbl-steps', name: 'label_steps', type: 'text', x: 24, y: 300, width: 100, height: 14, zIndex: 15,
      props: { text: 'STEPS', color: '#94A3B8', fontSize: 11, fontStyle: 'normal', align: 'left', fontFamily: NTYPE_FONT_STACK } },
    { subId: 'val-steps', name: 'value_steps', type: 'text', x: 24, y: 316, width: 100, height: 20, zIndex: 16,
      props: { text: '8432', color: '#FFFFFF', fontSize: 16, fontStyle: 'bold', align: 'left', fontFamily: NDOT_FONT_STACK } },
    { subId: 'lbl-hr', name: 'label_heart', type: 'text', x: 206, y: 300, width: 100, height: 14, zIndex: 17,
      props: { text: 'HEART', color: '#94A3B8', fontSize: 11, fontStyle: 'normal', align: 'right', fontFamily: NTYPE_FONT_STACK } },
    { subId: 'val-hr', name: 'value_heart', type: 'text', x: 206, y: 316, width: 100, height: 20, zIndex: 18,
      props: { text: '72 BPM', color: '#FFFFFF', fontSize: 16, fontStyle: 'bold', align: 'right', fontFamily: NDOT_FONT_STACK } },
  ],
};

// ── 3 · NOTHING OS QUICK TILE (toggle switch interaktif) ───────────────────
export const VOLTA_NOTHING_OS_TILE = {
  id: 'pkg-nothing-os-tile',
  name: 'Nothing Quick Settings',
  category: 'nothing',
  series: 'nothing',
  categoryGroup: 'nothing',
  icon: '⚙️',
  badge: 'Quick Settings',
  accentColor: '#D71921',
  fonts: { clock: 'Ndot 55', label: 'NType 82' },
  description: 'Tile quick-settings Nothing OS: jam Ndot, deret switch WIFI/BT/DND dengan knob hitam-putih.',
  width: 330,
  height: 240,
  widgets: [
    { subId: 'bg-card', name: 'card_bg', type: 'rect', x: 0, y: 0, width: 330, height: 240, zIndex: 0,
      props: { bgColor: '#000000', borderColor: '#1E293B', borderSize: 1, borderRadius: 22, opacity: 1 } },
    { subId: 't-brand', name: 'brand_label', type: 'text', x: 24, y: 22, width: 100, height: 14, zIndex: 1,
      props: { text: 'VOLTA OS', color: '#94A3B8', fontSize: 11, fontStyle: 'normal', align: 'left', fontFamily: NTYPE_FONT_STACK } },
    { subId: 'glyph-red', name: 'red_dash', type: 'rect', x: 112, y: 26, width: 22, height: 5, zIndex: 2,
      props: { bgColor: '#D71921', borderColor: '#D71921', borderSize: 0, borderRadius: 0, opacity: 1 } },
    { subId: 'val-batt', name: 'value_battery', type: 'text', x: 206, y: 22, width: 100, height: 14, zIndex: 3,
      props: { text: '86%', color: '#FFFFFF', fontSize: 11, fontStyle: 'normal', align: 'right', fontFamily: NDOT_FONT_STACK } },
    { subId: 'clock-main', name: 'live_clock', type: 'clock', x: 24, y: 56, width: 282, height: 56, zIndex: 4,
      props: { format: '24h', color: '#FFFFFF', fontSize: 48, showSeconds: false, fontFamily: NDOT_FONT_STACK } },
    { subId: 't-date', name: 'date_label', type: 'text', x: 24, y: 118, width: 282, height: 14, zIndex: 5,
      props: { text: 'SUN 21 - GMT+7', color: '#94A3B8', fontSize: 11, fontStyle: 'normal', align: 'left', fontFamily: NTYPE_FONT_STACK } },
    { subId: 'div-1', name: 'divider_1', type: 'rect', x: 24, y: 144, width: 282, height: 1, zIndex: 6,
      props: { bgColor: '#1E293B', borderColor: '#1E293B', borderSize: 0, borderRadius: 0, opacity: 1 } },
    { subId: 'lbl-wifi', name: 'label_wifi', type: 'text', x: 24, y: 162, width: 80, height: 14, zIndex: 7,
      props: { text: 'WIFI', color: '#94A3B8', fontSize: 11, fontStyle: 'normal', align: 'left', fontFamily: NTYPE_FONT_STACK } },
    { subId: 'sw-wifi', name: 'switch_wifi', type: 'switch', x: 24, y: 180, width: 48, height: 24, zIndex: 8,
      props: { checked: true, trackColor: '#161B26', activeColor: '#FFFFFF', knobColor: '#000000' } },
    { subId: 'lbl-bt', name: 'label_bluetooth', type: 'text', x: 124, y: 162, width: 82, height: 14, zIndex: 9,
      props: { text: 'BLUETOOTH', color: '#94A3B8', fontSize: 11, fontStyle: 'normal', align: 'left', fontFamily: NTYPE_FONT_STACK } },
    { subId: 'sw-bt', name: 'switch_bluetooth', type: 'switch', x: 124, y: 180, width: 48, height: 24, zIndex: 10,
      props: { checked: false, trackColor: '#161B26', activeColor: '#FFFFFF', knobColor: '#FFFFFF' } },
    { subId: 'lbl-dnd', name: 'label_dnd', type: 'text', x: 224, y: 162, width: 82, height: 14, zIndex: 11,
      props: { text: 'DND', color: '#94A3B8', fontSize: 11, fontStyle: 'normal', align: 'left', fontFamily: NTYPE_FONT_STACK } },
    { subId: 'sw-dnd', name: 'switch_dnd', type: 'switch', x: 224, y: 180, width: 48, height: 24, zIndex: 12,
      props: { checked: true, trackColor: '#161B26', activeColor: '#FFFFFF', knobColor: '#000000' } },
    { subId: 't-foot', name: 'footer_label', type: 'text', x: 24, y: 216, width: 282, height: 14, zIndex: 13,
      props: { text: 'GLYPH READY', color: '#94A3B8', fontSize: 11, fontStyle: 'normal', align: 'left', fontFamily: NTYPE_FONT_STACK } },
  ],
};

// ── 4 · CMF SPLIT ORANGE (tile oranye penuh, tipografi hitam bauhaus) ──────
export const VOLTA_CMF_SPLIT = {
  id: 'pkg-nothing-cmf-split',
  name: 'CMF Bauhaus Split',
  category: 'nothing',
  series: 'nothing',
  categoryGroup: 'nothing',
  icon: '🟠',
  badge: 'Orange Split Tile',
  accentColor: '#F23B0C',
  fonts: { clock: 'Ndot 55', label: 'NType 82' },
  description: 'Tile CMF oranye penuh: jam dot-matrix hitam, dot bauhaus, tagline Technology Should Be Fun.',
  width: 330,
  height: 180,
  widgets: [
    { subId: 'bg-card', name: 'card_bg', type: 'rect', x: 0, y: 0, width: 330, height: 180, zIndex: 0,
      props: { bgColor: '#F23B0C', borderColor: '#F23B0C', borderSize: 0, borderRadius: 22, opacity: 1 } },
    { subId: 't-cmf', name: 'brand_label', type: 'text', x: 24, y: 20, width: 80, height: 22, zIndex: 1,
      props: { text: 'CMF', color: '#000000', fontSize: 16, fontStyle: 'bold', align: 'left', fontFamily: NTYPE_FONT_STACK } },
    { subId: 't-edition', name: 'edition_label', type: 'text', x: 186, y: 24, width: 120, height: 14, zIndex: 2,
      props: { text: 'EDITION 01', color: '#000000', fontSize: 11, fontStyle: 'normal', align: 'right', fontFamily: NTYPE_FONT_STACK } },
    { subId: 'clock-main', name: 'live_clock', type: 'clock', x: 24, y: 54, width: 282, height: 56, zIndex: 3,
      props: { format: '24h', color: '#000000', fontSize: 48, showSeconds: false, fontFamily: NDOT_FONT_STACK } },
    { subId: 't-date', name: 'date_label', type: 'text', x: 24, y: 118, width: 100, height: 14, zIndex: 4,
      props: { text: 'SUN 21', color: '#000000', fontSize: 11, fontStyle: 'normal', align: 'left', fontFamily: NTYPE_FONT_STACK } },
    { subId: 'dot-black', name: 'dot_black', type: 'rect', x: 142, y: 120, width: 10, height: 10, zIndex: 5,
      props: { bgColor: '#000000', borderColor: '#000000', borderSize: 0, borderRadius: 22, opacity: 1 } },
    { subId: 'dot-white', name: 'dot_white', type: 'rect', x: 160, y: 120, width: 10, height: 10, zIndex: 6,
      props: { bgColor: '#FFFFFF', borderColor: '#FFFFFF', borderSize: 0, borderRadius: 22, opacity: 1 } },
    { subId: 'val-temp', name: 'value_temp', type: 'text', x: 206, y: 114, width: 100, height: 20, zIndex: 7,
      props: { text: '27 C', color: '#000000', fontSize: 16, fontStyle: 'bold', align: 'right', fontFamily: NDOT_FONT_STACK } },
    { subId: 'div-1', name: 'hairline_black', type: 'rect', x: 24, y: 146, width: 282, height: 1, zIndex: 8,
      props: { bgColor: '#000000', borderColor: '#000000', borderSize: 0, borderRadius: 0, opacity: 1 } },
    { subId: 't-tag', name: 'tagline_label', type: 'text', x: 24, y: 154, width: 282, height: 14, zIndex: 9,
      props: { text: 'TECHNOLOGY SHOULD BE FUN', color: '#000000', fontSize: 11, fontStyle: 'normal', align: 'left', fontFamily: NTYPE_FONT_STACK } },
  ],
};

// ── 5 · TSF EDITORIAL (monokrom + aksen merah, hierarki tipografi) ─────────
export const VOLTA_TSF_EDITORIAL = {
  id: 'pkg-nothing-tsf-editorial',
  name: 'Nothing Editorial TSF',
  category: 'nothing',
  series: 'nothing',
  categoryGroup: 'nothing',
  icon: '📰',
  badge: 'Editorial Face',
  accentColor: '#D71921',
  fonts: { clock: 'Ndot 55', label: 'NType 82' },
  description: 'Face editorial Nothing: tagline microcopy, jam Ndot besar, underline merah, glyph strip penutup.',
  width: 330,
  height: 350,
  widgets: [
    { subId: 'bg-card', name: 'card_bg', type: 'rect', x: 0, y: 0, width: 330, height: 350, zIndex: 0,
      props: { bgColor: '#000000', borderColor: '#1E293B', borderSize: 1, borderRadius: 22, opacity: 1 } },
    { subId: 't-tag', name: 'tagline_label', type: 'text', x: 24, y: 28, width: 282, height: 14, zIndex: 1,
      props: { text: 'TECHNOLOGY SHOULD BE FUN', color: '#94A3B8', fontSize: 11, fontStyle: 'normal', align: 'left', fontFamily: NTYPE_FONT_STACK } },
    { subId: 'clock-main', name: 'live_clock', type: 'clock', x: 24, y: 60, width: 282, height: 64, zIndex: 2,
      props: { format: '24h', color: '#FFFFFF', fontSize: 48, showSeconds: false, fontFamily: NDOT_FONT_STACK } },
    { subId: 'bar-accent', name: 'red_underline', type: 'rect', x: 24, y: 136, width: 64, height: 6, zIndex: 3,
      props: { bgColor: '#D71921', borderColor: '#D71921', borderSize: 0, borderRadius: 0, opacity: 1 } },
    { subId: 't-date', name: 'date_big', type: 'text', x: 24, y: 160, width: 282, height: 32, zIndex: 4,
      props: { text: 'SUN 21', color: '#FFFFFF', fontSize: 24, fontStyle: 'bold', align: 'left', fontFamily: NTYPE_FONT_STACK } },
    { subId: 'div-1', name: 'divider_1', type: 'rect', x: 24, y: 212, width: 282, height: 1, zIndex: 5,
      props: { bgColor: '#1E293B', borderColor: '#1E293B', borderSize: 0, borderRadius: 0, opacity: 1 } },
    { subId: 'lbl-steps', name: 'label_steps', type: 'text', x: 24, y: 228, width: 90, height: 14, zIndex: 6,
      props: { text: 'STEPS', color: '#94A3B8', fontSize: 11, fontStyle: 'normal', align: 'left', fontFamily: NTYPE_FONT_STACK } },
    { subId: 'val-steps', name: 'value_steps', type: 'text', x: 24, y: 244, width: 90, height: 20, zIndex: 7,
      props: { text: '8432', color: '#FFFFFF', fontSize: 16, fontStyle: 'bold', align: 'left', fontFamily: NDOT_FONT_STACK } },
    { subId: 'lbl-bpm', name: 'label_bpm', type: 'text', x: 120, y: 228, width: 90, height: 14, zIndex: 8,
      props: { text: 'BPM', color: '#94A3B8', fontSize: 11, fontStyle: 'normal', align: 'center', fontFamily: NTYPE_FONT_STACK } },
    { subId: 'val-bpm', name: 'value_bpm', type: 'text', x: 120, y: 244, width: 90, height: 20, zIndex: 9,
      props: { text: '72', color: '#FFFFFF', fontSize: 16, fontStyle: 'bold', align: 'center', fontFamily: NDOT_FONT_STACK } },
    { subId: 'lbl-batt', name: 'label_batt', type: 'text', x: 216, y: 228, width: 90, height: 14, zIndex: 10,
      props: { text: 'BATT', color: '#94A3B8', fontSize: 11, fontStyle: 'normal', align: 'right', fontFamily: NTYPE_FONT_STACK } },
    { subId: 'val-batt', name: 'value_batt', type: 'text', x: 216, y: 244, width: 90, height: 20, zIndex: 11,
      props: { text: '86%', color: '#FFFFFF', fontSize: 16, fontStyle: 'bold', align: 'right', fontFamily: NDOT_FONT_STACK } },
    { subId: 'glyph-1', name: 'glyph_dash_1', type: 'rect', x: 24, y: 298, width: 40, height: 4, zIndex: 12,
      props: { bgColor: '#FFFFFF', borderColor: '#FFFFFF', borderSize: 0, borderRadius: 0, opacity: 1 } },
    { subId: 'glyph-2', name: 'glyph_dash_2', type: 'rect', x: 72, y: 298, width: 40, height: 4, zIndex: 13,
      props: { bgColor: '#FFFFFF', borderColor: '#FFFFFF', borderSize: 0, borderRadius: 0, opacity: 1 } },
    { subId: 'glyph-3', name: 'glyph_dash_red', type: 'rect', x: 120, y: 298, width: 40, height: 4, zIndex: 14,
      props: { bgColor: '#D71921', borderColor: '#D71921', borderSize: 0, borderRadius: 0, opacity: 1 } },
    { subId: 'glyph-4', name: 'glyph_dash_3', type: 'rect', x: 168, y: 298, width: 40, height: 4, zIndex: 15,
      props: { bgColor: '#FFFFFF', borderColor: '#FFFFFF', borderSize: 0, borderRadius: 0, opacity: 1 } },
    { subId: 'glyph-5', name: 'glyph_dash_4', type: 'rect', x: 216, y: 298, width: 40, height: 4, zIndex: 16,
      props: { bgColor: '#FFFFFF', borderColor: '#FFFFFF', borderSize: 0, borderRadius: 0, opacity: 1 } },
    { subId: 't-foot', name: 'footer_label', type: 'text', x: 24, y: 318, width: 282, height: 14, zIndex: 17,
      props: { text: 'VOLTA V1 - TRUE BLACK AMOLED', color: '#94A3B8', fontSize: 11, fontStyle: 'normal', align: 'left', fontFamily: NTYPE_FONT_STACK } },
  ],
};

// ── INDEKS PACK ────────────────────────────────────────────────────────────
export const NOTHING_FACE_PACK = [
  VOLTA_NDOT_CLASSIC,
  VOLTA_NDOT_KAIJU,
  VOLTA_NOTHING_OS_TILE,
  VOLTA_CMF_SPLIT,
  VOLTA_TSF_EDITORIAL,
];

// ── FULL OS TEMPLATE (Nothing OS / CMF Edition) ───────────────────────────
// Ready-to-use template for ESP32-S3 AMOLED (410x502)
export const NOTHING_CMF_OS_TEMPLATE = {
  id: 'tpl-nothing-cmf-os',
  name: 'Nothing / CMF Edition',
  badge: 'Dot Matrix Flagship',
  accent: '#F23B0C',
  targetId: 'esp32s3-devkit',
  description: 'Flagship Nothing OS & CMF edition: Ndot 55 dot-matrix clock, Kaiju poster face, quick settings tile, dan CMF bauhaus.',
  device: {
    id: 'esp32s3-devkit',
    name: 'ESP32-S3 + CO5300',
    chip: 'ESP32-S3',
    display_controller: 'CO5300',
    interface: 'QSPI',
    width: 410,
    height: 502,
    shape: 'rounded_rect',
    cornerRadius: 80,
    color_depth: 16,
    swap_rgb: true,
  },
  screens: [
    {
      id: 'scr-ndot-classic',
      name: 'Ndot Classic Face',
      isRoot: true,
      bgColor: '#000000',
      pages: [
        {
          id: 'page-ndot-classic',
          name: 'Classic Watchface',
          widgetIds: VOLTA_NDOT_CLASSIC.widgets.map((_, i) => `ndot_c_${i}`)
        }
      ]
    },
    {
      id: 'scr-ndot-kaiju',
      name: 'Kaiju Red Face',
      isRoot: false,
      bgColor: '#000000',
      pages: [
        {
          id: 'page-ndot-kaiju',
          name: 'Kaiju Watchface',
          widgetIds: VOLTA_NDOT_KAIJU.widgets.map((_, i) => `ndot_k_${i}`)
        }
      ]
    },
    {
      id: 'scr-ndot-quick',
      name: 'Quick Settings Tile',
      isRoot: false,
      bgColor: '#000000',
      pages: [
        {
          id: 'page-ndot-quick',
          name: 'Quick Settings',
          widgetIds: VOLTA_NOTHING_OS_TILE.widgets.map((_, i) => `ndot_q_${i}`)
        }
      ]
    },
    {
      id: 'scr-cmf-split',
      name: 'CMF Bauhaus Tile',
      isRoot: false,
      bgColor: '#000000',
      pages: [
        {
          id: 'page-cmf-split',
          name: 'CMF Split',
          widgetIds: VOLTA_CMF_SPLIT.widgets.map((_, i) => `cmf_s_${i}`)
        }
      ]
    },
    {
      id: 'scr-ndot-tsf',
      name: 'TSF Editorial Face',
      isRoot: false,
      bgColor: '#000000',
      pages: [
        {
          id: 'page-ndot-tsf',
          name: 'TSF Editorial',
          widgetIds: VOLTA_TSF_EDITORIAL.widgets.map((_, i) => `ndot_t_${i}`)
        }
      ]
    }
  ],
  widgets: {
    ...Object.fromEntries(
      VOLTA_NDOT_CLASSIC.widgets.map((w, i) => [
        `ndot_c_${i}`,
        { id: `ndot_c_${i}`, screenId: 'scr-ndot-classic', pageId: 'page-ndot-classic', ...w, x: w.x + 40, y: w.y + 76 }
      ])
    ),
    ...Object.fromEntries(
      VOLTA_NDOT_KAIJU.widgets.map((w, i) => [
        `ndot_k_${i}`,
        { id: `ndot_k_${i}`, screenId: 'scr-ndot-kaiju', pageId: 'page-ndot-kaiju', ...w, x: w.x + 40, y: w.y + 76 }
      ])
    ),
    ...Object.fromEntries(
      VOLTA_NOTHING_OS_TILE.widgets.map((w, i) => [
        `ndot_q_${i}`,
        { id: `ndot_q_${i}`, screenId: 'scr-ndot-quick', pageId: 'page-ndot-quick', ...w, x: w.x + 40, y: w.y + 131 }
      ])
    ),
    ...Object.fromEntries(
      VOLTA_CMF_SPLIT.widgets.map((w, i) => [
        `cmf_s_${i}`,
        { id: `cmf_s_${i}`, screenId: 'scr-cmf-split', pageId: 'page-cmf-split', ...w, x: w.x + 40, y: w.y + 161 }
      ])
    ),
    ...Object.fromEntries(
      VOLTA_TSF_EDITORIAL.widgets.map((w, i) => [
        `ndot_t_${i}`,
        { id: `ndot_t_${i}`, screenId: 'scr-ndot-tsf', pageId: 'page-ndot-tsf', ...w, x: w.x + 40, y: w.y + 76 }
      ])
    ),
  }
};
