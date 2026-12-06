// =====================================================================
//  CMF x WATCHFORGE - CREATIVE OS PACK
//  Watch OS Template + Modular Widget Bundles (CARD-LESS / POSTER LAYOUT)
//  Target  : LVGL v8 / ESP32-S3 - AMOLED 410x502
//  Aturan  : HEX 6-digit only | Printable ASCII only | bgOpacity for alpha
// =====================================================================

import {
  ICON_HEART,
  ICON_STEPS,
  ICON_FIRE,
  ICON_TORCH,
  ICON_CLOCK,
  ICON_BLUETOOTH,
  ICON_SETTINGS,
} from './iconLibrary.js';

// ---------------------------------------------------------------------
// 00. DESIGN TOKENS
// ---------------------------------------------------------------------
export const CMF_PALETTE = {
  canvas:   '#000000',  // True Black AMOLED
  orange:   '#FF4D00',  // CMF Electric Orange
  orange2:  '#F23B0C',  // CMF Orange deep variant
  white:    '#FFFFFF',
  grayDim:  '#64748B',  // Ash Gray (label sekunder)
  graySoft: '#94A3B8',  // Dim (data sekunder)
  slate:    '#1E293B',  // Blueprint (grid / track / hairline)
};

export const CMF_TYPE = {
  display: 'Inter, sans-serif',   // Bauhaus geometric sans
  mono:    'monospace',           // teknis: metrik, timestamp, state
  ndot:    "'Ndot 55', 'Workbench', monospace",      // dot-matrix 5x7
};

// ---------------------------------------------------------------------
// 01. INTERNAL HELPERS
// ---------------------------------------------------------------------
let _seq = 0;
const nid = (pfx) => `${pfx}_${(_seq++).toString(36)}`;

const rect = (id, x, y, width, height, backgroundColor, extra = {}) => ({
  id,
  type: 'rect',
  x,
  y,
  width,
  height,
  props: {
    bgColor: backgroundColor,
    borderColor: extra.borderColor || backgroundColor,
    borderSize: extra.borderWidth !== undefined ? extra.borderWidth : (extra.borderSize || 0),
    borderRadius: extra.borderRadius || 0,
    opacity: extra.bgOpacity !== undefined ? extra.bgOpacity : (extra.opacity !== undefined ? extra.opacity : 1),
    ...extra,
  },
});

const micro = (id, text, x, y, o = {}) => ({
  id,
  type: 'text',
  x,
  y,
  width: o.w || 160,
  height: o.h || 16,
  props: {
    text,
    color: o.color || CMF_PALETTE.grayDim,
    fontSize: o.size || 11,
    fontFamily: o.font || CMF_TYPE.mono,
    fontStyle: o.weight === 'bold' ? 'bold' : 'normal',
    align: o.align || 'left',
  },
});

const big = (id, text, x, y, width, height, size, color, o = {}) => ({
  id,
  type: 'text',
  x,
  y,
  width,
  height,
  props: {
    text,
    color,
    fontSize: size,
    fontFamily: o.font || CMF_TYPE.mono,
    fontStyle: o.weight === 'normal' ? 'normal' : 'bold',
    align: o.align || 'left',
  },
});

const dot = (x, y, size, color) =>
  rect(nid('dot'), x, y, size, size, color, { borderRadius: Math.round(size / 2) });

const dotRow = (x, y, count, gap, size, color) =>
  Array.from({ length: count }, (_, i) => dot(x + i * gap, y, size, color));

const dotColumn = (x, y, count, gap, size, color) =>
  Array.from({ length: count }, (_, i) => dot(x, y + i * gap, size, color));

const dotGrid = (x, y, cols, rows, gap, size, color) =>
  Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => dot(x + c * gap, y + r * gap, size, color))).flat();

const hairline = (x, y, width, color = CMF_PALETTE.slate) =>
  rect(nid('line'), x, y, width, 2, color);

const dotDivider = (x, y, count = 28, gap = 12) =>
  dotRow(x, y, count, gap, 2, CMF_PALETTE.slate);

// Bezel tick melingkar (speedometer)
const tickRing = (cx, cy, r, count, active, o = {}) => {
  const size = o.size || 4;
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 - Math.PI / 2;
    const c = i < active ? CMF_PALETTE.orange
            : (i % Math.round(count / 4) === 0 ? CMF_PALETTE.grayDim : CMF_PALETTE.slate);
    return dot(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), size, c);
  });
};

const barSeries = (x, baseY, gap, barW, heights, colors) =>
  heights.map((h, i) =>
    rect(nid('bar'), x + i * (barW + gap), baseY - h, barW, h,
         colors[i] || CMF_PALETTE.slate, { borderRadius: Math.round(barW / 2) }));

// Floating pill toggle (tanpa wadah kartu - murni outline + knob)
const pillToggle = (id, x, y, isOn) => [
  rect(`${id}_track`, x, y, 54, 26, CMF_PALETTE.canvas,
       { bgOpacity: 0, borderWidth: 1,
         borderColor: isOn ? CMF_PALETTE.white : CMF_PALETTE.grayDim, borderRadius: 13 }),
  rect(`${id}_knob`, isOn ? x + 30 : x + 4, y + 3, 20, 20,
       isOn ? CMF_PALETTE.orange : CMF_PALETTE.grayDim, { borderRadius: 10 }),
];

// Tag oranye mungil (aksen, bukan container)
const orangeTag = (id, x, y, w, text) => [
  rect(`${id}_bg`, x, y, w, 22, CMF_PALETTE.orange, { borderRadius: 11 }),
  { id: `${id}_tx`, type: 'text', x, y: y + 4, width: w, height: 14,
    props: { text, color: CMF_PALETTE.canvas, fontSize: 10, fontFamily: CMF_TYPE.mono,
             fontStyle: 'bold', align: 'center' } },
];

// =====================================================================
//  WATCH FACE A - "BAUHAUS MONOLITH"
// =====================================================================
export const CMF_WF_BAUHAUS_MONOLITH = {
  id: 'pkg-cmf-wf-bauhaus-monolith',
  name: 'CMF Bauhaus Monolith',
  category: 'cmf',
  series: 'cmf',
  categoryGroup: 'cmf',
  icon: '🟠',
  badge: 'Poster Layout Face',
  accentColor: '#FF4D00',
  description: 'Hero stacked clock poster 72px, vertical dot stripe, floating battery pill, editorial date.',
  width: 410,
  height: 502,
  widgets: [
    rect('wfA_bg', 0, 0, 410, 502, CMF_PALETTE.canvas),

    // Aksen edge-to-edge kanan: slab oranye + hairline blueprint
    rect('wfA_edge_hi', 402, 0, 8, 502, CMF_PALETTE.orange),
    rect('wfA_edge_lo', 396, 0, 2, 502, CMF_PALETTE.slate),

    // Blueprint ring tipis di belakang digit (stroke 1px)
    rect('wfA_ring', 96, 88, 284, 284, CMF_PALETTE.canvas,
         { bgOpacity: 0, borderWidth: 1, borderColor: CMF_PALETTE.slate, borderRadius: 142 }),

    // Status strip atas
    micro('wfA_brand', 'C M F   W A T C H   O S', 56, 22, { w: 200 }),
    micro('wfA_pwr', '[PWR] 98', 254, 22, { w: 130, color: CMF_PALETTE.graySoft, align: 'right' }),
    hairline(56, 48, 298),

    // Dot stripe vertikal kiri (identitas CMF)
    ...dotColumn(28, 88, 13, 26, 6, CMF_PALETTE.orange),

    // HERO: jam & menit dipisah - komposisi poster stacked
    { id: 'wfA_hh', type: 'clock_hour', x: 52, y: 118, width: 190, height: 88,
      props: { text: '10', color: CMF_PALETTE.white, fontSize: 72,
               fontFamily: CMF_TYPE.display, fontStyle: 'bold' } },
    rect('wfA_blink', 52, 202, 26, 4, CMF_PALETTE.orange),
    { id: 'wfA_mm', type: 'clock_minute', x: 52, y: 210, width: 190, height: 88,
      props: { text: '09', color: CMF_PALETTE.orange, fontSize: 72,
               fontFamily: CMF_TYPE.display, fontStyle: 'bold' } },
    micro('wfA_seclbl', 'SEC', 254, 216, { w: 58 }),
    { id: 'wfA_ss', type: 'text', x: 254, y: 232, width: 58, height: 24,
      props: { text: '30', color: CMF_PALETTE.graySoft, fontSize: 20, fontStyle: 'bold' } },

    // Tanggal editorial "17 // SEP"
    { id: 'wfA_dd', type: 'text', x: 52, y: 318, width: 44, height: 26,
      props: { text: '17', color: CMF_PALETTE.white, fontSize: 20,
               fontFamily: CMF_TYPE.mono, fontStyle: 'bold' } },
    big('wfA_slash', '//', 100, 318, 26, 26, 20, CMF_PALETTE.orange),
    { id: 'wfA_mmm', type: 'text', x: 130, y: 318, width: 84, height: 26,
      props: { text: 'SEP', color: CMF_PALETTE.white, fontSize: 20,
               fontFamily: CMF_TYPE.mono, fontStyle: 'bold' } },
    micro('wfA_aod', 'AOD // TRUE BLACK AMOLED', 52, 350, { w: 240 }),

    // Kolom telemetri kanan (rata kanan, mengapung tanpa wadah)
    micro('wfA_l1', 'STEPS', 304, 118, { w: 80, align: 'right' }),
    big('wfA_v1', '8 412', 304, 134, 80, 22, 18, CMF_PALETTE.white, { align: 'right' }),
    micro('wfA_l2', 'BPM', 304, 166, { w: 80, align: 'right' }),
    big('wfA_v2', '62', 304, 182, 80, 22, 18, CMF_PALETTE.orange, { align: 'right' }),
    micro('wfA_l3', 'KCAL', 304, 214, { w: 80, align: 'right' }),
    big('wfA_v3', '312', 304, 230, 80, 22, 18, CMF_PALETTE.white, { align: 'right' }),
    rect('wfA_flag_w', 348, 268, 36, 10, CMF_PALETTE.white),
    rect('wfA_flag_s', 348, 282, 36, 10, CMF_PALETTE.slate),

    // Battery pill floating (outline pill + fill progress)
    rect('wfA_pill', 52, 428, 170, 34, CMF_PALETTE.canvas,
         { bgOpacity: 0, borderWidth: 1, borderColor: CMF_PALETTE.white, borderRadius: 17 }),
    { id: 'wfA_pill_fill', type: 'bar', x: 56, y: 432, width: 162, height: 26,
      props: { value: 98, barColor: CMF_PALETTE.orange, bgColor: CMF_PALETTE.slate, borderRadius: 13 } },
    big('wfA_pct', '98%', 232, 436, 60, 20, 14, CMF_PALETTE.white),
    micro('wfA_cell', 'LI-ION // 4.35V', 232, 456, { w: 140 }),
    micro('wfA_tag', 'MONOLITH // 01', 52, 470, { w: 150 }),
  ],
};

// =====================================================================
//  WATCH FACE B - "RADIAL TELEMETRY / SPEEDOMETER"
// =====================================================================
export const CMF_WF_RADIAL_TELEMETRY = {
  id: 'pkg-cmf-wf-radial-telemetry',
  name: 'CMF Radial Telemetry',
  category: 'cmf',
  series: 'cmf',
  categoryGroup: 'cmf',
  icon: '🧭',
  badge: 'Speedometer Face',
  accentColor: '#FF4D00',
  description: '72-dot speedometer tick ring, concentric activity rings, hero BPM, cardio telemetry.',
  width: 410,
  height: 502,
  widgets: [
    rect('wfB_bg', 0, 0, 410, 502, CMF_PALETTE.canvas),

    // Header
    micro('wfB_title', 'T E L E M E T R Y   //   L I V E', 20, 20, { w: 230 }),
    micro('wfB_gps', 'GPS LOCK // SAT 09', 20, 36, { w: 200, color: CMF_PALETTE.graySoft }),
    rect('wfB_recdot', 338, 24, 6, 6, CMF_PALETTE.orange),
    micro('wfB_rec', 'REC', 350, 20, { w: 40, color: CMF_PALETTE.graySoft }),

    // Bezel tick speedometer (72 tick, 46 aktif)
    ...tickRing(205, 248, 192, 72, 46),

    // Ring konsentris tipis
    { id: 'wfB_rings', type: 'activity_rings', x: 95, y: 138, width: 220, height: 220,
      props: {
        ring1Value: 86, ring2Value: 62, ring3Value: 48,
        ring1Color: CMF_PALETTE.orange, ring2Color: CMF_PALETTE.white, ring3Color: CMF_PALETTE.grayDim,
        ring1BgColor: CMF_PALETTE.slate, ring2BgColor: CMF_PALETTE.slate, ring3BgColor: CMF_PALETTE.slate,
        ring1Thickness: 8, ring2Thickness: 8, ring3Thickness: 8, ringGap: 4,
        showCenterText: false
      }
    },

    // Pusat: HERO BPM
    { id: 'wfB_hicon', type: 'image', x: 197, y: 190, width: 16, height: 16,
      props: { src: ICON_HEART, opacity: 1 } },
    big('wfB_bpm', '62', 105, 212, 200, 60, 52, CMF_PALETTE.white, { align: 'center' }),
    micro('wfB_bpmlbl', 'B P M   //   Z O N E   2', 105, 278,
          { w: 200, color: CMF_PALETTE.orange, align: 'center' }),

    // Klaster metrik N/E/S/W (mengapung, tanpa kartu)
    micro('wfB_lbl_steps', 'STEPS // TODAY', 105, 62, { w: 200, align: 'center' }),
    big('wfB_val_steps', '8 412', 105, 78, 200, 26, 20, CMF_PALETTE.white, { align: 'center' }),
    { id: 'wfB_bar_steps', type: 'bar', x: 160, y: 110, width: 90, height: 4,
      props: { value: 86, barColor: CMF_PALETTE.orange, bgColor: CMF_PALETTE.slate, borderRadius: 2 } },

    micro('wfB_lbl_dist', 'DIST // KM', 18, 222, { w: 76 }),
    big('wfB_val_dist', '6.2', 18, 238, 76, 26, 20, CMF_PALETTE.white),
    { id: 'wfB_bar_dist', type: 'bar', x: 18, y: 268, width: 66, height: 4,
      props: { value: 42, barColor: CMF_PALETTE.orange, bgColor: CMF_PALETTE.slate, borderRadius: 2 } },

    micro('wfB_lbl_kcal', 'KCAL', 316, 222, { w: 76, align: 'right' }),
    big('wfB_val_kcal', '312', 316, 238, 76, 26, 20, CMF_PALETTE.white, { align: 'right' }),
    { id: 'wfB_bar_kcal', type: 'bar', x: 326, y: 268, width: 66, height: 4,
      props: { value: 78, barColor: CMF_PALETTE.orange, bgColor: CMF_PALETTE.slate, borderRadius: 2 } },

    // Pace strip edge-to-edge di kaki canvas
    micro('wfB_lbl_pace', 'PACE', 20, 448, { w: 44 }),
    big('wfB_val_pace', '05:12', 66, 446, 66, 20, 16, CMF_PALETTE.white),
    micro('wfB_unit_pace', '/KM', 134, 450, { w: 40 }),
    micro('wfB_zone', 'ZONE 3', 300, 448, { w: 90, color: CMF_PALETTE.orange, align: 'right' }),
    { id: 'wfB_pacebar', type: 'bar', x: 0, y: 474, width: 410, height: 4,
      props: { value: 65, barColor: CMF_PALETTE.orange, bgColor: CMF_PALETTE.slate, borderRadius: 0 } },
  ],
};

// =====================================================================
//  WATCH FACE C - "DOT MATRIX MINIMALIST"
// =====================================================================
export const CMF_WF_DOT_MATRIX = {
  id: 'pkg-cmf-wf-dot-matrix',
  name: 'CMF Dot Matrix AOD',
  category: 'cmf',
  series: 'cmf',
  categoryGroup: 'cmf',
  icon: '🔘',
  badge: 'Dot Matrix Face',
  accentColor: '#FF4D00',
  description: 'Pure NDOT typography, minimal weather status, micro dot dividers, ultra-efficient AOD layout.',
  width: 410,
  height: 502,
  widgets: [
    rect('wfC_bg', 0, 0, 410, 502, CMF_PALETTE.canvas),

    micro('wfC_title', 'D O T   //   M A T R I X', 24, 22, { w: 210 }),
    micro('wfC_aod', 'AOD', 320, 22, { w: 60, align: 'right', color: CMF_PALETTE.graySoft }),
    rect('wfC_aoddot', 390, 26, 6, 6, CMF_PALETTE.orange),

    // HERO dot-matrix
    { id: 'wfC_clock', type: 'clock', x: 25, y: 120, width: 360, height: 84,
      props: { text: '10:09', color: CMF_PALETTE.white, hourColor: CMF_PALETTE.white, minuteColor: CMF_PALETTE.white, fontSize: 62, hourFontSize: 62, minuteFontSize: 62, fontFamily: CMF_TYPE.ndot, fontStyle: 'bold' } },
    micro('wfC_seclbl', 'SEC', 246, 212, { w: 48, align: 'right' }),
    { id: 'wfC_ss', type: 'text', x: 300, y: 206, width: 60, height: 26,
      props: { text: '30', color: CMF_PALETTE.orange, fontSize: 20, fontFamily: CMF_TYPE.ndot, fontStyle: 'bold' } },

    dotDivider(40, 248, 28, 12),

    // Cuaca minimalis
    big('wfC_temp', '18 C', 40, 262, 76, 44, 32, CMF_PALETTE.white),
    micro('wfC_cond', 'PARTLY CLOUDY', 124, 266, { w: 160, color: CMF_PALETTE.graySoft }),
    micro('wfC_meta', 'FEELS 16C // HUM 54', 124, 284, { w: 180 }),
    ...orangeTag('wfC_live', 322, 262, 64, 'LIVE'),
    micro('wfC_hilo', 'H 22 / L 14', 296, 292, { w: 90, align: 'right', color: CMF_PALETTE.graySoft }),

    dotDivider(40, 324, 28, 12),

    // Tiga kolom statistik
    micro('wfC_l1', 'STEPS', 40, 344, { w: 90 }),
    big('wfC_v1', '8.4K', 40, 358, 90, 22, 16, CMF_PALETTE.white),
    micro('wfC_l2', 'HR', 170, 344, { w: 90 }),
    big('wfC_v2', '62', 170, 358, 90, 22, 16, CMF_PALETTE.orange),
    micro('wfC_l3', 'PWR', 300, 344, { w: 70 }),
    big('wfC_v3', '98%', 300, 358, 70, 22, 16, CMF_PALETTE.white),

    // Tekstur dot-grid pojok kiri bawah
    ...dotGrid(24, 398, 4, 4, 22, 3, CMF_PALETTE.slate),
    micro('wfC_build', 'CMF // NDOT-5X7', 240, 466, { w: 146, align: 'right' }),
  ],
};

// =====================================================================
//  SCREEN COMPANION 1 - "FITNESS HUD"
// =====================================================================
export const CMF_FITNESS_HUD = {
  id: 'pkg-cmf-fitness-hud',
  name: 'CMF Fitness HUD Deck',
  category: 'cmf',
  series: 'cmf',
  categoryGroup: 'cmf',
  icon: '⚡',
  badge: 'Telemetry HUD',
  accentColor: '#FF4D00',
  description: 'Full activity telemetry: 7-day volume bar graph, live heart rate waveform, quick start pill button.',
  width: 410,
  height: 502,
  widgets: [
    rect('hud_bg', 0, 0, 410, 502, CMF_PALETTE.canvas),

    // Header poster
    big('hud_title', 'FITNESS', 24, 18, 220, 40, 30, CMF_PALETTE.white, { font: CMF_TYPE.display }),
    micro('hud_tag', 'HUD // 01', 286, 26, { w: 100, color: CMF_PALETTE.orange, align: 'right' }),
    hairline(24, 62, 362),
    micro('hud_sub', 'TRAIN SESSION // WEEK 38', 24, 70, { w: 220 }),

    // == STEPS ==
    { id: 'hud_isteps', type: 'image', x: 24, y: 94, width: 14, height: 14,
      props: { src: ICON_STEPS, opacity: 1 } },
    micro('hud_lsteps', 'STEPS // TODAY', 44, 96, { w: 160 }),
    big('hud_vsteps', '8,412', 24, 114, 200, 50, 42, CMF_PALETTE.white),
    micro('hud_gsteps', 'GOAL 10K // 84%', 24, 168, { w: 200 }),
    // Bar chart 7 hari
    ...barSeries(258, 164, 6, 12, [30, 48, 26, 56, 40, 66, 84],
      [CMF_PALETTE.slate, CMF_PALETTE.slate, CMF_PALETTE.slate,
       CMF_PALETTE.grayDim, CMF_PALETTE.slate, CMF_PALETTE.slate, CMF_PALETTE.orange]),
    rect('hud_barbase', 258, 166, 120, 2, CMF_PALETTE.slate),
    micro('hud_7d', '7D', 340, 96, { w: 46, align: 'right' }),

    dotDivider(24, 190),

    // == HEART RATE ==
    { id: 'hud_ihr', type: 'image', x: 24, y: 202, width: 16, height: 16,
      props: { src: ICON_HEART, opacity: 1 } },
    micro('hud_lhr', '[HR] LIVE', 46, 204, { w: 140 }),
    big('hud_vhr', '62', 24, 224, 120, 58, 48, CMF_PALETTE.white),
    big('hud_uhr', 'BPM', 100, 254, 44, 20, 14, CMF_PALETTE.orange),
    micro('hud_rhr', 'REST // RNG 48-132', 24, 288, { w: 180 }),
    // Pulse waveform
    ...barSeries(216, 282, 4, 6,
      [14, 22, 16, 30, 18, 36, 24, 44, 20, 34, 46, 26, 38, 18, 28, 22],
      Array.from({ length: 16 }, (_, i) =>
        (i === 10 ? CMF_PALETTE.orange2
                  : (i === 7 || i === 12 ? CMF_PALETTE.graySoft : CMF_PALETTE.slate)))),
    rect('hud_hrbase', 216, 284, 158, 2, CMF_PALETTE.slate),

    dotDivider(24, 308),

    // == ACTIVE CALORIES ==
    { id: 'hud_ifire', type: 'image', x: 24, y: 322, width: 14, height: 14,
      props: { src: ICON_FIRE, opacity: 1 } },
    micro('hud_lcal', 'ACTIVE KCAL', 44, 324, { w: 150 }),
    big('hud_vcal', '312/400', 250, 320, 136, 20, 16, CMF_PALETTE.white, { align: 'right' }),
    { id: 'hud_calbar', type: 'bar', x: 24, y: 346, width: 362, height: 6,
      props: { value: 78, barColor: CMF_PALETTE.orange, bgColor: CMF_PALETTE.slate, borderRadius: 3 } },
    micro('hud_goalcal', 'MOVE GOAL 78% BURN', 24, 360, { w: 200, color: CMF_PALETTE.orange }),
    micro('hud_eta', 'ETA 18:40', 280, 360, { w: 106, align: 'right' }),

    // == VO2 row ==
    micro('hud_lvo2', 'VO2 MAX', 24, 392, { w: 120 }),
    big('hud_vvo2', '41.2', 24, 406, 60, 24, 18, CMF_PALETTE.white),
    ...orangeTag('hud_good', 96, 407, 52, 'GOOD'),
    micro('hud_alt', 'ALT 128M', 300, 392, { w: 86, align: 'right' }),
    micro('hud_cad', 'CAD 152 SPM', 286, 408, { w: 100, align: 'right' }),

    // Quick start floating
    micro('hud_ses', 'SES // EASY RUN', 24, 450, { w: 140 }),
    big('hud_time', '42:18', 24, 464, 100, 28, 20, CMF_PALETTE.white),
    { id: 'hud_go', type: 'button', x: 150, y: 444, width: 196, height: 50,
      props: { label: '->   QUICK START', labelColor: CMF_PALETTE.canvas,
               bgColor: CMF_PALETTE.orange, borderRadius: 25, fontSize: 13,
               fontStyle: 'bold', fontFamily: CMF_TYPE.mono } },
  ],
};

// =====================================================================
//  SCREEN COMPANION 2 - "CONTROL DECK"
// =====================================================================
const buildToggleRow = (id, y, o) => [
  { id: `${id}_ic`, type: 'image', x: 26, y: y + 10, width: 22, height: 22,
    props: { src: o.iconSrc, opacity: o.on ? 1 : 0.45 } },
  big(`${id}_name`, o.name, 60, y + 4, 190, 20, 15, CMF_PALETTE.white, { font: CMF_TYPE.display }),
  micro(`${id}_sub`, o.sub, 60, y + 26, { w: 190 }),
  micro(`${id}_state`, o.on ? '[ON]' : '[OFF]', 260, y + 10,
        { w: 64, align: 'right', color: o.on ? CMF_PALETTE.orange : CMF_PALETTE.grayDim, weight: 'bold' }),
  ...pillToggle(id, 330, y + 8, o.on),
];

export const CMF_CONTROL_DECK = {
  id: 'pkg-cmf-control-deck',
  name: 'CMF Control Deck',
  category: 'cmf',
  series: 'cmf',
  categoryGroup: 'cmf',
  icon: '🎛️',
  badge: 'Quick Controls',
  accentColor: '#FF4D00',
  description: 'Floating pill switches, dual adaptive sliders (Brightness & Volume), quick system action triggers.',
  width: 410,
  height: 502,
  widgets: [
    rect('cdk_bg', 0, 0, 410, 502, CMF_PALETTE.canvas),
    big('cdk_title', 'CONTROL', 24, 18, 220, 40, 30, CMF_PALETTE.white, { font: CMF_TYPE.display }),
    micro('cdk_tag', 'DECK // 02', 286, 26, { w: 100, color: CMF_PALETTE.orange, align: 'right' }),
    hairline(24, 62, 362),
    micro('cdk_sub', 'QUICK TOGGLES // PANEL A', 24, 70, { w: 220 }),

    ...buildToggleRow('cdk_torch', 96,  { iconSrc: ICON_TORCH,     name: 'TORCH',          sub: 'STROBE // 600 LM',        on: true }),
    ...buildToggleRow('cdk_dnd',   160, { iconSrc: ICON_CLOCK,     name: 'DO NOT DISTURB', sub: 'SCHED 22:00 -> 06:00',    on: true }),
    ...buildToggleRow('cdk_bt',    224, { iconSrc: ICON_BLUETOOTH, name: 'BLUETOOTH',      sub: 'CMF BUDS PRO // 78%',     on: true }),
    ...buildToggleRow('cdk_bsave', 288, { iconSrc: ICON_SETTINGS,  name: 'BATTERY SAVER', sub: 'AUTO ON AT 15%',        on: false }),

    dotDivider(24, 348),

    // Sliders
    micro('cdk_lblb', 'BRIGHTNESS // ADAPTIVE', 24, 366, { w: 220 }),
    big('cdk_valb', '80%', 320, 364, 66, 18, 14, CMF_PALETTE.white, { align: 'right' }),
    { id: 'cdk_sliderb', type: 'slider', x: 24, y: 388, width: 362, height: 12,
      props: { value: 80, min: 0, max: 100, activeColor: CMF_PALETTE.orange, trackColor: CMF_PALETTE.slate, knobColor: CMF_PALETTE.white } },

    micro('cdk_lblv', 'VOLUME // MEDIA', 24, 414, { w: 220 }),
    big('cdk_valv', '40%', 320, 412, 66, 18, 14, CMF_PALETTE.white, { align: 'right' }),
    { id: 'cdk_sliderv', type: 'slider', x: 24, y: 436, width: 362, height: 12,
      props: { value: 40, min: 0, max: 100, activeColor: CMF_PALETTE.orange, trackColor: CMF_PALETTE.slate, knobColor: CMF_PALETTE.white } },

    // Action buttons
    { id: 'cdk_alloff', type: 'button', x: 24, y: 458, width: 124, height: 40,
      props: { label: 'ALL OFF', labelColor: CMF_PALETTE.white, bgColor: CMF_PALETTE.slate,
               borderRadius: 20, fontSize: 12, fontStyle: 'bold',
               fontFamily: CMF_TYPE.mono } },
    micro('cdk_status', 'PWR 98 // 36C', 160, 474, { w: 180, align: 'center', color: CMF_PALETTE.graySoft }),
    rect('cdk_setring', 350, 458, 44, 44, CMF_PALETTE.canvas,
         { bgOpacity: 0, borderWidth: 1, borderColor: CMF_PALETTE.grayDim, borderRadius: 22 }),
    { id: 'cdk_setic', type: 'image', x: 361, y: 468, width: 22, height: 22,
      props: { src: ICON_SETTINGS, opacity: 1 } },
  ],
};

// =====================================================================
//  BOOT SPLASH
// =====================================================================
export const CMF_BOOT_SPLASH = {
  id: 'pkg-cmf-boot-splash',
  name: 'CMF Boot Splash',
  category: 'cmf',
  series: 'cmf',
  categoryGroup: 'cmf',
  icon: '🚀',
  badge: 'System Boot Screen',
  accentColor: '#FF4D00',
  description: 'Technical corner brackets, CMF typography 64px, status dot sequence, system ready telemetry.',
  width: 410,
  height: 502,
  widgets: [
    rect('bt_bg', 0, 0, 410, 502, CMF_PALETTE.canvas),
    // Corner brackets blueprint
    rect('bt_c1', 24, 24, 16, 2, CMF_PALETTE.white),
    rect('bt_c2', 24, 24, 2, 16, CMF_PALETTE.white),
    rect('bt_c3', 370, 24, 16, 2, CMF_PALETTE.white),
    rect('bt_c4', 384, 24, 2, 16, CMF_PALETTE.white),
    rect('bt_c5', 24, 476, 16, 2, CMF_PALETTE.white),
    rect('bt_c6', 24, 462, 2, 16, CMF_PALETTE.white),
    rect('bt_c7', 370, 476, 16, 2, CMF_PALETTE.white),
    rect('bt_c8', 384, 462, 2, 16, CMF_PALETTE.white),
    big('bt_logo', 'CMF', 65, 168, 280, 84, 64, CMF_PALETTE.orange,
        { font: CMF_TYPE.display, align: 'center' }),
    ...dotRow(169, 268, 6, 14, 4, CMF_PALETTE.orange),
    micro('bt_ready', 'S Y S   //   R E A D Y', 105, 292, { w: 200, color: CMF_PALETTE.white, align: 'center' }),
    micro('bt_build', 'WATCHFORGE LVGL8 // BUILD 1.0.4', 65, 314, { w: 280, align: 'center' }),
    micro('bt_word', 'C M F   W A T C H', 105, 452, { w: 200, align: 'center' }),
  ],
};

// ---------------------------------------------------------------------
// EXPORT: PACKAGES (5 bundle modular)
// ---------------------------------------------------------------------
export const CMF_CREATIVE_PACKAGES = [
  CMF_WF_BAUHAUS_MONOLITH,
  CMF_WF_RADIAL_TELEMETRY,
  CMF_WF_DOT_MATRIX,
  CMF_FITNESS_HUD,
  CMF_CONTROL_DECK,
  CMF_BOOT_SPLASH,
];

// ---------------------------------------------------------------------
// EXPORT: OS TEMPLATE (WatchForge Full OS Template)
// ---------------------------------------------------------------------
export const CMF_CREATIVE_OS_TEMPLATE = {
  id: 'tpl-cmf-creative-os',
  name: 'CMF // Creative OS (Card-less)',
  targetId: 'esp32s3-devkit',
  description: 'CMF by Nothing Bauhaus poster layout: card-less floating typography, dot matrix telemetry, and quick control deck.',
  accent: '#FF4D00',
  device: {
    width: 410,
    height: 502,
    shape: 'rounded_rect',
    cornerRadius: 80,
    color_depth: 16,
    swap_rgb: true,
  },
  screens: [
    {
      id: 'scr-cmf-monolith',
      name: 'Bauhaus Monolith Face',
      isRoot: true,
      bgColor: '#000000',
      pages: [
        {
          id: 'page-cmf-monolith',
          name: 'Monolith Watchface',
          widgetIds: CMF_WF_BAUHAUS_MONOLITH.widgets.map((_, i) => `cmf_m_${i}`),
        },
      ],
    },
    {
      id: 'scr-cmf-radial',
      name: 'Radial Telemetry Face',
      isRoot: false,
      bgColor: '#000000',
      pages: [
        {
          id: 'page-cmf-radial',
          name: 'Radial Telemetry',
          widgetIds: CMF_WF_RADIAL_TELEMETRY.widgets.map((_, i) => `cmf_r_${i}`),
        },
      ],
    },
    {
      id: 'scr-cmf-dot',
      name: 'Dot Matrix Minimal Face',
      isRoot: false,
      bgColor: '#000000',
      pages: [
        {
          id: 'page-cmf-dot',
          name: 'Dot Matrix AOD',
          widgetIds: CMF_WF_DOT_MATRIX.widgets.map((_, i) => `cmf_d_${i}`),
        },
      ],
    },
    {
      id: 'scr-cmf-fitness',
      name: 'Fitness HUD Companion',
      isRoot: false,
      bgColor: '#000000',
      pages: [
        {
          id: 'page-cmf-fitness',
          name: 'Fitness HUD',
          widgetIds: CMF_FITNESS_HUD.widgets.map((_, i) => `cmf_f_${i}`),
        },
      ],
    },
    {
      id: 'scr-cmf-control',
      name: 'Control Deck Companion',
      isRoot: false,
      bgColor: '#000000',
      pages: [
        {
          id: 'page-cmf-control',
          name: 'Control Deck',
          widgetIds: CMF_CONTROL_DECK.widgets.map((_, i) => `cmf_c_${i}`),
        },
      ],
    },
  ],
  widgets: {
    ...Object.fromEntries(
      CMF_WF_BAUHAUS_MONOLITH.widgets.map((w, i) => [
        `cmf_m_${i}`,
        { id: `cmf_m_${i}`, screenId: 'scr-cmf-monolith', pageId: 'page-cmf-monolith', ...w },
      ])
    ),
    ...Object.fromEntries(
      CMF_WF_RADIAL_TELEMETRY.widgets.map((w, i) => [
        `cmf_r_${i}`,
        { id: `cmf_r_${i}`, screenId: 'scr-cmf-radial', pageId: 'page-cmf-radial', ...w },
      ])
    ),
    ...Object.fromEntries(
      CMF_WF_DOT_MATRIX.widgets.map((w, i) => [
        `cmf_d_${i}`,
        { id: `cmf_d_${i}`, screenId: 'scr-cmf-dot', pageId: 'page-cmf-dot', ...w },
      ])
    ),
    ...Object.fromEntries(
      CMF_FITNESS_HUD.widgets.map((w, i) => [
        `cmf_f_${i}`,
        { id: `cmf_f_${i}`, screenId: 'scr-cmf-fitness', pageId: 'page-cmf-fitness', ...w },
      ])
    ),
    ...Object.fromEntries(
      CMF_CONTROL_DECK.widgets.map((w, i) => [
        `cmf_c_${i}`,
        { id: `cmf_c_${i}`, screenId: 'scr-cmf-control', pageId: 'page-cmf-control', ...w },
      ])
    ),
  },
};
