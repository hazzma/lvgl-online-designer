import { generateProject } from '../src/engine/codegen/index.js';

// Setup a mock project testing all 6 issues:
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
    pages: [
      { id: 'page-wifi', name: 'Wi-Fi', gridX: 0, gridY: 0 },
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
      // No explicit onTap: should auto-link to scr-home!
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

const result = generateProject('TestExport', screens, widgets, edges, device, [], 'arduino', 'library');

const uiC = result.files['src/ui/ui.c'];
const uiH = result.files['src/ui/ui.h'];

console.log('--- Checking Problem 1: rgba in lv_color_hex ---');
const rgbaMatches = uiC.match(/lv_color_hex\([^)]*rgba/g);
if (rgbaMatches) {
  console.error('FAIL: Found rgba inside lv_color_hex:', rgbaMatches);
} else {
  console.log('PASS: No rgba inside lv_color_hex!');
}

console.log('--- Checking Problem 2: CLICKABLE flag on image and button ---');
if (uiC.includes('lv_obj_add_flag(ui_gear_icon, LV_OBJ_FLAG_CLICKABLE)')) {
  console.log('PASS: ui_gear_icon has LV_OBJ_FLAG_CLICKABLE!');
} else {
  console.error('FAIL: ui_gear_icon missing LV_OBJ_FLAG_CLICKABLE');
}

console.log('--- Checking Problem 3: Back button callback attached on subscreen ---');
if (uiC.includes('ui_event_back_btn_back_wifi') && uiC.includes('&ui_scr_home')) {
  console.log('PASS: Subscreen back button auto-linked to ui_scr_home!');
} else {
  console.error('FAIL: Subscreen back button not auto-linked!');
}

console.log('--- Checking Problem 4: Tileview variable shadowing ---');
if (uiC.includes('lv_obj_t *ui_scr_home_tileview = lv_tileview_create')) {
  console.error('FAIL: Local shadowing lv_obj_t * found!');
} else if (uiC.includes('ui_scr_home_tileview = lv_tileview_create(ui_scr_home)')) {
  console.log('PASS: Global tileview assigned without shadowing!');
} else {
  console.error('FAIL: Tileview creation not found');
}

console.log('--- Checking Problem 5: Emoji sanitized in label ---');
const emojiRegex = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;
if (emojiRegex.test(uiC)) {
  console.error('FAIL: Multi-byte emoji found in ui.c!');
} else {
  console.log('PASS: No raw multi-byte emojis found in ui.c (sanitized to ASCII)!');
}

console.log('--- Checking Problem 6: Forward declarations in ui.h ---');
if (uiH.includes('_ui_screen_change') && uiH.includes('_ui_screen_delete')) {
  console.log('PASS: Animation helpers declared in ui.h!');
} else {
  console.error('FAIL: Animation helpers missing from ui.h!');
}

if (uiH.includes('void ui_event_back_btn_back_wifi(lv_event_t * e);')) {
  console.log('PASS: Event callbacks declared in ui.h!');
} else {
  console.error('FAIL: Event callbacks missing from ui.h!');
}
