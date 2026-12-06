// =====================================================================
//  CMF WATCH PRO x WATCHFORGE - 60 FPS AMOLED OS BUNDLE
//  Target  : ESP32-S3 + CO5300AF-51 AMOLED (410x502, LVGL v8)
//  Rules   : 0% Emoji | Printable ASCII only | Opaque Cards (LV_OPA_COVER)
//            Zero Shadows | Primary >=28px | Secondary >=22px | Touch >=80x80
// =====================================================================

import {
  ICON_STEPS,
  ICON_BATTERY,
  ICON_BELL,
  ICON_MESSAGES,
  ICON_WIFI,
  ICON_BLUETOOTH,
  ICON_DND,
  ICON_ROTATE,
  ICON_SETTINGS,
  ICON_BRIGHTNESS,
  ICON_HEART,
  ICON_SPO2,
  ICON_PLAY,
  ICON_PREV,
  ICON_NEXT,
  ICON_CLOCK,
  ICON_VOLUME,
  ICON_POWER,
  ICON_INFO,
  ICON_BACK_ARROW,
  ICON_FORWARD_ARROW,
  ICON_WEATHER_SUN,
} from './iconLibrary.js';

export const CMF_PRO_TOKENS = {
  bgBlack: '#000000',
  surfaceCard: '#141416',
  surfaceElevated: '#1E1E22',
  borderHairline: '#2C2C30',
  accentOrange: '#FF4F00',
  accentOrangeDim: '#4D1800',
  textPrimary: '#FFFFFF',
  textSecondary: '#8E8E93',
  textMuted: '#525258',
  success: '#30D158',
  warning: '#FFD60A',
  danger: '#FF453A',
};

const T = CMF_PRO_TOKENS;

// ---------------------------------------------------------------------
// Widget Factory Helpers (Strict Opaque / ASCII / No-Shadow)
// ---------------------------------------------------------------------
const mkRect = (id, name, x, y, width, height, bgColor, extra = {}) => ({
  id,
  name,
  type: 'rect',
  x,
  y,
  width,
  height,
  visible: true,
  ...(extra.onTap ? { onTap: extra.onTap } : {}),
  props: {
    bgColor,
    opacity: 1,
    borderColor: extra.borderColor || bgColor,
    borderSize: extra.borderSize !== undefined ? extra.borderSize : 0,
    borderRadius: extra.borderRadius !== undefined ? extra.borderRadius : 0,
    ...(extra.props || {}),
  },
});

const mkCard = (id, name, x, y, width, height, extra = {}) =>
  mkRect(id, name, x, y, width, height, extra.bgColor || T.surfaceCard, {
    borderColor: extra.borderColor || T.borderHairline,
    borderSize: 1,
    borderRadius: extra.borderRadius !== undefined ? extra.borderRadius : 22,
    onTap: extra.onTap,
    props: extra.props,
  });

const mkText = (id, name, text, x, y, width, height, fontSize, color = T.textPrimary, extra = {}) => ({
  id,
  name,
  type: 'text',
  x,
  y,
  width,
  height,
  visible: true,
  props: {
    text,
    color,
    fontSize: Math.max(22, fontSize),
    fontFamily: extra.fontFamily || 'Inter, sans-serif',
    fontStyle: extra.bold ? 'bold' : 'normal',
    align: extra.align || 'left',
  },
});

const mkBtn = (id, name, label, x, y, width, height, bgColor, textColor = T.textPrimary, extra = {}) => ({
  id,
  name,
  type: 'button',
  x,
  y,
  width,
  height,
  visible: true,
  ...(extra.onTap ? { onTap: extra.onTap } : {}),
  ...(extra.states ? { states: extra.states } : {}),
  props: {
    label,
    bgColor,
    textColor,
    labelColor: textColor,
    fontSize: Math.max(22, extra.fontSize || 24),
    borderRadius: extra.borderRadius !== undefined ? extra.borderRadius : 999,
    borderSize: extra.borderSize || 0,
    borderColor: extra.borderColor || bgColor,
    opacity: 1,
  },
});

const mkIcon = (id, name, src, x, y, size = 28, extra = {}) => ({
  id,
  name,
  type: 'image',
  x,
  y,
  width: size,
  height: size,
  visible: true,
  ...(extra.onTap ? { onTap: extra.onTap } : {}),
  props: {
    src,
    opacity: 1,
    recolor: extra.recolor || T.textPrimary,
  },
});

const mkArc = (id, name, x, y, size, value, color = T.accentOrange, trackColor = T.surfaceElevated, strokeWidth = 14, extra = {}) => ({
  id,
  name,
  type: 'arc',
  x,
  y,
  width: size,
  height: size,
  visible: true,
  props: {
    value,
    min: 0,
    max: 100,
    color,
    arcColor: color,
    bgColor: trackColor,
    bgArcColor: trackColor,
    strokeWidth,
    thickness: strokeWidth,
    startAngle: extra.startAngle !== undefined ? extra.startAngle : 135,
    endAngle: extra.endAngle !== undefined ? extra.endAngle : 45,
  },
});

const mkSlider = (id, name, x, y, width, height, value, extra = {}) => ({
  id,
  name,
  type: 'slider',
  x,
  y,
  width,
  height,
  visible: true,
  props: {
    value,
    min: 10,
    max: 100,
    bgColor: T.surfaceElevated,
    trackColor: T.surfaceElevated,
    indicatorColor: T.accentOrange,
    activeColor: T.accentOrange,
    knobColor: T.textPrimary,
    borderRadius: 999,
    ...extra,
  },
});

const mkSwitch = (id, name, x, y, width, height, checked = true) => ({
  id,
  name,
  type: 'switch',
  x,
  y,
  width,
  height,
  visible: true,
  props: {
    checked,
    bgColor: T.surfaceElevated,
    activeColor: T.accentOrange,
    knobColor: T.textPrimary,
  },
});

// =====================================================================
//  11 MODULAR PACKAGES (Strictly matching approved Stitch screens)
// =====================================================================

// 01. HOME WATCHFACE (Nothing Asymmetric Layout)
export const CMF_PRO_HOME_PKG = {
  id: 'pkg-cmfpro-home',
  name: 'CMF Pro Home Watchface',
  category: 'cmf',
  series: 'cmf-pro',
  categoryGroup: 'cmf',
  icon: 'CLK',
  badge: 'Home Watchface',
  accentColor: T.accentOrange,
  description: 'Nothing-style asymmetric stacked 72px clock, dual circular gauge cards, and bottom horizon pill.',
  width: 410,
  height: 502,
  widgets: [
    // Top Status Row: Orange dot + Date (left), Phone pill (right)
    mkRect('cmf_home_dot', 'cmf_home_dot', 20, 38, 10, 10, T.accentOrange, { borderRadius: 5 }),
    mkText('cmf_home_date', 'cmf_home_date', 'WED 15 JUL', 38, 28, 180, 30, 22, T.textPrimary, { bold: true }),

    mkCard('cmf_pill_phone', 'cmf_pill_phone', 258, 24, 132, 38, { borderRadius: 999 }),
    mkRect('cmf_pill_phone_dot', 'cmf_pill_phone_dot', 274, 38, 10, 10, T.success, { borderRadius: 5 }),
    mkText('cmf_pill_phone_txt', 'cmf_pill_phone_txt', 'PHONE', 292, 29, 86, 28, 22, T.textSecondary, { bold: true }),

    // Left Column: Asymmetric Stacked Dot-Matrix Clock (Hour white 96px + AM, Min orange 96px + Sec)
    mkText('cmf_home_hour', 'cmf_home_hour', '10', 18, 112, 132, 98, 96, T.textPrimary, { bold: true }),
    mkText('cmf_home_ampm', 'cmf_home_ampm', 'AM', 150, 122, 50, 28, 22, T.textSecondary, { bold: true }),

    mkText('cmf_home_min', 'cmf_home_min', '09', 18, 222, 132, 98, 96, T.accentOrange, { bold: true }),
    mkText('cmf_home_sec', 'cmf_home_sec', '34', 150, 250, 50, 30, 24, T.textPrimary, { bold: true }),
    mkText('cmf_home_seclbl', 'cmf_home_seclbl', 'SEC', 150, 280, 50, 26, 22, T.textSecondary),

    // Right Column: 2 Stacked Circular Gauge Complications (with centered 24x24 icons)
    mkCard('cmf_pill_steps', 'cmf_pill_steps', 206, 118, 184, 104, { borderRadius: 22 }),
    mkArc('cmf_pill_steps_arc', 'cmf_pill_steps_arc', 214, 142, 56, 84, T.accentOrange, T.borderHairline, 5, { startAngle: 270, endAngle: 270 }),
    mkIcon('cmf_pill_steps_ico', 'cmf_pill_steps_ico', ICON_STEPS, 230, 158, 24, { recolor: T.textPrimary }),
    mkText('cmf_pill_steps_val', 'cmf_pill_steps_val', '8,420', 278, 144, 104, 28, 22, T.textPrimary, { bold: true }),
    mkText('cmf_pill_steps_lbl', 'cmf_pill_steps_lbl', 'STEPS', 278, 176, 104, 26, 22, T.textSecondary),

    mkCard('cmf_pill_batt', 'cmf_pill_batt', 206, 236, 184, 104, { borderRadius: 22 }),
    mkArc('cmf_pill_batt_arc', 'cmf_pill_batt_arc', 214, 260, 56, 88, T.textPrimary, T.borderHairline, 5, { startAngle: 270, endAngle: 270 }),
    mkIcon('cmf_pill_batt_ico', 'cmf_pill_batt_ico', ICON_BATTERY, 230, 276, 24, { recolor: T.accentOrange }),
    mkText('cmf_pill_batt_val', 'cmf_pill_batt_val', '88%', 278, 262, 104, 28, 22, T.textPrimary, { bold: true }),
    mkText('cmf_pill_batt_lbl', 'cmf_pill_batt_lbl', 'POWER', 278, 294, 104, 26, 22, T.textSecondary),

    // Bottom Horizon Pill: Heart Rate + Weather
    mkCard('cmf_home_horizon', 'cmf_home_horizon', 40, 392, 330, 66, { borderRadius: 999 }),
    mkIcon('cmf_home_hr_ico', 'cmf_home_hr_ico', ICON_HEART, 66, 413, 24, { recolor: T.accentOrange }),
    mkText('cmf_home_hr_val', 'cmf_home_hr_val', '72 BPM', 100, 411, 100, 28, 22, T.textPrimary, { bold: true }),
    mkRect('cmf_home_div', 'cmf_home_div', 210, 413, 2, 24, T.borderHairline),
    mkIcon('cmf_home_wx_ico', 'cmf_home_wx_ico', ICON_WEATHER_SUN, 228, 413, 24, { recolor: T.textPrimary }),
    mkText('cmf_home_wx_val', 'cmf_home_wx_val', '25C', 262, 411, 80, 28, 22, T.textPrimary, { bold: true }),
  ],
};

// 02. NOTIFICATION SHADE
export const CMF_PRO_NOTIFICATIONS_PKG = {
  id: 'pkg-cmfpro-notifications',
  name: 'CMF Pro Notification Shade',
  category: 'cmf',
  series: 'cmf-pro',
  categoryGroup: 'cmf',
  icon: 'MSG',
  badge: 'Top Tile (1,0)',
  accentColor: T.accentOrange,
  description: 'Pure black notification shade with opaque cards and 80px Clear All button.',
  width: 410,
  height: 502,
  widgets: [
    mkText('cmf_notif_hdr', 'cmf_notif_hdr', 'ALERTS', 20, 32, 220, 36, 28, T.textPrimary, { bold: true }),
    mkBtn('cmf_notif_badge', 'cmf_notif_badge', '3', 322, 28, 68, 42, T.accentOrange, T.textPrimary, { fontSize: 22 }),

    mkCard('cmf_notif_c1', 'cmf_notif_c1', 16, 88, 378, 134, { borderRadius: 24 }),
    mkIcon('cmf_notif_c1_ico', 'cmf_notif_c1_ico', ICON_MESSAGES, 32, 104, 24),
    mkText('cmf_notif_c1_meta', 'cmf_notif_c1_meta', 'Alex - 2m', 68, 102, 290, 28, 22, T.textSecondary),
    mkText('cmf_notif_c1_title', 'cmf_notif_c1_title', 'Lunch at 12?', 32, 136, 340, 34, 28, T.textPrimary, { bold: true }),
    mkText('cmf_notif_c1_body', 'cmf_notif_c1_body', 'Meet at lobby...', 32, 174, 340, 28, 22, T.textSecondary),

    mkCard('cmf_notif_c2', 'cmf_notif_c2', 16, 234, 378, 134, { borderRadius: 24 }),
    mkIcon('cmf_notif_c2_ico', 'cmf_notif_c2_ico', ICON_BELL, 32, 250, 24),
    mkText('cmf_notif_c2_meta', 'cmf_notif_c2_meta', 'Work - 18m', 68, 248, 290, 28, 22, T.textSecondary),
    mkText('cmf_notif_c2_title', 'cmf_notif_c2_title', 'Design Review', 32, 282, 340, 34, 28, T.textPrimary, { bold: true }),
    mkText('cmf_notif_c2_body', 'cmf_notif_c2_body', 'Slides ready', 32, 320, 340, 28, 22, T.textSecondary),

    mkBtn('cmf_notif_clear', 'cmf_notif_clear', 'CLEAR ALL', 16, 384, 378, 82, T.surfaceElevated, T.danger, {
      fontSize: 26,
      borderColor: T.borderHairline,
      borderSize: 1,
    }),
  ],
};

// 03. CONTROL CENTER
export const CMF_PRO_CONTROL_PKG = {
  id: 'pkg-cmfpro-control',
  name: 'CMF Pro Control Center',
  category: 'cmf',
  series: 'cmf-pro',
  categoryGroup: 'cmf',
  icon: 'CTL',
  badge: 'Bottom Tile (1,2)',
  accentColor: T.accentOrange,
  description: '2x3 bento toggles (>=80x80px, Raise fits cleanly) + chunky Brightness slider.',
  width: 410,
  height: 502,
  widgets: [
    mkText('cmf_cc_batt', 'cmf_cc_batt', '88% CHG', 24, 28, 160, 30, 24, T.success, { bold: true }),
    mkIcon('cmf_cc_wifi_ind', 'cmf_cc_wifi_ind', ICON_WIFI, 316, 28, 24),
    mkIcon('cmf_cc_bt_ind', 'cmf_cc_bt_ind', ICON_BLUETOOTH, 354, 28, 24),

    mkBtn('cmf_cc_wifi', 'cmf_cc_wifi', 'Wi-Fi', 16, 74, 184, 92, T.accentOrange, T.textPrimary, { fontSize: 24, borderRadius: 24 }),
    mkBtn('cmf_cc_bt', 'cmf_cc_bt', 'Bluetooth', 210, 74, 184, 92, T.accentOrange, T.textPrimary, { fontSize: 24, borderRadius: 24 }),

    mkBtn('cmf_cc_dnd', 'cmf_cc_dnd', 'DND', 16, 178, 184, 92, T.surfaceElevated, T.textPrimary, { fontSize: 24, borderRadius: 24 }),
    mkBtn('cmf_cc_raise', 'cmf_cc_raise', 'Raise', 210, 178, 184, 92, T.accentOrange, T.textPrimary, { fontSize: 24, borderRadius: 24 }),

    mkBtn('cmf_cc_limit', 'cmf_cc_limit', '80% Limit', 16, 282, 184, 92, T.accentOrange, T.textPrimary, { fontSize: 24, borderRadius: 24 }),
    mkBtn('cmf_cc_settings', 'cmf_cc_settings', 'Settings', 210, 282, 184, 92, T.surfaceElevated, T.textPrimary, {
      fontSize: 24,
      borderRadius: 24,
      onTap: { action: 'navigate_screen', targetScreenId: 'scr-cmfpro-settings', animation: 'slide_left' },
    }),

    mkSlider('cmf_cc_bright', 'cmf_cc_bright', 16, 390, 378, 80, 80),
  ],
};

// 04. ACTIVITY & MOTION
export const CMF_PRO_ACTIVITY_PKG = {
  id: 'pkg-cmfpro-activity',
  name: 'CMF Pro Activity & Motion',
  category: 'cmf',
  series: 'cmf-pro',
  categoryGroup: 'cmf',
  icon: 'ACT',
  badge: 'Right Tile (2,1)',
  accentColor: T.accentOrange,
  description: 'Step arc progress, Distance & Burn opaque cards, and Motion Level action.',
  width: 410,
  height: 502,
  widgets: [
    mkText('cmf_act_hdr', 'cmf_act_hdr', 'ACTIVITY', 20, 28, 370, 36, 28, T.textPrimary, { bold: true, align: 'center' }),
    mkArc('cmf_act_arc', 'cmf_act_arc', 110, 74, 190, 84, T.accentOrange, T.surfaceElevated, 16),
    mkText('cmf_act_steps', 'cmf_act_steps', '8,420', 120, 138, 170, 44, 38, T.textPrimary, { bold: true, align: 'center' }),
    mkText('cmf_act_goal', 'cmf_act_goal', '84% goal', 120, 184, 170, 28, 22, T.textSecondary, { align: 'center' }),

    mkCard('cmf_act_dist_card', 'cmf_act_dist_card', 16, 278, 184, 96, { borderRadius: 22 }),
    mkText('cmf_act_dist_val', 'cmf_act_dist_val', '6.2 km', 30, 294, 156, 34, 28, T.textPrimary, { bold: true }),
    mkText('cmf_act_dist_lbl', 'cmf_act_dist_lbl', 'Distance', 30, 332, 156, 28, 22, T.textSecondary),

    mkCard('cmf_act_burn_card', 'cmf_act_burn_card', 210, 278, 184, 96, { borderRadius: 22 }),
    mkText('cmf_act_burn_val', 'cmf_act_burn_val', '340 kcal', 224, 294, 156, 34, 28, T.textPrimary, { bold: true }),
    mkText('cmf_act_burn_lbl', 'cmf_act_burn_lbl', 'Burn', 224, 332, 156, 28, 22, T.textSecondary),

    mkBtn('cmf_act_motion_btn', 'cmf_act_motion_btn', 'Motion Level', 16, 388, 378, 82, T.surfaceElevated, T.textPrimary, {
      fontSize: 26,
      borderColor: T.borderHairline,
      borderSize: 1,
    }),
  ],
};

// 05. VOICE MEMO
export const CMF_PRO_VOICE_PKG = {
  id: 'pkg-cmfpro-voice',
  name: 'CMF Pro Voice Memo',
  category: 'cmf',
  series: 'cmf-pro',
  categoryGroup: 'cmf',
  icon: 'MIC',
  badge: 'Right Tile (3,1)',
  accentColor: T.accentOrange,
  description: 'Voice recorder with flat segmented bars, 100x100 Record button, and Memo playback.',
  width: 410,
  height: 502,
  widgets: [
    mkText('cmf_vm_hdr', 'cmf_vm_hdr', 'VOICE MEMO', 20, 28, 370, 36, 28, T.textPrimary, { bold: true, align: 'center' }),
    mkText('cmf_vm_timer', 'cmf_vm_timer', '00:14', 60, 74, 290, 56, 48, T.textPrimary, { bold: true, align: 'center' }),

    // Flat solid segmented level meter bars (no glow)
    mkRect('cmf_vm_b1', 'cmf_vm_b1', 82, 162, 16, 24, T.accentOrange, { borderRadius: 4 }),
    mkRect('cmf_vm_b2', 'cmf_vm_b2', 110, 148, 16, 38, T.accentOrange, { borderRadius: 4 }),
    mkRect('cmf_vm_b3', 'cmf_vm_b3', 138, 138, 16, 48, T.accentOrange, { borderRadius: 4 }),
    mkRect('cmf_vm_b4', 'cmf_vm_b4', 166, 150, 16, 36, T.accentOrange, { borderRadius: 4 }),
    mkRect('cmf_vm_b5', 'cmf_vm_b5', 194, 140, 16, 46, T.accentOrange, { borderRadius: 4 }),
    mkRect('cmf_vm_b6', 'cmf_vm_b6', 222, 158, 16, 28, T.surfaceElevated, { borderRadius: 4 }),
    mkRect('cmf_vm_b7', 'cmf_vm_b7', 250, 154, 16, 32, T.surfaceElevated, { borderRadius: 4 }),
    mkRect('cmf_vm_b8', 'cmf_vm_b8', 278, 164, 16, 22, T.surfaceElevated, { borderRadius: 4 }),
    mkRect('cmf_vm_b9', 'cmf_vm_b9', 306, 160, 16, 26, T.surfaceElevated, { borderRadius: 4 }),

    mkBtn('cmf_vm_rec_btn', 'cmf_vm_rec_btn', 'REC', 155, 212, 100, 100, T.accentOrange, T.textPrimary, { fontSize: 26, borderRadius: 999 }),

    mkCard('cmf_vm_card', 'cmf_vm_card', 16, 344, 378, 120, { borderRadius: 22 }),
    mkText('cmf_vm_name', 'cmf_vm_name', 'Memo 01', 34, 366, 220, 34, 28, T.textPrimary, { bold: true }),
    mkText('cmf_vm_dur', 'cmf_vm_dur', '0:24', 34, 408, 140, 28, 22, T.textSecondary),
    mkBtn('cmf_vm_play_btn', 'cmf_vm_play_btn', 'PLAY', 290, 364, 86, 80, T.surfaceElevated, T.textPrimary, { fontSize: 22, borderRadius: 999 }),
  ],
};

// 06. UTILITY HUB
export const CMF_PRO_UTILITIES_PKG = {
  id: 'pkg-cmfpro-utilities',
  name: 'CMF Pro Utility Hub',
  category: 'cmf',
  series: 'cmf-pro',
  categoryGroup: 'cmf',
  icon: 'UTL',
  badge: 'Left Tile (0,1)',
  accentColor: T.accentOrange,
  description: 'Stopwatch, Timer, and Media Control with >=80x80px transport buttons.',
  width: 410,
  height: 502,
  widgets: [
    mkText('cmf_utl_hdr', 'cmf_utl_hdr', 'UTILITIES', 20, 28, 370, 36, 28, T.textPrimary, { bold: true, align: 'center' }),

    mkCard('cmf_utl_sw', 'cmf_utl_sw', 16, 84, 184, 128, { borderRadius: 22 }),
    mkIcon('cmf_utl_sw_ico', 'cmf_utl_sw_ico', ICON_CLOCK, 96, 110, 24),
    mkText('cmf_utl_sw_lbl', 'cmf_utl_sw_lbl', 'Stopwatch', 24, 156, 168, 34, 26, T.textPrimary, { bold: true, align: 'center' }),

    mkCard('cmf_utl_tm', 'cmf_utl_tm', 210, 84, 184, 128, { borderRadius: 22 }),
    mkIcon('cmf_utl_tm_ico', 'cmf_utl_tm_ico', ICON_BELL, 290, 110, 24),
    mkText('cmf_utl_tm_lbl', 'cmf_utl_tm_lbl', 'Timer', 218, 156, 168, 34, 26, T.textPrimary, { bold: true, align: 'center' }),

    mkCard('cmf_utl_media', 'cmf_utl_media', 16, 232, 378, 234, { borderRadius: 24 }),
    mkText('cmf_utl_track', 'cmf_utl_track', 'Midnight City', 32, 254, 346, 36, 28, T.textPrimary, { bold: true, align: 'center' }),
    mkText('cmf_utl_artist', 'cmf_utl_artist', 'M83', 32, 294, 346, 28, 22, T.textSecondary, { align: 'center' }),

    mkBtn('cmf_utl_prev', 'cmf_utl_prev', '<<', 32, 352, 102, 88, T.surfaceElevated, T.textPrimary, { fontSize: 26 }),
    mkBtn('cmf_utl_play', 'cmf_utl_play', 'PLAY', 154, 352, 102, 88, T.accentOrange, T.textPrimary, { fontSize: 24 }),
    mkBtn('cmf_utl_next', 'cmf_utl_next', '>>', 276, 352, 102, 88, T.surfaceElevated, T.textPrimary, { fontSize: 26 }),
  ],
};

// 07. HEALTH & VITALS (MAX30105 / MAX30103)
export const CMF_PRO_HEALTH_PKG = {
  id: 'pkg-cmfpro-health',
  name: 'CMF Pro Health & Vitals',
  category: 'cmf',
  series: 'cmf-pro',
  categoryGroup: 'cmf',
  icon: 'BPM',
  badge: 'Right Tile (4,1)',
  accentColor: T.accentOrange,
  description: 'Heart Rate & SpO2 UI for MAX30105/MAX30103 optical sensor with Measure button.',
  width: 410,
  height: 502,
  widgets: [
    mkText('cmf_hl_hdr', 'cmf_hl_hdr', 'HEALTH', 20, 28, 370, 36, 28, T.textPrimary, { bold: true, align: 'center' }),

    mkCard('cmf_hl_hr_card', 'cmf_hl_hr_card', 16, 78, 378, 174, { borderRadius: 22 }),
    mkText('cmf_hl_bpm_val', 'cmf_hl_bpm_val', '74', 34, 92, 92, 56, 48, T.textPrimary, { bold: true }),
    mkText('cmf_hl_bpm_unit', 'cmf_hl_bpm_unit', 'BPM', 132, 114, 80, 30, 24, T.textSecondary),
    mkIcon('cmf_hl_hr_ico', 'cmf_hl_hr_ico', ICON_HEART, 338, 100, 24, { recolor: T.accentOrange }),
    // Flat pulse bars
    mkRect('cmf_hl_p1', 'cmf_hl_p1', 36, 174, 24, 24, T.surfaceElevated, { borderRadius: 4 }),
    mkRect('cmf_hl_p2', 'cmf_hl_p2', 70, 162, 24, 36, T.accentOrange, { borderRadius: 4 }),
    mkRect('cmf_hl_p3', 'cmf_hl_p3', 104, 152, 24, 46, T.accentOrange, { borderRadius: 4 }),
    mkRect('cmf_hl_p4', 'cmf_hl_p4', 138, 166, 24, 32, T.accentOrange, { borderRadius: 4 }),
    mkRect('cmf_hl_p5', 'cmf_hl_p5', 172, 158, 24, 40, T.accentOrange, { borderRadius: 4 }),
    mkRect('cmf_hl_p6', 'cmf_hl_p6', 206, 174, 24, 24, T.surfaceElevated, { borderRadius: 4 }),
    mkRect('cmf_hl_p7', 'cmf_hl_p7', 240, 170, 24, 28, T.surfaceElevated, { borderRadius: 4 }),
    mkText('cmf_hl_hr_sub', 'cmf_hl_hr_sub', 'Normal - 2m ago', 34, 210, 320, 28, 22, T.textSecondary),

    mkCard('cmf_hl_spo2_card', 'cmf_hl_spo2_card', 16, 266, 378, 94, { borderRadius: 22 }),
    mkText('cmf_hl_spo2_lbl', 'cmf_hl_spo2_lbl', 'SpO2', 34, 298, 86, 30, 24, T.textSecondary),
    mkText('cmf_hl_spo2_val', 'cmf_hl_spo2_val', '98%', 126, 292, 110, 38, 32, T.textPrimary, { bold: true }),
    mkRect('cmf_hl_spo2_dot', 'cmf_hl_spo2_dot', 268, 306, 14, 14, T.success, { borderRadius: 7 }),
    mkText('cmf_hl_spo2_st', 'cmf_hl_spo2_st', 'Good', 292, 298, 84, 30, 24, T.success, { bold: true }),

    mkBtn('cmf_hl_measure', 'cmf_hl_measure', 'Measure', 16, 378, 378, 86, T.accentOrange, T.textPrimary, { fontSize: 28 }),
  ],
};

// 08. GROUPED SETTINGS (Smartphone-Grade Scrollable)
export const CMF_PRO_SETTINGS_PKG = {
  id: 'pkg-cmfpro-settings',
  name: 'CMF Pro Settings',
  category: 'cmf',
  series: 'cmf-pro',
  categoryGroup: 'cmf',
  icon: 'SET',
  badge: 'Settings Page',
  accentColor: T.accentOrange,
  description: 'Grouped smartphone-grade scrollable Settings with >=80px rows.',
  width: 410,
  height: 502,
  widgets: [
    mkBtn('cmf_set_back', 'btn_back', '<-', 16, 24, 80, 64, T.surfaceElevated, T.textPrimary, {
      fontSize: 26,
      onTap: { action: 'navigate_screen', targetScreenId: 'scr-cmfpro-main', animation: 'slide_right' },
    }),
    mkText('cmf_set_hdr', 'cmf_set_hdr', 'SETTINGS', 112, 38, 280, 36, 28, T.textPrimary, { bold: true }),

    mkText('cmf_set_s1', 'cmf_set_s1', 'CONNECTIVITY', 20, 102, 370, 28, 22, T.textSecondary, { bold: true }),
    mkCard('cmf_set_wifi_row', 'cmf_set_wifi_row', 16, 138, 378, 88, {
      borderRadius: 20,
      onTap: { action: 'navigate_screen', targetScreenId: 'scr-cmfpro-keyboard', animation: 'slide_left' },
    }),
    mkIcon('cmf_set_wifi_ico', 'cmf_set_wifi_ico', ICON_WIFI, 38, 170, 24),
    mkText('cmf_set_wifi_t', 'cmf_set_wifi_t', 'Wi-Fi', 80, 148, 260, 34, 28, T.textPrimary, { bold: true }),
    mkText('cmf_set_wifi_v', 'cmf_set_wifi_v', 'Home_5G', 80, 184, 260, 28, 22, T.accentOrange),

    mkCard('cmf_set_bt_row', 'cmf_set_bt_row', 16, 236, 378, 88, { borderRadius: 20 }),
    mkIcon('cmf_set_bt_ico', 'cmf_set_bt_ico', ICON_BLUETOOTH, 38, 268, 24),
    mkText('cmf_set_bt_t', 'cmf_set_bt_t', 'Bluetooth', 80, 246, 260, 34, 28, T.textPrimary, { bold: true }),
    mkText('cmf_set_bt_v', 'cmf_set_bt_v', 'Connected', 80, 282, 260, 28, 22, T.success),

    mkText('cmf_set_s2', 'cmf_set_s2', 'DISPLAY & SOUND', 20, 340, 370, 28, 22, T.textSecondary, { bold: true }),
    mkCard('cmf_set_disp_row', 'cmf_set_disp_row', 16, 376, 378, 88, { borderRadius: 20 }),
    mkIcon('cmf_set_disp_ico', 'cmf_set_disp_ico', ICON_BRIGHTNESS, 38, 408, 24),
    mkText('cmf_set_disp_t', 'cmf_set_disp_t', 'Brightness', 80, 386, 260, 34, 28, T.textPrimary, { bold: true }),
    mkText('cmf_set_disp_v', 'cmf_set_disp_v', '80% - 15s timeout', 80, 422, 260, 28, 22, T.textSecondary),

    mkCard('cmf_set_alarm_row', 'cmf_set_alarm_row', 16, 474, 378, 88, {
      borderRadius: 20,
      onTap: { action: 'navigate_screen', targetScreenId: 'scr-cmfpro-alarm', animation: 'slide_left' },
    }),
    mkIcon('cmf_set_alarm_ico', 'cmf_set_alarm_ico', ICON_CLOCK, 38, 506, 24),
    mkText('cmf_set_alarm_t', 'cmf_set_alarm_t', 'Alarm', 80, 484, 260, 34, 28, T.textPrimary, { bold: true }),
    mkText('cmf_set_alarm_v', 'cmf_set_alarm_v', '06:30 Active', 80, 520, 260, 28, 22, T.textSecondary),

    mkCard('cmf_set_about_row', 'cmf_set_about_row', 16, 572, 378, 88, {
      borderRadius: 20,
      onTap: { action: 'navigate_screen', targetScreenId: 'scr-cmfpro-about', animation: 'slide_left' },
    }),
    mkIcon('cmf_set_about_ico', 'cmf_set_about_ico', ICON_INFO, 38, 604, 24),
    mkText('cmf_set_about_t', 'cmf_set_about_t', 'About & Power', 80, 582, 260, 34, 28, T.textPrimary, { bold: true }),
    mkText('cmf_set_about_v', 'cmf_set_about_v', 'v1.0.0 - Built by HK', 80, 618, 260, 28, 22, T.textSecondary),
  ],
};

// 09. SETTINGS ABOUT & POWER (Built by HK)
export const CMF_PRO_ABOUT_PKG = {
  id: 'pkg-cmfpro-about',
  name: 'CMF Pro About & Power',
  category: 'cmf',
  series: 'cmf-pro',
  categoryGroup: 'cmf',
  icon: 'INF',
  badge: 'About & Power',
  accentColor: T.accentOrange,
  description: 'Firmware version, Built by HK, MCU/Memory specs, Reboot & Sleep actions.',
  width: 410,
  height: 502,
  widgets: [
    mkBtn('cmf_abt_back', 'btn_back', '<-', 16, 24, 80, 64, T.surfaceElevated, T.textPrimary, {
      fontSize: 26,
      onTap: { action: 'navigate_screen', targetScreenId: 'scr-cmfpro-settings', animation: 'slide_right' },
    }),
    mkText('cmf_abt_hdr', 'cmf_abt_hdr', 'ABOUT', 112, 38, 280, 36, 28, T.textPrimary, { bold: true }),

    mkCard('cmf_abt_hero', 'cmf_abt_hero', 16, 102, 378, 108, { borderRadius: 22 }),
    mkText('cmf_abt_os', 'cmf_abt_os', 'CMF Watch OS', 34, 118, 280, 34, 28, T.textPrimary, { bold: true }),
    mkText('cmf_abt_ver', 'cmf_abt_ver', 'v1.0.0', 34, 162, 110, 28, 24, T.accentOrange, { bold: true }),
    mkText('cmf_abt_hk', 'cmf_abt_hk', 'Built by HK', 190, 162, 186, 28, 24, T.textPrimary, { align: 'right' }),

    mkCard('cmf_abt_specs', 'cmf_abt_specs', 16, 222, 378, 148, { borderRadius: 22 }),
    mkText('cmf_abt_mcu_k', 'cmf_abt_mcu_k', 'MCU', 34, 238, 120, 28, 22, T.textSecondary),
    mkText('cmf_abt_mcu_v', 'cmf_abt_mcu_v', 'ESP32-S3', 180, 238, 196, 28, 22, T.textPrimary, { align: 'right' }),
    mkText('cmf_abt_mem_k', 'cmf_abt_mem_k', 'Memory', 34, 282, 120, 28, 22, T.textSecondary),
    mkText('cmf_abt_mem_v', 'cmf_abt_mem_v', '16MB / 8MB', 180, 282, 196, 28, 22, T.textPrimary, { align: 'right' }),
    mkText('cmf_abt_ram_k', 'cmf_abt_ram_k', 'Free RAM', 34, 326, 130, 28, 22, T.textSecondary),
    mkText('cmf_abt_ram_v', 'cmf_abt_ram_v', '214 KB', 180, 326, 196, 28, 22, T.textPrimary, { align: 'right' }),

    mkBtn('cmf_abt_reboot', 'cmf_abt_reboot', 'Reboot', 16, 386, 184, 82, T.surfaceElevated, T.textPrimary, { fontSize: 24 }),
    mkBtn('cmf_abt_sleep', 'cmf_abt_sleep', 'Sleep', 210, 386, 184, 82, T.surfaceElevated, T.danger, { fontSize: 24 }),
  ],
};

// 10. ALARM PAGE
export const CMF_PRO_ALARM_PKG = {
  id: 'pkg-cmfpro-alarm',
  name: 'CMF Pro Alarm',
  category: 'cmf',
  series: 'cmf-pro',
  categoryGroup: 'cmf',
  icon: 'ALM',
  badge: 'Alarm Page',
  accentColor: T.accentOrange,
  description: 'Alarm list with large toggles and + Add Alarm primary button.',
  width: 410,
  height: 502,
  widgets: [
    mkBtn('cmf_alm_back', 'btn_back', '<-', 16, 24, 80, 64, T.surfaceElevated, T.textPrimary, {
      fontSize: 26,
      onTap: { action: 'navigate_screen', targetScreenId: 'scr-cmfpro-settings', animation: 'slide_right' },
    }),
    mkText('cmf_alm_hdr', 'cmf_alm_hdr', 'ALARM', 112, 38, 280, 36, 28, T.textPrimary, { bold: true }),

    mkCard('cmf_alm_c1', 'cmf_alm_c1', 16, 108, 378, 118, { borderRadius: 22 }),
    mkText('cmf_alm_t1', 'cmf_alm_t1', '06:30', 34, 124, 160, 42, 36, T.textPrimary, { bold: true }),
    mkText('cmf_alm_d1', 'cmf_alm_d1', 'Mon - Fri', 34, 174, 180, 28, 22, T.textSecondary),
    mkSwitch('cmf_alm_sw1', 'cmf_alm_sw1', 274, 144, 96, 48, true),

    mkCard('cmf_alm_c2', 'cmf_alm_c2', 16, 238, 378, 118, { borderRadius: 22 }),
    mkText('cmf_alm_t2', 'cmf_alm_t2', '08:00', 34, 254, 160, 42, 36, T.textSecondary, { bold: true }),
    mkText('cmf_alm_d2', 'cmf_alm_d2', 'Sat, Sun', 34, 304, 180, 28, 22, T.textMuted),
    mkSwitch('cmf_alm_sw2', 'cmf_alm_sw2', 274, 274, 96, 48, false),

    mkBtn('cmf_alm_add', 'cmf_alm_add', '+ Add Alarm', 16, 382, 378, 84, T.accentOrange, T.textPrimary, { fontSize: 28 }),
  ],
};

// 11. ON-SCREEN KEYBOARD
export const CMF_PRO_KEYBOARD_PKG = {
  id: 'pkg-cmfpro-keyboard',
  name: 'CMF Pro Keyboard',
  category: 'cmf',
  series: 'cmf-pro',
  categoryGroup: 'cmf',
  icon: 'KEY',
  badge: 'Keyboard Input',
  accentColor: T.accentOrange,
  description: 'High-contrast on-screen QWERTY keyboard bound to Wi-Fi Password textarea.',
  width: 410,
  height: 502,
  widgets: [
    mkBtn('cmf_kb_back', 'btn_back', '<-', 16, 24, 80, 60, T.surfaceElevated, T.textPrimary, {
      fontSize: 26,
      onTap: { action: 'navigate_screen', targetScreenId: 'scr-cmfpro-settings', animation: 'slide_right' },
    }),
    mkText('cmf_kb_hdr', 'cmf_kb_hdr', 'PASSWORD', 112, 38, 280, 30, 24, T.textSecondary, { bold: true }),
    {
      id: 'cmf_kb_textarea',
      name: 'cmf_kb_textarea',
      type: 'textarea',
      x: 16,
      y: 96,
      width: 378,
      height: 76,
      visible: true,
      props: {
        text: 'Home_5G',
        placeholder: 'Enter password...',
        bgColor: T.surfaceCard,
        textColor: T.textPrimary,
        borderColor: T.accentOrange,
        borderSize: 1,
        borderRadius: 18,
        fontSize: 28,
      },
    },
    {
      id: 'cmf_kb_widget',
      name: 'cmf_kb_widget',
      type: 'keyboard',
      x: 12,
      y: 190,
      width: 386,
      height: 288,
      visible: true,
      props: {
        mode: 'TEXT_UPPER',
        targetTextareaId: 'cmf_kb_textarea',
        bgColor: T.bgBlack,
        keyColor: T.surfaceElevated,
        textColor: T.textPrimary,
        accentColor: T.accentOrange,
      },
    },
  ],
};

export const CMF_WATCH_PRO_PACKAGES = [
  CMF_PRO_HOME_PKG,
  CMF_PRO_NOTIFICATIONS_PKG,
  CMF_PRO_CONTROL_PKG,
  CMF_PRO_ACTIVITY_PKG,
  CMF_PRO_VOICE_PKG,
  CMF_PRO_UTILITIES_PKG,
  CMF_PRO_HEALTH_PKG,
  CMF_PRO_SETTINGS_PKG,
  CMF_PRO_ABOUT_PKG,
  CMF_PRO_ALARM_PKG,
  CMF_PRO_KEYBOARD_PKG,
];

// =====================================================================
//  FULL 11-SCREEN OS TEMPLATE (Tileview + Sub-Screens)
// =====================================================================
const bindPage = (widgets, pageId, screenId) =>
  widgets.map((w, idx) => ({
    ...w,
    screenId,
    pageId,
    zIndex: idx,
  }));

export const CMF_WATCH_PRO_OS_TEMPLATE = {
  id: 'tpl-cmf-watch-pro-os',
  name: 'CMF Watch Pro OS (60 FPS AMOLED)',
  targetId: 'esp32s3-devkit',
  badge: 'CMF Pro v1',
  accent: T.accentOrange,
  description: '11-screen CMF Watch OS for 410x502 AMOLED: Home-only fade-to-black wallpaper, >=28px/22px typography, >=80px touch targets, 0% emoji.',
  device: {
    id: 'esp32s3-devkit',
    name: 'ESP32-S3 + CO5300',
    chip: 'ESP32-S3',
    display_controller: 'CO5300',
    interface: 'QSPI',
    width: 410,
    height: 502,
    shape: 'rounded_rect',
    cornerRadius: 120,
    color_depth: 16,
    swap_rgb: true,
  },
  activeScreenId: 'scr-cmfpro-main',
  activePageId: 'page-cmfpro-home',
  screens: [
    {
      id: 'scr-cmfpro-main',
      name: 'CMF Watch Pro Tileview',
      isRoot: true,
      type: 'normal',
      bgColor: T.bgBlack,
      wallpaperMode: 'none',
      statusBarConfig: { enabled: false },
      scroll: { direction: 'none', snapToPage: false, pageIndicator: 'none' },
      pages: [
        { id: 'page-cmfpro-home', name: 'Home Watchface', gridX: 0, gridY: 0, isWatchface: true, role: 'watchface' },
        { id: 'page-cmfpro-notif', name: 'Notification Shade', gridX: 0, gridY: -1, role: 'notifications' },
        { id: 'page-cmfpro-control', name: 'Control Center', gridX: 0, gridY: 1, role: 'control_center' },
        { id: 'page-cmfpro-utilities', name: 'Utility Hub', gridX: -1, gridY: 0 },
        { id: 'page-cmfpro-activity', name: 'Activity & Motion', gridX: 1, gridY: 0 },
        { id: 'page-cmfpro-voice', name: 'Voice Memo', gridX: 2, gridY: 0 },
        { id: 'page-cmfpro-health', name: 'Health & Vitals', gridX: 3, gridY: 0 },
      ],
    },
    {
      id: 'scr-cmfpro-settings',
      name: 'Settings',
      isRoot: false,
      type: 'normal',
      bgColor: T.bgBlack,
      statusBarConfig: { enabled: false },
      scroll: { direction: 'vertical', elastic: false },
      pages: [{ id: 'page-cmfpro-settings', name: 'Settings', gridX: 0, gridY: 0 }],
    },
    {
      id: 'scr-cmfpro-about',
      name: 'About & Power',
      isRoot: false,
      type: 'normal',
      bgColor: T.bgBlack,
      statusBarConfig: { enabled: false },
      pages: [{ id: 'page-cmfpro-about', name: 'About & Power', gridX: 0, gridY: 0 }],
    },
    {
      id: 'scr-cmfpro-alarm',
      name: 'Alarm',
      isRoot: false,
      type: 'normal',
      bgColor: T.bgBlack,
      statusBarConfig: { enabled: false },
      pages: [{ id: 'page-cmfpro-alarm', name: 'Alarm', gridX: 0, gridY: 0 }],
    },
    {
      id: 'scr-cmfpro-keyboard',
      name: 'Wi-Fi Password',
      isRoot: false,
      type: 'normal',
      bgColor: T.bgBlack,
      statusBarConfig: { enabled: false },
      pages: [{ id: 'page-cmfpro-keyboard', name: 'Password', gridX: 0, gridY: 0 }],
    },
  ],
  widgets: {
    'scr-cmfpro-main': [
      ...bindPage(CMF_PRO_HOME_PKG.widgets, 'page-cmfpro-home', 'scr-cmfpro-main'),
      ...bindPage(CMF_PRO_NOTIFICATIONS_PKG.widgets, 'page-cmfpro-notif', 'scr-cmfpro-main'),
      ...bindPage(CMF_PRO_CONTROL_PKG.widgets, 'page-cmfpro-control', 'scr-cmfpro-main'),
      ...bindPage(CMF_PRO_UTILITIES_PKG.widgets, 'page-cmfpro-utilities', 'scr-cmfpro-main'),
      ...bindPage(CMF_PRO_ACTIVITY_PKG.widgets, 'page-cmfpro-activity', 'scr-cmfpro-main'),
      ...bindPage(CMF_PRO_VOICE_PKG.widgets, 'page-cmfpro-voice', 'scr-cmfpro-main'),
      ...bindPage(CMF_PRO_HEALTH_PKG.widgets, 'page-cmfpro-health', 'scr-cmfpro-main'),
    ],
    'scr-cmfpro-settings': bindPage(CMF_PRO_SETTINGS_PKG.widgets, 'page-cmfpro-settings', 'scr-cmfpro-settings'),
    'scr-cmfpro-about': bindPage(CMF_PRO_ABOUT_PKG.widgets, 'page-cmfpro-about', 'scr-cmfpro-about'),
    'scr-cmfpro-alarm': bindPage(CMF_PRO_ALARM_PKG.widgets, 'page-cmfpro-alarm', 'scr-cmfpro-alarm'),
    'scr-cmfpro-keyboard': bindPage(CMF_PRO_KEYBOARD_PKG.widgets, 'page-cmfpro-keyboard', 'scr-cmfpro-keyboard'),
  },
  edges: [
    {
      id: 'edge-cmfpro-cc-settings',
      source: 'scr-cmfpro-main',
      target: 'scr-cmfpro-settings',
      sourceHandle: 'cmf_cc_settings',
      trigger: 'click',
      animation: 'slide_left',
      duration: 200,
    },
    {
      id: 'edge-cmfpro-set-about',
      source: 'scr-cmfpro-settings',
      target: 'scr-cmfpro-about',
      sourceHandle: 'cmf_set_about_row',
      trigger: 'click',
      animation: 'slide_left',
      duration: 200,
    },
    {
      id: 'edge-cmfpro-set-alarm',
      source: 'scr-cmfpro-settings',
      target: 'scr-cmfpro-alarm',
      sourceHandle: 'cmf_set_alarm_row',
      trigger: 'click',
      animation: 'slide_left',
      duration: 200,
    },
    {
      id: 'edge-cmfpro-set-wifi-kb',
      source: 'scr-cmfpro-settings',
      target: 'scr-cmfpro-keyboard',
      sourceHandle: 'cmf_set_wifi_row',
      trigger: 'click',
      animation: 'slide_left',
      duration: 200,
    },
  ],
};
