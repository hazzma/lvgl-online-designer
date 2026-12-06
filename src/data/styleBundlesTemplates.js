// ── WATCHFORGE 3-STYLE FULL SMARTWATCH OS PROJECT TEMPLATES ───────────────────
// Complete 4-way navigable OS templates for:
// 1. NickelFox Tactile Neumorphic OS (Style 1)
// 2. OLED Minimalist Sport OS (Style 2)
// 3. Cyber Matrix Modular Pro OS (Style 3)

import {
  CO5300_DEVICE,
  TACTILE_NEUMORPHIC_THEME as T1,
  OLED_MINIMALIST_SPORT_THEME as T2,
  CYBER_MODULAR_PRO_THEME as T3,
  createStyleCardProps
} from './styleBundlesTokens.js';

import {
  ICON_PHONE_CALL,
  ICON_PHONE_HANGUP,
  ICON_PHONE_ANSWER,
  ICON_MIC_MUTE,
  ICON_DIALPAD,
  ICON_FINGERPRINT,
  ICON_TRANSFER,
  ICON_WAVEFORM,
  ICON_EQUALIZER,
  ICON_RADAR,
  ICON_SUNSET,
  ICON_FOOTPRINT,
  ICON_CALENDAR_EVENT,
  ICON_ORB_RIPPLE,
  ICON_CYBER_BOLT,
  ICON_SPEEDOMETER,
  ICON_HOME_MINI,
  ICON_HEART,
  ICON_STEPS,
  ICON_FIRE,
  ICON_WEATHER_SUN,
  ICON_COMPASS,
  ICON_WIFI,
  ICON_BATTERY
} from './iconLibrary.js';

// ═════════════════════════════════════════════════════════════════════════════
// 1. TACTILE NEUMORPHIC OS TEMPLATE (STYLE 1)
// ═════════════════════════════════════════════════════════════════════════════
export const TACTILE_NEUMORPHIC_OS_TEMPLATE = {
  id: 'tpl-tactile-neumorphic-os',
  name: 'NickelFox Tactile Neumorphic OS',
  targetId: 'esp32s3-devkit',
  device: CO5300_DEVICE,
  description: 'Soft-dark 3D wearable OS: Sunset orange numerals, Running Mode companion, Heart Rate equalizer, and Week Activity calendar.',
  accent: T1.accentPrimary,
  badge: 'Soft 3D Dark',

  activeScreenId: 'screen-t1-main',
  activePageId: 'page-t1-watchface',

  screens: [
    {
      id: 'screen-t1-main',
      name: 'Tactile Home',
      isRoot: true,
      type: 'normal',
      bgColor: T1.bgBase,
      scroll: { direction: 'none', snapToPage: false, pageIndicator: 'none' },
      pages: [
        // Page 1: Main Watchface (0, 0)
        {
          id: 'page-t1-watchface',
          name: 'Watchface (0, 0)',
          gridX: 0, gridY: 0,
          transitions: { left: 'scroll_left', right: 'scroll_right', top: 'scroll_up', bottom: 'scroll_down' },
          widgetIds: [
            't1-wf-status-clock', 't1-wf-status-wifi', 't1-wf-status-bat',
            't1-wf-date', 't1-wf-clock-hr', 't1-wf-clock-min',
            't1-wf-comp-sunset-bg', 't1-wf-comp-sunset-ico', 't1-wf-comp-sunset-val',
            't1-wf-comp-steps-bg', 't1-wf-comp-steps-ico', 't1-wf-comp-steps-val',
            't1-wf-btn-home', 't1-wf-btn-home-ico',
            't1-wf-hint-nav'
          ]
        },
        // Page 2: Running Mode Sports (-1, 0)
        {
          id: 'page-t1-sports',
          name: 'Running Mode (-1, 0)',
          gridX: -1, gridY: 0,
          transitions: { left: 'scroll_left', right: 'scroll_right', top: 'scroll_up', bottom: 'scroll_down' },
          widgetIds: [
            't1-sp-bg', 't1-sp-orb', 't1-sp-title', 't1-sp-dur',
            't1-sp-dist-bg', 't1-sp-dist-val', 't1-sp-dist-lbl',
            't1-sp-bio-bg', 't1-sp-hr-val', 't1-sp-step-lbl'
          ]
        },
        // Page 3: Heart Rate Equalizer (1, 0)
        {
          id: 'page-t1-health',
          name: 'HR Equalizer (1, 0)',
          gridX: 1, gridY: 0,
          transitions: { left: 'scroll_left', right: 'scroll_right', top: 'scroll_up', bottom: 'scroll_down' },
          widgetIds: [
            't1-hl-bg', 't1-hl-bpm', 't1-hl-lbl',
            't1-hl-bar1', 't1-hl-bar2', 't1-hl-bar3',
            't1-hl-slider', 't1-hl-bar4', 't1-hl-bar5', 't1-hl-bar6', 't1-hl-bar7',
            't1-hl-card2-bg', 't1-hl-card2-val', 't1-hl-card2-sub'
          ]
        },
        // Page 4: Week Activity & Calendar (0, 1)
        {
          id: 'page-t1-agenda',
          name: 'Activity & Agenda (0, 1)',
          gridX: 0, gridY: 1,
          transitions: { left: 'scroll_left', right: 'scroll_right', top: 'scroll_up', bottom: 'scroll_down' },
          widgetIds: [
            't1-ag-bg', 't1-ag-orb', 't1-ag-title', 't1-ag-sub',
            't1-ag-d1', 't1-ag-d1-t', 't1-ag-d1-c',
            't1-ag-d2', 't1-ag-d2-t', 't1-ag-d2-c',
            't1-ag-d3', 't1-ag-d3-t', 't1-ag-d3-c',
            't1-ag-d4', 't1-ag-d4-t', 't1-ag-d4-c',
            't1-ag-sc-bg', 't1-ag-sc-bar', 't1-ag-sc-time', 't1-ag-sc-name', 't1-ag-sc-cat'
          ]
        }
      ]
    }
  ],

  initialWidgets: [
    // ── PAGE 1: WATCHFACE ───────────────────────────────────────────────────
    { id: 't1-wf-status-clock', name: 't1_wf_stat_clock', type: 'text', pageId: 'page-t1-watchface', x: 40, y: 16, width: 80, height: 20, zIndex: 1, visible: true, props: { text: '10:09', fontSize: 13, color: T1.textPrimary, fontStyle: 'bold', fontFamily: T1.font } },
    { id: 't1-wf-status-wifi', name: 't1_wf_stat_wifi', type: 'image', pageId: 'page-t1-watchface', x: 310, y: 18, width: 16, height: 16, zIndex: 1, visible: true, props: { src: ICON_WIFI, opacity: 1 } },
    { id: 't1-wf-status-bat', name: 't1_wf_stat_bat', type: 'image', pageId: 'page-t1-watchface', x: 334, y: 18, width: 20, height: 16, zIndex: 1, visible: true, props: { src: ICON_BATTERY, opacity: 1 } },

    { id: 't1-wf-date', name: 't1_wf_date_lbl', type: 'text', pageId: 'page-t1-watchface', x: 40, y: 64, width: 330, height: 24, zIndex: 2, visible: true, props: { text: 'FRI 23', fontSize: 16, color: T1.accentSecondary, fontStyle: 'bold', letterSpacing: 2, align: 'center', fontFamily: T1.font } },
    { id: 't1-wf-clock-hr', name: 't1_wf_clock_hour', type: 'text', pageId: 'page-t1-watchface', x: 40, y: 92, width: 160, height: 96, zIndex: 3, visible: true, props: { text: '10', fontSize: 88, color: T1.textPrimary, fontStyle: 'bold', align: 'right', fontFamily: T1.font } },
    { id: 't1-wf-clock-min', name: 't1_wf_clock_min', type: 'text', pageId: 'page-t1-watchface', x: 210, y: 92, width: 160, height: 96, zIndex: 3, visible: true, props: { text: '09', fontSize: 88, color: T1.accentPrimary, fontStyle: 'bold', align: 'left', fontFamily: T1.font } },

    // Complication 1: Sunset Weather
    { id: 't1-wf-comp-sunset-bg', name: 't1_comp_sunset_bg', type: 'rect', pageId: 'page-t1-watchface', x: 40, y: 220, width: 155, height: 90, zIndex: 4, visible: true, props: createStyleCardProps(T1, { borderRadius: 20 }) },
    { id: 't1-wf-comp-sunset-ico', name: 't1_comp_sunset_ico', type: 'image', pageId: 'page-t1-watchface', x: 56, y: 236, width: 28, height: 28, zIndex: 5, visible: true, props: { src: ICON_SUNSET, opacity: 1 } },
    { id: 't1-wf-comp-sunset-val', name: 't1_comp_sunset_val', type: 'text', pageId: 'page-t1-watchface', x: 56, y: 272, width: 125, height: 24, zIndex: 6, visible: true, props: { text: '7:03 PM', fontSize: 16, color: T1.textPrimary, fontStyle: 'bold', fontFamily: T1.font } },

    // Complication 2: Steps
    { id: 't1-wf-comp-steps-bg', name: 't1_comp_steps_bg', type: 'rect', pageId: 'page-t1-watchface', x: 215, y: 220, width: 155, height: 90, zIndex: 4, visible: true, props: createStyleCardProps(T1, { borderRadius: 20 }) },
    { id: 't1-wf-comp-steps-ico', name: 't1_comp_steps_ico', type: 'image', pageId: 'page-t1-watchface', x: 231, y: 236, width: 28, height: 28, zIndex: 5, visible: true, props: { src: ICON_FOOTPRINT, opacity: 1 } },
    { id: 't1-wf-comp-steps-val', name: 't1_comp_steps_val', type: 'text', pageId: 'page-t1-watchface', x: 231, y: 272, width: 125, height: 24, zIndex: 6, visible: true, props: { text: '315 STP', fontSize: 16, color: T1.accentPrimary, fontStyle: 'bold', fontFamily: T1.font } },

    // Bottom shortcut button
    { id: 't1-wf-btn-home', name: 't1_btn_home_bg', type: 'button', pageId: 'page-t1-watchface', x: 175, y: 340, width: 60, height: 60, zIndex: 7, visible: true, props: { text: '', bgColor: T1.cardBg, borderRadius: 30 }, onTap: { action: 'custom', label: 'App Launcher' } },
    { id: 't1-wf-btn-home-ico', name: 't1_btn_home_ico', type: 'image', pageId: 'page-t1-watchface', x: 191, y: 356, width: 28, height: 28, zIndex: 8, visible: true, props: { src: ICON_HOME_MINI, opacity: 1 } },

    { id: 't1-wf-hint-nav', name: 't1_wf_hint_lbl', type: 'text', pageId: 'page-t1-watchface', x: 40, y: 430, width: 330, height: 20, zIndex: 9, visible: true, props: { text: '<- RUNNING    |    HR EQ ->', fontSize: 11, color: T1.textSecondary, align: 'center', fontFamily: T1.font } },

    // ── PAGE 2: RUNNING MODE SPORTS ─────────────────────────────────────────
    { id: 't1-sp-bg', name: 't1_sp_card_bg', type: 'rect', pageId: 'page-t1-sports', x: 40, y: 30, width: 330, height: 240, zIndex: 0, visible: true, props: createStyleCardProps(T1) },
    { id: 't1-sp-orb', name: 't1_sp_orb_img', type: 'image', pageId: 'page-t1-sports', x: 175, y: 48, width: 60, height: 60, zIndex: 1, visible: true, props: { src: ICON_ORB_RIPPLE, opacity: 1 } },
    { id: 't1-sp-title', name: 't1_sp_title_txt', type: 'text', pageId: 'page-t1-sports', x: 60, y: 114, width: 290, height: 24, zIndex: 2, visible: true, props: { text: 'Running Mode', fontSize: 18, color: T1.textPrimary, fontStyle: 'bold', align: 'center', fontFamily: T1.font } },
    { id: 't1-sp-dur', name: 't1_sp_dur_txt', type: 'text', pageId: 'page-t1-sports', x: 60, y: 138, width: 290, height: 20, zIndex: 3, visible: true, props: { text: '01 Hr 05 M', fontSize: 13, color: T1.textSecondary, align: 'center', fontFamily: T1.font } },

    { id: 't1-sp-dist-bg', name: 't1_sp_dist_card', type: 'rect', pageId: 'page-t1-sports', x: 55, y: 170, width: 140, height: 80, zIndex: 4, visible: true, props: createStyleCardProps(T1, { alt: true, borderRadius: 18 }) },
    { id: 't1-sp-dist-val', name: 't1_sp_dist_val', type: 'text', pageId: 'page-t1-sports', x: 65, y: 184, width: 120, height: 28, zIndex: 5, visible: true, props: { text: '.05', fontSize: 24, color: T1.textPrimary, fontStyle: 'bold', fontFamily: T1.font } },
    { id: 't1-sp-dist-lbl', name: 't1_sp_dist_lbl', type: 'text', pageId: 'page-t1-sports', x: 65, y: 216, width: 120, height: 18, zIndex: 6, visible: true, props: { text: '5KM TARGET', fontSize: 11, color: T1.accentPrimary, fontStyle: 'bold', fontFamily: T1.font } },

    { id: 't1-sp-bio-bg', name: 't1_sp_bio_card', type: 'rect', pageId: 'page-t1-sports', x: 215, y: 170, width: 140, height: 80, zIndex: 4, visible: true, props: createStyleCardProps(T1, { alt: true, borderRadius: 18 }) },
    { id: 't1-sp-hr-val', name: 't1_sp_hr_val', type: 'text', pageId: 'page-t1-sports', x: 225, y: 184, width: 120, height: 28, zIndex: 5, visible: true, props: { text: '[HR] 74', fontSize: 22, color: T1.accentPrimary, fontStyle: 'bold', fontFamily: T1.font } },
    { id: 't1-sp-step-lbl', name: 't1_sp_step_lbl', type: 'text', pageId: 'page-t1-sports', x: 225, y: 216, width: 120, height: 18, zIndex: 6, visible: true, props: { text: '315 STEPS', fontSize: 11, color: T1.textSecondary, fontFamily: T1.font } },

    // ── PAGE 3: HEART RATE EQUALIZER ────────────────────────────────────────
    { id: 't1-hl-bg', name: 't1_hl_eq_bg', type: 'rect', pageId: 'page-t1-health', x: 40, y: 30, width: 330, height: 220, zIndex: 0, visible: true, props: createStyleCardProps(T1) },
    { id: 't1-hl-bpm', name: 't1_hl_bpm_val', type: 'text', pageId: 'page-t1-health', x: 60, y: 44, width: 290, height: 42, zIndex: 1, visible: true, props: { text: '120', fontSize: 42, color: T1.textPrimary, fontStyle: 'bold', align: 'center', fontFamily: T1.font } },
    { id: 't1-hl-lbl', name: 't1_hl_bpm_lbl', type: 'text', pageId: 'page-t1-health', x: 60, y: 88, width: 290, height: 18, zIndex: 2, visible: true, props: { text: 'BPM', fontSize: 12, color: T1.textSecondary, align: 'center', fontFamily: T1.font, letterSpacing: 2 } },

    { id: 't1-hl-bar1', name: 't1_hl_b1', type: 'rect', pageId: 'page-t1-health', x: 80, y: 150, width: 14, height: 60, zIndex: 3, visible: true, props: { bgColor: T1.accentPrimary, borderRadius: 7 } },
    { id: 't1-hl-bar2', name: 't1_hl_b2', type: 'rect', pageId: 'page-t1-health', x: 115, y: 130, width: 14, height: 80, zIndex: 4, visible: true, props: { bgColor: T1.cardBgAlt, borderRadius: 7 } },
    { id: 't1-hl-bar3', name: 't1_hl_b3', type: 'rect', pageId: 'page-t1-health', x: 150, y: 165, width: 14, height: 45, zIndex: 5, visible: true, props: { bgColor: T1.accentPrimary, borderRadius: 7 } },
    { id: 't1-hl-slider', name: 't1_hl_slider_pill', type: 'rect', pageId: 'page-t1-health', x: 178, y: 110, width: 28, height: 110, zIndex: 6, visible: true, props: { bgColor: 'rgba(99, 102, 241, 0.25)', borderColor: T1.accentSecondary, borderSize: 1.5, borderRadius: 14 } },
    { id: 't1-hl-bar4', name: 't1_hl_b4', type: 'rect', pageId: 'page-t1-health', x: 185, y: 122, width: 14, height: 86, zIndex: 7, visible: true, props: { bgColor: T1.accentSecondary, borderRadius: 7 } },
    { id: 't1-hl-bar5', name: 't1_hl_b5', type: 'rect', pageId: 'page-t1-health', x: 220, y: 145, width: 14, height: 65, zIndex: 8, visible: true, props: { bgColor: T1.cardBgAlt, borderRadius: 7 } },
    { id: 't1-hl-bar6', name: 't1_hl_b6', type: 'rect', pageId: 'page-t1-health', x: 255, y: 120, width: 14, height: 90, zIndex: 9, visible: true, props: { bgColor: T1.accentPrimary, borderRadius: 7 } },
    { id: 't1-hl-bar7', name: 't1_hl_b7', type: 'rect', pageId: 'page-t1-health', x: 290, y: 160, width: 14, height: 50, zIndex: 10, visible: true, props: { bgColor: T1.cardBgAlt, borderRadius: 7 } },

    { id: 't1-hl-card2-bg', name: 't1_hl_vitality_bg', type: 'rect', pageId: 'page-t1-health', x: 40, y: 270, width: 330, height: 110, zIndex: 11, visible: true, props: createStyleCardProps(T1, { borderRadius: 20 }) },
    { id: 't1-hl-card2-val', name: 't1_hl_vitality_val', type: 'text', pageId: 'page-t1-health', x: 60, y: 288, width: 290, height: 26, zIndex: 12, visible: true, props: { text: '[HR] 74 Heart Rate - Rest', fontSize: 18, color: T1.textPrimary, fontStyle: 'bold', fontFamily: T1.font } },
    { id: 't1-hl-card2-sub', name: 't1_hl_vitality_sub', type: 'text', pageId: 'page-t1-health', x: 60, y: 320, width: 290, height: 20, zIndex: 13, visible: true, props: { text: 'Cardio Status: Optimal Normal Range', fontSize: 12, color: T1.accentGreen, fontFamily: T1.font } },

    // ── PAGE 4: ACTIVITY & AGENDA ───────────────────────────────────────────
    { id: 't1-ag-bg', name: 't1_ag_card_bg', type: 'rect', pageId: 'page-t1-agenda', x: 40, y: 20, width: 330, height: 210, zIndex: 0, visible: true, props: createStyleCardProps(T1) },
    { id: 't1-ag-orb', name: 't1_ag_orb_img', type: 'image', pageId: 'page-t1-agenda', x: 175, y: 32, width: 48, height: 48, zIndex: 1, visible: true, props: { src: ICON_ORB_RIPPLE, opacity: 1 } },
    { id: 't1-ag-title', name: 't1_ag_title_txt', type: 'text', pageId: 'page-t1-agenda', x: 60, y: 84, width: 290, height: 22, zIndex: 2, visible: true, props: { text: 'Week Activity', fontSize: 16, color: T1.textPrimary, fontStyle: 'bold', align: 'center', fontFamily: T1.font } },
    { id: 't1-ag-sub', name: 't1_ag_sub_txt', type: 'text', pageId: 'page-t1-agenda', x: 60, y: 104, width: 290, height: 18, zIndex: 3, visible: true, props: { text: 'Consistency: 4/7 Days', fontSize: 11, color: T1.textSecondary, align: 'center', fontFamily: T1.font } },

    { id: 't1-ag-d1', name: 't1_ag_d1_bg', type: 'rect', pageId: 'page-t1-agenda', x: 66, y: 134, width: 50, height: 60, zIndex: 4, visible: true, props: { bgColor: T1.accentPrimary, borderRadius: 16 } },
    { id: 't1-ag-d1-t', name: 't1_ag_d1_txt', type: 'text', pageId: 'page-t1-agenda', x: 66, y: 144, width: 50, height: 20, zIndex: 5, visible: true, props: { text: 'M', fontSize: 14, color: '#ffffff', fontStyle: 'bold', align: 'center', fontFamily: T1.font } },
    { id: 't1-ag-d1-c', name: 't1_ag_d1_chk', type: 'text', pageId: 'page-t1-agenda', x: 66, y: 166, width: 50, height: 18, zIndex: 6, visible: true, props: { text: '[OK]', fontSize: 10, color: '#ffffff', align: 'center', fontFamily: T1.font } },

    { id: 't1-ag-d2', name: 't1_ag_d2_bg', type: 'rect', pageId: 'page-t1-agenda', x: 130, y: 134, width: 50, height: 60, zIndex: 7, visible: true, props: { bgColor: T1.accentPrimary, borderRadius: 16 } },
    { id: 't1-ag-d2-t', name: 't1_ag_d2_txt', type: 'text', pageId: 'page-t1-agenda', x: 130, y: 144, width: 50, height: 20, zIndex: 8, visible: true, props: { text: 'T', fontSize: 14, color: '#ffffff', fontStyle: 'bold', align: 'center', fontFamily: T1.font } },
    { id: 't1-ag-d2-c', name: 't1_ag_d2_chk', type: 'text', pageId: 'page-t1-agenda', x: 130, y: 166, width: 50, height: 18, zIndex: 9, visible: true, props: { text: '[OK]', fontSize: 10, color: '#ffffff', align: 'center', fontFamily: T1.font } },

    { id: 't1-ag-d3', name: 't1_ag_d3_bg', type: 'rect', pageId: 'page-t1-agenda', x: 194, y: 134, width: 50, height: 60, zIndex: 10, visible: true, props: { bgColor: '#ffffff', borderRadius: 16 } },
    { id: 't1-ag-d3-t', name: 't1_ag_d3_txt', type: 'text', pageId: 'page-t1-agenda', x: 194, y: 144, width: 50, height: 20, zIndex: 11, visible: true, props: { text: 'W', fontSize: 14, color: '#121316', fontStyle: 'bold', align: 'center', fontFamily: T1.font } },
    { id: 't1-ag-d3-c', name: 't1_ag_d3_chk', type: 'text', pageId: 'page-t1-agenda', x: 194, y: 166, width: 50, height: 18, zIndex: 12, visible: true, props: { text: '[OK]', fontSize: 10, color: '#121316', align: 'center', fontFamily: T1.font } },

    { id: 't1-ag-d4', name: 't1_ag_d4_bg', type: 'rect', pageId: 'page-t1-agenda', x: 258, y: 134, width: 50, height: 60, zIndex: 13, visible: true, props: { bgColor: T1.accentPrimary, borderRadius: 16 } },
    { id: 't1-ag-d4-t', name: 't1_ag_d4_txt', type: 'text', pageId: 'page-t1-agenda', x: 258, y: 144, width: 50, height: 20, zIndex: 14, visible: true, props: { text: 'T', fontSize: 14, color: '#ffffff', fontStyle: 'bold', align: 'center', fontFamily: T1.font } },
    { id: 't1-ag-d4-c', name: 't1_ag_d4_chk', type: 'text', pageId: 'page-t1-agenda', x: 258, y: 166, width: 50, height: 18, zIndex: 15, visible: true, props: { text: '[OK]', fontSize: 10, color: '#ffffff', align: 'center', fontFamily: T1.font } },

    // Schedule Card at bottom
    { id: 't1-ag-sc-bg', name: 't1_ag_sc_card', type: 'rect', pageId: 'page-t1-agenda', x: 40, y: 250, width: 330, height: 130, zIndex: 16, visible: true, props: createStyleCardProps(T1) },
    { id: 't1-ag-sc-bar', name: 't1_ag_sc_accent', type: 'rect', pageId: 'page-t1-agenda', x: 56, y: 268, width: 4, height: 86, zIndex: 17, visible: true, props: { bgColor: T1.accentSecondary, borderRadius: 2 } },
    { id: 't1-ag-sc-time', name: 't1_ag_sc_time_val', type: 'text', pageId: 'page-t1-agenda', x: 74, y: 270, width: 280, height: 26, zIndex: 18, visible: true, props: { text: '8:00-9:00AM', fontSize: 20, color: T1.textPrimary, fontStyle: 'bold', fontFamily: T1.font } },
    { id: 't1-ag-sc-name', name: 't1_ag_sc_name_val', type: 'text', pageId: 'page-t1-agenda', x: 74, y: 298, width: 280, height: 20, zIndex: 19, visible: true, props: { text: 'Yoga Class  Studio A', fontSize: 13, color: T1.textSecondary, fontFamily: T1.font } },
    { id: 't1-ag-sc-cat', name: 't1_ag_sc_cat_val', type: 'text', pageId: 'page-t1-agenda', x: 74, y: 322, width: 280, height: 18, zIndex: 20, visible: true, props: { text: 'CALENDAR / Your Schedule', fontSize: 11, color: T1.accentPrimary, fontStyle: 'bold', fontFamily: T1.font } }
  ],
  get widgets() {
    return { 'screen-t1-main': this.initialWidgets };
  },
  edges: []
};

// ═════════════════════════════════════════════════════════════════════════════
// 2. OLED MINIMALIST SPORT OS TEMPLATE (STYLE 2)
// ═════════════════════════════════════════════════════════════════════════════
export const OLED_MINIMALIST_SPORT_OS_TEMPLATE = {
  id: 'tpl-oled-minimalist-sport-os',
  name: 'OLED Minimalist Sport OS',
  targetId: 'esp32s3-devkit',
  device: CO5300_DEVICE,
  description: 'True-black OLED companion: Clean analog dial, active phone call hub, steps waveform sparkline, and quick NFC transfer.',
  accent: T2.accentPrimary,
  badge: 'OLED Sport Minimal',

  activeScreenId: 'screen-t2-main',
  activePageId: 'page-t2-watchface',

  screens: [
    {
      id: 'screen-t2-main',
      name: 'OLED Sport Home',
      isRoot: true,
      type: 'normal',
      bgColor: T2.bgBase,
      scroll: { direction: 'none', snapToPage: false, pageIndicator: 'none' },
      pages: [
        // Page 1: Minimal Analog Watchface (0, 0)
        {
          id: 'page-t2-watchface',
          name: 'Minimal Analog (0, 0)',
          gridX: 0, gridY: 0,
          transitions: { left: 'scroll_left', right: 'scroll_right', top: 'scroll_up', bottom: 'scroll_down' },
          widgetIds: [
            't2-wf-hdr', 't2-wf-clock-analog',
            't2-wf-card-date', 't2-wf-date-val',
            't2-wf-card-hr', 't2-wf-hr-val',
            't2-wf-hint-nav'
          ]
        },
        // Page 2: Phone Call Hub (-1, 0)
        {
          id: 'page-t2-call',
          name: 'Phone Hub (-1, 0)',
          gridX: -1, gridY: 0,
          transitions: { left: 'scroll_left', right: 'scroll_right', top: 'scroll_up', bottom: 'scroll_down' },
          widgetIds: [
            't2-cl-bg', 't2-cl-avatar', 't2-cl-avatar-txt',
            't2-cl-name', 't2-cl-dur',
            't2-cl-btn-mic', 't2-cl-ico-mic',
            't2-cl-btn-dial', 't2-cl-ico-dial',
            't2-cl-btn-hangup', 't2-cl-ico-hangup'
          ]
        },
        // Page 3: Fitness Wave & Audio EQ (1, 0)
        {
          id: 'page-t2-fitness',
          name: 'Biometrics (1, 0)',
          gridX: 1, gridY: 0,
          transitions: { left: 'scroll_left', right: 'scroll_right', top: 'scroll_up', bottom: 'scroll_down' },
          widgetIds: [
            't2-ft-wave-bg', 't2-ft-wave-val', 't2-ft-wave-lbl', 't2-ft-wave-img', 't2-ft-wave-dots',
            't2-ft-eq-bg', 't2-ft-eq-val', 't2-ft-eq-lbl',
            't2-ft-eq-b1', 't2-ft-eq-b2', 't2-ft-eq-b3', 't2-ft-eq-b4', 't2-ft-eq-b5', 't2-ft-eq-dots'
          ]
        },
        // Page 4: Daily Companion & Transfer (0, 1)
        {
          id: 'page-t2-daily',
          name: 'Transfer & Weather (0, 1)',
          gridX: 0, gridY: 1,
          transitions: { left: 'scroll_left', right: 'scroll_right', top: 'scroll_up', bottom: 'scroll_down' },
          widgetIds: [
            't2-dl-tf-bg', 't2-dl-tf-hdr', 't2-dl-tf-val', 't2-dl-tf-sub', 't2-dl-tf-btn',
            't2-dl-wt-bg', 't2-dl-wt-ico', 't2-dl-wt-temp', 't2-dl-wt-city'
          ]
        }
      ]
    }
  ],

  initialWidgets: [
    // ── PAGE 1: MINIMAL ANALOG ──────────────────────────────────────────────
    { id: 't2-wf-hdr', name: 't2_wf_hdr_lbl', type: 'text', pageId: 'page-t2-watchface', x: 40, y: 20, width: 330, height: 24, zIndex: 1, visible: true, props: { text: 'Time', fontSize: 15, color: T2.textPrimary, fontStyle: 'bold', align: 'center', fontFamily: T2.font } },
    {
      id: 't2-wf-clock-analog',
      name: 't2_wf_analog_clock',
      type: 'clock',
      pageId: 'page-t2-watchface',
      x: 95, y: 56, width: 220, height: 220, zIndex: 2, visible: true,
      props: {
        mode: 'analog',
        dialColor: '#0e1015',
        dialBorderColor: '#23252e',
        handHourColor: '#ffffff',
        handMinuteColor: T2.accentPrimary,
        handSecondColor: T2.accentPrimary,
        showTickMarks: true,
        showDialNumbers: true,
        dialNumberColor: T2.textSecondary,
        dialNumberFontSize: 13
      }
    },
    { id: 't2-wf-card-date', name: 't2_wf_date_bg', type: 'rect', pageId: 'page-t2-watchface', x: 40, y: 300, width: 155, height: 80, zIndex: 3, visible: true, props: createStyleCardProps(T2, { borderRadius: 18 }) },
    { id: 't2-wf-date-val', name: 't2_wf_date_txt', type: 'text', pageId: 'page-t2-watchface', x: 50, y: 326, width: 135, height: 24, zIndex: 4, visible: true, props: { text: 'May 11, 2026', fontSize: 14, color: T2.textPrimary, fontStyle: 'bold', align: 'center', fontFamily: T2.font } },

    { id: 't2-wf-card-hr', name: 't2_wf_hr_bg', type: 'rect', pageId: 'page-t2-watchface', x: 215, y: 300, width: 155, height: 80, zIndex: 3, visible: true, props: createStyleCardProps(T2, { borderRadius: 18 }) },
    { id: 't2-wf-hr-val', name: 't2_wf_hr_txt', type: 'text', pageId: 'page-t2-watchface', x: 225, y: 326, width: 135, height: 24, zIndex: 4, visible: true, props: { text: '[HR] 118 BPM', fontSize: 14, color: T2.accentPrimary, fontStyle: 'bold', align: 'center', fontFamily: T2.font } },

    { id: 't2-wf-hint-nav', name: 't2_wf_hint_txt', type: 'text', pageId: 'page-t2-watchface', x: 40, y: 430, width: 330, height: 20, zIndex: 5, visible: true, props: { text: '<- PHONE CALL   |   METRICS ->', fontSize: 11, color: T2.textSecondary, align: 'center', fontFamily: T2.font } },

    // ── PAGE 2: PHONE CALL HUB ──────────────────────────────────────────────
    { id: 't2-cl-bg', name: 't2_cl_card_bg', type: 'rect', pageId: 'page-t2-call', x: 40, y: 30, width: 330, height: 380, zIndex: 0, visible: true, props: createStyleCardProps(T2) },
    { id: 't2-cl-avatar', name: 't2_cl_avatar_circle', type: 'rect', pageId: 'page-t2-call', x: 175, y: 60, width: 60, height: 60, zIndex: 1, visible: true, props: { bgColor: T2.cardBgAlt, borderColor: T2.accentPrimary, borderSize: 2, borderRadius: 30 } },
    { id: 't2-cl-avatar-txt', name: 't2_cl_avatar_init', type: 'text', pageId: 'page-t2-call', x: 175, y: 76, width: 60, height: 24, zIndex: 2, visible: true, props: { text: 'AS', fontSize: 18, color: T2.accentPrimary, fontStyle: 'bold', align: 'center', fontFamily: T2.font } },

    { id: 't2-cl-name', name: 't2_cl_name_lbl', type: 'text', pageId: 'page-t2-call', x: 60, y: 134, width: 290, height: 28, zIndex: 3, visible: true, props: { text: 'Ashley Smith', fontSize: 22, color: T2.textPrimary, fontStyle: 'bold', align: 'center', fontFamily: T2.font } },
    { id: 't2-cl-dur', name: 't2_cl_dur_lbl', type: 'text', pageId: 'page-t2-call', x: 60, y: 164, width: 290, height: 20, zIndex: 4, visible: true, props: { text: 'Active Call: 10:32', fontSize: 13, color: T2.accentPrimary, align: 'center', fontFamily: T2.font } },

    { id: 't2-cl-btn-mic', name: 't2_btn_mic', type: 'button', pageId: 'page-t2-call', x: 95, y: 216, width: 56, height: 56, zIndex: 5, visible: true, props: { text: '', bgColor: T2.cardBgAlt, borderRadius: 28 }, onTap: { action: 'custom', label: 'Toggle Mute' } },
    { id: 't2-cl-ico-mic', name: 't2_ico_mic', type: 'image', pageId: 'page-t2-call', x: 109, y: 230, width: 28, height: 28, zIndex: 6, visible: true, props: { src: ICON_MIC_MUTE, opacity: 1 } },

    { id: 't2-cl-btn-dial', name: 't2_btn_dial', type: 'button', pageId: 'page-t2-call', x: 259, y: 216, width: 56, height: 56, zIndex: 5, visible: true, props: { text: '', bgColor: T2.cardBgAlt, borderRadius: 28 }, onTap: { action: 'custom', label: 'Open Keypad' } },
    { id: 't2-cl-ico-dial', name: 't2_ico_dial', type: 'image', pageId: 'page-t2-call', x: 273, y: 230, width: 28, height: 28, zIndex: 6, visible: true, props: { src: ICON_DIALPAD, opacity: 1 } },

    { id: 't2-cl-btn-hangup', name: 't2_btn_hangup', type: 'button', pageId: 'page-t2-call', x: 171, y: 300, width: 68, height: 68, zIndex: 7, visible: true, props: { text: '', bgColor: T2.accentDanger, borderRadius: 34 }, onTap: { action: 'custom', label: 'End Call' } },
    { id: 't2-cl-ico-hangup', name: 't2_ico_hangup', type: 'image', pageId: 'page-t2-call', x: 187, y: 316, width: 36, height: 36, zIndex: 8, visible: true, props: { src: ICON_PHONE_HANGUP, opacity: 1 } },

    // ── PAGE 3: FITNESS WAVE & AUDIO EQ ─────────────────────────────────────
    { id: 't2-ft-wave-bg', name: 't2_wave_card_bg', type: 'rect', pageId: 'page-t2-fitness', x: 40, y: 20, width: 330, height: 180, zIndex: 0, visible: true, props: createStyleCardProps(T2) },
    { id: 't2-ft-wave-val', name: 't2_wave_steps_val', type: 'text', pageId: 'page-t2-fitness', x: 64, y: 38, width: 200, height: 42, zIndex: 1, visible: true, props: { text: '560', fontSize: 38, color: T2.textPrimary, fontStyle: 'bold', fontFamily: T2.font } },
    { id: 't2-ft-wave-lbl', name: 't2_wave_steps_lbl', type: 'text', pageId: 'page-t2-fitness', x: 64, y: 78, width: 200, height: 18, zIndex: 2, visible: true, props: { text: 'Steps Walked', fontSize: 12, color: T2.textSecondary, fontFamily: T2.font } },
    { id: 't2-ft-wave-img', name: 't2_wave_img', type: 'image', pageId: 'page-t2-fitness', x: 64, y: 104, width: 280, height: 48, zIndex: 3, visible: true, props: { src: ICON_WAVEFORM, opacity: 1 } },
    { id: 't2-ft-wave-dots', name: 't2_wave_dots_txt', type: 'text', pageId: 'page-t2-fitness', x: 60, y: 162, width: 290, height: 16, zIndex: 4, visible: true, props: { text: '[o]  -  -', fontSize: 11, color: T2.accentPrimary, align: 'center', fontFamily: T2.font } },

    { id: 't2-ft-eq-bg', name: 't2_eq_card_bg', type: 'rect', pageId: 'page-t2-fitness', x: 40, y: 220, width: 330, height: 180, zIndex: 0, visible: true, props: createStyleCardProps(T2) },
    { id: 't2-ft-eq-val', name: 't2_eq_bpm_val', type: 'text', pageId: 'page-t2-fitness', x: 60, y: 236, width: 290, height: 38, zIndex: 1, visible: true, props: { text: '118', fontSize: 36, color: T2.textPrimary, fontStyle: 'bold', align: 'center', fontFamily: T2.font } },
    { id: 't2-ft-eq-lbl', name: 't2_eq_bpm_lbl', type: 'text', pageId: 'page-t2-fitness', x: 60, y: 272, width: 290, height: 16, zIndex: 2, visible: true, props: { text: 'BPM Heart Rhythm', fontSize: 11, color: T2.accentPrimary, align: 'center', fontFamily: T2.font } },
    { id: 't2-ft-eq-b1', name: 't2_eq_b1', type: 'rect', pageId: 'page-t2-fitness', x: 105, y: 300, width: 12, height: 50, zIndex: 3, visible: true, props: { bgColor: T2.accentPrimary, borderRadius: 6 } },
    { id: 't2-ft-eq-b2', name: 't2_eq_b2', type: 'rect', pageId: 'page-t2-fitness', x: 145, y: 312, width: 12, height: 38, zIndex: 4, visible: true, props: { bgColor: T2.cardBgAlt, borderRadius: 6 } },
    { id: 't2-ft-eq-b3', name: 't2_eq_b3', type: 'rect', pageId: 'page-t2-fitness', x: 185, y: 294, width: 12, height: 56, zIndex: 5, visible: true, props: { bgColor: T2.accentPrimary, borderRadius: 6 } },
    { id: 't2-ft-eq-b4', name: 't2_eq_b4', type: 'rect', pageId: 'page-t2-fitness', x: 225, y: 308, width: 12, height: 42, zIndex: 6, visible: true, props: { bgColor: T2.cardBgAlt, borderRadius: 6 } },
    { id: 't2-ft-eq-b5', name: 't2_eq_b5', type: 'rect', pageId: 'page-t2-fitness', x: 265, y: 290, width: 12, height: 60, zIndex: 7, visible: true, props: { bgColor: T2.accentPrimary, borderRadius: 6 } },
    { id: 't2-ft-eq-dots', name: 't2_eq_dots_txt', type: 'text', pageId: 'page-t2-fitness', x: 60, y: 366, width: 290, height: 16, zIndex: 8, visible: true, props: { text: '-  [o]  -', fontSize: 11, color: T2.accentPrimary, align: 'center', fontFamily: T2.font } },

    // ── PAGE 4: DAILY COMPANION & TRANSFER ──────────────────────────────────
    { id: 't2-dl-tf-bg', name: 't2_tf_card_bg', type: 'rect', pageId: 'page-t2-daily', x: 40, y: 20, width: 330, height: 190, zIndex: 0, visible: true, props: createStyleCardProps(T2) },
    { id: 't2-dl-tf-hdr', name: 't2_tf_hdr_lbl', type: 'text', pageId: 'page-t2-daily', x: 64, y: 36, width: 280, height: 18, zIndex: 1, visible: true, props: { text: 'Transfer', fontSize: 13, color: T2.textSecondary, fontFamily: T2.font } },
    { id: 't2-dl-tf-val', name: 't2_tf_val_lbl', type: 'text', pageId: 'page-t2-daily', x: 64, y: 56, width: 280, height: 38, zIndex: 2, visible: true, props: { text: '$250', fontSize: 36, color: T2.textPrimary, fontStyle: 'bold', fontFamily: T2.font } },
    { id: 't2-dl-tf-sub', name: 't2_tf_sub_lbl', type: 'text', pageId: 'page-t2-daily', x: 64, y: 96, width: 280, height: 18, zIndex: 3, visible: true, props: { text: 'To Ashley Smith', fontSize: 12, color: T2.textSecondary, fontFamily: T2.font } },
    { id: 't2-dl-tf-btn', name: 't2_btn_send', type: 'button', pageId: 'page-t2-daily', x: 64, y: 130, width: 282, height: 50, zIndex: 4, visible: true, props: { text: 'Send', bgColor: T2.accentPrimary, borderRadius: 25, fontSize: 16, fontStyle: 'bold' }, onTap: { action: 'custom', label: 'Transfer Money' } },

    { id: 't2-dl-wt-bg', name: 't2_wt_card_bg', type: 'rect', pageId: 'page-t2-daily', x: 40, y: 230, width: 330, height: 170, zIndex: 0, visible: true, props: createStyleCardProps(T2) },
    { id: 't2-dl-wt-ico', name: 't2_wt_sun_ico', type: 'image', pageId: 'page-t2-daily', x: 182, y: 246, width: 46, height: 46, zIndex: 1, visible: true, props: { src: ICON_WEATHER_SUN, opacity: 1 } },
    { id: 't2-dl-wt-temp', name: 't2_wt_temp_txt', type: 'text', pageId: 'page-t2-daily', x: 60, y: 298, width: 290, height: 38, zIndex: 2, visible: true, props: { text: '27 C', fontSize: 36, color: T2.textPrimary, fontStyle: 'bold', align: 'center', fontFamily: T2.font } },
    { id: 't2-dl-wt-city', name: 't2_wt_city_txt', type: 'text', pageId: 'page-t2-daily', x: 60, y: 340, width: 290, height: 18, zIndex: 3, visible: true, props: { text: 'New-York - Sunny', fontSize: 13, color: T2.textSecondary, align: 'center', fontFamily: T2.font } }
  ],
  get widgets() {
    return { 'screen-t2-main': this.initialWidgets };
  },
  edges: []
};

// ═════════════════════════════════════════════════════════════════════════════
// 3. CYBER MATRIX MODULAR PRO OS TEMPLATE (STYLE 3)
// ═════════════════════════════════════════════════════════════════════════════
export const CYBER_MODULAR_PRO_OS_TEMPLATE = {
  id: 'tpl-cyber-modular-pro-os',
  name: 'Cyber Matrix Modular Pro OS',
  targetId: 'esp32s3-devkit',
  device: CO5300_DEVICE,
  description: 'High-voltage cyberpunk athletic OS: Bold 09:40 matrix face, multi-ring biometric gauge, split dual-tone sport dashboard, and tactical telemetry.',
  accent: T3.accentPrimary,
  badge: 'Cyber Modular Pro',

  activeScreenId: 'screen-t3-main',
  activePageId: 'page-t3-watchface',

  screens: [
    {
      id: 'screen-t3-main',
      name: 'Cyber Matrix Home',
      isRoot: true,
      type: 'normal',
      bgColor: T3.bgBase,
      scroll: { direction: 'none', snapToPage: false, pageIndicator: 'none' },
      pages: [
        // Page 1: Cyber Matrix Digital Watchface (0, 0)
        {
          id: 'page-t3-watchface',
          name: 'Cyber Matrix (0, 0)',
          gridX: 0, gridY: 0,
          transitions: { left: 'scroll_left', right: 'scroll_right', top: 'scroll_up', bottom: 'scroll_down' },
          widgetIds: [
            't3-wf-bg', 't3-wf-day', 't3-wf-clock',
            't3-wf-p1-bg', 't3-wf-p1-txt',
            't3-wf-p2-bg', 't3-wf-p2-txt',
            't3-wf-p3-bg', 't3-wf-p3-txt',
            't3-wf-p4-bg', 't3-wf-p4-txt',
            't3-wf-hint-nav'
          ]
        },
        // Page 2: Multi-Ring Biometrics (-1, 0)
        {
          id: 'page-t3-rings',
          name: 'Activity Rings (-1, 0)',
          gridX: -1, gridY: 0,
          transitions: { left: 'scroll_left', right: 'scroll_right', top: 'scroll_up', bottom: 'scroll_down' },
          widgetIds: [
            't3-mr-bg', 't3-mr-rings', 't3-mr-footer'
          ]
        },
        // Page 3: Split Dual-Tone Sport (1, 0)
        {
          id: 'page-t3-sport',
          name: 'Split Sport (1, 0)',
          gridX: 1, gridY: 0,
          transitions: { left: 'scroll_left', right: 'scroll_right', top: 'scroll_up', bottom: 'scroll_down' },
          widgetIds: [
            't3-sa-bg-dark', 't3-sa-bg-neon',
            't3-sa-pace-lbl', 't3-sa-pace-val', 't3-sa-alt-val',
            't3-sa-time-lbl', 't3-sa-time-val', 't3-sa-cal-val'
          ]
        },
        // Page 4: Tactical Radar & Compass (0, 1)
        {
          id: 'page-t3-compass',
          name: 'Tactical Bezel (0, 1)',
          gridX: 0, gridY: 1,
          transitions: { left: 'scroll_left', right: 'scroll_right', top: 'scroll_up', bottom: 'scroll_down' },
          widgetIds: [
            't3-tc-bg', 't3-tc-compass', 't3-tc-heading', 't3-tc-baro', 't3-tc-gps'
          ]
        }
      ]
    }
  ],

  initialWidgets: [
    // ── PAGE 1: CYBER MATRIX WATCHFACE ──────────────────────────────────────
    { id: 't3-wf-bg', name: 't3_wf_card_bg', type: 'rect', pageId: 'page-t3-watchface', x: 40, y: 20, width: 330, height: 380, zIndex: 0, visible: true, props: createStyleCardProps(T3) },
    { id: 't3-wf-day', name: 't3_wf_day_lbl', type: 'text', pageId: 'page-t3-watchface', x: 60, y: 44, width: 290, height: 22, zIndex: 1, visible: true, props: { text: 'WED, OCT 04   [BAT] 98%', fontSize: 13, color: T3.accentYellow, fontStyle: 'bold', align: 'center', fontFamily: T3.font } },
    { id: 't3-wf-clock', name: 't3_wf_clock_val', type: 'text', pageId: 'page-t3-watchface', x: 60, y: 72, width: 290, height: 80, zIndex: 2, visible: true, props: { text: '09:40', fontSize: 72, color: T3.accentPrimary, fontStyle: 'bold', align: 'center', fontFamily: T3.font, letterSpacing: 2 } },

    // 4-Pill Cluster
    { id: 't3-wf-p1-bg', name: 't3_p1_bg', type: 'rect', pageId: 'page-t3-watchface', x: 64, y: 176, width: 135, height: 60, zIndex: 3, visible: true, props: { bgColor: '#1c1917', borderColor: T3.accentDanger, borderSize: 1, borderRadius: 16 } },
    { id: 't3-wf-p1-txt', name: 't3_p1_txt', type: 'text', pageId: 'page-t3-watchface', x: 74, y: 196, width: 115, height: 22, zIndex: 4, visible: true, props: { text: '[HR] 88 BPM', fontSize: 14, color: T3.accentDanger, fontStyle: 'bold', fontFamily: T3.font } },

    { id: 't3-wf-p2-bg', name: 't3_p2_bg', type: 'rect', pageId: 'page-t3-watchface', x: 211, y: 176, width: 135, height: 60, zIndex: 5, visible: true, props: { bgColor: '#14532d', borderColor: '#22c55e', borderSize: 1, borderRadius: 16 } },
    { id: 't3-wf-p2-txt', name: 't3_p2_txt', type: 'text', pageId: 'page-t3-watchface', x: 221, y: 196, width: 115, height: 22, zIndex: 6, visible: true, props: { text: '[PWR] 98% FULL', fontSize: 13, color: '#4ade80', fontStyle: 'bold', fontFamily: T3.font } },

    { id: 't3-wf-p3-bg', name: 't3_p3_bg', type: 'rect', pageId: 'page-t3-watchface', x: 64, y: 252, width: 135, height: 60, zIndex: 7, visible: true, props: { bgColor: '#1e1b4b', borderColor: '#818cf8', borderSize: 1, borderRadius: 16 } },
    { id: 't3-wf-p3-txt', name: 't3_p3_txt', type: 'text', pageId: 'page-t3-watchface', x: 74, y: 272, width: 115, height: 22, zIndex: 8, visible: true, props: { text: '[STP] 3189', fontSize: 14, color: '#a5b4fc', fontStyle: 'bold', fontFamily: T3.font } },

    { id: 't3-wf-p4-bg', name: 't3_p4_bg', type: 'rect', pageId: 'page-t3-watchface', x: 211, y: 252, width: 135, height: 60, zIndex: 9, visible: true, props: { bgColor: '#451a03', borderColor: '#f97316', borderSize: 1, borderRadius: 16 } },
    { id: 't3-wf-p4-txt', name: 't3_p4_txt', type: 'text', pageId: 'page-t3-watchface', x: 221, y: 272, width: 115, height: 22, zIndex: 10, visible: true, props: { text: '[CAL] 391 KCAL', fontSize: 13, color: '#fb923c', fontStyle: 'bold', fontFamily: T3.font } },

    { id: 't3-wf-hint-nav', name: 't3_wf_hint_lbl', type: 'text', pageId: 'page-t3-watchface', x: 40, y: 430, width: 330, height: 20, zIndex: 11, visible: true, props: { text: '<- RINGS   |   SPLIT SPORT ->', fontSize: 11, color: T3.textSecondary, align: 'center', fontFamily: T3.font } },

    // ── PAGE 2: MULTI-RING BIOMETRICS ───────────────────────────────────────
    { id: 't3-mr-bg', name: 't3_mr_card_bg', type: 'rect', pageId: 'page-t3-rings', x: 40, y: 40, width: 330, height: 360, zIndex: 0, visible: true, props: createStyleCardProps(T3) },
    {
      id: 't3-mr-rings',
      name: 't3_mr_activity_rings',
      type: 'activity_rings',
      pageId: 'page-t3-rings',
      x: 95, y: 70, width: 220, height: 220, zIndex: 1, visible: true,
      props: {
        ring1Enabled: true, ring1Value: 88, ring1Max: 100, ring1Color: T3.accentMagenta, ring1BgColor: '#2d0a1e', ring1Thickness: 14,
        ring2Enabled: true, ring2Value: 68, ring2Max: 100, ring2Color: T3.accentPrimary, ring2BgColor: '#1a2903', ring2Thickness: 14,
        ring3Enabled: true, ring3Value: 75, ring3Max: 100, ring3Color: T3.accentCyan, ring3BgColor: '#042226', ring3Thickness: 14,
        showCenterText: true, centerMode: 'custom', centerCustomText: '88%', centerSubText: 'MOVE',
        centerColor: '#ffffff', centerSubColor: T3.accentMagenta, centerFontSize: 26, centerSubFontSize: 12
      }
    },
    { id: 't3-mr-footer', name: 't3_mr_footer_lbl', type: 'text', pageId: 'page-t3-rings', x: 60, y: 320, width: 290, height: 24, zIndex: 2, visible: true, props: { text: '[MOV] 88%   [EXE] 68%   [STD] 75%', fontSize: 13, color: T3.accentPrimary, fontStyle: 'bold', align: 'center', fontFamily: T3.font } },

    // ── PAGE 3: SPLIT SPORT ─────────────────────────────────────────────────
    { id: 't3-sa-bg-dark', name: 't3_sa_bg_l', type: 'rect', pageId: 'page-t3-sport', x: 40, y: 40, width: 165, height: 360, zIndex: 0, visible: true, props: { bgColor: T3.cardBg, borderColor: T3.cardBorder, borderSize: 1, borderRadius: 24 } },
    { id: 't3-sa-bg-neon', name: 't3_sa_bg_r', type: 'rect', pageId: 'page-t3-sport', x: 205, y: 40, width: 165, height: 360, zIndex: 1, visible: true, props: { bgColor: T3.accentPrimary, borderRadius: 24 } },

    { id: 't3-sa-pace-lbl', name: 't3_pace_lbl', type: 'text', pageId: 'page-t3-sport', x: 56, y: 70, width: 133, height: 20, zIndex: 2, visible: true, props: { text: 'SPEED PACE', fontSize: 12, color: T3.textSecondary, fontStyle: 'bold', fontFamily: T3.font } },
    { id: 't3-sa-pace-val', name: 't3_pace_val', type: 'text', pageId: 'page-t3-sport', x: 56, y: 96, width: 133, height: 38, zIndex: 3, visible: true, props: { text: '4.2 km', fontSize: 28, color: '#ffffff', fontStyle: 'bold', fontFamily: T3.font } },
    { id: 't3-sa-alt-val', name: 't3_alt_val', type: 'text', pageId: 'page-t3-sport', x: 56, y: 220, width: 133, height: 24, zIndex: 4, visible: true, props: { text: 'ELEV: +142M', fontSize: 13, color: T3.accentYellow, fontStyle: 'bold', fontFamily: T3.font } },

    { id: 't3-sa-time-lbl', name: 't3_timer_lbl', type: 'text', pageId: 'page-t3-sport', x: 221, y: 70, width: 133, height: 20, zIndex: 5, visible: true, props: { text: 'SESSION TIMER', fontSize: 12, color: '#040608', fontStyle: 'bold', fontFamily: T3.font } },
    { id: 't3-sa-time-val', name: 't3_timer_val', type: 'text', pageId: 'page-t3-sport', x: 221, y: 96, width: 133, height: 38, zIndex: 6, visible: true, props: { text: '00:32:18', fontSize: 24, color: '#040608', fontStyle: 'bold', fontFamily: T3.font } },
    { id: 't3-sa-cal-val', name: 't3_cal_val', type: 'text', pageId: 'page-t3-sport', x: 221, y: 220, width: 133, height: 24, zIndex: 7, visible: true, props: { text: 'BURN: 420 KCAL', fontSize: 13, color: '#040608', fontStyle: 'bold', fontFamily: T3.font } },

    // ── PAGE 4: TACTICAL COMPASS BEZEL ──────────────────────────────────────
    { id: 't3-tc-bg', name: 't3_tc_card_bg', type: 'rect', pageId: 'page-t3-compass', x: 40, y: 40, width: 330, height: 360, zIndex: 0, visible: true, props: createStyleCardProps(T3) },
    { id: 't3-tc-compass', name: 't3_tc_compass_img', type: 'image', pageId: 'page-t3-compass', x: 155, y: 70, width: 100, height: 100, zIndex: 1, visible: true, props: { src: ICON_COMPASS, opacity: 1 } },
    { id: 't3-tc-heading', name: 't3_tc_heading_val', type: 'text', pageId: 'page-t3-compass', x: 60, y: 190, width: 290, height: 38, zIndex: 2, visible: true, props: { text: '315 NW', fontSize: 32, color: T3.accentPrimary, fontStyle: 'bold', align: 'center', fontFamily: T3.font } },
    { id: 't3-tc-baro', name: 't3_tc_baro_val', type: 'text', pageId: 'page-t3-compass', x: 60, y: 236, width: 290, height: 24, zIndex: 3, visible: true, props: { text: 'ALT 1,420M   BARO 1013 HPA', fontSize: 13, color: T3.accentYellow, fontStyle: 'bold', align: 'center', fontFamily: T3.font } },
    { id: 't3-tc-gps', name: 't3_tc_gps_val', type: 'text', pageId: 'page-t3-compass', x: 60, y: 270, width: 290, height: 20, zIndex: 4, visible: true, props: { text: 'WAYPOINT: CAMP 02 LOCKED', fontSize: 12, color: T3.textSecondary, align: 'center', fontFamily: T3.font } }
  ],
  get widgets() {
    return { 'screen-t3-main': this.initialWidgets };
  },
  edges: []
};
