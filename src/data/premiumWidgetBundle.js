// ── WATCHFORGE PREMIUM WIDGET BUNDLE v2 (DUAL-MOOD) ─────────────────────────
// Complete 12-Screen Smartwatch OS Suite & Modular Component Packages.
// Built according to the premium-ui-builder methodology.
// Strict Performance Invariants: Native + LV_OPA_COVER for large cards,
// canonical radii (0, 8, 16, 20), small component smart bake, zero software shadows.

import {
  ICON_CAMERA, ICON_MAPS, ICON_CALCULATOR, ICON_MESSAGES, ICON_CLOCK, ICON_SETTINGS,
  ICON_WIFI, ICON_BLUETOOTH, ICON_BLE, ICON_TORCH, ICON_DND, ICON_ROTATE, ICON_TOUCH,
  ICON_HEART, ICON_STEPS, ICON_FIRE, ICON_SPO2, ICON_WORKOUT, ICON_SLEEP,
  ICON_PLAY, ICON_PREV, ICON_NEXT, ICON_VOLUME, ICON_MUSIC,
  ICON_BRIGHTNESS, ICON_WEATHER_SUN, ICON_WEATHER_CLOUD, ICON_MOBILE_DATA,
  ICON_INFO, ICON_BATTERY, ICON_SEARCH, ICON_CHECK, ICON_ARROW_UP,
} from './iconLibrary.js';

import {
  MINIMAL_DARK_ELEGANT,
  VIBRANT_COLORFUL_MODERN,
  getPremiumTheme,
  createPremiumCardProps,
  createPremiumButtonProps
} from './premiumThemeTokens.js';

export const CO5300_DEVICE = {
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
  description: '410x502 High-Density AMOLED Smartwatch Display',
  badge: 'Ultra',
  accent: '#10b981',
};

/**
 * Builds the complete 12-screen widget suite under a chosen mood theme.
 * @param {'minimal'|'vibrant'} [mood='minimal']
 */
export function buildPremiumWidgetSuite(mood = 'minimal') {
  const t = getPremiumTheme(mood);

  // ── 1. WATCHFACE ──────────────────────────────────────────────────────────
  const watchfaceWidgets = [
    {
      subId: 'wf-card-base',
      name: 'premium_wf_base',
      type: 'rect',
      x: 0, y: 0, width: 330, height: 420, zIndex: 0,
      props: createPremiumCardProps(t, { overrides: { bgColor: t.bgBase, borderSize: 0 } })
    },
    {
      subId: 'wf-date-pill',
      name: 'premium_wf_date',
      type: 'text',
      x: 20, y: 36, width: 290, height: 26, zIndex: 1,
      props: {
        text: 'MON 24 OCT',
        fontSize: 13,
        color: t.accentPrimary,
        fontFamily: t.font,
        letterSpacing: 3,
        fontStyle: '600',
        align: 'center'
      }
    },
    {
      subId: 'wf-hero-clock',
      name: 'premium_wf_clock',
      type: 'clock',
      x: 15, y: 72, width: 300, height: 80, zIndex: 2,
      props: {
        fontSize: 64,
        color: t.textPrimary,
        fontFamily: t.font,
        letterSpacing: 4,
        showSeconds: false,
        format12h: false,
        align: 'center'
      }
    },
    {
      subId: 'wf-status-sec',
      name: 'premium_wf_subtext',
      type: 'text',
      x: 20, y: 160, width: 290, height: 20, zIndex: 3,
      props: {
        text: 'SEC 42  -  GMT+7',
        fontSize: 11,
        color: t.textSecondary,
        fontFamily: t.font,
        align: 'center',
        letterSpacing: 1
      }
    },
    {
      subId: 'wf-comp-bat',
      name: 'premium_wf_card_bat',
      type: 'rect',
      x: 10, y: 200, width: 145, height: 100, zIndex: 4,
      props: createPremiumCardProps(t, { borderRadius: 18 })
    },
    {
      subId: 'wf-bat-val',
      name: 'premium_wf_bat_val',
      type: 'text',
      x: 26, y: 220, width: 115, height: 32, zIndex: 5,
      props: {
        text: '[BAT] 84%',
        fontSize: 20,
        color: t.accentSuccess,
        fontFamily: t.font,
        fontStyle: '700'
      }
    },
    {
      subId: 'wf-bat-lbl',
      name: 'premium_wf_bat_lbl',
      type: 'text',
      x: 26, y: 258, width: 115, height: 18, zIndex: 6,
      props: {
        text: 'Battery Life',
        fontSize: 11,
        color: t.textSecondary,
        fontFamily: t.font
      }
    },
    {
      subId: 'wf-comp-steps',
      name: 'premium_wf_card_steps',
      type: 'rect',
      x: 175, y: 200, width: 145, height: 100, zIndex: 7,
      props: createPremiumCardProps(t, { borderRadius: 18 })
    },
    {
      subId: 'wf-steps-val',
      name: 'premium_wf_steps_val',
      type: 'text',
      x: 191, y: 220, width: 115, height: 32, zIndex: 8,
      props: {
        text: '[STEPS] 6,420',
        fontSize: 18,
        color: t.accentWarm,
        fontFamily: t.font,
        fontStyle: '700'
      }
    },
    {
      subId: 'wf-steps-lbl',
      name: 'premium_wf_steps_lbl',
      type: 'text',
      x: 191, y: 258, width: 115, height: 18, zIndex: 9,
      props: {
        text: 'Goal: 8,000',
        fontSize: 11,
        color: t.textSecondary,
        fontFamily: t.font
      }
    },
    {
      subId: 'wf-banner',
      name: 'premium_wf_event_card',
      type: 'rect',
      x: 10, y: 316, width: 310, height: 60, zIndex: 10,
      props: createPremiumCardProps(t, { alt: true, borderRadius: 16 })
    },
    {
      subId: 'wf-banner-txt',
      name: 'premium_wf_event_txt',
      type: 'text',
      x: 26, y: 334, width: 278, height: 22, zIndex: 11,
      props: {
        text: 'Next: Architecture Review at 13:00',
        fontSize: 12,
        color: t.textPrimary,
        fontFamily: t.font,
        fontStyle: '500'
      }
    }
  ];

  // ── 2. ACTIVITY RINGS ─────────────────────────────────────────────────────
  const activityRingsWidgets = [
    {
      subId: 'act-title',
      name: 'premium_act_title',
      type: 'text',
      x: 0, y: 8, width: 330, height: 22, zIndex: 0,
      props: { text: 'DAILY ACTIVITY', fontSize: 11, letterSpacing: 2, color: t.accentPrimary, fontFamily: t.font, fontStyle: '700', align: 'center' }
    },
    {
      subId: 'act-rings',
      name: 'premium_act_rings',
      type: 'activity_rings',
      x: 65, y: 32, width: 200, height: 200, zIndex: 1,
      props: {
        ring1Value: 82,
        ring2Value: 64,
        ring3Value: 50,
        ring1Color: t.accentDanger,
        ring1BgColor: '#2b1517',
        ring1Thickness: 12,
        color1: t.accentDanger,
        ring2Color: t.accentSuccess,
        ring2BgColor: '#102e22',
        ring2Thickness: 10,
        color2: t.accentSuccess,
        ring3Color: t.accentPrimary,
        ring3BgColor: '#0e2638',
        ring3Thickness: 10,
        color3: t.accentPrimary,
        showCenterText: true,
        centerMode: 'custom',
        centerCustomText: '82%',
        centerSubText: 'GOAL',
        centerColor: '#ffffff',
        centerSubColor: t.textSecondary
      }
    },
    // Move Card (Flame Icon Badge + Red Accent)
    {
      subId: 'act-card-move',
      name: 'premium_act_card_move',
      type: 'rect',
      x: 0, y: 242, width: 330, height: 56, zIndex: 2,
      props: createPremiumCardProps(t, { borderRadius: 16 })
    },
    {
      subId: 'act-ico-bg-move',
      name: 'premium_act_ico_bg_move',
      type: 'rect',
      x: 10, y: 250, width: 40, height: 40, zIndex: 3,
      props: { bgColor: 'rgba(239, 68, 68, 0.16)', borderRadius: 12, borderSize: 1, borderColor: t.accentDanger }
    },
    {
      subId: 'act-ico-move',
      name: 'premium_act_ico_move',
      type: 'image',
      x: 18, y: 258, width: 24, height: 24, zIndex: 4,
      props: { src: ICON_FIRE }
    },
    {
      subId: 'act-lbl-move',
      name: 'premium_act_lbl_move',
      type: 'text',
      x: 60, y: 250, width: 110, height: 20, zIndex: 5,
      props: { text: 'MOVE', fontSize: 13, color: t.accentDanger, fontFamily: t.font, fontStyle: '700' }
    },
    {
      subId: 'act-sub-move',
      name: 'premium_act_sub_move',
      type: 'text',
      x: 60, y: 270, width: 110, height: 16, zIndex: 6,
      props: { text: 'Active Calories', fontSize: 10, color: t.textSecondary, fontFamily: t.font }
    },
    {
      subId: 'act-val-move',
      name: 'premium_act_val_move',
      type: 'text',
      x: 170, y: 258, width: 146, height: 24, zIndex: 7,
      props: { text: '492 / 600 kcal', fontSize: 13, color: t.textPrimary, fontFamily: t.font, fontStyle: '600', align: 'right' }
    },
    // Exercise Card (Workout Icon Badge + Green Accent)
    {
      subId: 'act-card-ex',
      name: 'premium_act_card_exercise',
      type: 'rect',
      x: 0, y: 306, width: 330, height: 56, zIndex: 8,
      props: createPremiumCardProps(t, { borderRadius: 16 })
    },
    {
      subId: 'act-ico-bg-ex',
      name: 'premium_act_ico_bg_ex',
      type: 'rect',
      x: 10, y: 314, width: 40, height: 40, zIndex: 9,
      props: { bgColor: 'rgba(16, 185, 129, 0.16)', borderRadius: 12, borderSize: 1, borderColor: t.accentSuccess }
    },
    {
      subId: 'act-ico-ex',
      name: 'premium_act_ico_ex',
      type: 'image',
      x: 18, y: 322, width: 24, height: 24, zIndex: 10,
      props: { src: ICON_WORKOUT }
    },
    {
      subId: 'act-lbl-ex',
      name: 'premium_act_lbl_exercise',
      type: 'text',
      x: 60, y: 314, width: 110, height: 20, zIndex: 11,
      props: { text: 'EXERCISE', fontSize: 13, color: t.accentSuccess, fontFamily: t.font, fontStyle: '700' }
    },
    {
      subId: 'act-sub-ex',
      name: 'premium_act_sub_ex',
      type: 'text',
      x: 60, y: 334, width: 110, height: 16, zIndex: 12,
      props: { text: 'Workout & Run', fontSize: 10, color: t.textSecondary, fontFamily: t.font }
    },
    {
      subId: 'act-val-ex',
      name: 'premium_act_val_exercise',
      type: 'text',
      x: 170, y: 322, width: 146, height: 24, zIndex: 13,
      props: { text: '38 / 30 min', fontSize: 13, color: t.textPrimary, fontFamily: t.font, fontStyle: '600', align: 'right' }
    },
    // Stand Card (Arrow Up Icon Badge + Blue Accent)
    {
      subId: 'act-card-st',
      name: 'premium_act_card_stand',
      type: 'rect',
      x: 0, y: 370, width: 330, height: 56, zIndex: 14,
      props: createPremiumCardProps(t, { borderRadius: 16 })
    },
    {
      subId: 'act-ico-bg-st',
      name: 'premium_act_ico_bg_st',
      type: 'rect',
      x: 10, y: 378, width: 40, height: 40, zIndex: 15,
      props: { bgColor: 'rgba(6, 182, 212, 0.16)', borderRadius: 12, borderSize: 1, borderColor: t.accentPrimary }
    },
    {
      subId: 'act-ico-st',
      name: 'premium_act_ico_st',
      type: 'image',
      x: 18, y: 386, width: 24, height: 24, zIndex: 16,
      props: { src: ICON_ARROW_UP }
    },
    {
      subId: 'act-lbl-st',
      name: 'premium_act_lbl_stand',
      type: 'text',
      x: 60, y: 378, width: 110, height: 20, zIndex: 17,
      props: { text: 'STAND', fontSize: 13, color: t.accentPrimary, fontFamily: t.font, fontStyle: '700' }
    },
    {
      subId: 'act-sub-st',
      name: 'premium_act_sub_st',
      type: 'text',
      x: 60, y: 398, width: 110, height: 16, zIndex: 18,
      props: { text: 'Idle Breaks', fontSize: 10, color: t.textSecondary, fontFamily: t.font }
    },
    {
      subId: 'act-val-st',
      name: 'premium_act_val_stand',
      type: 'text',
      x: 170, y: 386, width: 146, height: 24, zIndex: 19,
      props: { text: '10 / 12 hr', fontSize: 13, color: t.textPrimary, fontFamily: t.font, fontStyle: '600', align: 'right' }
    }
  ];

  // ── 3. MUSIC PLAYER ───────────────────────────────────────────────────────
  const musicWidgets = [
    {
      subId: 'mus-card-main',
      name: 'premium_music_card',
      type: 'rect',
      x: 0, y: 10, width: 330, height: 244, zIndex: 0,
      props: createPremiumCardProps(t, { borderRadius: 22 })
    },
    {
      subId: 'mus-album-art',
      name: 'premium_music_art',
      type: 'rect',
      x: 20, y: 26, width: 68, height: 68, zIndex: 1,
      props: {
        bgColor: t.cardBgAlt,
        borderRadius: 16,
        borderColor: t.divider,
        borderSize: 1
      }
    },
    {
      subId: 'mus-art-icon',
      name: 'premium_music_art_icon',
      type: 'image',
      x: 38, y: 44, width: 32, height: 32, zIndex: 2,
      props: { src: ICON_MUSIC }
    },
    {
      subId: 'mus-title',
      name: 'premium_music_title',
      type: 'text',
      x: 104, y: 34, width: 206, height: 24, zIndex: 3,
      props: { text: 'Midnight City', fontSize: 16, color: t.textPrimary, fontFamily: t.font, fontStyle: '600' }
    },
    {
      subId: 'mus-artist',
      name: 'premium_music_artist',
      type: 'text',
      x: 104, y: 62, width: 206, height: 20, zIndex: 4,
      props: { text: 'M83 - Hurry Up, We Are Dreaming', fontSize: 12, color: t.textSecondary, fontFamily: t.font }
    },
    {
      subId: 'mus-slider-prog',
      name: 'premium_music_scrubber',
      type: 'slider',
      x: 20, y: 114, width: 290, height: 18, zIndex: 5,
      props: {
        value: 48, min: 0, max: 100,
        activeColor: t.accentPrimary, trackColor: t.divider, knobColor: t.textPrimary,
        trackHeight: 6, knobSize: 10
      }
    },
    {
      subId: 'mus-time-cur',
      name: 'premium_music_time_cur',
      type: 'text',
      x: 20, y: 136, width: 60, height: 16, zIndex: 6,
      props: { text: '1:54', fontSize: 10, color: t.textSecondary, fontFamily: t.font }
    },
    {
      subId: 'mus-time-rem',
      name: 'premium_music_time_rem',
      type: 'text',
      x: 250, y: 136, width: 60, height: 16, zIndex: 7,
      props: { text: '-2:10', fontSize: 10, color: t.textSecondary, fontFamily: t.font, align: 'right' }
    },
    {
      subId: 'mus-btn-prev',
      name: 'premium_music_prev',
      type: 'button',
      x: 48, y: 164, width: 56, height: 56, zIndex: 8,
      props: createPremiumButtonProps(t, { icon: ICON_PREV, label: '', borderRadius: 16 })
    },
    {
      subId: 'mus-btn-play',
      name: 'premium_music_play',
      type: 'button',
      x: 125, y: 156, width: 80, height: 72, zIndex: 9,
      props: createPremiumButtonProps(t, { icon: ICON_PLAY, label: '', bgColor: t.accentPrimary, borderRadius: 20 })
    },
    {
      subId: 'mus-btn-next',
      name: 'premium_music_next',
      type: 'button',
      x: 226, y: 164, width: 56, height: 56, zIndex: 10,
      props: createPremiumButtonProps(t, { icon: ICON_NEXT, label: '', borderRadius: 16 })
    },
    {
      subId: 'mus-card-vol',
      name: 'premium_music_vol_card',
      type: 'rect',
      x: 0, y: 268, width: 330, height: 64, zIndex: 11,
      props: createPremiumCardProps(t, { alt: true, borderRadius: 18 })
    },
    {
      subId: 'mus-vol-slider',
      name: 'premium_music_vol_slider',
      type: 'slider',
      x: 20, y: 290, width: 290, height: 20, zIndex: 12,
      props: {
        value: 70, min: 0, max: 100,
        activeColor: t.accentSecondary, trackColor: t.divider, knobColor: t.textPrimary,
        trackHeight: 6, knobSize: 10
      }
    }
  ];

  // ── 4. HEALTH BIOMETRICS ──────────────────────────────────────────────────
  const healthWidgets = [
    // Heart Rate
    {
      subId: 'hlt-card-hr',
      name: 'premium_health_card_hr',
      type: 'rect',
      x: 0, y: 10, width: 330, height: 124, zIndex: 0,
      props: createPremiumCardProps(t, { borderRadius: 20 })
    },
    {
      subId: 'hlt-hr-title',
      name: 'premium_health_hr_title',
      type: 'text',
      x: 20, y: 24, width: 200, height: 20, zIndex: 1,
      props: { text: 'HEART RATE', fontSize: 11, letterSpacing: 2, color: t.accentDanger, fontFamily: t.font, fontStyle: '700' }
    },
    {
      subId: 'hlt-hr-val',
      name: 'premium_health_hr_val',
      type: 'text',
      x: 20, y: 48, width: 140, height: 44, zIndex: 2,
      props: { text: '78', fontSize: 38, color: t.textPrimary, fontFamily: t.font, fontStyle: '700' }
    },
    {
      subId: 'hlt-hr-unit',
      name: 'premium_health_hr_unit',
      type: 'text',
      x: 82, y: 64, width: 60, height: 20, zIndex: 3,
      props: { text: 'BPM', fontSize: 12, color: t.textSecondary, fontFamily: t.font }
    },
    {
      subId: 'hlt-hr-stat',
      name: 'premium_health_hr_stat',
      type: 'text',
      x: 20, y: 98, width: 290, height: 20, zIndex: 4,
      props: { text: 'Resting 62  -  Peak 136 BPM', fontSize: 11, color: t.textSecondary, fontFamily: t.font }
    },
    // SpO2
    {
      subId: 'hlt-card-spo2',
      name: 'premium_health_card_spo2',
      type: 'rect',
      x: 0, y: 146, width: 330, height: 116, zIndex: 5,
      props: createPremiumCardProps(t, { borderRadius: 20 })
    },
    {
      subId: 'hlt-spo2-title',
      name: 'premium_health_spo2_title',
      type: 'text',
      x: 20, y: 160, width: 200, height: 20, zIndex: 6,
      props: { text: 'BLOOD OXYGEN', fontSize: 11, letterSpacing: 2, color: t.accentPrimary, fontFamily: t.font, fontStyle: '700' }
    },
    {
      subId: 'hlt-spo2-val',
      name: 'premium_health_spo2_val',
      type: 'text',
      x: 20, y: 184, width: 140, height: 42, zIndex: 7,
      props: { text: '98%', fontSize: 34, color: t.textPrimary, fontFamily: t.font, fontStyle: '700' }
    },
    {
      subId: 'hlt-spo2-stat',
      name: 'premium_health_spo2_stat',
      type: 'text',
      x: 20, y: 232, width: 290, height: 20, zIndex: 8,
      props: { text: 'Normal Range  -  Updated 8m ago', fontSize: 11, color: t.textSecondary, fontFamily: t.font }
    },
    // Stress
    {
      subId: 'hlt-card-stress',
      name: 'premium_health_card_stress',
      type: 'rect',
      x: 0, y: 274, width: 330, height: 116, zIndex: 9,
      props: createPremiumCardProps(t, { borderRadius: 20 })
    },
    {
      subId: 'hlt-stress-title',
      name: 'premium_health_stress_title',
      type: 'text',
      x: 20, y: 288, width: 200, height: 20, zIndex: 10,
      props: { text: 'STRESS LEVEL', fontSize: 11, letterSpacing: 2, color: t.accentSuccess, fontFamily: t.font, fontStyle: '700' }
    },
    {
      subId: 'hlt-stress-val',
      name: 'premium_health_stress_val',
      type: 'text',
      x: 20, y: 312, width: 140, height: 42, zIndex: 11,
      props: { text: '24', fontSize: 34, color: t.textPrimary, fontFamily: t.font, fontStyle: '700' }
    },
    {
      subId: 'hlt-stress-stat',
      name: 'premium_health_stress_stat',
      type: 'text',
      x: 20, y: 360, width: 290, height: 20, zIndex: 12,
      props: { text: 'Relaxed  -  Baseline stable', fontSize: 11, color: t.textSecondary, fontFamily: t.font }
    }
  ];

  // ── 5. CONTROL CENTER ─────────────────────────────────────────────────────
  const controlCenterWidgets = [
    {
      subId: 'cc-title',
      name: 'premium_cc_title',
      type: 'text',
      x: 0, y: 10, width: 330, height: 22, zIndex: 0,
      props: { text: 'CONTROL CENTER', fontSize: 11, letterSpacing: 3, color: t.accentPrimary, fontFamily: t.font, fontStyle: '700' }
    },
    {
      subId: 'cc-slider-bright',
      name: 'premium_cc_brightness',
      type: 'slider',
      x: 0, y: 40, width: 330, height: 24, zIndex: 1,
      props: {
        value: 75, min: 0, max: 100,
        activeColor: t.accentWarning, trackColor: t.divider, knobColor: t.textPrimary,
        trackHeight: 8, knobSize: 10
      }
    },
    {
      subId: 'cc-slider-vol',
      name: 'premium_cc_volume',
      type: 'slider',
      x: 0, y: 74, width: 330, height: 24, zIndex: 2,
      props: {
        value: 65, min: 0, max: 100,
        activeColor: t.accentPrimary, trackColor: t.divider, knobColor: t.textPrimary,
        trackHeight: 8, knobSize: 10
      }
    },
    // Row 0 (102x80, Smart Bake)
    {
      subId: 'cc-btn-wifi',
      name: 'premium_cc_btn_wifi',
      type: 'button',
      x: 0, y: 114, width: 102, height: 80, zIndex: 3,
      props: createPremiumButtonProps(t, { label: 'Wi-Fi', icon: ICON_WIFI, borderRadius: 18 })
    },
    {
      subId: 'cc-btn-bt',
      name: 'premium_cc_btn_bt',
      type: 'button',
      x: 114, y: 114, width: 102, height: 80, zIndex: 4,
      props: createPremiumButtonProps(t, { label: 'Bluetooth', icon: ICON_BLUETOOTH, borderRadius: 18 })
    },
    {
      subId: 'cc-btn-cell',
      name: 'premium_cc_btn_cell',
      type: 'button',
      x: 228, y: 114, width: 102, height: 80, zIndex: 5,
      props: createPremiumButtonProps(t, { label: 'Cellular', icon: ICON_MOBILE_DATA, borderRadius: 18 })
    },
    // Row 1 (102x80, Smart Bake)
    {
      subId: 'cc-btn-torch',
      name: 'premium_cc_btn_torch',
      type: 'button',
      x: 0, y: 206, width: 102, height: 80, zIndex: 6,
      props: createPremiumButtonProps(t, { label: 'Flashlight', icon: ICON_TORCH, borderRadius: 18 })
    },
    {
      subId: 'cc-btn-dnd',
      name: 'premium_cc_btn_dnd',
      type: 'button',
      x: 114, y: 206, width: 102, height: 80, zIndex: 7,
      props: createPremiumButtonProps(t, { label: 'Silent', icon: ICON_DND, borderRadius: 18 })
    },
    {
      subId: 'cc-btn-eco',
      name: 'premium_cc_btn_eco',
      type: 'button',
      x: 228, y: 206, width: 102, height: 80, zIndex: 8,
      props: createPremiumButtonProps(t, { label: 'Eco Mode', icon: ICON_BATTERY, borderRadius: 18 })
    },
    {
      subId: 'cc-status-card',
      name: 'premium_cc_status_strip',
      type: 'rect',
      x: 0, y: 300, width: 330, height: 52, zIndex: 9,
      props: createPremiumCardProps(t, { alt: true, borderRadius: 16 })
    },
    {
      subId: 'cc-status-txt',
      name: 'premium_cc_status_txt',
      type: 'text',
      x: 20, y: 316, width: 290, height: 20, zIndex: 10,
      props: { text: 'CO5300 AMOLED  -  60 FPS Active', fontSize: 11, color: t.textSecondary, fontFamily: t.font }
    }
  ];

  // ── 6. NOTIFICATION CENTER ────────────────────────────────────────────────
  const notificationWidgets = [
    {
      subId: 'notif-hdr',
      name: 'premium_notif_title',
      type: 'text',
      x: 0, y: 10, width: 330, height: 24, zIndex: 0,
      props: { text: 'NOTIFICATIONS (3)', fontSize: 11, letterSpacing: 2, color: t.accentPrimary, fontFamily: t.font, fontStyle: '700' }
    },
    {
      subId: 'notif-c1',
      name: 'premium_notif_card_1',
      type: 'rect',
      x: 0, y: 44, width: 330, height: 82, zIndex: 1,
      props: createPremiumCardProps(t, { borderRadius: 18 })
    },
    {
      subId: 'notif-c1-sender',
      name: 'premium_notif_c1_sender',
      type: 'text',
      x: 20, y: 56, width: 180, height: 20, zIndex: 2,
      props: { text: 'Sarah Miller', fontSize: 13, color: t.textPrimary, fontFamily: t.font, fontStyle: '600' }
    },
    {
      subId: 'notif-c1-time',
      name: 'premium_notif_c1_time',
      type: 'text',
      x: 220, y: 56, width: 90, height: 18, zIndex: 3,
      props: { text: '2m ago', fontSize: 10, color: t.textSecondary, fontFamily: t.font, align: 'right' }
    },
    {
      subId: 'notif-c1-msg',
      name: 'premium_notif_c1_msg',
      type: 'text',
      x: 20, y: 80, width: 290, height: 36, zIndex: 4,
      props: { text: 'Are we still meeting at 3 PM for the product review?', fontSize: 11, color: t.textSecondary, fontFamily: t.font }
    },
    {
      subId: 'notif-c2',
      name: 'premium_notif_card_2',
      type: 'rect',
      x: 0, y: 136, width: 330, height: 82, zIndex: 5,
      props: createPremiumCardProps(t, { borderRadius: 18 })
    },
    {
      subId: 'notif-c2-sender',
      name: 'premium_notif_c2_sender',
      type: 'text',
      x: 20, y: 148, width: 180, height: 20, zIndex: 6,
      props: { text: 'Calendar Alert', fontSize: 13, color: t.textPrimary, fontFamily: t.font, fontStyle: '600' }
    },
    {
      subId: 'notif-c2-time',
      name: 'premium_notif_c2_time',
      type: 'text',
      x: 220, y: 148, width: 90, height: 18, zIndex: 7,
      props: { text: '15m ago', fontSize: 10, color: t.textSecondary, fontFamily: t.font, align: 'right' }
    },
    {
      subId: 'notif-c2-msg',
      name: 'premium_notif_c2_msg',
      type: 'text',
      x: 20, y: 172, width: 290, height: 36, zIndex: 8,
      props: { text: 'Design Architecture Review starting in 15 minutes', fontSize: 11, color: t.textSecondary, fontFamily: t.font }
    },
    {
      subId: 'notif-c3',
      name: 'premium_notif_card_3',
      type: 'rect',
      x: 0, y: 228, width: 330, height: 82, zIndex: 9,
      props: createPremiumCardProps(t, { borderRadius: 18 })
    },
    {
      subId: 'notif-c3-sender',
      name: 'premium_notif_c3_sender',
      type: 'text',
      x: 20, y: 240, width: 180, height: 20, zIndex: 10,
      props: { text: 'System Update', fontSize: 13, color: t.textPrimary, fontFamily: t.font, fontStyle: '600' }
    },
    {
      subId: 'notif-c3-time',
      name: 'premium_notif_c3_time',
      type: 'text',
      x: 220, y: 240, width: 90, height: 18, zIndex: 11,
      props: { text: '1h ago', fontSize: 10, color: t.textSecondary, fontFamily: t.font, align: 'right' }
    },
    {
      subId: 'notif-c3-msg',
      name: 'premium_notif_c3_msg',
      type: 'text',
      x: 20, y: 264, width: 290, height: 36, zIndex: 12,
      props: { text: 'WatchForge Firmware v2.4 download complete', fontSize: 11, color: t.textSecondary, fontFamily: t.font }
    },
    {
      subId: 'notif-btn-clear',
      name: 'premium_notif_clear_btn',
      type: 'button',
      x: 65, y: 326, width: 200, height: 44, zIndex: 13,
      props: createPremiumButtonProps(t, { label: 'Clear All Notifications', layout: 'center', borderRadius: 22 })
    }
  ];



  // ── 8. WEATHER (NEW) ──────────────────────────────────────────────────────
  const weatherWidgets = [
    {
      subId: 'wth-loc',
      name: 'premium_weather_city',
      type: 'text',
      x: 0, y: 12, width: 330, height: 20, zIndex: 0,
      props: { text: 'SAN FRANCISCO', fontSize: 11, letterSpacing: 3, color: t.accentPrimary, fontFamily: t.font, fontStyle: '700', align: 'center' }
    },
    {
      subId: 'wth-temp',
      name: 'premium_weather_temp',
      type: 'text',
      x: 0, y: 34, width: 330, height: 60, zIndex: 1,
      props: { text: '28 C', fontSize: 52, color: t.textPrimary, fontFamily: t.font, fontStyle: '700', align: 'center' }
    },
    {
      subId: 'wth-desc',
      name: 'premium_weather_desc',
      type: 'text',
      x: 0, y: 96, width: 330, height: 22, zIndex: 2,
      props: { text: 'Partly Cloudy  -  H:31  L:24 C', fontSize: 12, color: t.textSecondary, fontFamily: t.font, align: 'center' }
    },
    {
      subId: 'wth-card-stat',
      name: 'premium_weather_stats',
      type: 'rect',
      x: 0, y: 128, width: 330, height: 56, zIndex: 3,
      props: createPremiumCardProps(t, { alt: true, borderRadius: 16 })
    },
    {
      subId: 'wth-txt-stat',
      name: 'premium_weather_stat_txt',
      type: 'text',
      x: 16, y: 146, width: 298, height: 20, zIndex: 4,
      props: { text: 'Humidity: 68%   |   UV: 4   |   Wind: 14 km/h', fontSize: 11, color: t.textPrimary, fontFamily: t.font, align: 'center' }
    },
    {
      subId: 'wth-fc-hdr',
      name: 'premium_weather_fc_title',
      type: 'text',
      x: 0, y: 196, width: 330, height: 20, zIndex: 5,
      props: { text: '4-DAY FORECAST', fontSize: 10, letterSpacing: 2, color: t.accentPrimary, fontFamily: t.font, fontStyle: '700' }
    },
    // 4 Days Forecast Strip (each 76x96, y: 222)
    {
      subId: 'wth-d1',
      name: 'premium_weather_d1',
      type: 'rect',
      x: 0, y: 222, width: 76, height: 96, zIndex: 6,
      props: createPremiumCardProps(t, { borderRadius: 16 })
    },
    {
      subId: 'wth-d1-day',
      name: 'premium_weather_d1_day',
      type: 'text',
      x: 0, y: 232, width: 76, height: 18, zIndex: 7,
      props: { text: 'TODAY', fontSize: 10, color: t.accentPrimary, fontFamily: t.font, fontStyle: '700', align: 'center' }
    },
    {
      subId: 'wth-d1-t',
      name: 'premium_weather_d1_temp',
      type: 'text',
      x: 0, y: 278, width: 76, height: 22, zIndex: 8,
      props: { text: '28 C', fontSize: 14, color: t.textPrimary, fontFamily: t.font, fontStyle: '600', align: 'center' }
    },
    {
      subId: 'wth-d2',
      name: 'premium_weather_d2',
      type: 'rect',
      x: 84, y: 222, width: 76, height: 96, zIndex: 9,
      props: createPremiumCardProps(t, { borderRadius: 16 })
    },
    {
      subId: 'wth-d2-day',
      name: 'premium_weather_d2_day',
      type: 'text',
      x: 84, y: 232, width: 76, height: 18, zIndex: 10,
      props: { text: 'TUE', fontSize: 10, color: t.textSecondary, fontFamily: t.font, fontStyle: '700', align: 'center' }
    },
    {
      subId: 'wth-d2-t',
      name: 'premium_weather_d2_temp',
      type: 'text',
      x: 84, y: 278, width: 76, height: 22, zIndex: 11,
      props: { text: '26 C', fontSize: 14, color: t.textPrimary, fontFamily: t.font, fontStyle: '600', align: 'center' }
    },
    {
      subId: 'wth-d3',
      name: 'premium_weather_d3',
      type: 'rect',
      x: 168, y: 222, width: 76, height: 96, zIndex: 12,
      props: createPremiumCardProps(t, { borderRadius: 16 })
    },
    {
      subId: 'wth-d3-day',
      name: 'premium_weather_d3_day',
      type: 'text',
      x: 168, y: 232, width: 76, height: 18, zIndex: 13,
      props: { text: 'WED', fontSize: 10, color: t.textSecondary, fontFamily: t.font, fontStyle: '700', align: 'center' }
    },
    {
      subId: 'wth-d3-t',
      name: 'premium_weather_d3_temp',
      type: 'text',
      x: 168, y: 278, width: 76, height: 22, zIndex: 14,
      props: { text: '23 C', fontSize: 14, color: t.textPrimary, fontFamily: t.font, fontStyle: '600', align: 'center' }
    },
    {
      subId: 'wth-d4',
      name: 'premium_weather_d4',
      type: 'rect',
      x: 252, y: 222, width: 76, height: 96, zIndex: 15,
      props: createPremiumCardProps(t, { borderRadius: 16 })
    },
    {
      subId: 'wth-d4-day',
      name: 'premium_weather_d4_day',
      type: 'text',
      x: 252, y: 232, width: 76, height: 18, zIndex: 16,
      props: { text: 'THU', fontSize: 10, color: t.textSecondary, fontFamily: t.font, fontStyle: '700', align: 'center' }
    },
    {
      subId: 'wth-d4-t',
      name: 'premium_weather_d4_temp',
      type: 'text',
      x: 252, y: 278, width: 76, height: 22, zIndex: 17,
      props: { text: '29 C', fontSize: 14, color: t.textPrimary, fontFamily: t.font, fontStyle: '600', align: 'center' }
    },
    {
      subId: 'wth-card-aqi',
      name: 'premium_weather_aqi',
      type: 'rect',
      x: 0, y: 334, width: 330, height: 48, zIndex: 18,
      props: createPremiumCardProps(t, { alt: true, borderRadius: 16 })
    },
    {
      subId: 'wth-txt-aqi',
      name: 'premium_weather_aqi_txt',
      type: 'text',
      x: 20, y: 348, width: 290, height: 20, zIndex: 19,
      props: { text: 'Air Quality: 32 AQI (Good)  -  Clean air', fontSize: 11, color: t.accentSuccess, fontFamily: t.font }
    }
  ];

  // ── 9. SLEEP ANALYSIS (NEW) ───────────────────────────────────────────────
  const sleepWidgets = [
    {
      subId: 'slp-hdr',
      name: 'premium_sleep_title',
      type: 'text',
      x: 0, y: 10, width: 330, height: 22, zIndex: 0,
      props: { text: 'SLEEP QUALITY', fontSize: 11, letterSpacing: 2, color: t.accentPrimary, fontFamily: t.font, fontStyle: '700' }
    },
    {
      subId: 'slp-hero-card',
      name: 'premium_sleep_hero_card',
      type: 'rect',
      x: 0, y: 38, width: 330, height: 120, zIndex: 1,
      props: createPremiumCardProps(t, { borderRadius: 20 })
    },
    {
      subId: 'slp-dur-val',
      name: 'premium_sleep_dur_val',
      type: 'text',
      x: 20, y: 52, width: 180, height: 44, zIndex: 2,
      props: { text: '7h 42m', fontSize: 36, color: t.textPrimary, fontFamily: t.font, fontStyle: '700' }
    },
    {
      subId: 'slp-score-badge',
      name: 'premium_sleep_score_badge',
      type: 'text',
      x: 20, y: 100, width: 200, height: 20, zIndex: 3,
      props: { text: 'SCORE: 88  -  EXCELLENT', fontSize: 12, color: t.accentSuccess, fontFamily: t.font, fontStyle: '700' }
    },
    {
      subId: 'slp-time-range',
      name: 'premium_sleep_time_range',
      type: 'text',
      x: 20, y: 124, width: 200, height: 18, zIndex: 4,
      props: { text: 'In bed 23:15 -> Wake 06:57', fontSize: 10, color: t.textSecondary, fontFamily: t.font }
    },
    {
      subId: 'slp-stage-card',
      name: 'premium_sleep_stage_card',
      type: 'rect',
      x: 0, y: 170, width: 330, height: 160, zIndex: 5,
      props: createPremiumCardProps(t, { borderRadius: 20 })
    },
    {
      subId: 'slp-st-deep',
      name: 'premium_sleep_stage_deep',
      type: 'text',
      x: 20, y: 186, width: 290, height: 20, zIndex: 6,
      props: { text: 'Deep Sleep: 1h 45m (22%)', fontSize: 12, color: t.accentPrimary, fontFamily: t.font, fontStyle: '600' }
    },
    {
      subId: 'slp-st-core',
      name: 'premium_sleep_stage_core',
      type: 'text',
      x: 20, y: 218, width: 290, height: 20, zIndex: 7,
      props: { text: 'Core Sleep: 4h 12m (55%)', fontSize: 12, color: t.accentSecondary, fontFamily: t.font, fontStyle: '600' }
    },
    {
      subId: 'slp-st-rem',
      name: 'premium_sleep_stage_rem',
      type: 'text',
      x: 20, y: 250, width: 290, height: 20, zIndex: 8,
      props: { text: 'REM Sleep: 1h 20m (18%)', fontSize: 12, color: t.accentWarm, fontFamily: t.font, fontStyle: '600' }
    },
    {
      subId: 'slp-st-awake',
      name: 'premium_sleep_stage_awake',
      type: 'text',
      x: 20, y: 282, width: 290, height: 20, zIndex: 9,
      props: { text: 'Awake: 25m (5%)', fontSize: 12, color: t.textSecondary, fontFamily: t.font }
    },
    {
      subId: 'slp-insight-card',
      name: 'premium_sleep_insight_card',
      type: 'rect',
      x: 0, y: 342, width: 330, height: 48, zIndex: 10,
      props: createPremiumCardProps(t, { alt: true, borderRadius: 16 })
    },
    {
      subId: 'slp-insight-txt',
      name: 'premium_sleep_insight_txt',
      type: 'text',
      x: 20, y: 356, width: 290, height: 20, zIndex: 11,
      props: { text: 'Recovery: Optimal resting heart rate baseline', fontSize: 11, color: t.textPrimary, fontFamily: t.font }
    }
  ];

  // ── 10. TIMER & STOPWATCH (NEW) ───────────────────────────────────────────
  const timerWidgets = [
    {
      subId: 'tmr-back-btn',
      name: 'premium_timer_back_btn',
      type: 'button',
      x: 0, y: 6, width: 72, height: 32, zIndex: 1,
      props: createPremiumButtonProps(t, { label: '< Back', layout: 'center', borderRadius: 16 })
    },
    {
      subId: 'tmr-hdr',
      name: 'premium_timer_title',
      type: 'text',
      x: 80, y: 10, width: 250, height: 22, zIndex: 0,
      props: { text: 'TIMER & STOPWATCH', fontSize: 11, letterSpacing: 2, color: t.accentPrimary, fontFamily: t.font, fontStyle: '700', align: 'left' }
    },
    {
      subId: 'tmr-hero-card',
      name: 'premium_timer_card',
      type: 'rect',
      x: 0, y: 40, width: 330, height: 140, zIndex: 1,
      props: createPremiumCardProps(t, { borderRadius: 20 })
    },
    {
      subId: 'tmr-digits',
      name: 'premium_timer_digits',
      type: 'text',
      x: 0, y: 72, width: 330, height: 50, zIndex: 2,
      props: { text: '15:00.00', fontSize: 44, color: t.textPrimary, fontFamily: t.font, fontStyle: '700', align: 'center' }
    },
    {
      subId: 'tmr-subtext',
      name: 'premium_timer_mode_lbl',
      type: 'text',
      x: 0, y: 130, width: 330, height: 20, zIndex: 3,
      props: { text: 'Preset Countdown', fontSize: 11, color: t.textSecondary, fontFamily: t.font, align: 'center' }
    },
    // 4 Preset Chips (each 76x44 at y: 196)
    {
      subId: 'tmr-p1',
      name: 'premium_timer_chip_1m',
      type: 'button',
      x: 0, y: 196, width: 76, height: 44, zIndex: 4,
      props: createPremiumButtonProps(t, { label: '1 min', layout: 'center', borderRadius: 14 })
    },
    {
      subId: 'tmr-p2',
      name: 'premium_timer_chip_5m',
      type: 'button',
      x: 84, y: 196, width: 76, height: 44, zIndex: 5,
      props: createPremiumButtonProps(t, { label: '5 min', layout: 'center', borderRadius: 14 })
    },
    {
      subId: 'tmr-p3',
      name: 'premium_timer_chip_10m',
      type: 'button',
      x: 168, y: 196, width: 76, height: 44, zIndex: 6,
      props: createPremiumButtonProps(t, { label: '10 min', layout: 'center', borderRadius: 14 })
    },
    {
      subId: 'tmr-p4',
      name: 'premium_timer_chip_15m',
      type: 'button',
      x: 252, y: 196, width: 76, height: 44, zIndex: 7,
      props: createPremiumButtonProps(t, { label: '15 min', layout: 'center', borderRadius: 14 })
    },
    // Dual action buttons
    {
      subId: 'tmr-btn-rst',
      name: 'premium_timer_btn_reset',
      type: 'button',
      x: 15, y: 256, width: 140, height: 56, zIndex: 8,
      props: createPremiumButtonProps(t, { label: 'RESET', layout: 'center', borderRadius: 18 })
    },
    {
      subId: 'tmr-btn-start',
      name: 'premium_timer_btn_start',
      type: 'button',
      x: 175, y: 256, width: 140, height: 56, zIndex: 9,
      props: createPremiumButtonProps(t, { label: 'START', bgColor: t.accentSuccess, layout: 'center', borderRadius: 18 })
    },
    {
      subId: 'tmr-alarm-bar',
      name: 'premium_timer_alarm_bar',
      type: 'rect',
      x: 0, y: 328, width: 330, height: 50, zIndex: 10,
      props: createPremiumCardProps(t, { alt: true, borderRadius: 16 })
    },
    {
      subId: 'tmr-alarm-txt',
      name: 'premium_timer_alarm_txt',
      type: 'text',
      x: 20, y: 344, width: 290, height: 20, zIndex: 11,
      props: { text: 'Morning Alarm: 07:00 AM  -  Active', fontSize: 11, color: t.accentWarm, fontFamily: t.font }
    }
  ];

  // ── 11. CALENDAR & AGENDA (NEW) ───────────────────────────────────────────
  const calendarWidgets = [
    {
      subId: 'cal-date-hdr',
      name: 'premium_calendar_date',
      type: 'text',
      x: 0, y: 10, width: 330, height: 22, zIndex: 0,
      props: { text: 'WEDNESDAY, OCT 24', fontSize: 12, letterSpacing: 2, color: t.accentPrimary, fontFamily: t.font, fontStyle: '700' }
    },
    {
      subId: 'cal-count-sub',
      name: 'premium_calendar_count',
      type: 'text',
      x: 0, y: 34, width: 330, height: 18, zIndex: 1,
      props: { text: '3 SCHEDULED EVENTS TODAY', fontSize: 10, color: t.textSecondary, fontFamily: t.font }
    },
    // Event 1
    {
      subId: 'cal-ev1',
      name: 'premium_cal_card_1',
      type: 'rect',
      x: 0, y: 58, width: 330, height: 84, zIndex: 2,
      props: createPremiumCardProps(t, { borderRadius: 18 })
    },
    {
      subId: 'cal-ev1-time',
      name: 'premium_cal_ev1_time',
      type: 'text',
      x: 20, y: 70, width: 290, height: 18, zIndex: 3,
      props: { text: '09:30 - 10:30', fontSize: 11, color: t.accentPrimary, fontFamily: t.font, fontStyle: '700' }
    },
    {
      subId: 'cal-ev1-title',
      name: 'premium_cal_ev1_title',
      type: 'text',
      x: 20, y: 90, width: 290, height: 22, zIndex: 4,
      props: { text: 'Morning Standup & Sprint Review', fontSize: 13, color: t.textPrimary, fontFamily: t.font, fontStyle: '600' }
    },
    {
      subId: 'cal-ev1-loc',
      name: 'premium_cal_ev1_loc',
      type: 'text',
      x: 20, y: 114, width: 290, height: 18, zIndex: 5,
      props: { text: 'Room 3A  -  Google Meet', fontSize: 10, color: t.textSecondary, fontFamily: t.font }
    },
    // Event 2
    {
      subId: 'cal-ev2',
      name: 'premium_cal_card_2',
      type: 'rect',
      x: 0, y: 152, width: 330, height: 84, zIndex: 6,
      props: createPremiumCardProps(t, { borderRadius: 18 })
    },
    {
      subId: 'cal-ev2-time',
      name: 'premium_cal_ev2_time',
      type: 'text',
      x: 20, y: 164, width: 290, height: 18, zIndex: 7,
      props: { text: '13:00 - 14:00', fontSize: 11, color: t.accentSecondary, fontFamily: t.font, fontStyle: '700' }
    },
    {
      subId: 'cal-ev2-title',
      name: 'premium_cal_ev2_title',
      type: 'text',
      x: 20, y: 184, width: 290, height: 22, zIndex: 8,
      props: { text: 'Firmware Architecture Sync', fontSize: 13, color: t.textPrimary, fontFamily: t.font, fontStyle: '600' }
    },
    {
      subId: 'cal-ev2-loc',
      name: 'premium_cal_ev2_loc',
      type: 'text',
      x: 20, y: 208, width: 290, height: 18, zIndex: 9,
      props: { text: 'ESP32-S3 AMOLED Hardware Lab', fontSize: 10, color: t.textSecondary, fontFamily: t.font }
    },
    // Event 3
    {
      subId: 'cal-ev3',
      name: 'premium_cal_card_3',
      type: 'rect',
      x: 0, y: 246, width: 330, height: 84, zIndex: 10,
      props: createPremiumCardProps(t, { borderRadius: 18 })
    },
    {
      subId: 'cal-ev3-time',
      name: 'premium_cal_ev3_time',
      type: 'text',
      x: 20, y: 258, width: 290, height: 18, zIndex: 11,
      props: { text: '17:30 - 18:30', fontSize: 11, color: t.accentSuccess, fontFamily: t.font, fontStyle: '700' }
    },
    {
      subId: 'cal-ev3-title',
      name: 'premium_cal_ev3_title',
      type: 'text',
      x: 20, y: 278, width: 290, height: 22, zIndex: 12,
      props: { text: 'Fitness: 5K Evening Run', fontSize: 13, color: t.textPrimary, fontFamily: t.font, fontStyle: '600' }
    },
    {
      subId: 'cal-ev3-loc',
      name: 'premium_cal_ev3_loc',
      type: 'text',
      x: 20, y: 302, width: 290, height: 18, zIndex: 13,
      props: { text: 'Riverside Track  -  Outdoor GPS', fontSize: 10, color: t.textSecondary, fontFamily: t.font }
    },
    {
      subId: 'cal-footer',
      name: 'premium_cal_footer',
      type: 'text',
      x: 0, y: 346, width: 330, height: 20, zIndex: 14,
      props: { text: 'No more events scheduled today', fontSize: 11, color: t.textSecondary, fontFamily: t.font, align: 'center' }
    }
  ];

  // ── 12. APP LAUNCHER (NEW) ────────────────────────────────────────────────
  const launcherWidgets = [
    {
      subId: 'lnc-title',
      name: 'premium_launcher_title',
      type: 'text',
      x: 0, y: 10, width: 330, height: 22, zIndex: 0,
      props: { text: 'APPLICATIONS', fontSize: 11, letterSpacing: 3, color: t.accentPrimary, fontFamily: t.font, fontStyle: '700' }
    },
    // 2x3 Grid of App Tiles (each 155x88, radius 18)
    {
      subId: 'lnc-app1',
      name: 'premium_app_workout',
      type: 'button',
      x: 5, y: 40, width: 155, height: 88, zIndex: 1,
      props: createPremiumButtonProps(t, { label: 'Workout', icon: ICON_WORKOUT, borderRadius: 18 })
    },
    {
      subId: 'lnc-app2',
      name: 'premium_app_heart',
      type: 'button',
      x: 170, y: 40, width: 155, height: 88, zIndex: 2,
      props: createPremiumButtonProps(t, { label: 'Heart Rate', icon: ICON_HEART, borderRadius: 18 })
    },
    {
      subId: 'lnc-app3',
      name: 'premium_app_weather',
      type: 'button',
      x: 5, y: 138, width: 155, height: 88, zIndex: 3,
      props: createPremiumButtonProps(t, { label: 'Weather', icon: ICON_WEATHER_SUN, borderRadius: 18 })
    },
    {
      subId: 'lnc-app4',
      name: 'premium_app_music',
      type: 'button',
      x: 170, y: 138, width: 155, height: 88, zIndex: 4,
      props: createPremiumButtonProps(t, { label: 'Music Player', icon: ICON_MUSIC, borderRadius: 18 })
    },
    {
      subId: 'lnc-app5',
      name: 'premium_app_sleep',
      type: 'button',
      x: 5, y: 236, width: 155, height: 88, zIndex: 5,
      props: createPremiumButtonProps(t, { label: 'Sleep Monitor', icon: ICON_SLEEP, borderRadius: 18 })
    },
    {
      subId: 'lnc-app6',
      name: 'premium_app_timer',
      type: 'button',
      x: 170, y: 236, width: 155, height: 88, zIndex: 6,
      onTap: { action: 'navigate_screen', targetScreenId: 'scr-premium-timer', animation: 'slide_left', duration: 250 },
      props: createPremiumButtonProps(t, { label: 'Timer & Clock', icon: ICON_CLOCK, borderRadius: 18 })
    },
    {
      subId: 'lnc-search-btn',
      name: 'premium_app_search_btn',
      type: 'button',
      x: 40, y: 336, width: 250, height: 42, zIndex: 7,
      props: createPremiumButtonProps(t, { label: 'All Applications (24)', layout: 'center', borderRadius: 21 })
    }
  ];

  return {
    watchfaceWidgets,
    activityRingsWidgets,
    musicWidgets,
    healthWidgets,
    controlCenterWidgets,
    notificationWidgets,
    weatherWidgets,
    sleepWidgets,
    timerWidgets,
    calendarWidgets,
    launcherWidgets
  };
}

// ── MODULAR PACKAGES FOR PALETTE INSERTION ──────────────────────────────────
export function getPremiumWidgetPackages(mood = 'minimal') {
  const t = getPremiumTheme(mood);
  const suite = buildPremiumWidgetSuite(mood);

  return [
    {
      id: 'pkg-premium-watchface',
      name: 'Watchface Pro (Minimal Digital)',
      category: 'premium',
      icon: '🕒',
      badge: 'Premium v2',
      accentColor: t.accentPrimary,
      description: 'Ultra-clean digital watchface with large hero clock, date pill, and battery/step complications.',
      width: 330, height: 400,
      widgets: suite.watchfaceWidgets
    },
    {
      id: 'pkg-premium-activity-rings',
      name: 'Activity Rings Pro (Triple Track)',
      category: 'premium',
      icon: '🏃',
      badge: 'Premium v2',
      accentColor: t.accentSuccess,
      description: 'Pre-baked triple activity rings with Move, Exercise, and Stand metric cards.',
      width: 330, height: 430,
      widgets: suite.activityRingsWidgets
    },
    {
      id: 'pkg-premium-music',
      name: 'Music Player Pro (60 FPS Native Card)',
      category: 'premium',
      icon: '🎵',
      badge: 'Premium v2',
      accentColor: t.accentPrimary,
      description: 'Now playing card with album art, scrubber slider, tactile controls, and volume bar.',
      width: 330, height: 350,
      widgets: suite.musicWidgets
    },
    {
      id: 'pkg-premium-health',
      name: 'Health Biometrics Pro (HR / SpO2 / Stress)',
      category: 'premium',
      icon: '❤️',
      badge: 'Premium v2',
      accentColor: t.accentDanger,
      description: '3 stacked biometric cards for Heart Rate, Blood Oxygen, and Stress tracking.',
      width: 330, height: 400,
      widgets: suite.healthWidgets
    },
    {
      id: 'pkg-premium-control-center',
      name: 'Control Center Pro (Quick Toggles)',
      category: 'premium',
      icon: '🎛️',
      badge: 'Premium v2',
      accentColor: t.accentPrimary,
      description: 'Dual slider controls with 2x3 grid of tactile Smart-Baked toggles.',
      width: 330, height: 370,
      widgets: suite.controlCenterWidgets
    },
    {
      id: 'pkg-premium-notifications',
      name: 'Notification Center Pro',
      category: 'premium',
      icon: '🔔',
      badge: 'Premium v2',
      accentColor: t.accentPrimary,
      description: 'Clean notification card stack with sender pill, message preview, and clear button.',
      width: 330, height: 380,
      widgets: suite.notificationWidgets
    },
    {
      id: 'pkg-premium-weather',
      name: 'Weather Forecast Pro (4-Day Strip)',
      category: 'premium',
      icon: '☁️',
      badge: 'Premium v2',
      accentColor: t.accentPrimary,
      description: 'Current temperature, condition summary, air quality, and 4-day forecast strip.',
      width: 330, height: 390,
      widgets: suite.weatherWidgets
    },
    {
      id: 'pkg-premium-sleep',
      name: 'Sleep Quality Pro (Stage Analysis)',
      category: 'premium',
      icon: '🌙',
      badge: 'Premium v2',
      accentColor: t.accentSecondary,
      description: 'Sleep duration hero score, sleep stage breakdown, and recovery baseline.',
      width: 330, height: 400,
      widgets: suite.sleepWidgets
    },
    {
      id: 'pkg-premium-timer',
      name: 'Timer & Stopwatch Pro',
      category: 'premium',
      icon: '⏱️',
      badge: 'Premium v2',
      accentColor: t.accentWarm,
      description: 'Hero digital countdown with quick preset chips (1m, 5m, 10m, 15m) and start/reset controls.',
      width: 330, height: 390,
      widgets: suite.timerWidgets
    },
    {
      id: 'pkg-premium-calendar',
      name: 'Calendar Agenda Pro',
      category: 'premium',
      icon: '📅',
      badge: 'Premium v2',
      accentColor: t.accentPrimary,
      description: 'Today date banner with structured vertical timeline of scheduled agenda events.',
      width: 330, height: 380,
      widgets: suite.calendarWidgets
    },
    {
      id: 'pkg-premium-app-launcher',
      name: 'App Launcher Grid Pro',
      category: 'premium',
      icon: '▦',
      badge: 'Premium v2',
      accentColor: t.accentPrimary,
      description: '2x3 grid of responsive application launcher cards with crisp icons.',
      width: 330, height: 390,
      widgets: suite.launcherWidgets
    }
  ];
}

// ── FULL 12-PAGE FLAGSHIP OS TEMPLATE ───────────────────────────────────────
export function createPremiumSmartwatchTemplate(mood = 'minimal') {
  const t = getPremiumTheme(mood);
  const suite = buildPremiumWidgetSuite(mood);

  // Helper to remap widget array for a specific page ID and center it on 410x502 screen
  const mapToPage = (widgets, pageId) => {
    return widgets.map((w, idx) => ({
      id: `${w.name || w.subId}_${pageId}`,
      name: w.name,
      type: w.type,
      pageId,
      x: (w.x || 0) + 40, // 40px left margin centering 330px content on 410px display
      y: (w.y || 0) + 36, // 36px top margin for safe area
      width: w.width,
      height: w.height,
      zIndex: w.zIndex !== undefined ? w.zIndex : idx,
      visible: true,
      ...(w.onTap ? { onTap: { ...w.onTap } } : {}),
      props: { ...(w.props || {}) }
    }));
  };

  const screens = [
    {
      id: 'scr-premium-main',
      name: 'Smartwatch OS v2 (Tileview)',
      isRoot: true,
      type: 'normal',
      bgColor: t.bgBase,
      scroll: { direction: 'none', snapToPage: false, pageIndicator: 'none' },
      pages: [
        { id: 'page-premium-watchface', name: 'Watchface', gridX: 0, gridY: 0, role: 'watchface' },
        { id: 'page-premium-activity', name: 'Activity Rings', gridX: 1, gridY: 0 },
        { id: 'page-premium-music', name: 'Music Player', gridX: 2, gridY: 0 },
        { id: 'page-premium-weather', name: 'Weather', gridX: 3, gridY: 0 },
        { id: 'page-premium-health', name: 'Health Biometrics', gridX: -1, gridY: 0 },
        { id: 'page-premium-sleep', name: 'Sleep Analysis', gridX: -2, gridY: 0 },
        { id: 'page-premium-calendar', name: 'Calendar Agenda', gridX: -3, gridY: 0 },
        // Vertical Drawer Pages
        { id: 'page-premium-cc', name: 'Control Center', gridX: 0, gridY: -1, role: 'control_center' },
        { id: 'page-premium-notif', name: 'Notification Center', gridX: 0, gridY: 1, role: 'notifications' },
        { id: 'page-premium-launcher', name: 'App Launcher', gridX: 1, gridY: 1 }
      ]
    },
    // Dedicated Sub-Screens for standalone apps
    {
      id: 'scr-premium-timer',
      name: 'Timer & Stopwatch',
      isRoot: false,
      bgColor: t.bgBase,
      pages: [{ id: 'p-prem-timer', name: 'Timer App', gridX: 0, gridY: 0 }]
    }
  ];

  const widgets = {
    'scr-premium-main': [
      ...mapToPage(suite.watchfaceWidgets, 'page-premium-watchface'),
      ...mapToPage(suite.activityRingsWidgets, 'page-premium-activity'),
      ...mapToPage(suite.musicWidgets, 'page-premium-music'),
      ...mapToPage(suite.weatherWidgets, 'page-premium-weather'),
      ...mapToPage(suite.healthWidgets, 'page-premium-health'),
      ...mapToPage(suite.sleepWidgets, 'page-premium-sleep'),
      ...mapToPage(suite.calendarWidgets, 'page-premium-calendar'),
      ...mapToPage(suite.controlCenterWidgets, 'page-premium-cc'),
      ...mapToPage(suite.notificationWidgets, 'page-premium-notif'),
      ...mapToPage(suite.launcherWidgets, 'page-premium-launcher')
    ],
    'scr-premium-timer': mapToPage(suite.timerWidgets, 'p-prem-timer')
  };

  const edges = [
    {
      id: 'edge-prem-launcher-to-timer',
      source: 'scr-premium-main',
      target: 'scr-premium-timer',
      sourceHandle: 'premium_app_timer_page-premium-launcher',
      trigger: 'click',
      animation: 'slide_left',
      duration: 250
    }
  ];

  return {
    id: `tpl-premium-os-${mood}`,
    name: `WatchForge Premium OS (${t.name})`,
    targetId: 'esp32s3-devkit',
    device: CO5300_DEVICE,
    description: `Full 12-page Flagship AMOLED Smartwatch OS with ${t.name} styling, multi-directional gestures & 60 FPS hardware optimization.`,
    accent: t.accentPrimary,
    badge: 'Flagship v2',
    activeScreenId: 'scr-premium-main',
    activePageId: 'page-premium-watchface',
    screens,
    widgets,
    edges
  };
}

export const PREMIUM_SMARTWATCH_OS_TEMPLATE = createPremiumSmartwatchTemplate('minimal');
