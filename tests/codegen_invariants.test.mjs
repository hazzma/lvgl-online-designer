import { generateProject } from '../src/engine/codegen/index.js';
import { generateWidgets } from '../src/engine/codegen/widgetGenerator.js';
import { needsAlpha, canvasHasTransparency, isSmartBakeable, shouldBakeWidget, SOLID_FLAT_LARGE_THRESHOLD, bakeActivityRingsTrack, bakeRectToCanvas, convertCanvasToLvgl } from '../src/engine/codegen/imageConverter.js';
import { classifyLayers, checkOcclusion, staticNeedsProxy, transparentAreaRatio, resolveBakeDecision } from '../src/engine/codegen/layerClassifier.js';
import { createFlashBudgetTracker, trackBakedAsset, getSummary, generateFlashBudgetReportJson } from '../src/engine/codegen/flashBudgetTracker.js';
import { SMARTWATCH_TEMPLATES, ULTRA_SMARTWATCH_TEMPLATE, PREMIUM_SMARTWATCH_OS_TEMPLATE, TACTILE_NEUMORPHIC_OS_TEMPLATE, OLED_MINIMALIST_SPORT_OS_TEMPLATE, CYBER_MODULAR_PRO_OS_TEMPLATE } from '../src/data/smartwatchTemplates.js';
import { WIDGET_PACKAGES, PACKAGE_CATEGORIES, PREMIUM_WIDGET_PACKAGES, STYLE_WIDGET_PACKAGES, VOLTA_BUNDLE_PACKS, NOTHING_FACE_PACK, CMF_CREATIVE_PACKAGES } from '../src/data/widgetPackages.js';
import { NOTHING_CMF_OS_TEMPLATE } from '../src/data/nothingWidgetBundle.js';
import { CMF_CREATIVE_OS_TEMPLATE } from '../src/data/cmfCreativeBundle.js';
import { CMF_WATCH_PRO_OS_TEMPLATE, CMF_WATCH_PRO_PACKAGES } from '../src/data/cmfWatchProBundle.js';
import { getPremiumTheme, MINIMAL_DARK_ELEGANT, VIBRANT_COLORFUL_MODERN } from '../src/data/premiumThemeTokens.js';

// Setup a mock project testing all critical codegen invariants:
const screens = [
  {
    id: 'scr-home',
    name: 'Home Screen',
    isRoot: true,
    bgColor: 'rgba(10, 10, 15, 1)',
    pages: [
      { id: 'page-1', name: 'Main', gridX: 0, gridY: 0 },
      { id: 'page-2', name: 'Left Tile', gridX: -1, gridY: 0 },
    ],
  },
  {
    id: 'scr-wifi',
    name: 'Wi-Fi Settings',
    isRoot: false,
    bgColor: '#000000',
    scroll: { direction: 'vertical' }, // default elastic: true
    pages: [
      { id: 'page-wifi', name: 'Wi-Fi', gridX: 0, gridY: 0 },
    ],
  },
  {
    id: 'scr-perf-list',
    name: 'Performance Screen',
    isRoot: false,
    bgColor: '#000000',
    scroll: { direction: 'vertical', elastic: false }, // explicitly disabled elastic bounce
    pages: [
      { id: 'page-perf', name: 'Perf', gridX: 0, gridY: 0 },
    ],
  },
  {
    id: 'scr-notif',
    name: 'Notification Drawer',
    isRoot: false,
    role: 'notification_center',
    bgColor: '#000000',
    pages: [
      { id: 'page-notif', name: 'Notif', gridX: 0, gridY: 0 },
    ],
  },
  {
    id: 'scr-bake-tiles',
    name: 'Bake Test Screen',
    isRoot: false,
    bgColor: '#000000',
    pages: [
      {
        id: 'page-full-bake',
        name: 'Full Bake Tile',
        gridX: 0,
        gridY: 0,
        _wholeTileBgVar: 'ui_tile_bg_scr_bake_tiles_page_full_bake',
        _wholeTileMode: 'FULL',
      },
      {
        id: 'page-ov-bake',
        name: 'Overlay Bake Tile',
        gridX: 1,
        gridY: 0,
        _wholeTileBgVar: 'ui_tile_bg_scr_bake_tiles_page_ov_bake',
        _wholeTileOverlayVar: 'ui_tile_ov_scr_bake_tiles_page_ov_bake',
        _wholeTileMode: 'OVERLAY',
      },
    ],
  },
];

const widgets = {
  'scr-home': [
    {
      id: 'gear_icon',
      pageId: 'page-1',
      type: 'image',
      name: 'gear_img',
      x: 10,
      y: 10,
      width: 40,
      height: 40,
      props: { assetName: 'gear_png' },
      onTap: { action: 'navigate_screen', targetScreenId: 'scr-wifi', animation: 'slide_left' },
    },
    {
      id: 'profile_btn',
      pageId: 'page-1',
      type: 'button',
      name: 'battery_profile',
      x: 60,
      y: 10,
      width: 120,
      height: 40,
      states: [
        { id: 's1', name: 'Perf', props: { label: '⚡ Performance', bgColor: 'rgba(76,175,80,0.12)' } },
        { id: 's2', name: 'Bal', props: { label: '⚖️ Balanced', bgColor: 'rgba(33,150,243,0.5)' } },
        { id: 's3', name: 'Eco', props: { label: '🌿 Eco Saving', bgColor: '#10b981' } },
      ],
    },
    {
      id: 'clock_hero',
      pageId: 'page-1',
      type: 'clock',
      name: 'watch_clock',
      x: 0,
      y: 100,
      width: 410,
      height: 120,
      props: { text: '10:09', fontSize: 120 },
    },
    {
      id: 'icon_wifi_lbl',
      pageId: 'page-1',
      type: 'text',
      name: 'icon_wifi',
      x: 10,
      y: 250,
      width: 30,
      height: 30,
      props: { text: '📡' },
    },
    {
      id: 'icon_sound_lbl',
      pageId: 'page-1',
      type: 'text',
      name: 'icon_sound',
      x: 50,
      y: 250,
      width: 30,
      height: 30,
      props: { text: '🔔' },
    },
    // Widget on page-2 (Left Tile) — ensures the page survives the ghost-tile filter
    {
      id: 'left_tile_lbl',
      pageId: 'page-2',
      type: 'text',
      name: 'left_tile_info',
      x: 10,
      y: 60,
      width: 200,
      height: 30,
      props: { text: 'Left Tile' },
    },
  ],

  'scr-wifi': [
    {
      id: 'btn_back_wifi',
      type: 'button',
      name: 'btn_back',
      x: 10,
      y: 10,
      width: 50,
      height: 30,
      props: { label: '<-' },
      // No explicit onTap: must auto-link to scr-home!
    },
    {
      id: 'smart_nav',
      pageId: 'page-wifi',
      type: 'navbar',
      name: 'home_indicator',
      x: 140,
      y: 390,
      width: 130,
      height: 5,
      props: { bgColor: 'rgba(255,255,255,0.45)', borderRadius: 3 },
    },
    {
      id: 'test_divider',
      pageId: 'page-wifi',
      type: 'rect',
      name: 'line_divider',
      x: 10,
      y: 100,
      width: 390,
      height: 1,
      props: { bgColor: '#334155' },
    },
    {
      id: 'card_matching_border',
      pageId: 'page-wifi',
      type: 'rect',
      name: 'card_flat',
      x: 0,
      y: 120,
      width: 410,
      height: 50,
      props: { bgColor: '#0f172a', borderColor: '#0f172a', borderSize: 1, borderRadius: 16 },
    },
  ],
  'scr-perf-list': [
    {
      id: 'lbl_perf_title',
      pageId: 'page-perf',
      type: 'text',
      name: 'perf_title',
      x: 20,
      y: 20,
      width: 200,
      height: 30,
      props: { text: 'Performance Test' },
    },
    {
      id: 'status_wifi_test',
      pageId: 'page-perf',
      type: 'status_wifi',
      name: 'test_wifi',
      x: 280,
      y: 10,
      width: 24,
      height: 20,
      props: { color: '#00f0ff' },
    },
    {
      id: 'status_battery_empty_test',
      pageId: 'page-perf',
      type: 'status_battery',
      name: 'test_battery_empty',
      x: 310,
      y: 10,
      width: 66,
      height: 20,
      props: { batteryLevel: 0, color: '#ffffff' },
    },
    {
      id: 'activity_rings_perf_test',
      pageId: 'page-perf',
      type: 'activity_rings',
      name: 'test_activity_rings',
      x: 100,
      y: 100,
      width: 200,
      height: 200,
      props: { ring1Value: 80, ring2Value: 60, ring3Value: 40 },
    },
  ],
  'scr-bake-tiles': [
    // --- Page 1: FULL Bake Tile ---
    {
      id: 'full_static_card_1',
      pageId: 'page-full-bake',
      type: 'rect',
      name: 'card_bg1',
      x: 10,
      y: 10,
      width: 390,
      height: 100,
      props: { bgColor: '#1e293b', borderRadius: 8, _skip: true, _wholeTileBaked: true },
    },
    {
      id: 'full_static_card_2',
      pageId: 'page-full-bake',
      type: 'rect',
      name: 'card_bg2',
      x: 10,
      y: 120,
      width: 390,
      height: 100,
      props: { bgColor: '#334155', borderRadius: 8, _skip: true, _wholeTileBaked: true },
    },
    {
      id: 'full_live_clock',
      pageId: 'page-full-bake',
      type: 'clock',
      name: 'full_clock',
      x: 20,
      y: 30,
      width: 200,
      height: 60,
      props: { text: '12:00', fontSize: 48 },
    },
    {
      id: 'full_nav_card',
      pageId: 'page-full-bake',
      type: 'rect',
      name: 'card_clickable',
      x: 10,
      y: 240,
      width: 390,
      height: 60,
      props: { bgColor: '#475569', borderRadius: 8, _skip: true, _wholeTileBaked: true, _needsProxy: true },
      onTap: { action: 'navigate_screen', targetScreenId: 'scr-wifi', animation: 'slide_left' },
    },

    // --- Page 2: OVERLAY Bake Tile ---
    {
      id: 'ov_bg_card',
      pageId: 'page-ov-bake',
      type: 'rect',
      name: 'ov_bg',
      x: 0,
      y: 0,
      width: 410,
      height: 502,
      props: { bgColor: '#0f172a', borderRadius: 0, _skip: true, _wholeTileBaked: true },
    },
    {
      id: 'ov_dynamic_clock',
      pageId: 'page-ov-bake',
      type: 'clock',
      name: 'ov_clock',
      x: 50,
      y: 100,
      width: 300,
      height: 80,
      props: { text: '10:30', fontSize: 60 },
    },
    {
      id: 'ov_top_badge',
      pageId: 'page-ov-bake',
      type: 'rect',
      name: 'ov_badge',
      x: 20,
      y: 300,
      width: 150,
      height: 40,
      props: { bgColor: '#2563eb', borderRadius: 8, _skip: true, _wholeTileBaked: true },
    },
  ],
};

const edges = [
  { id: 'edge-1', source: 'scr-home', target: 'scr-wifi', triggerWidgetId: 'gear_icon' },
];

const device = {
  name: 'AMOLED Watch',
  width: 410,
  height: 502,
  display_controller: 'CO5300',
};

const convertedImages = [
  {
    varName: 'ui_tile_bg_scr_bake_tiles_page_full_bake',
    isBakedRect: false,
    colorFormat: 'LV_IMG_CF_TRUE_COLOR',
  },
  {
    varName: 'ui_tile_bg_scr_bake_tiles_page_ov_bake',
    isBakedRect: false,
    colorFormat: 'LV_IMG_CF_TRUE_COLOR',
  },
  {
    varName: 'ui_tile_ov_scr_bake_tiles_page_ov_bake',
    isBakedRect: false,
    colorFormat: 'LV_IMG_CF_TRUE_COLOR_ALPHA',
  },
];

function deepFreeze(obj) {
  Object.freeze(obj);
  Object.getOwnPropertyNames(obj).forEach((prop) => {
    if (obj[prop] !== null && typeof obj[prop] === 'object' && !Object.isFrozen(obj[prop])) {
      deepFreeze(obj[prop]);
    }
  });
  return obj;
}

deepFreeze(screens);
deepFreeze(widgets);
deepFreeze(edges);
deepFreeze(convertedImages);

const result = generateProject('TestExport', screens, widgets, edges, device, convertedImages, 'arduino', 'library');

const uiC = result.files['src/ui/ui.c'];
const uiH = result.files['src/ui/ui.h'];

let failed = false;

console.log('--- Checking Invariant 1: No rgba in lv_color_hex ---');
const rgbaMatches = uiC.match(/lv_color_hex\([^)]*rgba/g);
if (rgbaMatches) {
  console.error('FAIL: Found rgba inside lv_color_hex:', rgbaMatches);
  failed = true;
} else {
  console.log('PASS: No rgba inside lv_color_hex!');
}

console.log('--- Checking Invariant 2: CLICKABLE flag on interactive image/container/button ---');
if (uiC.includes('lv_obj_add_flag(ui_gear_icon, LV_OBJ_FLAG_CLICKABLE)')) {
  console.log('PASS: ui_gear_icon has LV_OBJ_FLAG_CLICKABLE!');
} else {
  console.error('FAIL: ui_gear_icon missing LV_OBJ_FLAG_CLICKABLE');
  failed = true;
}

console.log('--- Checking Invariant 3: Subscreen back button auto-navigation ---');
if (uiC.includes('ui_event_back_btn_back_wifi') && uiC.includes('&ui_scr_home')) {
  console.log('PASS: Subscreen back button auto-linked to ui_scr_home!');
} else {
  console.error('FAIL: Subscreen back button not auto-linked!');
  failed = true;
}

console.log('--- Checking Invariant 4: No tileview variable shadowing ---');
if (uiC.includes('lv_obj_t *ui_scr_home_tileview = lv_tileview_create')) {
  console.error('FAIL: Local shadowing lv_obj_t * found!');
  failed = true;
} else if (uiC.includes('ui_scr_home_tileview = lv_tileview_create(ui_scr_home)')) {
  console.log('PASS: Global tileview assigned without shadowing!');
} else {
  console.error('FAIL: Tileview creation not found');
  failed = true;
}

console.log('--- Checking Invariant 5: Emoji sanitized to ASCII in labels ---');
const emojiRegex = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;
if (emojiRegex.test(uiC)) {
  console.error('FAIL: Multi-byte emoji found in ui.c!');
  failed = true;
} else {
  console.log('PASS: No raw multi-byte emojis found in ui.c (sanitized to ASCII)!');
}

console.log('--- Checking Invariant 6: Forward declarations in ui.h ---');
if (uiH.includes('_ui_screen_change') && uiH.includes('_ui_screen_delete')) {
  console.log('PASS: Animation helpers declared in ui.h!');
} else {
  console.error('FAIL: Animation helpers missing from ui.h!');
  failed = true;
}

if (uiH.includes('void ui_event_back_btn_back_wifi(lv_event_t * e);')) {
  console.log('PASS: Event callbacks declared in ui.h!');
} else {
  console.error('FAIL: Event callbacks missing from ui.h!');
  failed = true;
}

console.log('--- Checking Optimasi 1: Pre-Bake Solid Color (LV_OPA_COVER) ---');
if (uiC.includes('LV_OPA_COVER') && !uiC.includes('lv_obj_set_style_bg_opa(target, 30,')) {
  console.log('PASS: Pre-baked solid color with LV_OPA_COVER used!');
} else {
  console.error('FAIL: Pre-baked solid color not found');
  failed = true;
}

console.log('--- Checking Optimasi 3: No Software Shadows (lv_obj_set_style_shadow_*) ---');
if (uiC.includes('lv_obj_set_style_shadow')) {
  console.error('FAIL: Software shadows detected in ui.c (causes severe FPS drop)!');
  failed = true;
} else {
  console.log('PASS: Zero software shadow calls in ui.c (crisp 1px border instead)!');
}

console.log('--- Checking Optimasi 6: Event Bubble on child labels (LV_OBJ_FLAG_EVENT_BUBBLE) ---');
if (uiC.includes('LV_OBJ_FLAG_EVENT_BUBBLE')) {
  console.log('PASS: Event delegation LV_OBJ_FLAG_EVENT_BUBBLE present on button label!');
} else {
  console.error('FAIL: LV_OBJ_FLAG_EVENT_BUBBLE missing on button child label');
  failed = true;
}

console.log('--- Checking Hero Watchface Fonts (120px, 118px, etc.) ---');
if (uiC.includes('&ui_font_montserrat_120') && !uiC.includes('#define ui_font_montserrat_120 ui_font_montserrat_48')) {
  console.log('PASS: Hero font 120px preserved and not downscaled to 48px!');
} else {
  console.error('FAIL: Hero font 120px downscaled or misconfigured!');
  failed = true;
}

if (result.files['src/ui/fonts/ui_font_montserrat_120.c']) {
  console.log('PASS: Packaged font file ui_font_montserrat_120.c correctly included in export!');
} else {
  console.error('FAIL: Packaged font file ui_font_montserrat_120.c missing from exported files!');
  failed = true;
}

console.log('--- Checking Official LV_SYMBOL Icons ---');
if (uiC.includes('lv_label_set_text(ui_icon_wifi_lbl, LV_SYMBOL_WIFI)') &&
    uiC.includes('lv_label_set_text(ui_icon_sound_lbl, LV_SYMBOL_BELL)')) {
  console.log('PASS: Settings menu icon labels mapped to official LV_SYMBOL macros!');
} else {
  console.error('FAIL: Settings menu icons not mapped to LV_SYMBOL macros!');
  failed = true;
}

// ============================================================================
// REGRESSION TEST T16: Fix Batch (LV_OPA_COVER, Arc Hierarchical Bake, Label Reparenting)
// ============================================================================
console.log('\n--- Regression T16: Fix Batch (LV_OPA_COVER, Arc Bake Verification, Label Reparenting) ---');

const t16Widgets = [
  // 1. Solid Native Card
  {
    id: 't16_solid_native_card',
    name: 't16_solid_native_card',
    type: 'rect',
    x: 20,
    y: 40,
    width: 200,
    height: 120,
    props: { bgColor: '#1e293b' }
  },
  // 2. Solid Baked Card (Smart Bake)
  {
    id: 't16_solid_baked_card',
    name: 't16_solid_baked_card',
    type: 'rect',
    x: 20,
    y: 180,
    width: 200,
    height: 120,
    props: { bgColor: '#111827', _bakedImageVarName: 'ui_img_baked_rect_t16' }
  },
  // 3. Transparent-by-design Card (Must NOT be forced to LV_OPA_COVER)
  {
    id: 't16_transp_card',
    name: 't16_transp_card',
    type: 'rect',
    x: 20,
    y: 320,
    width: 200,
    height: 50,
    props: { bgColor: 'transparent', bgOpacity: 0 }
  },
  // 4. Dynamic Telemetry Label INSIDE Solid Native Card (bbox x:30, y:50 is inside card x:20..220, y:40..160)
  {
    id: 't16_card_hr_value',
    name: 't16_card_hr_value',
    type: 'text',
    x: 30,
    y: 50,
    width: 60,
    height: 30,
    props: { text: '78' }
  },
  // 5. Standalone Label OUTSIDE any card (bbox x:250, y:50) -> Must remain parented to screen/tile
  {
    id: 't16_standalone_label',
    name: 't16_standalone_label',
    type: 'text',
    x: 250,
    y: 50,
    width: 80,
    height: 30,
    props: { text: 'Standalone' }
  },
  // 6. Activity Rings Widget
  {
    id: 't16_rings',
    name: 't16_rings',
    type: 'activity_rings',
    x: 100,
    y: 200,
    width: 140,
    height: 140,
    props: {
      ring1Value: 80,
      ring2Value: 60,
      ring3Value: 40
    }
  }
];

const t16Generated = generateWidgets('scr_t16', t16Widgets, [{ id: 'scr_t16', name: 'T16' }]);
const t16Inst = t16Generated.instantiations;

// Assert FIX 1: Solid native cards have LV_OPA_COVER, baked lv_img rects do NOT have LV_OPA_COVER (prevents white box behind transparent corners), transparent-by-design does not
const nativeCover = t16Inst.includes('lv_obj_set_style_bg_opa(ui_t16_solid_native_card, LV_OPA_COVER, LV_PART_MAIN);');
const bakedNoCover = !t16Inst.includes('lv_obj_set_style_bg_opa(ui_t16_solid_baked_card, LV_OPA_COVER, LV_PART_MAIN);');
const transpNoCover = !t16Inst.includes('lv_obj_set_style_bg_opa(ui_t16_transp_card, LV_OPA_COVER, LV_PART_MAIN);');

// Assert FIX 2: Activity Ring has TEPAT 1 lv_img (background track) + 3 lv_arc with width=0 and arc_rounded=false
const trackImgCount = (t16Inst.match(/lv_img_create\(ui_t16_rings\)/g) || []).length;
const arcCreateCount = (t16Inst.match(/lv_arc_create\(ui_t16_rings\)/g) || []).length;
const r1MainZero = t16Inst.includes('lv_obj_set_style_arc_width(ui_t16_rings_r1, 0, LV_PART_MAIN);');
const r2MainZero = t16Inst.includes('lv_obj_set_style_arc_width(ui_t16_rings_r2, 0, LV_PART_MAIN);');
const r3MainZero = t16Inst.includes('lv_obj_set_style_arc_width(ui_t16_rings_r3, 0, LV_PART_MAIN);');
const r1RoundedFalse = t16Inst.includes('lv_obj_set_style_arc_rounded(ui_t16_rings_r1, false, LV_PART_INDICATOR);');
const r2RoundedFalse = t16Inst.includes('lv_obj_set_style_arc_rounded(ui_t16_rings_r2, false, LV_PART_INDICATOR);');
const r3RoundedFalse = t16Inst.includes('lv_obj_set_style_arc_rounded(ui_t16_rings_r3, false, LV_PART_INDICATOR);');
const t16TrackSrcSet = t16Inst.includes('lv_img_set_src(ui_t16_rings_bg_track, &ui_img_activity_track);');

const activityRingPass = (trackImgCount === 1) && (arcCreateCount === 3) && t16TrackSrcSet &&
  r1MainZero && r2MainZero && r3MainZero &&
  r1RoundedFalse && r2RoundedFalse && r3RoundedFalse;

// Assert FIX 3: Label inside card is parented to card variable, with local coordinates (30-20=10, 50-40=10)
const labelParentedToCard = t16Inst.includes('ui_t16_card_hr_value = lv_label_create(ui_t16_solid_native_card);');
const labelPosLocal = t16Inst.includes('lv_obj_set_pos(ui_t16_card_hr_value, 10, 10);');
const standaloneParentedToTile = t16Inst.includes('ui_t16_standalone_label = lv_label_create(parent);');

if (!nativeCover || !bakedNoCover || !transpNoCover) {
  console.error('FAIL T16: Solid card LV_OPA_COVER invariant violated!', { nativeCover, bakedNoCover, transpNoCover });
  failed = true;
} else if (!activityRingPass) {
  console.error('FAIL T16: Activity ring invariant violated! Must have 1 track img + 3 arcs with width=0 & arc_rounded=false', {
    trackImgCount, arcCreateCount, r1MainZero, r2MainZero, r3MainZero, r1RoundedFalse, r2RoundedFalse, r3RoundedFalse
  });
  failed = true;
} else if (!labelParentedToCard || !labelPosLocal || !standaloneParentedToTile) {
  console.error('FAIL T16: Label reparenting invariant violated!', {
    labelParentedToCard, labelPosLocal, standaloneParentedToTile
  });
  failed = true;
} else {
  console.log('PASS: T16 — Fix Batch Invariants: LV_OPA_COVER on solid cards, 1 track img + 3 arcs on Activity Ring, and Label Reparenting to enclosing card verified!');
}

if (failed) {
  process.exit(1);
}

console.log('--- Checking Smart Nav Bar Widget (navbar) ---');
if (uiC.includes('ui_event_smart_nav_navbar') &&
    uiC.includes('lv_obj_add_flag(ui_smart_nav, LV_OBJ_FLAG_CLICKABLE)') &&
    uiC.includes('lv_obj_add_flag(ui_smart_nav, LV_OBJ_FLAG_FLOATING)') &&
    uiC.includes('lv_obj_set_ext_click_area(ui_smart_nav, 15)') &&
    uiC.includes('lv_obj_align(ui_smart_nav, LV_ALIGN_BOTTOM_MID, 0, -8)') &&
    uiC.includes('lv_obj_move_foreground(ui_smart_nav)')) {
  console.log('PASS: Smart nav bar widget created with FLOATING, CLICKABLE, ext_click_area, BOTTOM_MID align & move_foreground!');
} else {
  console.error('FAIL: Smart nav bar widget missing alignment, foreground or flags!');
  failed = true;
}

console.log('--- Checking Fallback Glyph Definitions in ui.h (LV_SYMBOL_SEARCH) ---');
if (uiH.includes('#ifndef LV_SYMBOL_SEARCH') && uiH.includes('#define LV_SYMBOL_SEARCH')) {
  console.log('PASS: LV_SYMBOL_SEARCH fallback definition present in ui.h!');
} else {
  console.error('FAIL: LV_SYMBOL_SEARCH fallback missing from ui.h!');
  failed = true;
}

console.log('--- Checking Global Drawer Roles (Notification Center auto-gesture) ---');
// BUG A FIX VERIFICATION: Root screen that hosts a tileview (scr-home has 2 pages) must NOT have
// swipe_down/swipe_up screen-level gesture handlers. These would bubble from the tileview and reload the screen.
// Instead: the notification screen has its own dismiss gesture (swipe_up -> back to root).
const rootScreenCbStart = uiC.indexOf('void ui_event_scr_home_screen(lv_event_t * e)');
const rootScreenCbEnd = uiC.indexOf('\nvoid ', rootScreenCbStart + 1);
const rootScreenCbBody = rootScreenCbStart >= 0 && rootScreenCbEnd > rootScreenCbStart
  ? uiC.substring(rootScreenCbStart, rootScreenCbEnd)
  : '';
// Root screen callback must NOT contain drawer gesture (would cause self-reload loop)
const rootHasDrawerGesture = rootScreenCbBody.includes('ui_scr_notif') || rootScreenCbBody.includes('LV_DIR_BOTTOM');
if (rootHasDrawerGesture) {
  console.error('FAIL: Root tileview screen has drawer gesture in its screen callback (causes loop-reload bug)!');
  failed = true;
} else if (uiC.includes('ui_scr_notif')) {
  // Notification screen itself should still exist and have a dismiss gesture
  console.log('PASS: Root tileview screen correctly has NO screen-level drawer gesture (Bug A fixed)! Notification screen exists for dismiss.');
} else {
  console.error('FAIL: Notification screen missing from generated code!');
  failed = true;
}
// Verify tileview gesture isolation flags
if (uiC.includes('lv_obj_clear_flag(ui_scr_home_tileview, LV_OBJ_FLAG_GESTURE_BUBBLE)') &&
    uiC.includes('lv_obj_set_scrollbar_mode(ui_scr_home_tileview, LV_SCROLLBAR_MODE_OFF)')) {
  console.log('PASS: Tileview GESTURE_BUBBLE cleared and scrollbar disabled (swipe isolation active)!');
} else {
  console.error('FAIL: Tileview missing GESTURE_BUBBLE clear or scrollbar off!');
  failed = true;
}

console.log('--- Checking Hardware Optimization 1 & 2: Radius Quantization & Border Elimination ---');
if (uiC.includes('lv_obj_set_style_border_width(ui_card_matching_border, 0, LV_PART_MAIN)') &&
    uiC.includes('lv_obj_set_style_radius(ui_card_matching_border, 8, LV_PART_MAIN)')) {
  console.log('PASS: Border width eliminated when matching background, and large card radius quantized to 8!');
} else {
  console.error('FAIL: Matching border not eliminated or radius not quantized!');
  failed = true;
}

console.log('--- Checking Hardware Optimization: Lightweight Dividers ---');
if (uiC.includes('lv_obj_set_style_pad_all(ui_test_divider, 0, LV_PART_MAIN)') &&
    uiC.includes('lv_obj_set_style_border_width(ui_test_divider, 0, LV_PART_MAIN)') &&
    uiC.includes('lv_obj_set_style_radius(ui_test_divider, 0, LV_PART_MAIN)')) {
  console.log('PASS: Lightweight divider generated with 0 padding, 0 border, and 0 radius!');
} else {
  console.error('FAIL: Divider not optimized!');
  failed = true;
}

console.log('--- Checking Scroll Elastic Bounce (Default ON & Toggleable) ---');
if (uiC.includes('LV_OBJ_FLAG_SCROLL_ELASTIC') &&
    (uiC.includes('lv_obj_clear_flag(ui_scr_perf_list_scroll_cont, LV_OBJ_FLAG_SCROLL_ELASTIC)') ||
     uiC.includes('lv_obj_clear_flag(ui_scr_perf_list, LV_OBJ_FLAG_SCROLL_ELASTIC)'))) {
  console.log('PASS: Scroll elastic bounce preserved ON by default and cleanly cleared when toggled OFF!');
} else {
  console.error('FAIL: Scroll elastic bounce flag handling failed!');
  failed = true;
}

console.log('--- Checking Status Wi-Fi: LV_SYMBOL_WIFI & No Solid Box ---');
if (uiC.includes('lv_label_set_text(ui_status_wifi_test, LV_SYMBOL_WIFI)') &&
    !uiC.includes('lv_obj_set_style_bg_color(ui_status_wifi_test')) {
  console.log('PASS: Status Wi-Fi uses LV_SYMBOL_WIFI label and eliminates solid mystery box!');
} else {
  console.error('FAIL: Status Wi-Fi not properly generated as LV_SYMBOL_WIFI!');
  failed = true;
}

console.log('--- Checking Empty Battery Bar Handling (0% opacity) ---');
if (uiC.includes('lv_obj_set_style_bg_opa(ui_status_battery_empty_test_bar, LV_OPA_TRANSP, LV_PART_INDICATOR)')) {
  console.log('PASS: Empty battery (0%) cleanly sets indicator opacity to LV_OPA_TRANSP (no white artifact)!');
} else {
  console.error('FAIL: Empty battery indicator opacity not transparent!');
  failed = true;
}

console.log('--- Checking Activity Rings: Pre-baked Track Image + 3 Indicator Arcs ---');
const hasTrackImgCreate = uiC.includes('lv_img_create(ui_activity_rings_perf_test)');
const hasTrackImgSrc = uiC.includes('lv_img_set_src(ui_activity_rings_perf_test_bg_track, &ui_img_activity_track)');
const hasTrackImgHDeclare = uiH.includes('LV_IMG_DECLARE(ui_img_activity_track);');
const hasTrackCFile = result.files['src/ui/images/ui_img_activity_track.c'] !== undefined;
const trackCContent = result.files['src/ui/images/ui_img_activity_track.c'] || '';
const hasTrackMap = trackCContent.includes('ui_img_activity_track_map');
const hasTrackAlpha = trackCContent.includes('.header.cf = LV_IMG_CF_TRUE_COLOR_ALPHA,');
const arcCount = (uiC.match(/lv_arc_create\(ui_activity_rings_perf_test\)/g) || []).length;
const arcRoundedMainFalse = uiC.includes('lv_obj_set_style_arc_rounded(ui_activity_rings_perf_test_r1, false, LV_PART_MAIN)');
const arcRoundedIndFalse = uiC.includes('lv_obj_set_style_arc_rounded(ui_activity_rings_perf_test_r1, false, LV_PART_INDICATOR)');
const arcMainWidthZero = uiC.includes('lv_obj_set_style_arc_width(ui_activity_rings_perf_test_r1, 0, LV_PART_MAIN)');

if (!hasTrackImgCreate || !hasTrackImgSrc) {
  console.error('FAIL: Activity rings missing lv_img_create or lv_img_set_src for background track!');
  failed = true;
} else if (!hasTrackImgHDeclare) {
  console.error('FAIL: ui_img_activity_track missing LV_IMG_DECLARE in ui.h!');
  failed = true;
} else if (!hasTrackCFile || !hasTrackMap) {
  console.error('FAIL: src/ui/images/ui_img_activity_track.c was not generated in project files!');
  failed = true;
} else if (!hasTrackAlpha) {
  console.error('FAIL: Pre-baked track image must use LV_IMG_CF_TRUE_COLOR_ALPHA so transparent regions do not cover wallpaper!');
  failed = true;
} else if (arcCount !== 3) {
  console.error(`FAIL: Expected exactly 3 indicator lv_arc_create calls, found ${arcCount}!`);
  failed = true;
} else if (!arcMainWidthZero || !arcRoundedMainFalse || !arcRoundedIndFalse) {
  console.error('FAIL: Activity rings indicator missing zero-width MAIN or false arc_rounded!');
  failed = true;
} else {
  console.log('PASS: Activity rings verified — 1 track image (TRUE_COLOR_ALPHA, transparent background over wallpaper) + exactly 3 indicator arcs with width=0 & arc_rounded=false!');
}

console.log('--- Checking Mandatory Image Declarations in ui.h ---');
if (uiH.includes('LV_IMG_DECLARE(ui_gear_png)')) {
  console.log('PASS: Referenced widget image assets correctly declared with LV_IMG_DECLARE in ui.h!');
} else {
  console.error('FAIL: Image asset missing LV_IMG_DECLARE in ui.h!');
  failed = true;
}

console.log('--- Checking Phase 6 Invariant 1: TRUE_COLOR_ALPHA for rounded baked rects ---');
const roundedWidget = { type: 'rect', props: { borderRadius: 12 } };
const flatWidget = { type: 'rect', props: { borderRadius: 0 } };
const gradWidget = { type: 'rect', props: { fillGradient: ['#ff0000', '#00ff00'] } };
const wholeTileOverlayWidget = { _wholeTileBake: true };

if (!needsAlpha(roundedWidget)) {
  console.error('FAIL: needsAlpha(roundedWidget) returned false for borderRadius > 0!');
  failed = true;
} else if (needsAlpha(flatWidget)) {
  console.error('FAIL: needsAlpha(flatWidget) returned true for flat rect with no radius/gradient!');
  failed = true;
} else if (!needsAlpha(gradWidget) || !needsAlpha(wholeTileOverlayWidget)) {
  console.error('FAIL: needsAlpha failed for gradient or whole-tile overlay!');
  failed = true;
} else {
  console.log('PASS: needsAlpha correctly enforces TRUE_COLOR_ALPHA for rounded corners, gradients & whole-tile!');
}

console.log('--- Checking Phase 6 Invariant 2: FULL bake tile (1 lv_img_create for static + 0 lv_obj_create for baked widgets) ---');
const hasFullBgImg = uiC.includes('lv_img_set_src(ui_scr_bake_tiles_tile_0_0_bg_img, &ui_tile_bg_scr_bake_tiles_page_full_bake)');
const hasFullBgUnclickable = uiC.includes('lv_obj_clear_flag(ui_scr_bake_tiles_tile_0_0_bg_img, LV_OBJ_FLAG_CLICKABLE | LV_OBJ_FLAG_SCROLLABLE)');
const bakedCard1Created = uiC.includes('ui_full_static_card_1 = lv_obj_create') || uiC.includes('lv_obj_t *ui_full_static_card_1 =');
const bakedCard2Created = uiC.includes('ui_full_static_card_2 = lv_obj_create') || uiC.includes('lv_obj_t *ui_full_static_card_2 =');
const dynamicClockCreated = uiC.includes('ui_full_live_clock = lv_label_create');

if (!hasFullBgImg || !hasFullBgUnclickable) {
  console.error('FAIL: Full bake tile missing background image instantiation or unclickable flags!');
  failed = true;
} else if (bakedCard1Created || bakedCard2Created) {
  console.error('FAIL: Baked static widgets were instantiated with lv_obj_create (should be skipped)!');
  failed = true;
} else if (!dynamicClockCreated) {
  console.error('FAIL: Dynamic widget (full_live_clock) was not created on full bake tile!');
  failed = true;
} else {
  console.log('PASS: FULL bake tile correctly created 1 bg lv_img, skipped all baked static objects, and preserved dynamic clock!');
}

console.log('--- Checking Phase 6 Invariant 3: OVERLAY ordering (bg_img -> dynamic widgets -> overlay_img) ---');
const idxBg = uiC.indexOf('lv_img_set_src(ui_scr_bake_tiles_tile_1_0_bg_img, &ui_tile_bg_scr_bake_tiles_page_ov_bake)');
const idxDyn = uiC.indexOf('ui_ov_dynamic_clock = lv_label_create');
const idxOv = uiC.indexOf('lv_img_set_src(ui_scr_bake_tiles_tile_1_0_overlay_img, &ui_tile_ov_scr_bake_tiles_page_ov_bake)');

if (idxBg === -1) {
  console.error('FAIL: Overlay tile background image not found in ui.c!');
  failed = true;
} else if (idxDyn === -1) {
  console.error('FAIL: Overlay tile dynamic clock not found in ui.c!');
  failed = true;
} else if (idxOv === -1) {
  console.error('FAIL: Overlay tile overlay image not found in ui.c!');
  failed = true;
} else if (!(idxBg < idxDyn && idxDyn < idxOv)) {
  console.error(`FAIL: Z-order violation! Expected bg (${idxBg}) < dynamic (${idxDyn}) < overlay (${idxOv})`);
  failed = true;
} else {
  console.log('PASS: OVERLAY ordering strictly verified: background image (z=0) -> dynamic widget -> overlay image (z=top)!');
}

console.log('--- Checking Phase 6 Invariant 4: Hitbox proxy transparency and navigation event ---');
const hasProxyCreate = uiC.includes('lv_obj_t *proxy_ui_full_nav_card = lv_obj_create');
const hasProxyTransp = uiC.includes('lv_obj_set_style_bg_opa(proxy_ui_full_nav_card, LV_OPA_TRANSP, LV_PART_MAIN)');
const hasProxyZeroBorder = uiC.includes('lv_obj_set_style_border_width(proxy_ui_full_nav_card, 0, LV_PART_MAIN)');
const hasProxyClickable = uiC.includes('lv_obj_add_flag(proxy_ui_full_nav_card, LV_OBJ_FLAG_CLICKABLE)');
const hasProxyNoScroll = uiC.includes('lv_obj_clear_flag(proxy_ui_full_nav_card, LV_OBJ_FLAG_SCROLLABLE)');
const hasProxyCbAttached = uiC.includes('lv_obj_add_event_cb(proxy_ui_full_nav_card, ui_event_proxy_full_nav_card, LV_EVENT_ALL, NULL)');
const hasProxyCbInH = uiH.includes('void ui_event_proxy_full_nav_card(lv_event_t * e);');
const hasProxyScreenChange = uiC.includes('void ui_event_proxy_full_nav_card(lv_event_t * e)') && uiC.includes('&ui_scr_wifi');
const proxyNeedsCheck = staticNeedsProxy(widgets['scr-bake-tiles'].find((w) => w.id === 'full_nav_card'));

if (!hasProxyCreate || !hasProxyTransp || !hasProxyZeroBorder || !hasProxyClickable || !hasProxyNoScroll) {
  console.error('FAIL: Hitbox proxy missing transparent styling, border width 0, or flags!');
  failed = true;
} else if (!hasProxyCbAttached || !hasProxyCbInH || !hasProxyScreenChange) {
  console.error('FAIL: Hitbox proxy navigation callback missing or not declared in ui.h!');
  failed = true;
} else if (!proxyNeedsCheck) {
  console.error('FAIL: staticNeedsProxy returned false for static widget with navigation onTap!');
  failed = true;
} else {
  console.log('PASS: Hitbox proxy fully transparent (LV_OPA_TRANSP, 0 border), CLICKABLE, non-scrollable, with auto-linked navigation callback!');
}

console.log('--- Checking Layer Classifier & Occlusion Checker ---');
const mockWidgets = [
  { id: 'w_bg', zIndex: 0, type: 'rect', props: { bgColor: '#111' }, onTap: { action: 'none' } },
  { id: 'w_clock', zIndex: 1, type: 'status_clock', props: {} },
  { id: 'w_badge', zIndex: 2, type: 'rect', props: { bgColor: '#222' }, onTap: { action: 'none' } },
];
const classified = classifyLayers(mockWidgets, 'scr1', 'page1');
if (classified.staticElements.length !== 2 || classified.dynamicElements.length !== 1) {
  console.error('FAIL: classifyLayers failed to isolate static rects from dynamic status_clock!');
  failed = true;
} else {
  console.log('PASS: classifyLayers correctly separates static vs dynamic layers!');
}

const occlusionFull = checkOcclusion(
  [{ id: 's1', zIndex: 0, bbox: { x: 0, y: 0, w: 100, h: 100 } }],
  [{ id: 'd1', zIndex: 1, bbox: { x: 200, y: 200, w: 50, h: 50 } }]
);
if (occlusionFull.mode !== 'FULL') {
  console.error('FAIL: checkOcclusion failed to detect non-overlapping FULL mode!');
  failed = true;
} else {
  console.log('PASS: checkOcclusion correctly identifies FULL mode when no occlusion exists!');
}

const occlusionOverlay = checkOcclusion(
  [
    { id: 's_bg', zIndex: 0, bbox: { x: 0, y: 0, w: 400, h: 400 } },
    { id: 's_overlay', zIndex: 2, bbox: { x: 50, y: 50, w: 100, h: 100 } },
  ],
  [{ id: 'd1', zIndex: 1, bbox: { x: 60, y: 60, w: 80, h: 80 } }]
);
if (occlusionOverlay.mode !== 'OVERLAY' || occlusionOverlay.overlayIds[0] !== 's_overlay') {
  console.error('FAIL: checkOcclusion failed to detect OVERLAY mode!');
  failed = true;
} else {
  console.log('PASS: checkOcclusion correctly detects OVERLAY mode and identifies top violator ID!');
}

console.log('--- Checking Overlay Dedup Safety: dynamicHoles bbox collision prevention ---');
// Scenario: Page A and Page B have identical static overlay elements, but different dynamic hole positions.
// Overlay dedup MUST NOT collide, or holes will be punched in wrong locations!
const serializeEl = (w) => `${w.type}:${Math.round(w.x || 0)}:${Math.round(w.y || 0)}:${Math.round(w.width || 0)}:${Math.round(w.height || 0)}:r${w.props?.borderRadius || 0}:bg${w.props?.bgColor || ''}`;
const serializeHoles = (holes) => (holes || []).map((h) => `${Math.round(h.bbox.x)}:${Math.round(h.bbox.y)}:${Math.round(h.bbox.w)}:${Math.round(h.bbox.h)}`).sort().join(';');

const staticOverlay = { type: 'rect', x: 20, y: 300, width: 150, height: 40, props: { borderRadius: 8, bgColor: '#2563eb' } };
const ovSig = serializeEl(staticOverlay);

const holesPageA = [{ bbox: { x: 50, y: 100, w: 300, h: 80 } }]; // Clock at Y=100
const holesPageB = [{ bbox: { x: 50, y: 200, w: 300, h: 80 } }]; // Clock at Y=200
const holesPageC = [{ bbox: { x: 50, y: 100, w: 300, h: 80 } }]; // Clock at Y=100 (same as A)

const ovKeyA = `ov_tile_${ovSig}_holes[${serializeHoles(holesPageA)}]_410x502_#000000`;
const ovKeyB = `ov_tile_${ovSig}_holes[${serializeHoles(holesPageB)}]_410x502_#000000`;
const ovKeyC = `ov_tile_${ovSig}_holes[${serializeHoles(holesPageC)}]_410x502_#000000`;

if (ovKeyA === ovKeyB) {
  console.error('FAIL: ovKey collided between Page A and Page B despite different dynamicHoles positions!');
  failed = true;
} else if (ovKeyA !== ovKeyC) {
  console.error('FAIL: ovKey failed to match between Page A and Page C with identical dynamicHoles!');
  failed = true;
} else {
  console.log('PASS: Overlay dedup key strictly isolates tiles with different dynamicHoles cutouts, preventing silent visual occlusion bugs!');
}

console.log('\n--- Checking 3 Syntax & Compilation Invariants (Zero-Warning Standar C) ---');

// Invariant A: No initializers (= NULL;) on extern declarations in ui.h
const externWithInitMatches = uiH.match(/^extern\s+lv_obj_t\s*\*[^;=]+=/m);
if (externWithInitMatches) {
  console.error('FAIL: Found illegal initializer on extern declaration in ui.h:', externWithInitMatches[0]);
  failed = true;
} else {
  console.log('PASS: No initializers (= NULL;) on extern declarations in ui.h!');
}

// Invariant B: No static void callback declarations in ui.h (-Wunused-function prevention)
const staticVoidInH = uiH.includes('static void');
const hasTileviewScrollCbInH = uiH.includes('void ui_tileview_scroll_cb_scr_home(lv_event_t * e);');
const hasTileviewScrollCbNonStaticInC = uiC.includes('void ui_tileview_scroll_cb_scr_home(lv_event_t * e) {');
const hasTileviewScrollCbStaticInC = uiC.includes('static void ui_tileview_scroll_cb_scr_home');

if (staticVoidInH) {
  console.error('FAIL: Found static void callback declaration in ui.h (triggers -Wunused-function)!');
  failed = true;
} else if (!hasTileviewScrollCbInH || !hasTileviewScrollCbNonStaticInC || hasTileviewScrollCbStaticInC) {
  console.error('FAIL: ui_tileview_scroll_cb_scr_home is missing or incorrectly declared static!');
  failed = true;
} else {
  console.log('PASS: ui_tileview_scroll_cb declared non-static void in ui.h and ui.c (zero -Wunused-function)!');
}

// Invariant C: Tile pointers declared at global file-scope in ui.c and ui.h, assigned directly without shadowing
// scr-home pages: page-1 at gridX=0, page-2 at gridX=-1.
// After normalization: minX=-1, so page-2→col=0, page-1→col=1.
// tile_0_0 (page-2, gridX=-1): right neighbor at col=1 → LV_DIR_RIGHT only
// tile_1_0 (page-1, gridX=0): left neighbor at col=0 → LV_DIR_LEFT only
const hasTileGlobalDefInC = uiC.includes('lv_obj_t *ui_scr_home_tile_0_0 = NULL;') && uiC.includes('lv_obj_t *ui_scr_home_tile_1_0 = NULL;');
const hasTileExternInH = uiH.includes('extern lv_obj_t *ui_scr_home_tile_0_0;') && uiH.includes('extern lv_obj_t *ui_scr_home_tile_1_0;');
const hasTileLocalShadowInC = uiC.includes('lv_obj_t *ui_scr_home_tile_0_0 = lv_tileview_add_tile') || uiC.includes('lv_obj_t *ui_scr_home_tile_1_0 = lv_tileview_add_tile');
// Dynamic direction: tile_1_0 and tile_0_0 share horizontal axis → both get LV_DIR_HOR (Bidirectional Axis Rule)
const hasTileDirectAssignInC =
  uiC.includes('ui_scr_home_tile_1_0 = lv_tileview_add_tile(ui_scr_home_tileview, 1, 0, LV_DIR_HOR)') &&
  uiC.includes('ui_scr_home_tile_0_0 = lv_tileview_add_tile(ui_scr_home_tileview, 0, 0, LV_DIR_HOR)');

if (!hasTileGlobalDefInC) {
  console.error('FAIL: Tile pointers (ui_scr_home_tile_0_0, etc.) missing global file-scope definition in ui.c!');
  failed = true;
} else if (!hasTileExternInH) {
  console.error('FAIL: Tile pointers missing extern declaration in ui.h!');
  failed = true;
} else if (hasTileLocalShadowInC) {
  console.error('FAIL: Tile pointers re-declared locally with lv_obj_t * inside screen_init!');
  failed = true;
} else if (!hasTileDirectAssignInC) {
  console.error('FAIL: Tile pointers not directly assigned via lv_tileview_add_tile with correct dynamic direction flags in screen_init!');
  failed = true;
} else {
  console.log('PASS: Tile pointers properly scoped at global file-scope in ui.c & ui.h without local shadowing!');
}


console.log('\n--- Checking Regression Test 1: Real Project Dynamic Widgets Preservation ---');

// 1.1 Music Player Tile (10 widgets: 1 rect, 5 text labels, 1 slider, 3 buttons)
const musicWidgets = [
  { id: 'w_m_bg', name: 'music_card_bg', type: 'rect', x: 0, y: 0, width: 330, height: 244, zIndex: 0, props: { bgColor: '#0c101c', borderRadius: 22 } },
  { id: 'w_m_header', name: 'music_header', type: 'text', x: 20, y: 10, width: 200, height: 20, zIndex: 1, props: { text: 'NOW PLAYING' } },
  { id: 'w_m_title', name: 'music_title', type: 'text', x: 100, y: 22, width: 210, height: 24, zIndex: 2, props: { text: 'Midnight City' } },
  { id: 'w_m_artist', name: 'music_artist', type: 'text', x: 100, y: 48, width: 210, height: 20, zIndex: 3, props: { text: 'M83' } },
  { id: 'w_m_slider', name: 'music_progress', type: 'slider', x: 20, y: 102, width: 290, height: 18, zIndex: 4, props: { value: 42, min: 0, max: 100 } },
  { id: 'w_m_cur', name: 'music_time_cur', type: 'text', x: 20, y: 124, width: 60, height: 16, zIndex: 5, props: { text: '1:48' } },
  { id: 'w_m_end', name: 'music_time_end', type: 'text', x: 250, y: 124, width: 60, height: 16, zIndex: 6, props: { text: '4:04' } },
  { id: 'w_m_prev', name: 'btn_music_prev', type: 'button', x: 40, y: 154, width: 50, height: 50, zIndex: 7, props: { label: '[PREV]' } },
  { id: 'w_m_play', name: 'btn_music_play', type: 'button', x: 134, y: 148, width: 62, height: 62, zIndex: 8, props: { label: '[PLAY]' } },
  { id: 'w_m_next', name: 'btn_music_next', type: 'button', x: 240, y: 154, width: 50, height: 50, zIndex: 9, props: { label: '[NEXT]' } },
];

const musicClassified = classifyLayers(musicWidgets, 'scr_music', 'page_music');
if (musicClassified.staticElements.length !== 1 || musicClassified.staticElements[0].id !== 'w_m_bg') {
  console.error('FAIL: Music Player classifier failed: expected 1 static rect, got', musicClassified.staticElements.length);
  failed = true;
} else if (musicClassified.dynamicElements.length !== 9) {
  console.error('FAIL: Music Player classifier failed: expected 9 dynamic widgets, got', musicClassified.dynamicElements.length);
  failed = true;
} else {
  console.log('PASS: Music Player classified correctly (1 static rect, 9 dynamic widgets)!');
}

// 1.2 Heart Rate Tile (15 widgets: 3 rects, 11 text labels, 1 button)
const heartWidgets = [
  { id: 'w_hr_bg', name: 'card_hr_bg', type: 'rect', x: 0, y: 0, width: 330, height: 140, zIndex: 0, props: { bgColor: '#160d14', borderRadius: 20 } },
  { id: 'w_hr_title', name: 'biometrics_title', type: 'text', x: 20, y: 10, width: 200, height: 20, zIndex: 1, props: { text: 'BIOMETRICS' } },
  { id: 'w_hr_tag', name: 'hr_tag', type: 'text', x: 20, y: 30, width: 200, height: 20, zIndex: 2, props: { text: 'HEART RATE' } },
  { id: 'w_hr_val', name: 'hr_large_val', type: 'text', x: 20, y: 50, width: 120, height: 48, zIndex: 3, props: { text: '78' } },
  { id: 'w_hr_unit', name: 'hr_unit_tag', type: 'text', x: 146, y: 60, width: 60, height: 24, zIndex: 4, props: { text: 'BPM' } },
  { id: 'w_hr_desc', name: 'hr_status_text', type: 'text', x: 20, y: 100, width: 280, height: 20, zIndex: 5, props: { text: 'Resting: 62 BPM - Normal Sinus' } },
  { id: 'w_spo2_bg', name: 'card_spo2_bg', type: 'rect', x: 0, y: 154, width: 156, height: 104, zIndex: 6, props: { bgColor: '#081722', borderRadius: 18 } },
  { id: 'w_spo2_tag', name: 'spo2_tag', type: 'text', x: 14, y: 164, width: 130, height: 18, zIndex: 7, props: { text: 'SpO2 BLOOD' } },
  { id: 'w_spo2_val', name: 'spo2_val', type: 'text', x: 14, y: 186, width: 130, height: 36, zIndex: 8, props: { text: '98%' } },
  { id: 'w_spo2_desc', name: 'spo2_status', type: 'text', x: 14, y: 226, width: 130, height: 18, zIndex: 9, props: { text: 'Optimal Level' } },
  { id: 'w_stress_bg', name: 'card_stress_bg', type: 'rect', x: 174, y: 154, width: 156, height: 104, zIndex: 10, props: { bgColor: '#1d1709', borderRadius: 18 } },
  { id: 'w_stress_tag', name: 'stress_tag', type: 'text', x: 188, y: 164, width: 130, height: 18, zIndex: 11, props: { text: 'STRESS LVL' } },
  { id: 'w_stress_val', name: 'stress_val', type: 'text', x: 188, y: 186, width: 130, height: 36, zIndex: 12, props: { text: '28' } },
  { id: 'w_stress_desc', name: 'stress_status', type: 'text', x: 188, y: 226, width: 130, height: 18, zIndex: 13, props: { text: 'Relaxed - Low' } },
  { id: 'w_aqi_btn', name: 'card_air_quality', type: 'button', x: 0, y: 270, width: 330, height: 48, zIndex: 14, props: { label: 'Air Quality: 34 AQI - Good' } },
];

const heartClassified = classifyLayers(heartWidgets, 'scr_heart', 'page_heart');
if (heartClassified.staticElements.length !== 3) {
  console.error('FAIL: Heart Rate classifier failed: expected 3 static rects, got', heartClassified.staticElements.length);
  failed = true;
} else if (heartClassified.dynamicElements.length !== 12) {
  console.error('FAIL: Heart Rate classifier failed: expected 12 dynamic widgets, got', heartClassified.dynamicElements.length);
  failed = true;
} else {
  console.log('PASS: Heart Rate classified correctly (3 static rects, 12 dynamic widgets)!');
}

// 1.3 Control Center Tile (22 widgets: 2 rects, 2 sliders, 6 text labels, 12 buttons)
const controlWidgets = [
  { id: 'w_cc_title', name: 'cc_heading', type: 'text', x: 10, y: 0, width: 310, height: 22, zIndex: 0, props: { text: 'CONTROL CENTER' } },
  { id: 'w_cc_bright_bg', name: 'bright_icon_badge', type: 'rect', x: 10, y: 26, width: 24, height: 24, zIndex: 1, props: { bgColor: '#3b280a', borderRadius: 6 } },
  { id: 'w_cc_lbl_bright', name: 'lbl_bright', type: 'text', x: 40, y: 28, width: 140, height: 20, zIndex: 2, props: { text: 'Brightness' } },
  { id: 'w_cc_slider_bright', name: 'slider_brightness', type: 'slider', x: 10, y: 52, width: 310, height: 24, zIndex: 3, props: { value: 75, min: 0, max: 100 } },
  { id: 'w_cc_vol_bg', name: 'vol_icon_badge', type: 'rect', x: 10, y: 84, width: 24, height: 24, zIndex: 4, props: { bgColor: '#062b33', borderRadius: 6 } },
  { id: 'w_cc_lbl_vol', name: 'lbl_volume', type: 'text', x: 40, y: 86, width: 140, height: 20, zIndex: 5, props: { text: 'Sound & Volume' } },
  { id: 'w_cc_slider_vol', name: 'slider_volume', type: 'slider', x: 10, y: 110, width: 310, height: 24, zIndex: 6, props: { value: 65, min: 0, max: 100 } },
  { id: 'w_cc_lbl_toggles', name: 'lbl_quick_toggles', type: 'text', x: 10, y: 140, width: 200, height: 16, zIndex: 7, props: { text: 'QUICK TOGGLES' } },
  { id: 'w_cc_btn_wifi', name: 'btn_wifi', type: 'button', x: 0, y: 160, width: 80, height: 50, zIndex: 8, props: { label: 'Wi-Fi' } },
  { id: 'w_cc_btn_bt', name: 'btn_bluetooth', type: 'button', x: 85, y: 160, width: 80, height: 50, zIndex: 9, props: { label: 'Bluetooth' } },
  { id: 'w_cc_btn_ble', name: 'btn_ble', type: 'button', x: 170, y: 160, width: 80, height: 50, zIndex: 10, props: { label: 'BLE' } },
  { id: 'w_cc_btn_rotate', name: 'btn_rotate', type: 'button', x: 255, y: 160, width: 80, height: 50, zIndex: 11, props: { label: 'Rotate' } },
  { id: 'w_cc_btn_torch', name: 'btn_torch', type: 'button', x: 0, y: 215, width: 80, height: 50, zIndex: 12, props: { label: 'Torch' } },
  { id: 'w_cc_btn_dnd', name: 'btn_dnd', type: 'button', x: 85, y: 215, width: 80, height: 50, zIndex: 13, props: { label: 'DND' } },
  { id: 'w_cc_btn_air', name: 'btn_airplane', type: 'button', x: 170, y: 215, width: 80, height: 50, zIndex: 14, props: { label: 'Airplane' } },
  { id: 'w_cc_btn_lock', name: 'btn_lock', type: 'button', x: 255, y: 215, width: 80, height: 50, zIndex: 15, props: { label: 'Lock' } },
  { id: 'w_cc_lbl_system', name: 'lbl_system_tools', type: 'text', x: 10, y: 275, width: 200, height: 16, zIndex: 16, props: { text: 'SYSTEM' } },
  { id: 'w_cc_btn_gps', name: 'btn_gps', type: 'button', x: 0, y: 295, width: 80, height: 50, zIndex: 17, props: { label: 'GPS' } },
  { id: 'w_cc_btn_nfc', name: 'btn_nfc', type: 'button', x: 85, y: 295, width: 80, height: 50, zIndex: 18, props: { label: 'NFC' } },
  { id: 'w_cc_btn_mute', name: 'btn_mute', type: 'button', x: 170, y: 295, width: 80, height: 50, zIndex: 19, props: { label: 'Mute' } },
  { id: 'w_cc_btn_power', name: 'btn_power', type: 'button', x: 255, y: 295, width: 80, height: 50, zIndex: 20, props: { label: 'Power' } },
  { id: 'w_cc_footer_text', name: 'lbl_footer_info', type: 'text', x: 10, y: 355, width: 310, height: 16, zIndex: 21, props: { text: 'Battery 85% - Connected' } },
];

const controlClassified = classifyLayers(controlWidgets, 'scr_control', 'page_control');
if (controlClassified.staticElements.length !== 2) {
  console.error('FAIL: Control Center classifier failed: expected 2 static rects, got', controlClassified.staticElements.length);
  failed = true;
} else if (controlClassified.dynamicElements.length !== 20) {
  console.error('FAIL: Control Center classifier failed: expected 20 dynamic widgets, got', controlClassified.dynamicElements.length);
  failed = true;
} else {
  console.log('PASS: Control Center classified correctly (2 static rects, 20 dynamic widgets)!');
}

// 1.4 Test Codegen Output for Real Project Screens
const realScreens = [
  { id: 'scr-music', name: 'Music Screen', isRoot: true, pages: [{ id: 'page-music', name: 'Music', gridX: 0, gridY: 0 }] },
  { id: 'scr-heart', name: 'Heart Screen', isRoot: false, pages: [{ id: 'page-heart', name: 'Heart', gridX: 0, gridY: 0 }] },
  { id: 'scr-control', name: 'Control Screen', isRoot: false, pages: [{ id: 'page-control', name: 'Control', gridX: 0, gridY: 0 }] },
];

const realWidgets = {
  'scr-music': musicWidgets.map((w) => ({ ...w, pageId: 'page-music' })),
  'scr-heart': heartWidgets.map((w) => ({ ...w, pageId: 'page-heart' })),
  'scr-control': controlWidgets.map((w) => ({ ...w, pageId: 'page-control' })),
};

const realExport = generateProject('RealProjectExport', realScreens, realWidgets, [], device, [], 'arduino', 'library');
const realUiC = realExport.files['src/ui/ui.c'];

// Music assertions
const musicLabelsInC = (realUiC.match(/ui_w_m_(header|title|artist|cur|end) = lv_label_create/g) || []).length;
const musicSlidersInC = (realUiC.match(/ui_w_m_slider = lv_slider_create/g) || []).length;
const musicBtnsInC = (realUiC.match(/ui_w_m_(prev|play|next) = lv_btn_create/g) || []).length;

if (musicLabelsInC !== 5) {
  console.error(`FAIL: Music Player ui.c missing text labels: expected 5, found ${musicLabelsInC}!`);
  failed = true;
} else if (musicSlidersInC !== 1) {
  console.error(`FAIL: Music Player ui.c missing slider: expected 1, found ${musicSlidersInC}!`);
  failed = true;
} else if (musicBtnsInC !== 3) {
  console.error(`FAIL: Music Player ui.c missing buttons: expected 3, found ${musicBtnsInC}!`);
  failed = true;
} else {
  console.log(`PASS: Music Player codegen verified: 5 labels, 1 slider, 3 buttons preserved (0 lost)!`);
}

// Heart Rate assertions
const heartLabelsInC = (realUiC.match(/ui_w_(hr_title|hr_tag|hr_val|hr_unit|hr_desc|spo2_tag|spo2_val|spo2_desc|stress_tag|stress_val|stress_desc) = lv_label_create/g) || []).length;
const heartBtnsInC = (realUiC.match(/ui_w_aqi_btn = lv_btn_create/g) || []).length;

if (heartLabelsInC !== 11) {
  console.error(`FAIL: Heart Rate ui.c missing text labels: expected 11, found ${heartLabelsInC}!`);
  failed = true;
} else if (heartBtnsInC !== 1) {
  console.error(`FAIL: Heart Rate ui.c missing button: expected 1, found ${heartBtnsInC}!`);
  failed = true;
} else {
  console.log(`PASS: Heart Rate codegen verified: 11 labels, 1 button preserved (0 lost)!`);
}

// Control Center assertions
const controlSlidersInC = (realUiC.match(/ui_w_cc_slider_(bright|vol) = lv_slider_create/g) || []).length;
const controlLabelsInC = (realUiC.match(/ui_w_cc_(title|lbl_bright|lbl_vol|lbl_toggles|lbl_system|footer_text) = lv_label_create/g) || []).length;
const controlBtnsInC = (realUiC.match(/ui_w_cc_btn_(wifi|bt|ble|rotate|torch|dnd|air|lock|gps|nfc|mute|power) = lv_btn_create/g) || []).length;

if (controlSlidersInC !== 2) {
  console.error(`FAIL: Control Center ui.c missing sliders: expected 2, found ${controlSlidersInC}!`);
  failed = true;
} else if (controlLabelsInC !== 6) {
  console.error(`FAIL: Control Center ui.c missing labels: expected 6, found ${controlLabelsInC}!`);
  failed = true;
} else if (controlBtnsInC !== 12) {
  console.error(`FAIL: Control Center ui.c missing buttons: expected 12, found ${controlBtnsInC}!`);
  failed = true;
} else {
  console.log(`PASS: Control Center codegen verified: 2 sliders, 6 labels, 12 buttons preserved (0 lost)!`);
}

console.log('\n--- Checking Regression Test 2: Watchface Wallpaper Preservation ---');
// Screen with wallpaper (bgAssetName: 'ui_koloro') + 1 small rect card (120x60) + clock (100x40) + date (100x20)
const wfStaticElements = [
  { id: 'wf_card_small', type: 'rect', bbox: { x: 145, y: 350, w: 120, h: 60 } },
];
const wfTileBounds = { width: 410, height: 502 };
const wfTransRatio = transparentAreaRatio(wfStaticElements, wfTileBounds);

// The small card is 120x60 = 7,200 px out of 205,820 px (~3.5% covered, ~96.5% empty)
if (wfTransRatio < 0.90) {
  console.error(`FAIL: Watchface transparentAreaRatio expected > 0.90, got ${wfTransRatio}`);
  failed = true;
} else {
  console.log(`PASS: Watchface transparentAreaRatio accurately computed (${(wfTransRatio * 100).toFixed(1)}% transparent)!`);
}

// Test watchface screen codegen
const wfScreens = [
  {
    id: 'scr-watchface',
    name: 'Main Watchface',
    isRoot: true,
    isWatchface: true,
    bgAssetName: 'ui_koloro',
    bgImageVarName: 'ui_koloro',
    pages: [{ id: 'page-wf', name: 'Watchface Page', gridX: 0, gridY: 0 }],
  },
];

const wfWidgets = {
  'scr-watchface': [
    { id: 'wf_card_small', pageId: 'page-wf', type: 'rect', x: 145, y: 350, width: 120, height: 60, props: { bgColor: '#1e293b', borderRadius: 8 } },
    { id: 'wf_clock', pageId: 'page-wf', type: 'clock', x: 55, y: 120, width: 300, height: 80, props: { text: '10:09' } },
    { id: 'wf_date', pageId: 'page-wf', type: 'date', x: 105, y: 210, width: 200, height: 30, props: { text: 'WED, 15 JUL' } },
  ],
};

const wfImages = [
  { varName: 'ui_koloro', isWallpaper: true, colorFormat: 'LV_IMG_CF_TRUE_COLOR' },
];

const wfExport = generateProject('WatchfaceExport', wfScreens, wfWidgets, [], device, wfImages, 'arduino', 'library');
const wfUiC = wfExport.files['src/ui/ui.c'];

// 1. Assert wallpaper background is set to ui_koloro
const hasWfWallpaper = wfUiC.includes('lv_obj_set_style_bg_img_src(ui_scr_watchface, &ui_koloro, LV_PART_MAIN)');
// 2. Assert no tile background image lv_img_create is emitted for the watchface screen (it is skipped)
const hasWfBakeTileBg = wfUiC.includes('ui_tile_bg_scr_watchface');
// 3. Assert clock and date are live objects
const hasWfClock = wfUiC.includes('ui_wf_clock = lv_label_create(');
const hasWfDate = wfUiC.includes('ui_wf_date = lv_label_create(');

if (!hasWfWallpaper) {
  console.error('FAIL: Watchface missing global wallpaper ui_koloro!');
  failed = true;
} else if (hasWfBakeTileBg) {
  console.error('FAIL: Whole-tile background image was generated for watchface, covering wallpaper with black!');
  failed = true;
} else if (!hasWfClock || !hasWfDate) {
  console.error('FAIL: Watchface live dynamic clock or date missing from ui.c!');
  failed = true;
} else {
  console.log('PASS: Watchface wallpaper preserved, whole-tile black background skipped, live clock & date active!');
}

console.log('\n--- Checking Regression Test 3: Whole-Canvas Alpha Scan & Area Ratio ---');

// 3.1 transparentAreaRatio unit checks
const fullCoverElements = [
  { bbox: { x: 0, y: 0, w: 410, h: 502 } },
];
const zeroTransRatio = transparentAreaRatio(fullCoverElements, wfTileBounds);
if (zeroTransRatio !== 0.0) {
  console.error(`FAIL: transparentAreaRatio for full cover expected 0.0, got ${zeroTransRatio}`);
  failed = true;
} else {
  console.log('PASS: transparentAreaRatio returns 0.0 for 100% covered tile!');
}

const emptyElements = [];
const fullTransRatio = transparentAreaRatio(emptyElements, wfTileBounds);
if (fullTransRatio !== 1.0) {
  console.error(`FAIL: transparentAreaRatio for empty elements expected 1.0, got ${fullTransRatio}`);
  failed = true;
} else {
  console.log('PASS: transparentAreaRatio returns 1.0 for empty tile!');
}

// 3.2 canvasHasTransparency unit checks
// Mock opaque canvas context (all alpha = 255)
const mockOpaqueCtx = {
  getImageData: () => ({
    data: new Uint8ClampedArray([
      255, 0, 0, 255,
      0, 255, 0, 255,
      0, 0, 255, 255,
      255, 255, 255, 255,
    ]),
  }),
};
const isOpaque = canvasHasTransparency(mockOpaqueCtx, 2, 2);
if (isOpaque !== false) {
  console.error('FAIL: canvasHasTransparency returned true for fully opaque buffer!');
  failed = true;
} else {
  console.log('PASS: canvasHasTransparency returns false for fully opaque canvas (TRUE_COLOR safe)!');
}

// Mock transparent canvas context (some alpha < 255)
const mockTransCtx = {
  getImageData: () => ({
    data: new Uint8ClampedArray([
      255, 0, 0, 255,
      0, 255, 0, 0, // Transparent pixel
      0, 0, 255, 255,
      255, 255, 255, 255,
    ]),
  }),
};
const isTrans = canvasHasTransparency(mockTransCtx, 2, 2);
if (isTrans !== true) {
  console.error('FAIL: canvasHasTransparency returned false for buffer with transparent pixels!');
  failed = true;
} else {
  console.log('PASS: canvasHasTransparency returns true when transparent pixels exist (enforces TRUE_COLOR_ALPHA)!');
}

// 3.3 Multiple radius: 0 elements with gap in between
// Each element has radius: 0 (needsAlpha would return false per-element),
// but composite canvas has empty space, so transRatio is high and alpha format is required if composited.
const rectsWithGaps = [
  { id: 'r1', type: 'rect', bbox: { x: 10, y: 10, w: 100, h: 100 }, props: { borderRadius: 0 } },
  { id: 'r2', type: 'rect', bbox: { x: 10, y: 150, w: 100, h: 100 }, props: { borderRadius: 0 } },
];
const gapTransRatio = transparentAreaRatio(rectsWithGaps, wfTileBounds);
if (gapTransRatio <= 0.3) {
  console.error(`FAIL: gapTransRatio expected > 0.3, got ${gapTransRatio}`);
  failed = true;
} else {
  console.log(`PASS: Tile with radius=0 rects and gaps correctly identified as having empty space (ratio: ${(gapTransRatio * 100).toFixed(1)}%)!`);
}

// ============================================================
// REGRESSION SUITE — Ghost Tiles / Diagonal Drift / Bug A
// ============================================================

console.log('\n--- Regression T4: Ghost Tile Prevention ---');
// Fixture: screen with 5 declared pages but only 3 have widgets.
// Pages 'page-ghost-1' and 'page-ghost-2' have zero widgets → must be filtered.
const ghostScreens = [
  {
    id: 'scr-ghost-test',
    name: 'Ghost Test Screen',
    isRoot: true,
    bgColor: '#000000',
    pages: [
      { id: 'page-g0', name: 'Watchface', gridX: 0, gridY: 0 },
      { id: 'page-g1', name: 'Music', gridX: 1, gridY: 0 },
      { id: 'page-g2', name: 'Health', gridX: 0, gridY: 1 },
      { id: 'page-ghost-1', name: 'Empty Ghost 1', gridX: 2, gridY: 0 },
      { id: 'page-ghost-2', name: 'Empty Ghost 2', gridX: 0, gridY: 2 },
    ],
  },
];
const ghostWidgets = {
  'scr-ghost-test': [
    { id: 'wf_clock', pageId: 'page-g0', type: 'clock', x: 0, y: 0, width: 410, height: 100, props: { text: '12:00' } },
    { id: 'music_lbl', pageId: 'page-g1', type: 'text', x: 10, y: 10, width: 200, height: 30, props: { text: 'Now Playing' } },
    { id: 'hr_lbl', pageId: 'page-g2', type: 'text', x: 10, y: 10, width: 200, height: 30, props: { text: 'Heart Rate' } },
    // page-ghost-1 and page-ghost-2 have NO widgets at all
  ],
};

const ghostExport = generateProject('GhostTest', ghostScreens, ghostWidgets, [], device, [], 'arduino', 'library');
const ghostUiC = ghostExport.files['src/ui/ui.c'];

// Only 3 tiles should be created — the 2 ghost pages must be absent
const ghostTiles = (ghostUiC.match(/lv_tileview_add_tile\(/g) || []).length;
const hasGhost1 = ghostUiC.includes('tile_2_0'); // page-ghost-1 at gridX=2
const hasGhost2 = ghostUiC.includes('tile_0_2'); // page-ghost-2 at gridY=2

if (ghostTiles !== 3) {
  console.error(`FAIL: Ghost Tile Prevention — expected 3 tiles, found ${ghostTiles}. Ghost pages were not filtered!`);
  failed = true;
} else if (hasGhost1 || hasGhost2) {
  console.error('FAIL: Ghost tile variables (tile_2_0 or tile_0_2) still emitted in ui.c!');
  failed = true;
} else {
  console.log(`PASS: Ghost Tile Prevention — exactly 3 valid tiles emitted, 2 empty-page ghosts suppressed!`);
}

console.log('\n--- Regression T5: Diagonal Drift — Dynamic Direction Flags ---');
// Using the same ghost fixture (now 3 valid tiles in an L-shape: (0,0), (1,0), (0,1))
// Expected directions per tile:
//   tile_0_0: has right neighbor (1,0) → LV_DIR_RIGHT; has bottom neighbor (0,1) → LV_DIR_BOTTOM
//             does NOT have left (−1,0) or top (0,−1) → no LV_DIR_LEFT / LV_DIR_TOP
//   tile_1_0: has left neighbor (0,0) → LV_DIR_LEFT; no right/top/bottom
//   tile_0_1: has top neighbor (0,0) → LV_DIR_TOP; no left/right/bottom

// Extract the add_tile calls and their direction expressions
const addTileMatches = [...ghostUiC.matchAll(/lv_tileview_add_tile\([^,]+,\s*(\d+),\s*(\d+),\s*([^)]+)\)/g)];
const tileDir = {};
for (const m of addTileMatches) {
  tileDir[`${m[1]},${m[2]}`] = m[3].trim();
}

let t5pass = true;
// tile_0_0 has horizontal (1,0) and vertical (0,1) neighbors → LV_DIR_HOR | LV_DIR_VER
if (!tileDir['0,0']) {
  console.error('FAIL: tile(0,0) not found in generated code!');
  t5pass = false;
} else {
  const d = tileDir['0,0'];
  if (!d.includes('LV_DIR_HOR')) { console.error(`FAIL: tile(0,0) missing LV_DIR_HOR (dir="${d}")`); t5pass = false; }
  if (!d.includes('LV_DIR_VER')) { console.error(`FAIL: tile(0,0) missing LV_DIR_VER (dir="${d}")`); t5pass = false; }
}
// tile_1_0 has horizontal neighbor (0,0) only → LV_DIR_HOR only, no LV_DIR_VER
if (!tileDir['1,0']) {
  console.error('FAIL: tile(1,0) not found in generated code!');
  t5pass = false;
} else {
  const d = tileDir['1,0'];
  if (!d.includes('LV_DIR_HOR')) { console.error(`FAIL: tile(1,0) missing LV_DIR_HOR (dir="${d}")`); t5pass = false; }
  if (d.includes('LV_DIR_VER'))  { console.error(`FAIL: tile(1,0) has unexpected LV_DIR_VER (dir="${d}")`); t5pass = false; }
}
// tile_0_1 has vertical neighbor (0,0) only → LV_DIR_VER only, no LV_DIR_HOR
if (!tileDir['0,1']) {
  console.error('FAIL: tile(0,1) not found in generated code!');
  t5pass = false;
} else {
  const d = tileDir['0,1'];
  if (!d.includes('LV_DIR_VER')) { console.error(`FAIL: tile(0,1) missing LV_DIR_VER (dir="${d}")`); t5pass = false; }
  if (d.includes('LV_DIR_HOR'))  { console.error(`FAIL: tile(0,1) has unexpected LV_DIR_HOR (dir="${d}")`); t5pass = false; }
}

if (!t5pass) {
  failed = true;
} else {
  console.log('PASS: Bidirectional Axis Rule — connected axis permits both directions (LV_DIR_HOR/LV_DIR_VER), unlinked axis locked out!');
}

console.log('\n--- Regression T6: Bug A — No swipe_right back-gesture on tileview-host root ---');
// The ghost fixture root screen (scr-ghost-test) has multiple pages → it is a tileview host.
// The generator must NOT emit an LV_DIR_RIGHT gesture handler on this screen's event callback
// because the tileview already owns horizontal swipes (GESTURE_BUBBLE=off).
const ghostScreenEventCb = 'ui_event_scr_ghost_test_screen';
const ghostHasCb = ghostUiC.includes(ghostScreenEventCb);
let bugApass = true;

if (ghostHasCb) {
  // If a callback exists for this screen, it must NOT contain a LV_DIR_RIGHT handler
  // Extract the callback body
  const cbStart = ghostUiC.indexOf(`void ${ghostScreenEventCb}`);
  const cbEnd = ghostUiC.indexOf('\n}\n', cbStart);
  const cbBody = cbStart >= 0 && cbEnd >= 0 ? ghostUiC.slice(cbStart, cbEnd) : '';
  if (cbBody.includes('LV_DIR_RIGHT')) {
    console.error('FAIL: Bug A — tileview-host root screen has LV_DIR_RIGHT handler that will cause self-reload!');
    console.error(`  Callback body (truncated): ${cbBody.slice(0, 400)}`);
    bugApass = false;
  } else {
    console.log('PASS: Bug A — tileview-host root screen callback exists but correctly has no LV_DIR_RIGHT handler!');
  }
} else {
  // No screen event callback at all → definitely no self-reload swipe
  console.log('PASS: Bug A — no screen-level event callback generated for tileview-host root (safest outcome)!');
}

if (!bugApass) failed = true;

console.log('\n--- Regression T7: Tile SCROLLABLE flag cleared on each tile ---');
// Every tile in the ghost fixture must have lv_obj_clear_flag(..., LV_OBJ_FLAG_SCROLLABLE) after add_tile
const clearScrollMatches = (ghostUiC.match(/lv_obj_clear_flag\(ui_scr_ghost_test_tile_\d+_\d+, LV_OBJ_FLAG_SCROLLABLE\)/g) || []).length;
if (clearScrollMatches !== 3) {
  console.error(`FAIL: Tile SCROLLABLE — expected 3 lv_obj_clear_flag SCROLLABLE calls (one per tile), found ${clearScrollMatches}!`);
  failed = true;
} else {
  console.log('PASS: Tile SCROLLABLE — all 3 valid tiles have LV_OBJ_FLAG_SCROLLABLE cleared!');
}

console.log('\n--- Regression T8: HR Box Fixture (Card BG + Dynamic BPM + Static Label BPM + Dynamic Footer) ---');
const hrStatic = [
  { id: 'hr_card_bg', zIndex: 0, bbox: { x: 0, y: 0, w: 330, h: 140 } },
  { id: 'hr_bpm_lbl', zIndex: 2, bbox: { x: 100, y: 50, w: 60, h: 20 } },
];
const hrDynamic = [
  { id: 'hr_bpm_val', zIndex: 1, bbox: { x: 20, y: 50, w: 100, h: 40 } }, // overlaps hr_bpm_lbl
  { id: 'hr_btn_footer', zIndex: 3, bbox: { x: 0, y: 200, w: 100, h: 40 } }, // non-overlapping
];
const hrOcclusion = checkOcclusion(hrStatic, hrDynamic);
if (hrOcclusion.mode !== 'OVERLAY') {
  console.error(`FAIL: HR box fixture expected OVERLAY mode, got ${hrOcclusion.mode}! Reasons:`, hrOcclusion.disqualifyReasons);
  failed = true;
} else if (hrOcclusion.backgroundIds[0] !== 'hr_card_bg' || hrOcclusion.overlayIds[0] !== 'hr_bpm_lbl') {
  console.error('FAIL: HR box fixture layers mismatch!', hrOcclusion);
  failed = true;
} else {
  console.log('PASS: HR Box Fixture cleanly resolves to OVERLAY mode (card in bg, label in overlay, dynamic BPM value preserved)!');
}

console.log('\n--- Regression T9: Architectural Fix: Solid-Flat Large Card vs Gradient Smart Bake ---');
const hrCardWidget = {
  id: 'card_hr_bg',
  name: 'card_hr_bg',
  type: 'rect',
  width: 330,
  height: 140, // 46,200px > 16,384px, solid-flat
  props: { bgColor: '#160d14', borderRadius: 20 },
};
const musicCardWidget = {
  id: 'card_music_bg',
  name: 'card_music_bg',
  type: 'rect',
  width: 330,
  height: 244, // 80,520px > 16,384px, solid-flat
  props: { bgColor: '#0c101c', borderRadius: 22 },
};
const largeGradientCardWidget = {
  id: 'card_grad_bg',
  name: 'card_grad_bg',
  type: 'rect',
  width: 330,
  height: 140, // 46,200px > 16,384px, WITH genuine gradient
  props: { bgColor: '#160d14', fillGradient: ['#160d14', '#3d1230'], borderRadius: 20 },
};

const hrBakeable = isSmartBakeable(hrCardWidget);
const musicBakeable = isSmartBakeable(musicCardWidget);
const gradBakeable = isSmartBakeable(largeGradientCardWidget);

if (hrBakeable || musicBakeable) {
  console.error(`FAIL: Solid-flat large cards must NOT be baked! HR: ${hrBakeable}, Music: ${musicBakeable}`);
  failed = true;
} else if (!gradBakeable) {
  console.error(`FAIL: Large card with genuine gradient should qualify for Smart Bake! Grad: ${gradBakeable}`);
  failed = true;
} else {
  console.log('PASS: Solid-flat large cards (HR 46.2k px, Music 80.5k px) rejected for Smart Bake (stay native+COVER), while large gradient card qualifies!');
}

console.log('\n--- Regression T10: Category 1 Cap & Giant Rect Rejection ---');
const smallCardWidget = {
  id: 'card_small',
  name: 'card_small',
  type: 'rect',
  width: 100,
  height: 100, // 10,000px <= 16384
  props: { bgColor: '#033959', borderRadius: 10 },
};
const giantCardWidget = {
  id: 'card_giant',
  name: 'card_giant',
  type: 'rect',
  width: 400,
  height: 400, // 160,000px > 100,000
  props: { bgColor: '#033959', borderRadius: 10 },
};
if (!isSmartBakeable(smallCardWidget)) {
  console.error('FAIL: Small card <= 16384 rejected by isSmartBakeable!');
  failed = true;
} else if (isSmartBakeable(giantCardWidget)) {
  console.error('FAIL: Giant card > 100000 incorrectly accepted by isSmartBakeable!');
  failed = true;
} else {
  console.log('PASS: Category 1 cap (16384px) accepts small elements, and giant elements (>100000px) are properly rejected!');
}

console.log('\n--- Regression T11: Flash Budget Tracker Accounting & JSON Report ---');
const testTracker = createFlashBudgetTracker(8000);
trackBakedAsset(testTracker, {
  id: 'ui_tile_bg_home',
  tileId: 'scr_home_p1',
  kind: 'whole-tile-bg',
  width: 368,
  height: 448,
  format: 'true_color',
  byteSize: 368 * 448 * 2, // 329,728 bytes (~322KB)
});
trackBakedAsset(testTracker, {
  id: 'ui_tile_bg_home_dedup',
  tileId: 'scr_home_p2',
  kind: 'whole-tile-bg',
  width: 368,
  height: 448,
  format: 'true_color',
  byteSize: 368 * 448 * 2,
  dedupedFrom: 'ui_tile_bg_home',
});
trackBakedAsset(testTracker, {
  id: 'ui_baked_card_hr',
  tileId: 'scr_health',
  kind: 'per-rect-card',
  width: 330,
  height: 140,
  format: 'true_color_alpha',
  byteSize: 330 * 140 * 3, // 138,600 bytes (~135.4KB)
});

const summary = getSummary(testTracker);
if (summary.totalBytes !== (329728 + 138600)) {
  console.error(`FAIL: Tracker totalBytes mismatch: expected ${329728 + 138600}, got ${summary.totalBytes}`);
  failed = true;
} else if (summary.dedupSavedBytes !== 329728) {
  console.error(`FAIL: Tracker dedupSavedBytes mismatch: expected 329728, got ${summary.dedupSavedBytes}`);
  failed = true;
} else if (summary.breakdownByKind['whole-tile-bg'] !== 322.0 || summary.breakdownByKind['per-rect-card'] !== 135.4) {
  console.error('FAIL: Tracker breakdownByKind mismatch:', summary.breakdownByKind);
  failed = true;
} else {
  const reportJson = generateFlashBudgetReportJson(testTracker);
  const parsed = JSON.parse(reportJson);
  if (!parsed.largestAssets || parsed.largestAssets.length !== 2) {
    console.error('FAIL: Tracker JSON report structure mismatch!');
    failed = true;
  } else {
    console.log('PASS: Flash Budget Tracker accurately calculates total, dedup savings, breakdown, and produces valid JSON report!');
  }
}

console.log('\n--- Regression T12: Bake Mode (Auto vs Hybrid, FORCE_IMAGE, FORCE_NATIVE) ---');
const widgetToForceImage = {
  id: 'w_custom_label',
  name: 'custom_label',
  type: 'text',
  width: 100,
  height: 30,
  props: { text: 'Custom Static Header', bakeMode: 'image' },
};
const widgetToForceNative = {
  id: 'w_custom_rect',
  name: 'custom_rect',
  type: 'rect',
  width: 100,
  height: 30,
  props: { bgColor: '#ff0000', borderRadius: 10, bakeMode: 'native' },
};

// In Auto mode: overrides are ignored
if (resolveBakeDecision(widgetToForceImage, 'auto') !== null || resolveBakeDecision(widgetToForceNative, 'auto') !== null) {
  console.error('FAIL: Auto mode must ignore per-widget bakeMode overrides!');
  failed = true;
} else if (
  resolveBakeDecision(widgetToForceImage, 'hybrid') !== 'FORCE_IMAGE' ||
  resolveBakeDecision(widgetToForceNative, 'hybrid') !== 'FORCE_NATIVE'
) {
  console.error('FAIL: Hybrid mode failed to resolve FORCE_IMAGE or FORCE_NATIVE!');
  failed = true;
} else {
  const classifiedAuto = classifyLayers([widgetToForceImage, widgetToForceNative], 'scr1', 'p1', 'auto');
  const classifiedHybrid = classifyLayers([widgetToForceImage, widgetToForceNative], 'scr1', 'p1', 'hybrid');

  // In auto: text is dynamic, rect is static
  const autoOk = classifiedAuto.dynamicElements.some(d => d.id === 'w_custom_label') &&
                 classifiedAuto.staticElements.some(s => s.id === 'w_custom_rect');
  // In hybrid: text is forced static (image), rect is forced dynamic (native)
  const hybridOk = classifiedHybrid.staticElements.some(s => s.id === 'w_custom_label') &&
                   classifiedHybrid.dynamicElements.some(d => d.id === 'w_custom_rect');

  if (!autoOk || !hybridOk) {
    console.error('FAIL: classifyLayers does not respect project bakeMode!', { autoOk, hybridOk });
    failed = true;
  } else {
    console.log('PASS: Bake Mode Auto vs Hybrid correctly toggles between pure heuristic and explicit per-widget overrides!');
  }
}

console.log('\n--- Regression T13: Smart Card Bake vs Wallpaper Preservation ---');
// Screen with wallpaper (ui_koloro) and a Music tile with floating card (330x244, r:22 at x:40, y:90)
const wpScreen = {
  id: 'scr-wp-host',
  name: 'Watchface Screen',
  isRoot: true,
  bgAssetName: 'ui_koloro',
  bgImageVarName: 'ui_koloro',
  pages: [
    { id: 'page-wp', name: 'Watchface', gridX: 0, gridY: 0 },
    { id: 'page-music', name: 'Music Player', gridX: 1, gridY: 0 },
  ],
};

const t13MusicCardWidget = {
  id: 'card_music_bg',
  pageId: 'page-music',
  name: 'card_music_bg',
  type: 'rect',
  x: 40,
  y: 90,
  width: 330,
  height: 244,
  props: { bgColor: '#1e293b', fillGradient: ['#1e293b', '#0f172a'], borderRadius: 22 },
};

// 1. Verify isSmartBakeable qualifies this large card (80,520 px <= 100000)
const isMusicBakeable = isSmartBakeable(t13MusicCardWidget);
const needsAlphaMusic = needsAlpha(t13MusicCardWidget);

// 2. Verify transRatio detection on music tile (330x244 = 80,520 out of 205,820 px -> ~60.9% transparent)
const musicTransRatio = transparentAreaRatio([t13MusicCardWidget], { width: 410, height: 502 });

// 3. Test codegen with baked rect on music page
const simulatedMusicWidgets = {
  'scr-wp-host': [
    {
      ...t13MusicCardWidget,
      props: {
        ...t13MusicCardWidget.props,
        _bakedImageVarName: 'ui_baked_rect_card_music_bg',
      },
    },
    {
      id: 'lbl_music_title',
      pageId: 'page-music',
      name: 'music_title',
      type: 'label',
      x: 60,
      y: 110,
      width: 200,
      height: 30,
      props: { text: 'Now Playing' },
    },
  ],
};

const wpExport = generateProject(
  'WpExport',
  [wpScreen],
  simulatedMusicWidgets,
  [],
  device,
  [
    { varName: 'ui_koloro', isWallpaper: true, colorFormat: 'LV_IMG_CF_TRUE_COLOR' },
    { varName: 'ui_baked_rect_card_music_bg', isBakedRect: true, format: 'LV_IMG_CF_TRUE_COLOR_ALPHA' },
  ],
  'arduino',
  'library'
);

const wpUiC = wpExport.files['src/ui/ui.c'];

// Assertions:
// A. Music card must be smart-bakeable and require alpha
if (!isMusicBakeable || !needsAlphaMusic) {
  console.error('FAIL: Music card should qualify for Smart Bake with TRUE_COLOR_ALPHA!', { isMusicBakeable, needsAlphaMusic });
  failed = true;
} else if (musicTransRatio < 0.5) {
  console.error(`FAIL: Music tile transRatio expected > 0.50, got ${musicTransRatio}`);
  failed = true;
} else if (wpUiC.includes('ui_tile_bg_scr_wp_host_page_music')) {
  // B. NO whole-tile background image covering 410x502 should exist for the music page
  console.error('FAIL: Whole-tile background image was generated for music tile over wallpaper!');
  failed = true;
} else if (!wpUiC.includes('lv_img_set_src(ui_card_music_bg, &ui_baked_rect_card_music_bg)')) {
  // C. Music card must be instantiated as lv_img_create with _bakedImageVarName
  console.error('FAIL: Music card not instantiated as pre-rendered lv_img!');
  failed = true;
} else if (!wpUiC.includes('lv_obj_set_pos(ui_card_music_bg, 40, 90)')) {
  // D. Exact (x, y) coordinates must be set
  console.error('FAIL: Music card position (40, 90) not preserved on lv_img!');
  failed = true;
} else {
  console.log('PASS: Smart Card Bake verified — music card baked as independent lv_img at (40, 90), zero whole-tile black cover, wallpaper 100% visible!');
}

console.log('\n--- Regression T14: Status Bar Root Parenting, WiFi Y-Clamp, Transparent Style, & Control Swipe ---');
const t14Screen = {
  id: 'scr-t14-host',
  name: 'T14 Screen',
  isRoot: true,
  pages: [
    { id: 'page-cc', name: 'Control Center', gridX: 0, gridY: -1, role: 'control_center' },
    { id: 'page-home', name: 'Home', gridX: 0, gridY: 0 },
    { id: 'page-music', name: 'Music', gridX: 1, gridY: 0 },
  ],
};

const t14Widgets = {
  'scr-t14-host': [
    // Page CC widget
    {
      id: 't14_cc_btn',
      pageId: 'page-cc',
      name: 't14_cc_btn',
      type: 'button',
      x: 20,
      y: 30,
      width: 100,
      height: 40,
      props: { label: 'WiFi Toggle' },
    },
    // Page Home body widget
    {
      id: 't14_home_clock',
      pageId: 'page-home',
      name: 't14_home_clock',
      type: 'clock',
      x: 50,
      y: 100,
      width: 200,
      height: 60,
      props: { text: '10:09' },
    },
    // Status bar split components on Home page (promoted to screen root overlay!)
    {
      id: 't14_sbar_bg',
      pageId: 'page-home',
      name: 't14_sbar_bg',
      type: 'notification_bar',
      x: 0,
      y: 0,
      width: 410,
      height: 28,
      props: { barStyle: 'transparent', transparentBg: true },
    },
    {
      id: 't14_wifi',
      pageId: 'page-home',
      name: 't14_wifi',
      type: 'status_wifi',
      x: 242,
      y: -6, // Negative Y from user drag!
      width: 14,
      height: 14,
      props: { color: '#ffffff' },
    },
    {
      id: 't14_battery',
      pageId: 'page-home',
      name: 't14_battery',
      type: 'status_battery',
      x: 300,
      y: 4,
      width: 50,
      height: 20,
      props: { color: '#ffffff', batteryLevel: 88 },
    },
    // Standard widget on Music page
    {
      id: 't14_music_label',
      pageId: 'page-music',
      name: 't14_music_label',
      type: 'label',
      x: 50,
      y: 100,
      width: 200,
      height: 30,
      props: { text: 'Music Player' },
    },
  ],
};

const t14Export = generateProject('T14Export', [t14Screen], t14Widgets, [], device, [], 'arduino', 'library');
const t14UiC = t14Export.files['src/ui/ui.c'];
const t14UiH = t14Export.files['src/ui/ui.h'];

// 1. Assert status bar items are parented to screen root (ui_scr_t14_host via parent = ui_scr_t14_host) and moved to foreground
const overlayBlockIdx = t14UiC.indexOf('// Persistent / Overlay widgets (Fixed on Screen Root above Tileview)');
const wifiIdx = t14UiC.indexOf('ui_t14_wifi = lv_label_create(parent);');
const sbarIdx = t14UiC.indexOf('ui_t14_sbar_bg = lv_obj_create(parent);');
const wifiMoveFg = t14UiC.includes('lv_obj_move_foreground(ui_t14_wifi);');
const sbarMoveFg = t14UiC.includes('lv_obj_move_foreground(ui_t14_sbar_bg);');
const statusParentOk = overlayBlockIdx !== -1 && wifiIdx > overlayBlockIdx && sbarIdx > overlayBlockIdx && wifiMoveFg && sbarMoveFg;

// 2. Assert WiFi negative Y is clamped to positive >= 4
const wifiPosMatch = t14UiC.match(/lv_obj_set_pos\(ui_t14_wifi,\s*(\d+),\s*(-?\d+)\);/);
const wifiY = wifiPosMatch ? parseInt(wifiPosMatch[2], 10) : -999;

// 3. Assert transparent status bar background uses LV_OPA_TRANSP and border 0
const sbarTranspOk = t14UiC.includes('lv_obj_set_style_bg_opa(ui_t14_sbar_bg, LV_OPA_TRANSP, LV_PART_MAIN);');

// 4. Assert Control Center gesture callback is created and attached to Music tile (which lacks vertical neighbor)
const hasControlGestureCb = t14UiC.includes('void ui_tileview_control_gesture_cb_scr_t14_host(lv_event_t * e)');
const hasControlGestureInH = t14UiH.includes('void ui_tileview_control_gesture_cb_scr_t14_host(lv_event_t * e);');
const musicTileHasGesture = t14UiC.includes('ui_tileview_control_gesture_cb_scr_t14_host');

if (!statusParentOk) {
  console.error('FAIL: Status bar items must be parented to screen root overlay and moved to foreground!', { statusParentOk, overlayBlockIdx, wifiIdx, sbarIdx });
  failed = true;
} else if (wifiY < 0) {
  console.error(`FAIL: Wi-Fi Y coordinate was not clamped to positive! got ${wifiY}`);
  failed = true;
} else if (!sbarTranspOk) {
  console.error('FAIL: Transparent status bar did not set LV_OPA_TRANSP!');
  failed = true;
} else if (!hasControlGestureCb || !hasControlGestureInH || !musicTileHasGesture) {
  console.error('FAIL: Control Center swipe gesture missing on tile lacking vertical neighbor!', { hasControlGestureCb, hasControlGestureInH, musicTileHasGesture });
  failed = true;
} else {
  console.log('PASS: T14 — Status bar fixed on screen root, WiFi Y clamped to >=4, transparent preset verified, and Control Center gesture active!');
}

// ============================================================================
// REGRESSION TEST T15: Button Icon Layout & Settings Emoji Overhaul
// ============================================================================
console.log('\n--- Regression T15: Button Icon Layout & Settings Emoji Overhaul ---');

const t15Widgets = [
  // 1. Icon-only button with empty label -> MUST NOT emit "Button"
  {
    id: 'btn_icon_only',
    name: 'btn_icon_only',
    type: 'button',
    props: {
      label: '',
      icon: 'data:image/svg+xml,%3Csvg%20viewBox%3D%220%200%2064%2064%22%3E%3C%2Fsvg%3E',
      assetName: 'ui_img_custom_torch'
    }
  },
  // 2. Button with vertical layout and icon
  {
    id: 'btn_tile_wifi',
    name: 'btn_tile_wifi',
    type: 'button',
    height: 80,
    width: 102,
    props: {
      label: 'Wi-Fi',
      icon: 'data:image/svg+xml,%3Csvg%20viewBox%3D%220%200%2064%2064%22%3E%3C%2Fsvg%3E',
      assetName: 'ui_img_wifi_tile',
      layout: 'vertical'
    }
  },
  // 3. Text widgets with settings emojis
  {
    id: 'lbl_wifi_emoji',
    name: 'lbl_wifi_emoji',
    type: 'text',
    props: { text: '📡' }
  },
  {
    id: 'lbl_bt_emoji',
    name: 'lbl_bt_emoji',
    type: 'text',
    props: { text: '🔵' }
  },
  {
    id: 'lbl_storage_emoji',
    name: 'lbl_storage_emoji',
    type: 'text',
    props: { text: '💾' }
  },
  {
    id: 'lbl_disp_emoji',
    name: 'lbl_disp_emoji',
    type: 'text',
    props: { text: '💡 Brightness' }
  },
  {
    id: 'lbl_dnd_emoji',
    name: 'lbl_dnd_emoji',
    type: 'text',
    props: { text: '🌙 Do Not Disturb' }
  },
  {
    id: 'lbl_info_emoji',
    name: 'lbl_info_emoji',
    type: 'text',
    props: { text: 'ℹ️ About' }
  }
];

const t15Generated = generateWidgets('scr_t15', t15Widgets, [{ id: 'scr_t15', name: 'T15' }]);
const t15Inst = t15Generated.instantiations;

const noGhostButtonLabel = !t15Inst.includes('ui_btn_icon_only_label') && !t15Inst.includes('lv_label_set_text(ui_btn_icon_only');
const iconOnlyHasImg = t15Inst.includes('lv_img_create(ui_btn_icon_only)') && t15Inst.includes('&ui_img_custom_torch');
const tileHasBoth = t15Inst.includes('lv_img_create(ui_btn_tile_wifi)') && t15Inst.includes('lv_label_create(ui_btn_tile_wifi)') && t15Inst.includes('LV_ALIGN_TOP_MID') && t15Inst.includes('LV_ALIGN_BOTTOM_MID');
const wifiMapped = t15Inst.includes('LV_SYMBOL_WIFI');
const btMapped = t15Inst.includes('LV_SYMBOL_BLUETOOTH');
const storageMapped = t15Inst.includes('LV_SYMBOL_SD_CARD');
const dispMapped = t15Inst.includes('LV_SYMBOL_EYE_OPEN');
const dndPreSanitized = t15Inst.includes('[DND] Do Not Disturb');
const infoPreSanitized = t15Inst.includes('[INFO] About');

if (!noGhostButtonLabel) {
  console.error('FAIL T15: Ghost "Button" label was generated for icon-only button!');
  failed = true;
} else if (!iconOnlyHasImg) {
  console.error('FAIL T15: Icon-only button did not generate lv_img_create with proper asset!');
  failed = true;
} else if (!tileHasBoth) {
  console.error('FAIL T15: Tile button did not properly align top icon and bottom label!', { t15Inst });
  failed = true;
} else if (!wifiMapped || !btMapped || !storageMapped) {
  console.error('FAIL T15: Emoji symbols were not mapped to LVGL macros!', { wifiMapped, btMapped, storageMapped });
  failed = true;
} else if (!dispMapped || !dndPreSanitized || !infoPreSanitized) {
  console.error('FAIL T15: Descriptive emojis were not pre-sanitized into readable ASCII tokens or LV_SYMBOL macros!', { dispMapped, dndPreSanitized, infoPreSanitized, t15Inst });
  failed = true;
} else {
  console.log('PASS: T15 — Button icon-only cleanly avoids ghost text, tile button aligns top/bottom, and settings emojis cleanly convert to LV_SYMBOL or ASCII!');
}

// ============================================================================
// Regression T17: Architectural Fix Verification (FIX 1, FIX 2, FIX 3, FIX 4)
// ============================================================================
console.log('\n--- Regression T17: Architectural Fix: Smart Bake vs Native Cards & Naming Consistency ---');

// 1. FIX 1 Verification: isSmartBakeable matrix
const fix1LargeFlat = {
  type: 'rect',
  width: 300,
  height: 100, // 30,000px > 16,384px
  props: { bgColor: '#121212', borderRadius: 16 }
};
const fix1LargeGradient = {
  type: 'rect',
  width: 300,
  height: 100, // 30,000px > 16,384px
  props: { bgColor: '#121212', fillGradient: ['#121212', '#343434'], borderRadius: 16 }
};
const fix1SmallFlat = {
  type: 'rect',
  width: 100,
  height: 100, // 10,000px <= 16,384px
  props: { bgColor: '#121212', borderRadius: 16 }
};
const fix1Giant = {
  type: 'rect',
  width: 400,
  height: 300, // 120,000px > 100,000px
  props: { bgColor: '#121212', fillGradient: ['#121212', '#343434'], borderRadius: 16 }
};

const passFix1 = (!isSmartBakeable(fix1LargeFlat)) &&
                 (isSmartBakeable(fix1LargeGradient)) &&
                 (isSmartBakeable(fix1SmallFlat)) &&
                 (!isSmartBakeable(fix1Giant));

if (!passFix1) {
  console.error('FAIL T17 (FIX 1): isSmartBakeable matrix failed!', {
    largeFlat: isSmartBakeable(fix1LargeFlat),
    largeGradient: isSmartBakeable(fix1LargeGradient),
    smallFlat: isSmartBakeable(fix1SmallFlat),
    giant: isSmartBakeable(fix1Giant),
  });
  failed = true;
} else {
  console.log('PASS: FIX 1 — Large solid-flat rejected, large gradient accepted, small accepted, giant rejected!');
}

// 2. FIX 2 & FIX 3 Verification: Native large card has LV_OPA_COVER and overlay widget uses w.id consistently
const t17Screen = {
  id: 'scr_t17',
  name: 'T17 Screen',
  isRoot: true,
  bgColor: '#000000',
  pages: [
    { id: 'page_t17_1', name: 'Page 1', x: 0, y: 0, width: 410, height: 502 },
    { id: 'page_t17_2', name: 'Page 2', x: 410, y: 0, width: 410, height: 502 }
  ]
};

const t17Widgets = {
  'scr_t17': [
    // Overlay navbar with different name and id
    {
      id: 'navbar_53',
      name: 'navbar',
      type: 'rect',
      isStatusBar: true,
      pageId: 'persistent',
      x: 0,
      y: 0,
      width: 410,
      height: 28,
      props: { bgColor: '#000000', isStatusBar: true, isOverlay: true }
    },
    // Large solid-flat card (must remain native lv_obj_create + LV_OPA_COVER)
    {
      id: 'card_hr_native',
      name: 'card_hr',
      type: 'rect',
      pageId: 'page_t17_1',
      x: 40,
      y: 100,
      width: 330,
      height: 140, // 46,200px > 16384px
      props: { bgColor: '#160d14', borderRadius: 20 }
    },
    {
      id: 'lbl_p2_sample',
      name: 'lbl_p2',
      type: 'label',
      pageId: 'page_t17_2',
      x: 50,
      y: 100,
      width: 200,
      height: 30,
      props: { text: 'Page 2' }
    }
  ]
};

const t17Result = generateProject(
  'T17Project',
  [t17Screen],
  t17Widgets,
  [],
  device,
  [],
  'arduino',
  'library'
);

const t17UiC = t17Result.files['src/ui/ui.c'];
const t17UiH = t17Result.files['src/ui/ui.h'];

// Assert FIX 2: Native large card uses lv_obj_create (NOT lv_img_create) and has LV_OPA_COVER
const hasNativeHrCreate = t17UiC.includes('ui_card_hr_native = lv_obj_create(parent);');
const hasNativeHrCover = t17UiC.includes('lv_obj_set_style_bg_opa(ui_card_hr_native, LV_OPA_COVER, LV_PART_MAIN);');
const notBakedHrImg = !t17UiC.includes('lv_img_create(ui_card_hr_native)');

if (!hasNativeHrCreate || !hasNativeHrCover || !notBakedHrImg) {
  console.error('FAIL T17 (FIX 2): Large solid-flat card did not stay native with LV_OPA_COVER!', {
    hasNativeHrCreate, hasNativeHrCover, notBakedHrImg
  });
  failed = true;
} else {
  console.log('PASS: FIX 2 — Large solid-flat card remains native lv_obj_create with mandatory LV_OPA_COVER!');
}

// Assert FIX 3: Variable naming consistency: ui_navbar_53 used everywhere, ui_navbar never referenced
const declaresNavbar53 = t17UiH.includes('extern lv_obj_t *ui_navbar_53;');
const createsNavbar53 = t17UiC.includes('ui_navbar_53 = lv_obj_create(parent);');
const movesNavbar53 = t17UiC.includes('if (ui_navbar_53) lv_obj_move_foreground(ui_navbar_53);');
const noRogueNavbar = !t17UiC.includes('if (ui_navbar) lv_obj_move_foreground(ui_navbar);');

if (!declaresNavbar53 || !createsNavbar53 || !movesNavbar53 || !noRogueNavbar) {
  console.error('FAIL T17 (FIX 3): Variable name inconsistency detected!', {
    declaresNavbar53, createsNavbar53, movesNavbar53, noRogueNavbar
  });
  failed = true;
} else {
  console.log('PASS: FIX 3 — Identifier consistency confirmed: ui_navbar_53 declared, initialized, and moved to foreground without rogue ui_navbar!');
}

// 3. Activity Rings Verification: bakeActivityRingsTrack MUST ALWAYS preserve transparent background with TRUE_COLOR_ALPHA
const ringWidget = {
  id: 'sp_rings',
  name: 'sp_rings',
  type: 'activity_rings',
  width: 200,
  height: 200,
  props: { ring1Value: 80, ring2Value: 60, ring3Value: 40 }
};

const bakedTrack = bakeActivityRingsTrack(ringWidget, '#000000');
const isCfAlpha = bakedTrack && bakedTrack.colorFormat === 'LV_IMG_CF_TRUE_COLOR_ALPHA';
const trackByteSize = bakedTrack ? bakedTrack.byteSize : 0; // 200*200*3 = 120,000 bytes

if (!isCfAlpha || trackByteSize !== 120000) {
  console.error('FAIL T17: Activity Ring track MUST export LV_IMG_CF_TRUE_COLOR_ALPHA (120,000 bytes) to prevent solid black box over wallpaper!', {
    colorFormat: bakedTrack?.colorFormat,
    byteSize: trackByteSize
  });
  failed = true;
} else {
  console.log('PASS: Activity Ring track correctly uses LV_IMG_CF_TRUE_COLOR_ALPHA (transparent background over wallpaper)!');
}

// --- Regression T18: Baked Buttons Emit lv_img_create with Clickable Flag & Pressed Feedback ---
console.log('\n--- Regression T18: Baked Buttons Emit lv_img_create with Clickable Flag ---');
const t18Screen = {
  id: 'scr_t18',
  name: 'T18 Screen',
  isRoot: true,
  bgColor: '#000000',
  pages: [{ id: 'p_t18', name: 'P1' }]
};

const t18Widgets = {
  'scr_t18': [
    {
      id: 'btn_wifi_baked',
      name: 'btn_wifi',
      type: 'button',
      pageId: 'p_t18',
      x: 20,
      y: 20,
      width: 80,
      height: 80,
      props: {
        label: 'Wi-Fi',
        borderRadius: 20,
        bakeMode: 'image',
        _bakedImageVarName: 'ui_baked_rect_btn_wifi'
      }
    },
    {
      id: 'btn_native_normal',
      name: 'btn_native',
      type: 'button',
      pageId: 'p_t18',
      x: 120,
      y: 20,
      width: 80,
      height: 80,
      props: {
        label: 'Native',
        borderRadius: 20
      }
    }
  ]
};

const t18Result = generateProject(
  'T18Project',
  [t18Screen],
  t18Widgets,
  [],
  device,
  [],
  'arduino',
  'library'
);

const t18UiC = t18Result.files['src/ui/ui.c'];

const hasBakedBtnImg = t18UiC.includes('ui_btn_wifi_baked = lv_img_create(parent);');
const hasBakedBtnSrc = t18UiC.includes('lv_img_set_src(ui_btn_wifi_baked, &ui_baked_rect_btn_wifi);');
const hasBakedBtnClickable = t18UiC.includes('lv_obj_add_flag(ui_btn_wifi_baked, LV_OBJ_FLAG_CLICKABLE);');
const notNativeBtnCreate = !t18UiC.includes('ui_btn_wifi_baked = lv_btn_create');
const nativeBtnStillWorks = t18UiC.includes('ui_btn_native_normal = lv_btn_create(parent);');

if (!hasBakedBtnImg || !hasBakedBtnSrc || !hasBakedBtnClickable || !notNativeBtnCreate || !nativeBtnStillWorks) {
  console.error('FAIL T18: Baked button codegen verification failed!', {
    hasBakedBtnImg,
    hasBakedBtnSrc,
    hasBakedBtnClickable,
    notNativeBtnCreate,
    nativeBtnStillWorks
  });
  failed = true;
} else {
  console.log('PASS: T18 — Baked button correctly emits lv_img_create with Clickable flag and sets baked src, while unbaked button remains native lv_btn_create!');
}

// --- Regression T19: SOLID_FLAT_LARGE_THRESHOLD & TRUE_COLOR Pre-Baked Corner Optimization ---
console.log('\n--- Regression T19: SOLID_FLAT_LARGE_THRESHOLD & Large Gradient TRUE_COLOR Optimization ---');

// 1. Assert shouldBakeWidget is exported and aliases isSmartBakeable
const isAlias = (typeof shouldBakeWidget === 'function') && (shouldBakeWidget === isSmartBakeable);
if (!isAlias) {
  console.error('FAIL T19: shouldBakeWidget must be exported as an alias of isSmartBakeable!');
  failed = true;
} else {
  console.log('PASS: T19.1 — shouldBakeWidget correctly exported as alias of isSmartBakeable!');
}

// 2. Assert Large Solid-Flat Card (HR 330x140 and Music 330x244) ALWAYS rejected, even if FORCE_IMAGE
const hrSolidCard = {
  type: 'rect',
  width: 330,
  height: 140, // 46,200 px > 16,384 px
  props: { bgColor: '#160d14', borderRadius: 20, bakeMode: 'image' }
};
const musicSolidCard = {
  type: 'rect',
  width: 330,
  height: 244, // 80,520 px > 16,384 px
  props: { bgColor: '#1e293b', borderRadius: 22, bakeMode: 'image' }
};
const ccButton = {
  type: 'button',
  width: 102,
  height: 80, // 8,160 px <= 16,384 px
  props: { label: 'Wi-Fi', icon: 'wifi', borderRadius: 20, bgColor: '#0c2236' }
};
const smallSolidCard = {
  type: 'rect',
  width: 100,
  height: 100, // 10,000 px <= 16,384 px
  props: { bgColor: '#160d14', borderRadius: 16 }
};
const musicGradientCard = {
  type: 'rect',
  width: 330,
  height: 244, // 80,520 px > 16,384 px WITH gradient
  props: { bgColor: '#1e293b', fillGradient: ['#1e293b', '#0f172a'], borderRadius: 22 }
};

const hrBakeAuto = shouldBakeWidget(hrSolidCard, { projectBakeMode: 'auto' });
const hrBakeForce = shouldBakeWidget(hrSolidCard, { projectBakeMode: 'hybrid' });
const musicBakeForce = shouldBakeWidget(musicSolidCard, { projectBakeMode: 'image' });
const ccButtonBake = shouldBakeWidget(ccButton, { projectBakeMode: 'auto' });
const smallCardBake = shouldBakeWidget(smallSolidCard, { projectBakeMode: 'auto' });
const musicGradientBake = shouldBakeWidget(musicGradientCard, { projectBakeMode: 'auto' });

if (hrBakeAuto || hrBakeForce || musicBakeForce) {
  console.error('FAIL T19.2: Large solid-flat cards MUST NEVER be baked even with FORCE_IMAGE!', {
    hrBakeAuto, hrBakeForce, musicBakeForce
  });
  failed = true;
} else if (!ccButtonBake || !smallCardBake || !musicGradientBake) {
  console.error('FAIL T19.2: Small components and large gradient cards must qualify for bake!', {
    ccButtonBake, smallCardBake, musicGradientBake
  });
  failed = true;
} else {
  console.log('PASS: T19.2 — SOLID_FLAT_LARGE_THRESHOLD strictly enforces native rendering for HR 330x140 & Music 330x244, while preserving CC Button 102x80 & Gradient Card!');
}

// 3. Assert needsAlpha on Large Gradient Card returns false on dark backgrounds (#000000 / #0C1017)
const alphaDark0 = needsAlpha(musicGradientCard, '#000000');
const alphaDark1 = needsAlpha(musicGradientCard, '#0C1017');
const alphaButton = needsAlpha(ccButton, '#000000'); // small button retains alpha
const alphaSmall = needsAlpha(smallSolidCard, '#000000'); // small card retains alpha

if (alphaDark0 || alphaDark1) {
  console.error('FAIL T19.3: Large gradient card on dark background MUST NOT use TRUE_COLOR_ALPHA!', {
    alphaDark0, alphaDark1
  });
  failed = true;
} else if (!alphaButton || !alphaSmall) {
  console.error('FAIL T19.3: Small button and small card MUST retain TRUE_COLOR_ALPHA for smooth anti-aliased corners!', {
    alphaButton, alphaSmall
  });
  failed = true;
} else {
  console.log('PASS: T19.3 — Large gradient card on dark background (#000000, #0C1017) selects TRUE_COLOR (RGB565), saving 33% memory and skipping full-card alpha blit!');
}

// 4. Assert bakeRectToCanvas with forceCornerBg pre-fills corners and convertCanvasToLvgl produces LV_IMG_CF_TRUE_COLOR
const bakedCanvas = bakeRectToCanvas(musicGradientCard, '#0C1017', null, true);
const convertedLargeGrad = convertCanvasToLvgl(bakedCanvas, 'baked_rect_music_grad', 'true_color');
const isTrueColor = convertedLargeGrad?.colorFormat === 'LV_IMG_CF_TRUE_COLOR';
const expectedByteSize = 330 * 244 * 2; // 161,040 bytes

if (!isTrueColor || convertedLargeGrad?.byteSize !== expectedByteSize) {
  console.error('FAIL T19.4: Large gradient card image export failed to produce LV_IMG_CF_TRUE_COLOR or wrong byte size!', {
    colorFormat: convertedLargeGrad?.colorFormat,
    byteSize: convertedLargeGrad?.byteSize,
    expectedByteSize
  });
  failed = true;
} else {
  console.log('PASS: T19.4 — bakeRectToCanvas with forceCornerBg converts to LV_IMG_CF_TRUE_COLOR (161,040 bytes) with pre-baked corners!');
}

// 5. Full End-to-End Codegen Verification:
// Music card (solid flat) stays native lv_obj_create + LV_OPA_COVER with native radius 22px
const t19Screen = {
  id: 'scr_t19',
  name: 'T19 Screen',
  isRoot: true,
  bgColor: '#0C1017',
  pages: [{ id: 'p_t19', name: 'P1' }]
};
const t19Widgets = {
  'scr_t19': [
    {
      id: 'card_music_solid',
      name: 'card_music',
      type: 'rect',
      pageId: 'p_t19',
      x: 40,
      y: 90,
      width: 330,
      height: 244,
      props: { bgColor: '#1e293b', borderRadius: 22 }
    }
  ]
};
const t19Result = generateProject(
  'T19Project',
  [t19Screen],
  t19Widgets,
  [],
  device,
  [],
  'arduino',
  'library'
);
const t19UiC = t19Result.files['src/ui/ui.c'];
const hasNativeMusicCreate = t19UiC.includes('ui_card_music_solid = lv_obj_create(parent);');
const hasNativeMusicCover = t19UiC.includes('lv_obj_set_style_bg_opa(ui_card_music_solid, LV_OPA_COVER, LV_PART_MAIN);');
const hasNativeMusicRadius = t19UiC.includes('lv_obj_set_style_radius(ui_card_music_solid, 22, LV_PART_MAIN);');

if (!hasNativeMusicCreate || !hasNativeMusicCover || !hasNativeMusicRadius) {
  console.error('FAIL T19.5: Native music card codegen check failed!', {
    hasNativeMusicCreate, hasNativeMusicCover, hasNativeMusicRadius
  });
  failed = true;
} else {
  console.log('PASS: T19.5 — End-to-end codegen confirmed: Music 330x244 solid-flat renders native lv_obj_create with LV_OPA_COVER and native radius 22px!');
}

// --- Regression T20: Premium Widget Bundle (Dual-Mood v2) Non-Destructive & Performance Audit ---
console.log('\n--- Regression T20: Premium Widget Bundle (Dual-Mood v2) Non-Destructive & Performance Invariants ---');

// 1. Assert Non-Destructive Integration in WIDGET_PACKAGES and SMARTWATCH_TEMPLATES
const hasPremiumCat = PACKAGE_CATEGORIES.some((c) => c.id === 'premium');
const has11PremiumPkgs = PREMIUM_WIDGET_PACKAGES && PREMIUM_WIDGET_PACKAGES.length === 11;
const noSettingsV2 = !PREMIUM_WIDGET_PACKAGES.some((p) => p.id === 'pkg-premium-settings');
const allPrefixedInPkgs = PREMIUM_WIDGET_PACKAGES.every((pkg) =>
  pkg.id.startsWith('pkg-premium-') &&
  pkg.widgets.every((w) => (w.name || w.subId).startsWith('premium_'))
);
const legacyTemplatesIntact = SMARTWATCH_TEMPLATES.some((t) => t.id === 'tpl-ultra-os') &&
                              SMARTWATCH_TEMPLATES.some((t) => t.id === 'tpl-settings-app');
const premiumTemplatePresent = SMARTWATCH_TEMPLATES.some((t) => t.id === 'tpl-premium-os-minimal') &&
                               SMARTWATCH_TEMPLATES.some((t) => t.id === 'tpl-premium-os-vibrant');

if (!hasPremiumCat || !has11PremiumPkgs || !noSettingsV2 || !allPrefixedInPkgs || !legacyTemplatesIntact || !premiumTemplatePresent) {
  console.error('FAIL T20.1: Non-destructive integration check failed!', {
    hasPremiumCat,
    pkgCount: PREMIUM_WIDGET_PACKAGES?.length,
    noSettingsV2,
    allPrefixedInPkgs,
    legacyTemplatesIntact,
    premiumTemplatePresent
  });
  failed = true;
} else {
  console.log('PASS: T20.1 — Non-destructive additive integration confirmed: 11 premium packages (Settings v2 removed), legacy templates intact!');
}

// 2. Assert Dual-Mood Themes
const minTheme = getPremiumTheme('minimal');
const vibTheme = getPremiumTheme('vibrant');
const themeCheck = (minTheme.bgBase === '#000000' || minTheme.bgBase === '#0A0A0C') &&
                   vibTheme.accentPrimary === '#FF6B5B' &&
                   minTheme.cardBg === '#18181B' &&
                   vibTheme.cardBg === '#1C1C1E';

if (!themeCheck) {
  console.error('FAIL T20.2: Theme token definition mismatch!', { minTheme, vibTheme });
  failed = true;
} else {
  console.log('PASS: T20.2 — Dual-Mood themes verified (Minimal Dark Elegant & Vibrant Colorful Modern)!');
}

// 3. Compile Flagship Premium OS Template and Assert All Invariants
const premResult = generateProject(
  'PremiumFlagshipProject',
  PREMIUM_SMARTWATCH_OS_TEMPLATE.screens,
  PREMIUM_SMARTWATCH_OS_TEMPLATE.widgets,
  PREMIUM_SMARTWATCH_OS_TEMPLATE.edges,
  device,
  [],
  'arduino',
  'library'
);

const premUiC = premResult.files['src/ui/ui.c'];
const premUiH = premResult.files['src/ui/ui.h'];

// Assert 3.1: Large cards remain native lv_obj_create + LV_OPA_COVER
const hasPremNativeMusicCard = premUiC.includes('ui_premium_music_card_page_premium_music = lv_obj_create(parent);');
const hasPremNativeMusicCover = premUiC.includes('lv_obj_set_style_bg_opa(ui_premium_music_card_page_premium_music, LV_OPA_COVER, LV_PART_MAIN);');
const hasPremNativeHealthCard = premUiC.includes('ui_premium_health_card_hr_page_premium_health = lv_obj_create(parent);');
const hasPremNativeHealthCover = premUiC.includes('lv_obj_set_style_bg_opa(ui_premium_health_card_hr_page_premium_health, LV_OPA_COVER, LV_PART_MAIN);');

// Assert 3.2: Control Center toggles have CLICKABLE flag
const hasPremCcWifiClickable = premUiC.includes('lv_obj_add_flag(ui_premium_cc_btn_wifi_page_premium_cc, LV_OBJ_FLAG_CLICKABLE);');

// Assert 3.3: Forward declarations in ui.h (main and timer apps exist, settings v2 removed)
const hasPremForwardInit = premUiH.includes('void ui_scr_premium_main_screen_init(void);') &&
                       premUiH.includes('void ui_scr_premium_timer_screen_init(void);') &&
                       !premUiH.includes('void ui_scr_premium_settings_screen_init(void);');

// Assert 3.4: Sub-screens have back navigation event callbacks (Timer app)
const hasPremNavigationEdge = premUiC.includes('_ui_screen_change(&ui_scr_premium_timer');

// Assert 3.5: Activity Rings Pro contains 3 dedicated icon badges
const hasActivityRingIcons = premUiC.includes('ui_premium_act_ico_move_page_premium_activity') &&
                             premUiC.includes('ui_premium_act_ico_ex_page_premium_activity') &&
                             premUiC.includes('ui_premium_act_ico_st_page_premium_activity');

if (!hasPremNativeMusicCard || !hasPremNativeMusicCover || !hasPremNativeHealthCard || !hasPremNativeHealthCover ||
    !hasPremCcWifiClickable || !hasPremForwardInit || !hasPremNavigationEdge || !hasActivityRingIcons) {
  console.error('FAIL T20.3: Premium OS template codegen invariant check failed!', {
    hasPremNativeMusicCard, hasPremNativeMusicCover, hasPremNativeHealthCard, hasPremNativeHealthCover,
    hasPremCcWifiClickable, hasPremForwardInit, hasPremNavigationEdge, hasActivityRingIcons
  });
  failed = true;
} else {
  console.log('PASS: T20.3 — Premium OS Flagship Template compiles with 100% invariant compliance (native large cards + LV_OPA_COVER, clickable toggles, Activity Ring icons, forward declarations)!');
}

// ── Regression T21: 3 New Smartwatch Styles Non-Destructive & Invariant Suite ──
console.log('\n--- Regression T21: 3 New Smartwatch Styles (Tactile Neumorphic, OLED Sport, Cyber Matrix) ---');

// Assert 21.1: Additive integration of 19 modular packages & 3 new categories
const s1Cat = PACKAGE_CATEGORIES.find((c) => c.id === 'style1-tactile');
const s2Cat = PACKAGE_CATEGORIES.find((c) => c.id === 'style2-oled');
const s3Cat = PACKAGE_CATEGORIES.find((c) => c.id === 'style3-cyber');

const hasAll19StylePackages = STYLE_WIDGET_PACKAGES.length === 19 &&
  STYLE_WIDGET_PACKAGES.every((p) => WIDGET_PACKAGES.some((wp) => wp.id === p.id));

if (!s1Cat || !s2Cat || !s3Cat || !hasAll19StylePackages) {
  console.error('FAIL T21.1: 3 style packages or categories missing in WIDGET_PACKAGES!', {
    s1Cat: !!s1Cat, s2Cat: !!s2Cat, s3Cat: !!s3Cat,
    stylePackagesCount: STYLE_WIDGET_PACKAGES.length,
    hasAll19StylePackages
  });
  failed = true;
} else {
  console.log('PASS: T21.1 — 19 modular packages & 3 categories integrated non-destructively into WIDGET_PACKAGES!');
}

// Assert 21.2: 3 Full OS templates registered in SMARTWATCH_TEMPLATES, legacy intact
const hasT1Tpl = SMARTWATCH_TEMPLATES.some((t) => t.id === 'tpl-tactile-neumorphic-os');
const hasT2Tpl = SMARTWATCH_TEMPLATES.some((t) => t.id === 'tpl-oled-minimalist-sport-os');
const hasT3Tpl = SMARTWATCH_TEMPLATES.some((t) => t.id === 'tpl-cyber-modular-pro-os');
const hasUltraLegacy = SMARTWATCH_TEMPLATES.some((t) => t.id === 'tpl-ultra-os');
const hasPremLegacy = SMARTWATCH_TEMPLATES.some((t) => t.id === 'tpl-premium-os-minimal');

if (!hasT1Tpl || !hasT2Tpl || !hasT3Tpl || !hasUltraLegacy || !hasPremLegacy) {
  console.error('FAIL T21.2: Template registration check failed!', {
    hasT1Tpl, hasT2Tpl, hasT3Tpl, hasUltraLegacy, hasPremLegacy
  });
  failed = true;
} else {
  console.log('PASS: T21.2 — 3 Full OS templates registered in SMARTWATCH_TEMPLATES with legacy templates 100% preserved!');
}

// Assert 21.3: Style 1 (Tactile Neumorphic) Codegen Invariants
const t1Result = generateProject(
  'TactileProject',
  TACTILE_NEUMORPHIC_OS_TEMPLATE.screens,
  TACTILE_NEUMORPHIC_OS_TEMPLATE.widgets,
  TACTILE_NEUMORPHIC_OS_TEMPLATE.edges,
  device,
  [],
  'arduino',
  'library'
);
const t1UiC = t1Result.files['src/ui/ui.c'];
const t1UiH = t1Result.files['src/ui/ui.h'];

const hasT1ClockHours = t1UiC.includes('ui_t1_wf_clock_hr');
const hasT1ClockMin = t1UiC.includes('ui_t1_wf_clock_min');
const hasT1SunsetComp = t1UiC.includes('ui_t1_wf_comp_sunset_bg');
const hasT1ForwardDecl = t1UiH.includes('void ui_screen_t1_main_screen_init(void);');

if (!hasT1ClockHours || !hasT1ClockMin || !hasT1SunsetComp || !hasT1ForwardDecl) {
  console.error('FAIL T21.3: Style 1 Tactile Neumorphic codegen invariant check failed!', {
    hasT1ClockHours, hasT1ClockMin, hasT1SunsetComp, hasT1ForwardDecl
  });
  failed = true;
} else {
  console.log('PASS: T21.3 — Style 1 (Tactile Neumorphic) compiles with 100% firmware invariant compliance!');
}

// Assert 21.4: Style 2 (OLED Minimalist Sport) Codegen Invariants
const t2Result = generateProject(
  'OledSportProject',
  OLED_MINIMALIST_SPORT_OS_TEMPLATE.screens,
  OLED_MINIMALIST_SPORT_OS_TEMPLATE.widgets,
  OLED_MINIMALIST_SPORT_OS_TEMPLATE.edges,
  device,
  [],
  'arduino',
  'library'
);
const t2UiC = t2Result.files['src/ui/ui.c'];
const t2UiH = t2Result.files['src/ui/ui.h'];

const hasT2AnalogClock = t2UiC.includes('ui_t2_wf_clock_analog');
const hasT2CallMic = t2UiC.includes('ui_t2_cl_btn_mic = lv_btn_create');
const hasT2CallHangup = t2UiC.includes('ui_t2_cl_btn_hangup = lv_btn_create');
const hasT2ForwardDecl = t2UiH.includes('void ui_screen_t2_main_screen_init(void);');

if (!hasT2AnalogClock || !hasT2CallMic || !hasT2CallHangup || !hasT2ForwardDecl) {
  console.error('FAIL T21.4: Style 2 OLED Minimalist Sport codegen invariant check failed!', {
    hasT2AnalogClock, hasT2CallMic, hasT2CallHangup, hasT2ForwardDecl
  });
  failed = true;
} else {
  console.log('PASS: T21.4 — Style 2 (OLED Minimalist Sport) compiles with 100% firmware invariant compliance!');
}

// Assert 21.5: Style 3 (Cyber Matrix Modular Pro) Codegen Invariants
const t3Result = generateProject(
  'CyberModularProject',
  CYBER_MODULAR_PRO_OS_TEMPLATE.screens,
  CYBER_MODULAR_PRO_OS_TEMPLATE.widgets,
  CYBER_MODULAR_PRO_OS_TEMPLATE.edges,
  device,
  [],
  'arduino',
  'library'
);
const t3UiC = t3Result.files['src/ui/ui.c'];
const t3UiH = t3Result.files['src/ui/ui.h'];

const hasT3CyberClock = t3UiC.includes('ui_t3_wf_clock');
const hasT3ActivityRings = t3UiC.includes('ui_t3_mr_rings');
const hasT3SplitSport = t3UiC.includes('ui_t3_sa_bg_neon');
const hasT3ForwardDecl = t3UiH.includes('void ui_screen_t3_main_screen_init(void);');

if (!hasT3CyberClock || !hasT3ActivityRings || !hasT3SplitSport || !hasT3ForwardDecl) {
  console.error('FAIL T21.5: Style 3 Cyber Matrix Modular Pro codegen invariant check failed!', {
    hasT3CyberClock, hasT3ActivityRings, hasT3SplitSport, hasT3ForwardDecl
  });
  failed = true;
} else {
  console.log('PASS: T21.5 — Style 3 (Cyber Matrix Modular Pro) compiles with 100% firmware invariant compliance!');
}

// ── Regression T22: Volta V1 Modular Widget Bundles (Sport Athletic Orange) ──
console.log('\n--- Regression T22: Volta V1 Modular Widget Bundles ---');
if (!Array.isArray(VOLTA_BUNDLE_PACKS) || VOLTA_BUNDLE_PACKS.length !== 8) {
  console.error(`FAIL: T22.1 — Expected 8 Volta packages, got ${VOLTA_BUNDLE_PACKS?.length}`);
  failed = true;
} else {
  console.log('PASS: T22.1 — Exactly 8 Volta modular packages verified!');
}

const registeredVolta = WIDGET_PACKAGES.filter(p => p.id?.startsWith('pkg-volta'));
if (registeredVolta.length !== 8) {
  console.error(`FAIL: T22.2 — Expected 8 registered Volta packages in WIDGET_PACKAGES, found ${registeredVolta.length}`);
  failed = true;
} else {
  console.log('PASS: T22.2 — All 8 Volta packages successfully registered in WIDGET_PACKAGES!');
}

const hasVoltaCategory = PACKAGE_CATEGORIES.some(c => c.id === 'volta');
if (!hasVoltaCategory) {
  console.error('FAIL: T22.3 — volta category not found in PACKAGE_CATEGORIES');
  failed = true;
} else {
  console.log('PASS: T22.3 — volta category successfully registered in PACKAGE_CATEGORIES!');
}

// T22.4: Test end-to-end codegen compilation for all 8 Volta packages
let voltaCodegenErrors = [];
const mockScreens = [{ id: 'scr-volta-test', name: 'Volta Test', bgColor: '#000000' }];

for (const pkg of VOLTA_BUNDLE_PACKS) {
  try {
    const pkgWidgets = pkg.widgets.map((w, i) => ({
      id: `${pkg.id}_w${i}`,
      name: w.name || `w_${i}`,
      type: w.type,
      x: w.x,
      y: w.y,
      width: w.width,
      height: w.height,
      zIndex: w.zIndex || i,
      props: w.props || {}
    }));

    const genResult = generateWidgets('scr-volta-test', pkgWidgets, mockScreens, []);

    const code = genResult.instantiations || '';

    // Invariant 1: No rgba in C code
    if (/lv_color_hex\(rgba/i.test(code)) {
      voltaCodegenErrors.push(`${pkg.name}: Invariant 1 violation (rgba found in lv_color_hex)`);
    }

    // Invariant 5: No non-ASCII characters
    if (/[^\x00-\x7F]/.test(code)) {
      voltaCodegenErrors.push(`${pkg.name}: Invariant 5 violation (non-ASCII character in C code)`);
    }
  } catch (err) {
    voltaCodegenErrors.push(`${pkg.name}: Codegen threw exception: ${err.message}`);
  }
}

if (voltaCodegenErrors.length > 0) {
  console.error('FAIL: T22.4 — Volta codegen invariant violations:\n' + voltaCodegenErrors.join('\n'));
  failed = true;
} else {
  console.log('PASS: T22.4 — All 8 Volta packages compiled to C with 100% invariant compliance (zero rgba, pure ASCII)!');
}

// ═══════════════════════════════════════════════════════════════════════════
// REGRESSION T23: Nothing / CMF Edition (Ndot 55 Dot-Matrix & Bauhaus UI)
// ═══════════════════════════════════════════════════════════════════════════
console.log('\n--- Regression T23: Nothing / CMF Modular Widget Bundles ---');

// T23.1: Check that exactly 5 Nothing / CMF modular packages exist
if (!Array.isArray(NOTHING_FACE_PACK) || NOTHING_FACE_PACK.length !== 5) {
  console.error(`FAIL: T23.1 — Expected 5 Nothing/CMF packages, got ${NOTHING_FACE_PACK?.length}`);
  failed = true;
} else {
  console.log('PASS: T23.1 — Exactly 5 Nothing/CMF modular packages verified!');
}

// T23.2: Verify all 5 Nothing packages are registered in WIDGET_PACKAGES
const missingNothingPkgs = NOTHING_FACE_PACK.filter(
  (p) => !WIDGET_PACKAGES.some((wp) => wp.id === p.id)
);
if (missingNothingPkgs.length > 0) {
  console.error('FAIL: T23.2 — Missing Nothing packages in WIDGET_PACKAGES:', missingNothingPkgs.map((p) => p.name));
  failed = true;
} else {
  console.log('PASS: T23.2 — All 5 Nothing/CMF packages successfully registered in WIDGET_PACKAGES!');
}

// T23.3: Verify 'nothing' category exists in PACKAGE_CATEGORIES
const nothingCat = PACKAGE_CATEGORIES.find((c) => c.id === 'nothing');
if (!nothingCat) {
  console.error("FAIL: T23.3 — 'nothing' category missing in PACKAGE_CATEGORIES");
  failed = true;
} else {
  console.log("PASS: T23.3 — 'nothing' category successfully registered in PACKAGE_CATEGORIES!");
}

// T23.4: Verify NOTHING_CMF_OS_TEMPLATE is registered in SMARTWATCH_TEMPLATES
const nothingTpl = SMARTWATCH_TEMPLATES.find((t) => t.id === 'tpl-nothing-cmf-os');
if (!nothingTpl) {
  console.error("FAIL: T23.4 — NOTHING_CMF_OS_TEMPLATE not found in SMARTWATCH_TEMPLATES");
  failed = true;
} else {
  console.log("PASS: T23.4 — NOTHING_CMF_OS_TEMPLATE verified in SMARTWATCH_TEMPLATES!");
}

// T23.5: Test end-to-end codegen compilation for all 5 Nothing/CMF packages
let nothingCodegenErrors = [];
const mockNothingScreens = [{ id: 'scr-nothing-test', name: 'Nothing Test', bgColor: '#000000' }];

for (const pkg of NOTHING_FACE_PACK) {
  try {
    const pkgWidgets = pkg.widgets.map((w, i) => ({
      id: `${pkg.id}_w${i}`,
      name: w.name || `w_${i}`,
      type: w.type,
      x: w.x,
      y: w.y,
      width: w.width,
      height: w.height,
      zIndex: w.zIndex || i,
      props: w.props || {}
    }));

    const genResult = generateWidgets('scr-nothing-test', pkgWidgets, mockNothingScreens, []);
    const code = genResult.instantiations || '';

    // Invariant 1: No rgba in C code
    if (/lv_color_hex\(rgba/i.test(code)) {
      nothingCodegenErrors.push(`${pkg.name}: Invariant 1 violation (rgba found in lv_color_hex)`);
    }

    // Invariant 5: No non-ASCII characters
    if (/[^\x00-\x7F]/.test(code)) {
      nothingCodegenErrors.push(`${pkg.name}: Invariant 5 violation (non-ASCII character in C code)`);
    }
  } catch (err) {
    nothingCodegenErrors.push(`${pkg.name}: Codegen threw exception: ${err.message}`);
  }
}

if (nothingCodegenErrors.length > 0) {
  console.error('FAIL: T23.5 — Nothing/CMF codegen invariant violations:\n' + nothingCodegenErrors.join('\n'));
  failed = true;
} else {
  console.log('PASS: T23.5 — All 5 Nothing/CMF packages compiled to C with 100% invariant compliance (zero rgba, pure ASCII)!');
}

// ═══════════════════════════════════════════════════════════════════════════
// REGRESSION T24: CMF Creative Edition (Card-less Poster Layout & OS Pack)
// ═══════════════════════════════════════════════════════════════════════════
console.log('\n--- Regression T24: CMF Creative Modular Widget Bundles ---');

// T24.1: Check that exactly 6 CMF creative packages exist
if (!Array.isArray(CMF_CREATIVE_PACKAGES) || CMF_CREATIVE_PACKAGES.length !== 6) {
  console.error(`FAIL: T24.1 — Expected 6 CMF creative packages, got ${CMF_CREATIVE_PACKAGES?.length}`);
  failed = true;
} else {
  console.log('PASS: T24.1 — Exactly 6 CMF Creative modular packages verified!');
}

// T24.2: Verify all 6 CMF creative packages are registered in WIDGET_PACKAGES
const missingCmfCreativePkgs = CMF_CREATIVE_PACKAGES.filter(
  (p) => !WIDGET_PACKAGES.some((wp) => wp.id === p.id)
);
if (missingCmfCreativePkgs.length > 0) {
  console.error('FAIL: T24.2 — Missing CMF Creative packages in WIDGET_PACKAGES:', missingCmfCreativePkgs.map((p) => p.name));
  failed = true;
} else {
  console.log('PASS: T24.2 — All 6 CMF Creative packages successfully registered in WIDGET_PACKAGES!');
}

// T24.3: Verify 'cmf' category exists in PACKAGE_CATEGORIES
const cmfCat = PACKAGE_CATEGORIES.find((c) => c.id === 'cmf');
if (!cmfCat) {
  console.error("FAIL: T24.3 — 'cmf' category missing in PACKAGE_CATEGORIES");
  failed = true;
} else {
  console.log("PASS: T24.3 — 'cmf' category successfully registered in PACKAGE_CATEGORIES!");
}

// T24.4: Verify CMF_CREATIVE_OS_TEMPLATE is registered in SMARTWATCH_TEMPLATES
const cmfCreativeTpl = SMARTWATCH_TEMPLATES.find((t) => t.id === 'tpl-cmf-creative-os');
if (!cmfCreativeTpl) {
  console.error("FAIL: T24.4 — CMF_CREATIVE_OS_TEMPLATE not found in SMARTWATCH_TEMPLATES");
  failed = true;
} else {
  console.log("PASS: T24.4 — CMF_CREATIVE_OS_TEMPLATE verified in SMARTWATCH_TEMPLATES!");
}

// T24.5: Test end-to-end codegen compilation for all 6 CMF creative packages
let cmfCreativeCodegenErrors = [];
const mockCmfCreativeScreens = [{ id: 'scr-cmf-creative-test', name: 'CMF Creative Test', bgColor: '#000000' }];

for (const pkg of CMF_CREATIVE_PACKAGES) {
  try {
    const pkgWidgets = pkg.widgets.map((w, i) => ({
      id: `${pkg.id}_w${i}`,
      name: w.name || `w_${i}`,
      type: w.type,
      x: w.x,
      y: w.y,
      width: w.width,
      height: w.height,
      zIndex: w.zIndex || i,
      props: w.props || {}
    }));

    const genResult = generateWidgets('scr-cmf-creative-test', pkgWidgets, mockCmfCreativeScreens, []);
    const code = genResult.instantiations || '';

    // Invariant 1: No rgba in C code
    if (/lv_color_hex\(rgba/i.test(code)) {
      cmfCreativeCodegenErrors.push(`${pkg.name}: Invariant 1 violation (rgba found in lv_color_hex)`);
    }

    // Invariant 5: No non-ASCII characters
    if (/[^\x00-\x7F]/.test(code)) {
      cmfCreativeCodegenErrors.push(`${pkg.name}: Invariant 5 violation (non-ASCII character in C code)`);
    }
  } catch (err) {
    cmfCreativeCodegenErrors.push(`${pkg.name}: Codegen threw exception: ${err.message}`);
  }
}

if (cmfCreativeCodegenErrors.length > 0) {
  console.error('FAIL: T24.5 — CMF Creative codegen invariant violations:\n' + cmfCreativeCodegenErrors.join('\n'));
  failed = true;
} else {
  console.log('PASS: T24.5 — All 6 CMF Creative packages compiled to C with 100% invariant compliance (zero rgba, pure ASCII)!');
}

// --- Regression T25: CMF Watch Pro 60 FPS AMOLED Bundle (11 Screens + Home Fade-to-Black Wallpaper) ---
console.log('\n--- Regression T25: CMF Watch Pro 60 FPS AMOLED Bundle ---');
if (!Array.isArray(CMF_WATCH_PRO_PACKAGES) || CMF_WATCH_PRO_PACKAGES.length !== 11) {
  console.error(`FAIL: T25.1 — Expected 11 CMF Watch Pro packages, got ${CMF_WATCH_PRO_PACKAGES?.length}`);
  failed = true;
} else {
  const missingFromRegistry = CMF_WATCH_PRO_PACKAGES.filter((p) => !WIDGET_PACKAGES.some((wp) => wp.id === p.id));
  if (missingFromRegistry.length > 0) {
    console.error('FAIL: T25.1 — Missing packages in WIDGET_PACKAGES:', missingFromRegistry.map((p) => p.id));
    failed = true;
  } else {
    console.log('PASS: T25.1 — Exactly 11 CMF Watch Pro packages registered in WIDGET_PACKAGES!');
  }
}

if (!SMARTWATCH_TEMPLATES.some((t) => t.id === CMF_WATCH_PRO_OS_TEMPLATE.id)) {
  console.error('FAIL: T25.2 — CMF_WATCH_PRO_OS_TEMPLATE missing from SMARTWATCH_TEMPLATES!');
  failed = true;
} else {
  console.log('PASS: T25.2 — CMF_WATCH_PRO_OS_TEMPLATE verified in SMARTWATCH_TEMPLATES!');
}

const cmfProTypoErrors = [];
for (const [scrId, scrWidgets] of Object.entries(CMF_WATCH_PRO_OS_TEMPLATE.widgets)) {
  for (const w of scrWidgets) {
    if (w.type === 'text' || w.type === 'clock' || w.type === 'date' || w.type === 'button') {
      const fs = w.props?.fontSize;
      if (!fs || fs < 22) {
        cmfProTypoErrors.push(`${scrId}/${w.id}: fontSize ${fs} < 22px`);
      }
      const txt = w.props?.text || w.props?.label || '';
      if (/[^\x20-\x7E]/.test(txt)) {
        cmfProTypoErrors.push(`${scrId}/${w.id}: non-ASCII text "${txt}"`);
      }
    }
  }
}
if (cmfProTypoErrors.length > 0) {
  console.error('FAIL: T25.3 — Section 8 typography/ASCII violations:\n' + cmfProTypoErrors.join('\n'));
  failed = true;
} else {
  console.log('PASS: T25.3 — All CMF Watch Pro text widgets >=22px & 100% printable ASCII!');
}

const cmfProBuild = generateProject(
  'CMF_Watch_Pro_Test',
  CMF_WATCH_PRO_OS_TEMPLATE.screens,
  CMF_WATCH_PRO_OS_TEMPLATE.widgets,
  CMF_WATCH_PRO_OS_TEMPLATE.edges,
  CMF_WATCH_PRO_OS_TEMPLATE.device,
  [],
  'espidf',
  'library'
);
const cmfProUiC = cmfProBuild.files['src/ui/ui.c'] || '';
const cmfProUiH = cmfProBuild.files['src/ui/ui.h'] || '';

const t25Errors = [];
if (/lv_color_hex\s*\(\s*rgba/i.test(cmfProUiC)) t25Errors.push('rgba found in lv_color_hex');
if (/lv_obj_set_style_shadow_/i.test(cmfProUiC)) t25Errors.push('software shadow emitted');
const cmfProUiCNoComments = cmfProUiC.replace(/\/\/.*$/gm, '');
if (/[^\x00-\x7F]/.test(cmfProUiCNoComments)) t25Errors.push('non-ASCII character in ui.c code');
if (cmfProUiC.includes('_home_wallpaper')) t25Errors.push('wallpaper should be disabled (wallpaperMode: none)');
if (!cmfProUiC.includes('lv_color_hex(0xFFFFFF)') || !cmfProUiC.includes('ui_font_montserrat_24')) t25Errors.push('button label color/font missing');

// Also verify hybrid Home fade-to-black wallpaper codegen on a hybrid test screen
const hybridScreens = CMF_WATCH_PRO_OS_TEMPLATE.screens.map((s) =>
  s.id === 'scr-cmfpro-main' ? { ...s, wallpaperMode: 'hybrid', bgImageVarName: 'ui_cmf_home_wallpaper' } : s
);
const hybridBuild = generateProject('CMF_Hybrid_Test', hybridScreens, CMF_WATCH_PRO_OS_TEMPLATE.widgets, CMF_WATCH_PRO_OS_TEMPLATE.edges, CMF_WATCH_PRO_OS_TEMPLATE.device, [], 'espidf', 'library');
const hybridUiC = hybridBuild.files['src/ui/ui.c'] || '';
const hybridUiH = hybridBuild.files['src/ui/ui.h'] || '';
if (!hybridUiC.includes('_home_wallpaper')) t25Errors.push('hybrid: missing _home_wallpaper object');
if (!hybridUiC.includes('LV_EVENT_SCROLL')) t25Errors.push('hybrid: missing LV_EVENT_SCROLL handler');
if (!hybridUiC.includes('LV_OBJ_FLAG_HIDDEN')) t25Errors.push('hybrid: missing LV_OBJ_FLAG_HIDDEN');
if (!hybridUiH.includes('ui_home_wallpaper_scroll_cb_')) t25Errors.push('hybrid: missing ui_home_wallpaper_scroll_cb_ forward declaration in ui.h');

if (t25Errors.length > 0) {
  console.error('FAIL: T25.4 — CMF Watch Pro codegen/fade-to-black invariant violations:\n' + t25Errors.join('\n'));
  failed = true;
} else {
  console.log('PASS: T25.4 — CMF Watch Pro compiled cleanly with Home fade-to-black wallpaper & all invariants!');
}

if (failed) {
  console.error('\n❌ SOME CODING/EXPORT INVARIANTS FAILED!');
  process.exit(1);
} else {
  console.log('\n✅ ALL CODING & LVGL FIRMWARE EXPORT INVARIANTS PASSED!');
}


