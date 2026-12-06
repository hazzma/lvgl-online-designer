// ── WATCHFORGE SMARTWATCH OS TEMPLATES ─────────────────────────────────────────
// Flagship Smartwatch OS Template for CO5300 AMOLED (410x502) & Standard Displays
// ── PREMIUM REDESIGN v3.0 — Glassmorphism, SVG Icons, Premium Typography ──

import {
  ICON_CAMERA, ICON_MAPS, ICON_CALCULATOR, ICON_MESSAGES, ICON_CLOCK, ICON_SETTINGS,
  ICON_WIFI, ICON_BLUETOOTH, ICON_BLE, ICON_TORCH, ICON_DND, ICON_ROTATE, ICON_TOUCH,
  ICON_HEART, ICON_STEPS, ICON_FIRE,
  ICON_PLAY, ICON_PREV, ICON_NEXT,
  ICON_BRIGHTNESS, ICON_VOLUME,
  ICON_BACK_ARROW,
} from './iconLibrary.js';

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

// ── Design Tokens ───────────────────────────────────────────────────────────
const T = {
  // Core palette
  bg:       '#05070f',
  card:     'rgba(15, 23, 42, 0.65)',
  cardSolid:'#0f172a',
  glass:    'rgba(255, 255, 255, 0.06)',
  glassBorder: 'rgba(255, 255, 255, 0.10)',
  // Accent colors
  cyan:     '#06b6d4',
  pink:     '#ec4899',
  green:    '#10b981',
  amber:    '#f59e0b',
  blue:     '#3b82f6',
  purple:   '#8b5cf6',
  indigo:   '#818cf8',
  red:      '#ef4444',
  sky:      '#38bdf8',
  rose:     '#f43f5e',
  // Text
  text:     '#ffffff',
  textDim:  '#94a3b8',
  textMute: '#64748b',
  textFaint:'#475569',
  // Shared props
  font:     'Inter, sans-serif',
};

// Glassmorphism card preset
const glassCard = (accentColor, borderRad = 22) => ({
  bgColor: T.card,
  borderColor: accentColor || T.glassBorder,
  borderSize: 1,
  borderRadius: borderRad,
  opacity: 0.92,
  shadowBlur: 16,
  shadowColor: '#000000',
  shadowOpacity: 0.4,
});

// ── Gradient presets for buttons ─────────────────────────────────────────────
const appBtnGradient = (c1, c2) => ({
  fillGradient: [c1, c2],
  borderRadius: 24,
  shadowBlur: 10,
  shadowColor: c2,
  shadowOpacity: 0.25,
});

export const ULTRA_SMARTWATCH_TEMPLATE = {
  id: 'tpl-ultra-os',
  name: 'Ultra AMOLED Smartwatch OS',
  targetId: 'esp32s3-devkit',
  device: CO5300_DEVICE,
  description: 'Full Smartwatch OS: Multi-directional pages (Sports, Health BPM/CO2, Control Center, Notifications, App Grid) & Interactive App Screens',
  accent: '#06b6d4',
  badge: 'Complete OS',

  activeScreenId: 'screen-main',
  activePageId: 'page-watchface',

  screens: [
    // ── 1. MAIN SCREEN ──
    {
      id: 'screen-main',
      name: 'Smartwatch Home',
      isRoot: true,
      type: 'normal',
      bgColor: T.bg,
      scroll: { direction: 'none', snapToPage: false, pageIndicator: 'none' },
      pages: [
        {
          id: 'page-watchface',
          name: 'Main Watchface (0, 0)',
          gridX: 0, gridY: 0,
          transitions: { left: 'scroll_left', right: 'scroll_right', top: 'scroll_up', bottom: 'scroll_down' },
          widgetIds: [
            'wf-status-clock', 'wf-status-wifi', 'wf-status-battery',
            'wf-clock-hour', 'wf-clock-min', 'wf-date',
            'wf-metric-bg',
            'wf-metric-heart-icon', 'wf-metric-heart-val',
            'wf-metric-step-icon', 'wf-metric-step-val',
            'wf-metric-cal-icon', 'wf-metric-cal-val',
            'wf-hint-top', 'wf-hint-bottom'
          ]
        },
        {
          id: 'page-sports',
          name: 'Sports & Steps (-1, 0)',
          gridX: -1, gridY: 0,
          transitions: { left: 'scroll_left', right: 'scroll_right', top: 'scroll_up', bottom: 'scroll_down' },
          widgetIds: [
            'sp-header', 'sp-arc-steps', 'sp-arc-cal', 'sp-arc-time',
            'sp-steps-val', 'sp-card-dist', 'sp-card-pace', 'sp-btn-workout'
          ]
        },
        {
          id: 'page-health',
          name: 'Health BPM & CO2 (-2, 0)',
          gridX: -2, gridY: 0,
          transitions: { left: 'scroll_left', right: 'scroll_right', top: 'scroll_up', bottom: 'scroll_down' },
          widgetIds: [
            'hl-header', 'hl-card-bpm-bg', 'hl-bpm-icon', 'hl-bpm-title', 'hl-bpm-val', 'hl-bpm-desc', 'hl-btn-bpm',
            'hl-card-co2-bg', 'hl-co2-title', 'hl-spo2-val', 'hl-co2-val', 'hl-btn-sensors'
          ]
        },
        {
          id: 'page-widgets',
          name: 'Weather & Media (1, 0)',
          gridX: 1, gridY: 0,
          transitions: { left: 'scroll_left', right: 'scroll_right', top: 'scroll_up', bottom: 'scroll_down' },
          widgetIds: [
            'wg-header', 'wg-card-weather', 'wg-weather-city', 'wg-weather-temp', 'wg-weather-detail',
            'wg-card-music', 'wg-music-art', 'wg-music-title', 'wg-music-artist',
            'wg-music-bar', 'wg-music-prev', 'wg-music-play', 'wg-music-next', 'wg-music-slider'
          ]
        },
        {
          id: 'page-control',
          name: 'Control Center (0, -1)',
          gridX: 0, gridY: -1,
          transitions: { left: 'scroll_left', right: 'scroll_right', top: 'scroll_up', bottom: 'scroll_down' },
          widgetIds: [
            'cc-bg-glass', 'cc-header', 'cc-notch',
            'cc-bright-icon', 'cc-bright-slider', 'cc-bright-label',
            'cc-vol-icon', 'cc-vol-slider', 'cc-vol-label',
            'cc-btn-wifi', 'cc-btn-bt', 'cc-btn-ble', 'cc-btn-rotate',
            'cc-btn-flash', 'cc-btn-dnd', 'cc-battery-pill'
          ]
        },
        {
          id: 'page-notif',
          name: 'Notification Center (-1, -1)',
          gridX: -1, gridY: -1,
          transitions: { left: 'scroll_left', right: 'scroll_right', top: 'scroll_up', bottom: 'scroll_down' },
          widgetIds: [
            'nt-header', 'nt-card-1', 'nt-card-1-dot', 'nt-card-1-app', 'nt-card-1-msg', 'nt-card-1-time',
            'nt-card-2', 'nt-card-2-dot', 'nt-card-2-app', 'nt-card-2-msg', 'nt-card-2-time',
            'nt-card-3', 'nt-card-3-dot', 'nt-card-3-app', 'nt-card-3-msg', 'nt-card-3-time',
            'nt-btn-clear'
          ]
        },
        {
          id: 'page-apps',
          name: 'App Launcher (0, 1)',
          gridX: 0, gridY: 1,
          transitions: { left: 'scroll_left', right: 'scroll_right', top: 'scroll_up', bottom: 'scroll_down' },
          widgetIds: [
            'ap-header',
            'ap-icon-camera', 'ap-lbl-camera',
            'ap-icon-maps', 'ap-lbl-maps',
            'ap-icon-calc', 'ap-lbl-calc',
            'ap-icon-messages', 'ap-lbl-messages',
            'ap-icon-clock', 'ap-lbl-clock',
            'ap-icon-settings', 'ap-lbl-settings',
          ]
        }
      ]
    },

    // ── 2. CAMERA REMOTE APP ──
    {
      id: 'screen-camera', name: 'Camera Remote App', isRoot: false, type: 'normal',
      bgColor: '#000000',
      scroll: { direction: 'none', snapToPage: false, pageIndicator: 'none' },
      pages: [{ id: 'page-cam-1', name: 'Camera Main', gridX: 0, gridY: 0,
        widgetIds: ['cam-back-icon', 'cam-title', 'cam-frame', 'cam-timer', 'cam-shutter', 'cam-shutter-ring', 'cam-mode'] }]
    },
    // ── 3. MAPS ──
    {
      id: 'screen-maps', name: 'Maps & GPS App', isRoot: false, type: 'normal',
      bgColor: '#050c1a',
      scroll: { direction: 'none', snapToPage: false, pageIndicator: 'none' },
      pages: [{ id: 'page-maps-1', name: 'Navigation HUD', gridX: 0, gridY: 0,
        widgetIds: ['map-back-icon', 'map-title', 'map-card-hud', 'map-turn-icon', 'map-turn-text', 'map-speed-card', 'map-eta-card', 'map-progress'] }]
    },
    // ── 4. CALCULATOR ──
    {
      id: 'screen-calc', name: 'Calculator App', isRoot: false, type: 'normal',
      bgColor: '#090d16',
      scroll: { direction: 'none', snapToPage: false, pageIndicator: 'none' },
      pages: [{ id: 'page-calc-1', name: 'Calculator Pad', gridX: 0, gridY: 0,
        widgetIds: ['calc-back-icon', 'calc-title', 'calc-display', 'calc-btn-c', 'calc-btn-div', 'calc-btn-mul', 'calc-btn-sub', 'calc-btn-7', 'calc-btn-8', 'calc-btn-9', 'calc-btn-add', 'calc-btn-4', 'calc-btn-5', 'calc-btn-6', 'calc-btn-eq', 'calc-btn-1', 'calc-btn-2', 'calc-btn-3', 'calc-btn-0'] }]
    },
    // ── 5. MESSAGES ──
    {
      id: 'screen-messages', name: 'Messages App', isRoot: false, type: 'normal',
      bgColor: '#0b0f19',
      scroll: { direction: 'none', snapToPage: false, pageIndicator: 'none' },
      pages: [{ id: 'page-msg-1', name: 'Conversation', gridX: 0, gridY: 0,
        widgetIds: ['msg-back-icon', 'msg-header', 'msg-bubble-in', 'msg-bubble-out', 'msg-quick-1', 'msg-quick-2', 'msg-quick-3'] }]
    },
    // ── 6. CLOCK ──
    {
      id: 'screen-clock', name: 'Clock & Alarm App', isRoot: false, type: 'normal',
      bgColor: '#0c0a1a',
      scroll: { direction: 'none', snapToPage: false, pageIndicator: 'none' },
      pages: [{ id: 'page-clk-1', name: 'Alarms & Time', gridX: 0, gridY: 0,
        widgetIds: ['clk-back-icon', 'clk-title', 'clk-card-world', 'clk-card-alarm1', 'clk-alarm1-time', 'clk-alarm1-days', 'clk-sw-alarm1', 'clk-card-alarm2', 'clk-alarm2-time', 'clk-alarm2-days', 'clk-sw-alarm2', 'clk-btn-add'] }]
    },
    // ── 7. SETTINGS ──
    {
      id: 'screen-settings', name: 'System Settings App', isRoot: false, type: 'normal',
      bgColor: '#080c14',
      scroll: { direction: 'none', snapToPage: false, pageIndicator: 'none' },
      pages: [{ id: 'page-set-1', name: 'Preferences', gridX: 0, gridY: 0,
        widgetIds: ['set-back-icon', 'set-title', 'set-card-device', 'set-row-bt', 'set-sw-bt', 'set-row-haptic', 'set-sw-haptic', 'set-row-bright', 'set-bright-slider'] }]
    }
  ],

  // ═════════════════════════════════════════════════════════════════════════════
  // ALL WIDGETS — PREMIUM REDESIGN
  // ═════════════════════════════════════════════════════════════════════════════
  widgets: {
    'screen-main': [

      // ════════════════════════════════════════════════════════════════════════
      // ◆ WATCHFACE — Elegant minimal time display
      // ════════════════════════════════════════════════════════════════════════
      { id: 'wf-status-clock', name: 'status_clock_main', type: 'status_clock', pageId: 'page-watchface',
        x: 64, y: 24, width: 66, height: 20, zIndex: 1, visible: true,
        props: { text: '10:09', fontSize: 12, color: T.textDim, fontStyle: 'bold', fontFamily: T.font } },
      { id: 'wf-status-wifi', name: 'status_wifi_main', type: 'status_wifi', pageId: 'page-watchface',
        x: 282, y: 24, width: 24, height: 20, zIndex: 2, visible: true,
        props: { color: T.cyan, showWifi: true } },
      { id: 'wf-status-battery', name: 'status_battery_main', type: 'status_battery', pageId: 'page-watchface',
        x: 290, y: 24, width: 66, height: 20, zIndex: 3, visible: true,
        props: { color: T.text, batteryLevel: 88, baseColor: T.green, showPercentage: true, fontSize: 11 } },

      // Large clock digits — thin weight, stacked
      { id: 'wf-clock-hour', name: 'clock_hour_1', type: 'clock_hour', pageId: 'page-watchface',
        x: 40, y: 66, width: 330, height: 110, zIndex: 4, visible: true,
        props: { text: '10', fontSize: 110, color: T.text, fontStyle: '200', fontFamily: T.font, letterSpacing: 8 } },
      { id: 'wf-clock-min', name: 'clock_min_1', type: 'clock_minute', pageId: 'page-watchface',
        x: 40, y: 172, width: 330, height: 110, zIndex: 5, visible: true,
        props: { text: '09', fontSize: 110, color: T.cyan, fontStyle: '200', fontFamily: T.font, letterSpacing: 8 } },

      // Date with letter-spacing
      { id: 'wf-date', name: 'date_main', type: 'date', pageId: 'page-watchface',
        x: 40, y: 290, width: 330, height: 24, zIndex: 6, visible: true,
        props: { text: 'WED, 15 JULY', color: T.textDim, fontSize: 13, fontFamily: T.font, letterSpacing: 3, fontStyle: '500' } },

      // Metrics glassmorphism card
      { id: 'wf-metric-bg', name: 'metric_glass_card', type: 'rect', pageId: 'page-watchface',
        x: 40, y: 330, width: 330, height: 96, zIndex: 7, visible: true,
        props: { ...glassCard(T.glassBorder, 26) } },

      // Heart metric
      { id: 'wf-metric-heart-icon', name: 'metric_heart_svg', type: 'image', pageId: 'page-watchface',
        x: 64, y: 342, width: 28, height: 28, zIndex: 9, visible: true,
        props: { src: ICON_HEART, opacity: 0.9 } },
      { id: 'wf-metric-heart-val', name: 'metric_heart_text', type: 'text', pageId: 'page-watchface',
        x: 50, y: 372, width: 56, height: 40, zIndex: 10, visible: true,
        props: { text: '74\nBPM', color: T.pink, fontSize: 13, fontFamily: T.font, fontStyle: 'bold' } },

      // Steps metric
      { id: 'wf-metric-step-icon', name: 'metric_step_svg', type: 'image', pageId: 'page-watchface',
        x: 184, y: 342, width: 28, height: 28, zIndex: 11, visible: true,
        props: { src: ICON_STEPS, opacity: 0.9 } },
      { id: 'wf-metric-step-val', name: 'metric_steps_text', type: 'text', pageId: 'page-watchface',
        x: 170, y: 372, width: 56, height: 40, zIndex: 12, visible: true,
        props: { text: '8420\nSTEPS', color: T.green, fontSize: 13, fontFamily: T.font, fontStyle: 'bold' } },

      // Calories metric
      { id: 'wf-metric-cal-icon', name: 'metric_cal_svg', type: 'image', pageId: 'page-watchface',
        x: 304, y: 342, width: 28, height: 28, zIndex: 13, visible: true,
        props: { src: ICON_FIRE, opacity: 0.9 } },
      { id: 'wf-metric-cal-val', name: 'metric_cal_text', type: 'text', pageId: 'page-watchface',
        x: 290, y: 372, width: 56, height: 40, zIndex: 14, visible: true,
        props: { text: '412\nKCAL', color: T.amber, fontSize: 13, fontFamily: T.font, fontStyle: 'bold' } },

      // Navigation hints
      { id: 'wf-hint-top', name: 'hint_top', type: 'text', pageId: 'page-watchface',
        x: 104, y: 436, width: 200, height: 18, zIndex: 15, visible: true,
        props: { text: '▲ Control Center', color: T.textFaint, fontSize: 10, fontFamily: T.font, letterSpacing: 1 } },
      { id: 'wf-hint-bottom', name: 'hint_bottom', type: 'text', pageId: 'page-watchface',
        x: 104, y: 456, width: 200, height: 18, zIndex: 16, visible: true,
        props: { text: '▼ Applications', color: T.textFaint, fontSize: 10, fontFamily: T.font, letterSpacing: 1 } },

      // ════════════════════════════════════════════════════════════════════════
      // ◆ SPORTS & ACTIVITY — Triple arc rings with glow
      // ════════════════════════════════════════════════════════════════════════
      { id: 'sp-title', name: 'activity_title', type: 'text', pageId: 'page-sports',
        x: 50, y: 24, width: 310, height: 24, zIndex: 1, visible: true,
        props: { text: 'ACTIVITY RINGS', color: T.green, fontSize: 12, fontFamily: T.font, letterSpacing: 3, fontStyle: '600' } },

      // Triple Rings Widget (Unified LVGL Component)
      { id: 'sp-rings-group', name: 'activity_triple_rings', type: 'activity_rings', pageId: 'page-sports',
        x: 106, y: 56, width: 200, height: 200, zIndex: 2, visible: true,
        props: {
          startAngle: 135, endAngle: 45, ringGap: 3,
          ring1Enabled: true, ring1Value: 84, ring1Max: 100, ring1Thickness: 10,
          ring1Color: '#10b981', ring1BgColor: '#132e22', ring1GlowColor: '#10b981', ring1GlowBlur: 8,
          ring2Enabled: true, ring2Value: 68, ring2Max: 100, ring2Thickness: 8,
          ring2Color: '#f59e0b', ring2BgColor: '#2e230e', ring2GlowColor: '#f59e0b', ring2GlowBlur: 8,
          ring3Enabled: true, ring3Value: 75, ring3Max: 100, ring3Thickness: 8,
          ring3Color: '#06b6d4', ring3BgColor: '#0d2733', ring3GlowColor: '#06b6d4', ring3GlowBlur: 8,
          showCenterText: true, centerColor: '#ffffff', centerMode: 'ring1'
        }
      },

      // Stat cards — glassmorphism
      { id: 'sp-card-cal', name: 'card_calories', type: 'button', pageId: 'page-sports',
        x: 40, y: 274, width: 102, height: 80, zIndex: 3, visible: true,
        props: { label: '540 kcal\nActive', bgColor: 'rgba(16, 185, 129, 0.12)', labelColor: T.green,
                 borderRadius: 18, fontSize: 12, fontFamily: T.font, fontStyle: '500',
                 borderColor: 'rgba(16, 185, 129, 0.25)', borderSize: 1 } },
      { id: 'sp-card-time', name: 'card_exercise', type: 'button', pageId: 'page-sports',
        x: 154, y: 274, width: 102, height: 80, zIndex: 4, visible: true,
        props: { label: '42 min\nExercise', bgColor: 'rgba(245, 158, 11, 0.12)', labelColor: T.amber,
                 borderRadius: 18, fontSize: 12, fontFamily: T.font, fontStyle: '500',
                 borderColor: 'rgba(245, 158, 11, 0.25)', borderSize: 1 } },
      { id: 'sp-card-stand', name: 'card_stand', type: 'button', pageId: 'page-sports',
        x: 268, y: 274, width: 102, height: 80, zIndex: 5, visible: true,
        props: { label: '9 / 12 h\nStand', bgColor: 'rgba(6, 182, 212, 0.12)', labelColor: T.cyan,
                 borderRadius: 18, fontSize: 12, fontFamily: T.font, fontStyle: '500',
                 borderColor: 'rgba(6, 182, 212, 0.25)', borderSize: 1 } },

      // Workout CTA — gradient
      { id: 'sp-btn-workout', name: 'btn_start_workout', type: 'button', pageId: 'page-sports',
        x: 54, y: 374, width: 300, height: 48, zIndex: 6, visible: true,
        props: { label: 'Start Workout', ...appBtnGradient('#059669', '#047857'), labelColor: T.text,
                 borderRadius: 24, fontSize: 14, fontFamily: T.font, fontStyle: '600',
                 shadowBlur: 12, shadowColor: T.green, shadowOpacity: 0.3 } },

      // ════════════════════════════════════════════════════════════════════════
      // ◆ HEALTH — BPM & SpO2
      // ════════════════════════════════════════════════════════════════════════
      { id: 'hl-title', name: 'health_title', type: 'text', pageId: 'page-health',
        x: 50, y: 24, width: 310, height: 24, zIndex: 1, visible: true,
        props: { text: 'BIOMETRICS', color: T.rose, fontSize: 12, fontFamily: T.font, letterSpacing: 3, fontStyle: '600' } },

      // Heart rate card
      { id: 'hl-card-hr', name: 'card_heart_rate', type: 'rect', pageId: 'page-health',
        x: 40, y: 56, width: 330, height: 160, zIndex: 2, visible: true,
        props: { ...glassCard('rgba(244, 63, 94, 0.12)', 20),
                 borderColor: 'rgba(244, 63, 94, 0.2)', borderSize: 1,
                 shadowBlur: 10, shadowColor: '#f43f5e', shadowOpacity: 0.15 } },
      { id: 'hl-hr-label', name: 'hr_sub_title', type: 'text', pageId: 'page-health',
        x: 60, y: 68, width: 200, height: 20, zIndex: 3, visible: true,
        props: { text: 'HEART RATE', color: T.rose, fontSize: 11, fontFamily: T.font, letterSpacing: 2, fontStyle: '600', align: 'left' } },
      { id: 'hl-hr-value', name: 'hr_large_val', type: 'text', pageId: 'page-health',
        x: 60, y: 92, width: 140, height: 50, zIndex: 4, visible: true,
        props: { text: '78', color: T.text, fontSize: 46, fontFamily: T.font, fontStyle: '200', align: 'left' } },
      { id: 'hl-hr-unit', name: 'hr_unit_tag', type: 'text', pageId: 'page-health',
        x: 204, y: 114, width: 60, height: 24, zIndex: 5, visible: true,
        props: { text: 'BPM', color: T.rose, fontSize: 14, fontFamily: T.font, fontStyle: '600', align: 'left' } },
      { id: 'hl-hr-desc', name: 'hr_status_text', type: 'text', pageId: 'page-health',
        x: 60, y: 154, width: 280, height: 20, zIndex: 6, visible: true,
        props: { text: 'Resting: 62 BPM - Normal Sinus', color: T.textDim, fontSize: 11, fontFamily: T.font, align: 'left' } },

      // SpO2 card
      { id: 'hl-card-spo2', name: 'card_spo2', type: 'rect', pageId: 'page-health',
        x: 40, y: 228, width: 156, height: 110, zIndex: 7, visible: true,
        props: { ...glassCard('rgba(6, 182, 212, 0.12)', 18),
                 borderColor: 'rgba(6, 182, 212, 0.2)', borderSize: 1 } },
      { id: 'hl-spo2-label', name: 'spo2_tag', type: 'text', pageId: 'page-health',
        x: 52, y: 238, width: 130, height: 18, zIndex: 8, visible: true,
        props: { text: 'SpO2 BLOOD', color: T.cyan, fontSize: 10, fontFamily: T.font, letterSpacing: 1, fontStyle: '600', align: 'left' } },
      { id: 'hl-spo2-val', name: 'spo2_large_val', type: 'text', pageId: 'page-health',
        x: 52, y: 260, width: 130, height: 38, zIndex: 9, visible: true,
        props: { text: '98%', color: T.text, fontSize: 30, fontFamily: T.font, fontStyle: '300', align: 'left' } },
      { id: 'hl-spo2-status', name: 'spo2_desc_txt', type: 'text', pageId: 'page-health',
        x: 52, y: 302, width: 130, height: 18, zIndex: 10, visible: true,
        props: { text: 'Optimal Level', color: T.green, fontSize: 10, fontFamily: T.font, align: 'left' } },

      // Stress card
      { id: 'hl-card-stress', name: 'card_stress', type: 'rect', pageId: 'page-health',
        x: 214, y: 228, width: 156, height: 110, zIndex: 11, visible: true,
        props: { ...glassCard('rgba(245, 158, 11, 0.12)', 18),
                 borderColor: 'rgba(245, 158, 11, 0.2)', borderSize: 1 } },
      { id: 'hl-stress-label', name: 'stress_tag', type: 'text', pageId: 'page-health',
        x: 226, y: 238, width: 130, height: 18, zIndex: 12, visible: true,
        props: { text: 'STRESS LVL', color: T.amber, fontSize: 10, fontFamily: T.font, letterSpacing: 1, fontStyle: '600', align: 'left' } },
      { id: 'hl-stress-val', name: 'stress_large_val', type: 'text', pageId: 'page-health',
        x: 226, y: 260, width: 130, height: 38, zIndex: 13, visible: true,
        props: { text: '28', color: T.text, fontSize: 30, fontFamily: T.font, fontStyle: '300', align: 'left' } },
      { id: 'hl-stress-status', name: 'stress_desc_txt', type: 'text', pageId: 'page-health',
        x: 226, y: 302, width: 130, height: 18, zIndex: 14, visible: true,
        props: { text: 'Relaxed · Low', color: T.green, fontSize: 10, fontFamily: T.font, align: 'left' } },

      // Air Quality Footer card
      { id: 'hl-card-aqi', name: 'card_air_quality', type: 'button', pageId: 'page-health',
        x: 40, y: 352, width: 330, height: 50, zIndex: 15, visible: true,
        props: { label: 'Air Quality: 34 AQI - Good', bgColor: 'rgba(16, 185, 129, 0.12)', labelColor: T.green,
                 borderRadius: 18, fontSize: 12, fontFamily: T.font, fontStyle: '500',
                 borderColor: 'rgba(16, 185, 129, 0.2)', borderSize: 1 } },

      // ════════════════════════════════════════════════════════════════════════
      // ◆ WEATHER & MUSIC — Premium media player
      // ════════════════════════════════════════════════════════════════════════
      { id: 'wm-weather-card', name: 'card_weather_summary', type: 'rect', pageId: 'page-weather',
        x: 40, y: 24, width: 330, height: 128, zIndex: 1, visible: true,
        props: { ...glassCard('rgba(2, 132, 199, 0.15)', 20),
                 borderColor: 'rgba(56, 189, 248, 0.2)', borderSize: 1,
                 shadowBlur: 10, shadowColor: '#0284c7', shadowOpacity: 0.15 } },
      { id: 'wm-w-city', name: 'weather_location', type: 'text', pageId: 'page-weather',
        x: 60, y: 36, width: 280, height: 22, zIndex: 2, visible: true,
        props: { text: 'Jakarta - Sunny', color: T.sky, fontSize: 13, fontFamily: T.font, fontStyle: '500', align: 'left' } },
      { id: 'wm-w-temp', name: 'weather_current_temp', type: 'text', pageId: 'page-weather',
        x: 60, y: 58, width: 140, height: 48, zIndex: 3, visible: true,
        props: { text: '29 C', color: T.text, fontSize: 44, fontFamily: T.font, fontStyle: '200', align: 'left' } },
      { id: 'wm-w-details', name: 'weather_high_low_uv', type: 'text', pageId: 'page-weather',
        x: 60, y: 110, width: 280, height: 20, zIndex: 4, visible: true,
        props: { text: 'H: 32 C  L: 24 C - UV: 6 - Humidity: 65%', color: T.textDim, fontSize: 10, fontFamily: T.font, align: 'left' } },

      // Music card — premium layout with album art area
      { id: 'wm-music-card', name: 'card_now_playing', type: 'rect', pageId: 'page-weather',
        x: 40, y: 164, width: 330, height: 244, zIndex: 5, visible: true,
        props: { ...glassCard('rgba(124, 58, 237, 0.15)', 22),
                 borderColor: 'rgba(139, 92, 246, 0.2)', borderSize: 1,
                 shadowBlur: 12, shadowColor: '#7c3aed', shadowOpacity: 0.2 } },
      { id: 'wm-m-art', name: 'album_art_placeholder', type: 'rect', pageId: 'page-weather',
        x: 60, y: 180, width: 70, height: 70, zIndex: 6, visible: true,
        props: { bgColor: '#1e1b4b', borderRadius: 8, borderColor: 'rgba(139, 92, 246, 0.3)', borderSize: 1,
                 fillGradient: ['#4338ca', '#1e1b4b'] } },
      { id: 'wm-m-title', name: 'music_song_title', type: 'text', pageId: 'page-weather',
        x: 142, y: 184, width: 200, height: 24, zIndex: 7, visible: true,
        props: { text: 'Midnight City', color: T.text, fontSize: 15, fontFamily: T.font, fontStyle: '600', align: 'left' } },
      { id: 'wm-m-artist', name: 'music_artist_name', type: 'text', pageId: 'page-weather',
        x: 142, y: 210, width: 200, height: 20, zIndex: 8, visible: true,
        props: { text: 'M83 - Hurry Up, We\'re Dreaming', color: T.purple, fontSize: 11, fontFamily: T.font, fontStyle: '400', align: 'left' } },

      // Progress bar (slider)
      { id: 'wm-m-progress', name: 'music_track_progress', type: 'slider', pageId: 'page-weather',
        x: 60, y: 262, width: 290, height: 18, zIndex: 9, visible: true,
        props: { value: 42, min: 0, max: 100, activeColor: T.purple, trackColor: 'rgba(255,255,255,0.08)',
                 knobColor: T.text, trackHeight: 6, knobSize: 10, fillGradient: ['#8b5cf6', '#7c3aed'], glowColor: T.purple } },
      { id: 'wm-m-time-cur', name: 'music_current_time', type: 'text', pageId: 'page-weather',
        x: 60, y: 284, width: 60, height: 16, zIndex: 10, visible: true,
        props: { text: '1:48', color: T.textFaint, fontSize: 10, fontFamily: T.font, align: 'left' } },
      { id: 'wm-m-time-end', name: 'music_total_duration', type: 'text', pageId: 'page-weather',
        x: 290, y: 284, width: 60, height: 16, zIndex: 11, visible: true,
        props: { text: '4:04', color: T.textFaint, fontSize: 10, fontFamily: T.font, align: 'right' } },

      // Media controls — individual SVG icon buttons
      { id: 'wm-btn-prev', name: 'btn_music_prev', type: 'button', pageId: 'page-weather',
        x: 80, y: 314, width: 50, height: 50, zIndex: 12, visible: true,
        props: { label: '[PREV]', bgColor: 'rgba(255,255,255,0.06)', labelColor: T.text,
                 borderRadius: 25, fontSize: 11, fontFamily: T.font, fontStyle: '600' } },
      { id: 'wm-btn-play', name: 'btn_music_play_pause', type: 'button', pageId: 'page-weather',
        x: 170, y: 308, width: 62, height: 62, zIndex: 13, visible: true,
        props: { label: '[PLAY]', ...appBtnGradient('#7c3aed', '#6d28d9'), labelColor: T.text,
                 borderRadius: 31, fontSize: 12, fontFamily: T.font, fontStyle: '600',
                 shadowBlur: 14, shadowColor: T.purple, shadowOpacity: 0.35 } },
      { id: 'wm-btn-next', name: 'btn_music_next', type: 'button', pageId: 'page-weather',
        x: 272, y: 314, width: 50, height: 50, zIndex: 14, visible: true,
        props: { label: '[NEXT]', bgColor: 'rgba(255,255,255,0.06)', labelColor: T.text,
                 borderRadius: 25, fontSize: 11, fontFamily: T.font, fontStyle: '600' } },

      // ════════════════════════════════════════════════════════════════════════
      // ◆ CONTROL CENTER — iOS-style glassmorphism panel
      // ════════════════════════════════════════════════════════════════════════
      { id: 'cc-title', name: 'control_center_heading', type: 'text', pageId: 'page-control',
        x: 50, y: 16, width: 310, height: 22, zIndex: 1, visible: true,
        props: { text: 'CONTROL CENTER', color: T.sky, fontSize: 11, fontFamily: T.font, letterSpacing: 3, fontStyle: '600' } },

      // Sliders — Brightness
      { id: 'cc-icon-bright', name: 'icon_brightness_badge', type: 'rect', pageId: 'page-control',
        x: 50, y: 46, width: 28, height: 28, zIndex: 2, visible: true,
        props: { bgColor: '#3b280a', borderRadius: 6, borderSize: 0 } },
      { id: 'cc-lbl-bright', name: 'lbl_brightness_tag', type: 'text', pageId: 'page-control',
        x: 88, y: 50, width: 100, height: 20, zIndex: 3, visible: true,
        props: { text: 'Brightness', color: T.amber, fontSize: 12, fontFamily: T.font, fontStyle: '500', align: 'left' } },
      { id: 'cc-bright-slider', name: 'brightness_slider', type: 'slider', pageId: 'page-control',
        x: 50, y: 84, width: 310, height: 24, zIndex: 4, visible: true,
        props: { value: 75, min: 0, max: 100, activeColor: T.amber, trackColor: '#1a1f2c',
                 knobColor: T.text, trackHeight: 10, knobSize: 12, fillGradient: ['#f59e0b', '#d97706'], glowColor: T.amber } },

      // Sliders — Volume
      { id: 'cc-icon-vol', name: 'icon_volume_badge', type: 'rect', pageId: 'page-control',
        x: 50, y: 128, width: 28, height: 28, zIndex: 6, visible: true,
        props: { bgColor: '#062b33', borderRadius: 6, borderSize: 0 } },
      { id: 'cc-lbl-vol', name: 'lbl_volume_tag', type: 'text', pageId: 'page-control',
        x: 88, y: 132, width: 100, height: 20, zIndex: 7, visible: true,
        props: { text: 'Sound', color: T.cyan, fontSize: 12, fontFamily: T.font, fontStyle: '500', align: 'left' } },
      { id: 'cc-vol-slider', name: 'vol_slider', type: 'slider', pageId: 'page-control',
        x: 50, y: 166, width: 310, height: 24, zIndex: 8, visible: true,
        props: { value: 65, min: 0, max: 100, activeColor: T.cyan, trackColor: '#1a1f2c',
                 knobColor: T.text, trackHeight: 10, knobSize: 12, fillGradient: ['#06b6d4', '#0891b2'], glowColor: T.cyan } },

      // Toggle grid — 2x3 high-performance buttons (radius 10, border 0, pre-baked solid colors)
      { id: 'cc-btn-wifi', name: 'btn_wifi', type: 'button', pageId: 'page-control',
        x: 40, y: 204, width: 102, height: 80, zIndex: 9, visible: true,
        props: { label: 'Wi-Fi', icon: ICON_WIFI, layout: 'vertical', bgColor: '#033959', labelColor: T.sky,
                 borderRadius: 10, fontSize: 11, fontFamily: T.font, fontStyle: '500', borderSize: 0 } },
      { id: 'cc-btn-bt', name: 'btn_bluetooth', type: 'button', pageId: 'page-control',
        x: 154, y: 204, width: 102, height: 80, zIndex: 10, visible: true,
        props: { label: 'Bluetooth', icon: ICON_BLUETOOTH, layout: 'vertical', bgColor: '#0c2e63', labelColor: T.blue,
                 borderRadius: 10, fontSize: 11, fontFamily: T.font, fontStyle: '500', borderSize: 0 } },
      { id: 'cc-btn-ble', name: 'btn_ble', type: 'button', pageId: 'page-control',
        x: 268, y: 204, width: 102, height: 80, zIndex: 11, visible: true,
        props: { label: 'BLE', icon: ICON_BLE, layout: 'vertical', bgColor: '#2a175c', labelColor: T.purple,
                 borderRadius: 10, fontSize: 11, fontFamily: T.font, fontStyle: '500', borderSize: 0 } },
      { id: 'cc-btn-rotate', name: 'btn_orientation', type: 'button', pageId: 'page-control',
        x: 40, y: 296, width: 102, height: 80, zIndex: 12, visible: true,
        props: { label: 'Rotate', icon: ICON_ROTATE, layout: 'vertical', bgColor: '#073e31', labelColor: T.green,
                 borderRadius: 10, fontSize: 11, fontFamily: T.font, fontStyle: '500', borderSize: 0 } },
      { id: 'cc-btn-flash', name: 'btn_flashlight', type: 'button', pageId: 'page-control',
        x: 154, y: 296, width: 102, height: 80, zIndex: 13, visible: true,
        props: { label: 'Torch', icon: ICON_TORCH, layout: 'vertical', bgColor: '#4a2c06', labelColor: T.amber,
                 borderRadius: 10, fontSize: 11, fontFamily: T.font, fontStyle: '500', borderSize: 0 } },
      { id: 'cc-btn-dnd', name: 'btn_dnd', type: 'button', pageId: 'page-control',
        x: 268, y: 296, width: 102, height: 80, zIndex: 14, visible: true,
        props: { label: 'DND', icon: ICON_DND, layout: 'vertical', bgColor: '#1e293b', labelColor: T.textDim,
                 borderRadius: 10, fontSize: 11, fontFamily: T.font, fontStyle: '500', borderSize: 0 } },

      // Battery pill
      { id: 'cc-battery-pill', name: 'battery_pill_footer', type: 'button', pageId: 'page-control',
        x: 54, y: 400, width: 300, height: 46, zIndex: 15, visible: true,
        props: { label: 'Battery 85% - 38h', bgColor: '#0f172a', labelColor: T.green,
                 borderRadius: 10, fontSize: 12, fontFamily: T.font, fontStyle: '500', borderSize: 0 } },

      // ════════════════════════════════════════════════════════════════════════
      // ◆ NOTIFICATIONS & CALENDAR
      // ════════════════════════════════════════════════════════════════════════
      { id: 'notif-title', name: 'notif_panel_title', type: 'text', pageId: 'page-notifications',
        x: 50, y: 16, width: 310, height: 22, zIndex: 1, visible: true,
        props: { text: 'NOTIFICATIONS', color: T.purple, fontSize: 11, fontFamily: T.font, letterSpacing: 3, fontStyle: '600' } },

      // Notification 1 — Messages
      { id: 'notif-card-1', name: 'card_notification_1', type: 'rect', pageId: 'page-notifications',
        x: 40, y: 46, width: 330, height: 84, zIndex: 2, visible: true,
        props: { ...glassCard('rgba(124, 58, 237, 0.15)', 18),
                 borderColor: 'rgba(139, 92, 246, 0.2)', borderSize: 1 } },
      { id: 'notif-1-src', name: 'notif1_app_name', type: 'text', pageId: 'page-notifications',
        x: 56, y: 56, width: 180, height: 18, zIndex: 3, visible: true,
        props: { text: 'MESSAGES · Alex Walker', color: T.purple, fontSize: 11, fontFamily: T.font, fontStyle: '600', align: 'left' } },
      { id: 'notif-1-time', name: 'notif1_timestamp', type: 'text', pageId: 'page-notifications',
        x: 260, y: 56, width: 90, height: 18, zIndex: 4, visible: true,
        props: { text: '2m ago', color: T.textFaint, fontSize: 10, fontFamily: T.font, align: 'right' } },
      { id: 'notif-1-body', name: 'notif1_message_snippet', type: 'text', pageId: 'page-notifications',
        x: 56, y: 76, width: 298, height: 42, zIndex: 5, visible: true,
        props: { text: 'Hey, are we still meeting for coffee at 3pm?', color: T.text, fontSize: 12, fontFamily: T.font, align: 'left', opacity: 0.9 } },

      // Notification 2 — Calendar
      { id: 'notif-card-2', name: 'card_notification_2', type: 'rect', pageId: 'page-notifications',
        x: 40, y: 138, width: 330, height: 84, zIndex: 6, visible: true,
        props: { ...glassCard('rgba(2, 132, 199, 0.15)', 18),
                 borderColor: 'rgba(56, 189, 248, 0.2)', borderSize: 1 } },
      { id: 'notif-2-src', name: 'notif2_app_name', type: 'text', pageId: 'page-notifications',
        x: 56, y: 148, width: 180, height: 18, zIndex: 7, visible: true,
        props: { text: 'CALENDAR', color: T.sky, fontSize: 11, fontFamily: T.font, fontStyle: '600', align: 'left' } },
      { id: 'notif-2-time', name: 'notif2_timestamp', type: 'text', pageId: 'page-notifications',
        x: 260, y: 148, width: 90, height: 18, zIndex: 8, visible: true,
        props: { text: 'In 30m', color: T.amber, fontSize: 10, fontFamily: T.font, fontStyle: '600', align: 'right' } },
      { id: 'notif-2-body', name: 'notif2_event_snippet', type: 'text', pageId: 'page-notifications',
        x: 56, y: 168, width: 298, height: 42, zIndex: 9, visible: true,
        props: { text: 'Sprint Planning at 14:00 - Room 4A', color: T.text, fontSize: 12, fontFamily: T.font, align: 'left', opacity: 0.9 } },

      // Notification 3 — Fitness Goal
      { id: 'notif-card-3', name: 'card_notification_3', type: 'rect', pageId: 'page-notifications',
        x: 40, y: 230, width: 330, height: 84, zIndex: 10, visible: true,
        props: { ...glassCard('rgba(16, 185, 129, 0.15)', 18),
                 borderColor: 'rgba(16, 185, 129, 0.2)', borderSize: 1 } },
      { id: 'notif-3-src', name: 'notif3_app_name', type: 'text', pageId: 'page-notifications',
        x: 56, y: 240, width: 180, height: 18, zIndex: 11, visible: true,
        props: { text: 'FITNESS GOAL', color: T.green, fontSize: 11, fontFamily: T.font, fontStyle: '600', align: 'left' } },
      { id: 'notif-3-time', name: 'notif3_timestamp', type: 'text', pageId: 'page-notifications',
        x: 260, y: 240, width: 90, height: 18, zIndex: 12, visible: true,
        props: { text: 'Today', color: T.textFaint, fontSize: 10, fontFamily: T.font, align: 'right' } },
      { id: 'notif-3-body', name: 'notif3_goal_snippet', type: 'text', pageId: 'page-notifications',
        x: 56, y: 260, width: 298, height: 42, zIndex: 13, visible: true,
        props: { text: 'Daily calorie goal reached! 540 / 500 kcal.', color: T.text, fontSize: 12, fontFamily: T.font, align: 'left', opacity: 0.9 } },

      // Clear All Button
      { id: 'notif-btn-clear', name: 'btn_clear_all_notifs', type: 'button', pageId: 'page-notifications',
        x: 54, y: 332, width: 300, height: 44, zIndex: 14, visible: true,
        props: { label: 'Clear All', bgColor: 'rgba(255,255,255,0.06)', labelColor: T.textDim,
                 borderRadius: 22, fontSize: 12, fontFamily: T.font, fontStyle: '500',
                 borderColor: 'rgba(255,255,255,0.08)', borderSize: 1 } },

      // ════════════════════════════════════════════════════════════════════════
      // ◆ APP LAUNCHER — 2x3 grid
      // ════════════════════════════════════════════════════════════════════════
      { id: 'ap-title', name: 'app_launcher_heading', type: 'text', pageId: 'page-apps',
        x: 50, y: 20, width: 310, height: 22, zIndex: 1, visible: true,
        props: { text: 'APPS', color: T.textDim, fontSize: 11, fontFamily: T.font, letterSpacing: 4, fontStyle: '600' } },

      // Row 1: Camera & Maps
      { id: 'ap-icon-camera', name: 'app_camera_btn', type: 'button', role: 'app', isApp: true, pageId: 'page-apps',
        x: 52, y: 56, width: 72, height: 72, zIndex: 2, visible: true,
        onTap: { action: 'navigate_screen', targetScreenId: 'screen-camera', animation: 'slide_left', duration: 300 },
        props: { label: '[CAM]', ...appBtnGradient('#e11d48', '#be123c'), fontSize: 14, fontFamily: T.font, fontStyle: '600' } },
      { id: 'ap-lbl-camera', name: 'lbl_camera', type: 'text', pageId: 'page-apps',
        x: 52, y: 132, width: 72, height: 18, zIndex: 3, visible: true,
        props: { text: 'Camera', color: T.textDim, fontSize: 10, fontFamily: T.font, fontStyle: '500' } },

      { id: 'ap-icon-maps', name: 'app_maps_btn', type: 'button', role: 'app', isApp: true, pageId: 'page-apps',
        x: 168, y: 56, width: 72, height: 72, zIndex: 4, visible: true,
        onTap: { action: 'navigate_screen', targetScreenId: 'screen-maps', animation: 'slide_left', duration: 300 },
        props: { label: '[MAP]', ...appBtnGradient('#0284c7', '#0369a1'), fontSize: 14, fontFamily: T.font, fontStyle: '600' } },
      { id: 'ap-lbl-maps', name: 'lbl_maps', type: 'text', pageId: 'page-apps',
        x: 168, y: 132, width: 72, height: 18, zIndex: 5, visible: true,
        props: { text: 'Maps', color: T.textDim, fontSize: 10, fontFamily: T.font, fontStyle: '500' } },

      { id: 'ap-icon-calc', name: 'app_calc_btn', type: 'button', role: 'app', isApp: true, pageId: 'page-apps',
        x: 286, y: 56, width: 72, height: 72, zIndex: 6, visible: true,
        onTap: { action: 'navigate_screen', targetScreenId: 'screen-calc', animation: 'slide_left', duration: 300 },
        props: { label: '[CALC]', ...appBtnGradient('#d97706', '#b45309'), fontSize: 14, fontFamily: T.font, fontStyle: '600' } },
      { id: 'ap-lbl-calc', name: 'lbl_calc', type: 'text', pageId: 'page-apps',
        x: 286, y: 132, width: 72, height: 18, zIndex: 7, visible: true,
        props: { text: 'Calculator', color: T.textDim, fontSize: 10, fontFamily: T.font, fontStyle: '500' } },

      // Row 2: Messages, Clock, Settings
      { id: 'ap-icon-messages', name: 'app_messages_btn', type: 'button', role: 'app', isApp: true, pageId: 'page-apps',
        x: 52, y: 162, width: 72, height: 72, zIndex: 8, visible: true,
        onTap: { action: 'navigate_screen', targetScreenId: 'screen-messages', animation: 'slide_left', duration: 300 },
        props: { label: '[MSG]', ...appBtnGradient('#059669', '#047857'), fontSize: 14, fontFamily: T.font, fontStyle: '600' } },
      { id: 'ap-lbl-messages', name: 'lbl_messages', type: 'text', pageId: 'page-apps',
        x: 52, y: 238, width: 72, height: 18, zIndex: 9, visible: true,
        props: { text: 'Messages', color: T.textDim, fontSize: 10, fontFamily: T.font, fontStyle: '500' } },

      { id: 'ap-icon-clock', name: 'app_clock_btn', type: 'button', role: 'app', isApp: true, pageId: 'page-apps',
        x: 168, y: 162, width: 72, height: 72, zIndex: 10, visible: true,
        onTap: { action: 'navigate_screen', targetScreenId: 'screen-clock', animation: 'slide_left', duration: 300 },
        props: { label: '[ALARM]', ...appBtnGradient('#7c3aed', '#6d28d9'), fontSize: 13, fontFamily: T.font, fontStyle: '600' } },
      { id: 'ap-lbl-clock', name: 'lbl_clock', type: 'text', pageId: 'page-apps',
        x: 168, y: 238, width: 72, height: 18, zIndex: 11, visible: true,
        props: { text: 'Clock', color: T.textDim, fontSize: 10, fontFamily: T.font, fontStyle: '500' } },

      // Row 3: Settings
      { id: 'ap-icon-settings', name: 'app_settings_btn', type: 'button', role: 'app', isApp: true, pageId: 'page-apps',
        x: 286, y: 162, width: 72, height: 72, zIndex: 12, visible: true,
        onTap: { action: 'navigate_screen', targetScreenId: 'screen-settings', animation: 'slide_left', duration: 300 },
        props: { label: '⚙', ...appBtnGradient('#475569', '#334155'), fontSize: 28 } },
      { id: 'ap-lbl-settings', name: 'lbl_settings', type: 'text', pageId: 'page-apps',
        x: 286, y: 238, width: 72, height: 18, zIndex: 13, visible: true,
        props: { text: 'Settings', color: T.textDim, fontSize: 10, fontFamily: T.font, fontStyle: '500' } },
    ],

    // ═════════════════════════════════════════════════════════════════════════
    // SCREEN-CAMERA — Premium viewfinder
    // ═════════════════════════════════════════════════════════════════════════
    'screen-camera': [
      { id: 'cam-back-icon', name: 'camera_back_btn', type: 'button', pageId: 'page-cam-1',
        x: 40, y: 30, width: 72, height: 34, zIndex: 1, visible: true,
        onTap: { action: 'navigate_screen', targetScreenId: 'screen-main', animation: 'slide_right', duration: 300 },
        props: { label: '< Back', bgColor: 'rgba(255,255,255,0.08)', labelColor: T.text,
                 borderRadius: 17, fontSize: 12, fontFamily: T.font, fontStyle: '500',
                 borderColor: 'rgba(255,255,255,0.1)', borderSize: 1 } },
      { id: 'cam-title', name: 'camera_title', type: 'text', pageId: 'page-cam-1',
        x: 120, y: 34, width: 260, height: 24, zIndex: 2, visible: true,
        props: { text: 'CAMERA', color: T.rose, fontSize: 12, fontFamily: T.font, letterSpacing: 3, fontStyle: '600' } },
      { id: 'cam-frame', name: 'camera_viewfinder', type: 'rect', pageId: 'page-cam-1',
        x: 40, y: 76, width: 330, height: 260, zIndex: 3, visible: true,
        props: { bgColor: '#020617', borderColor: 'rgba(244, 63, 94, 0.3)', borderSize: 2, borderRadius: 20,
                 shadowBlur: 16, shadowColor: T.rose, shadowOpacity: 0.15 } },
      { id: 'cam-timer', name: 'camera_timer_label', type: 'text', pageId: 'page-cam-1',
        x: 60, y: 92, width: 290, height: 20, zIndex: 4, visible: true,
        props: { text: 'Timer: Off - Flash: Auto', color: T.textDim, fontSize: 11, fontFamily: T.font, fontStyle: '400', align: 'left' } },
      { id: 'cam-mode', name: 'camera_mode_text', type: 'text', pageId: 'page-cam-1',
        x: 60, y: 296, width: 290, height: 20, zIndex: 5, visible: true,
        props: { text: 'PHOTO   PORTRAIT   VIDEO', color: T.rose, fontSize: 11, fontFamily: T.font, letterSpacing: 1, fontStyle: '500' } },
      { id: 'cam-shutter-ring', name: 'camera_shutter_ring', type: 'rect', pageId: 'page-cam-1',
        x: 164, y: 358, width: 80, height: 80, zIndex: 6, visible: true,
        props: { bgColor: 'transparent', borderColor: T.rose, borderSize: 3, borderRadius: 40 } },
      { id: 'cam-shutter', name: 'camera_shutter_btn', type: 'button', pageId: 'page-cam-1',
        x: 172, y: 366, width: 64, height: 64, zIndex: 7, visible: true,
        props: { label: '', fillGradient: [T.rose, '#e11d48'], borderRadius: 32,
                 shadowBlur: 12, shadowColor: T.rose, shadowOpacity: 0.4, fontSize: 0 } },
    ],

    // ═════════════════════════════════════════════════════════════════════════
    // SCREEN-MAPS — Navigation HUD
    // ═════════════════════════════════════════════════════════════════════════
    'screen-maps': [
      { id: 'map-back-icon', name: 'maps_back_btn', type: 'button', pageId: 'page-maps-1',
        x: 40, y: 30, width: 72, height: 34, zIndex: 1, visible: true,
        onTap: { action: 'navigate_screen', targetScreenId: 'screen-main', animation: 'slide_right', duration: 300 },
        props: { label: '< Back', bgColor: 'rgba(255,255,255,0.08)', labelColor: T.text,
                 borderRadius: 17, fontSize: 12, fontFamily: T.font, fontStyle: '500',
                 borderColor: 'rgba(255,255,255,0.1)', borderSize: 1 } },
      { id: 'map-title', name: 'maps_title', type: 'text', pageId: 'page-maps-1',
        x: 120, y: 34, width: 260, height: 24, zIndex: 2, visible: true,
        props: { text: 'NAVIGATION', color: T.sky, fontSize: 12, fontFamily: T.font, letterSpacing: 3, fontStyle: '600' } },
      { id: 'map-card-hud', name: 'maps_hud_card', type: 'rect', pageId: 'page-maps-1',
        x: 40, y: 76, width: 330, height: 150, zIndex: 3, visible: true,
        props: { ...glassCard('rgba(2, 132, 199, 0.2)', 20) } },
      { id: 'map-turn-icon', name: 'maps_turn_icon', type: 'text', pageId: 'page-maps-1',
        x: 60, y: 92, width: 50, height: 46, zIndex: 4, visible: true,
        props: { text: '->', color: T.sky, fontSize: 28, fontFamily: T.font } },
      { id: 'map-turn-text', name: 'maps_turn_text', type: 'text', pageId: 'page-maps-1',
        x: 120, y: 90, width: 230, height: 110, zIndex: 5, visible: true,
        props: { text: 'In 200m Turn Right\nSudirman Ave\nTowards Senayan', color: T.text, fontSize: 13, fontFamily: T.font, fontStyle: '400', align: 'left' } },
      { id: 'map-speed-card', name: 'maps_speed_card', type: 'button', pageId: 'page-maps-1',
        x: 40, y: 238, width: 156, height: 80, zIndex: 6, visible: true,
        props: { label: '28 km/h\nSpeed', ...appBtnGradient('#0c1e2e', '#0f2b3e'), labelColor: T.sky, fontSize: 14, fontFamily: T.font, fontStyle: '600' } },
      { id: 'map-eta-card', name: 'maps_eta_card', type: 'button', pageId: 'page-maps-1',
        x: 214, y: 238, width: 156, height: 80, zIndex: 7, visible: true,
        props: { label: '12 Min\nETA - 4.2 km', ...appBtnGradient('#0e2e1e', '#0a3e2a'), labelColor: T.green, fontSize: 14, fontFamily: T.font, fontStyle: '600' } },
      { id: 'map-progress', name: 'maps_route_bar', type: 'bar', pageId: 'page-maps-1',
        x: 50, y: 340, width: 310, height: 10, zIndex: 8, visible: true,
        props: { value: 65, min: 0, max: 100, fillGradient: ['#0284c7', '#38bdf8'], bgColor: '#1e293b',
                 borderRadius: 5, glowColor: '#0284c7', glowBlur: 4 } },
    ],

    // ═════════════════════════════════════════════════════════════════════════
    // SCREEN-CALC — Premium calculator
    // ═════════════════════════════════════════════════════════════════════════
    'screen-calc': [
      { id: 'calc-back-icon', name: 'calc_back_btn', type: 'button', pageId: 'page-calc-1',
        x: 40, y: 30, width: 72, height: 34, zIndex: 1, visible: true,
        onTap: { action: 'navigate_screen', targetScreenId: 'screen-main', animation: 'slide_right', duration: 300 },
        props: { label: '< Back', bgColor: 'rgba(255,255,255,0.08)', labelColor: T.text,
                 borderRadius: 17, fontSize: 12, fontFamily: T.font, fontStyle: '500',
                 borderColor: 'rgba(255,255,255,0.1)', borderSize: 1 } },
      { id: 'calc-title', name: 'calc_title', type: 'text', pageId: 'page-calc-1',
        x: 120, y: 34, width: 260, height: 24, zIndex: 2, visible: true,
        props: { text: 'CALCULATOR', color: T.amber, fontSize: 12, fontFamily: T.font, letterSpacing: 3, fontStyle: '600' } },
      { id: 'calc-display', name: 'calc_display_box', type: 'button', pageId: 'page-calc-1',
        x: 40, y: 70, width: 330, height: 56, zIndex: 3, visible: true,
        props: { label: '2,000', bgColor: '#020617', labelColor: '#fde68a',
                 borderRadius: 6, fontSize: 26, fontFamily: T.font, fontStyle: '300', letterSpacing: 2 } },

      // Calculator buttons — refined colors & fast radius 6
      { id: 'calc-btn-c', name: 'btn_c', type: 'button', pageId: 'page-calc-1',
        x: 40, y: 138, width: 72, height: 52, zIndex: 4, visible: true,
        props: { label: 'C', fillGradient: ['#ef4444', '#dc2626'], labelColor: T.text, borderRadius: 6, fontSize: 16, fontFamily: T.font, fontStyle: '600' } },
      { id: 'calc-btn-div', name: 'btn_div', type: 'button', pageId: 'page-calc-1',
        x: 126, y: 138, width: 72, height: 52, zIndex: 5, visible: true,
        props: { label: '/', fillGradient: ['#d97706', '#b45309'], labelColor: T.text, borderRadius: 6, fontSize: 18, fontFamily: T.font } },
      { id: 'calc-btn-mul', name: 'btn_mul', type: 'button', pageId: 'page-calc-1',
        x: 212, y: 138, width: 72, height: 52, zIndex: 6, visible: true,
        props: { label: '*', fillGradient: ['#d97706', '#b45309'], labelColor: T.text, borderRadius: 6, fontSize: 18, fontFamily: T.font } },
      { id: 'calc-btn-sub', name: 'btn_sub', type: 'button', pageId: 'page-calc-1',
        x: 298, y: 138, width: 72, height: 52, zIndex: 7, visible: true,
        props: { label: '-', fillGradient: ['#d97706', '#b45309'], labelColor: T.text, borderRadius: 6, fontSize: 18, fontFamily: T.font } },

      // Number row 7-8-9
      { id: 'calc-btn-7', name: 'btn_7', type: 'button', pageId: 'page-calc-1',
        x: 40, y: 198, width: 72, height: 52, zIndex: 8, visible: true,
        props: { label: '7', bgColor: 'rgba(30, 41, 59, 0.8)', labelColor: T.text, borderRadius: 6, fontSize: 18, fontFamily: T.font, fontStyle: '400' } },
      { id: 'calc-btn-8', name: 'btn_8', type: 'button', pageId: 'page-calc-1',
        x: 126, y: 198, width: 72, height: 52, zIndex: 9, visible: true,
        props: { label: '8', bgColor: 'rgba(30, 41, 59, 0.8)', labelColor: T.text, borderRadius: 6, fontSize: 18, fontFamily: T.font, fontStyle: '400' } },
      { id: 'calc-btn-9', name: 'btn_9', type: 'button', pageId: 'page-calc-1',
        x: 212, y: 198, width: 72, height: 52, zIndex: 10, visible: true,
        props: { label: '9', bgColor: 'rgba(30, 41, 59, 0.8)', labelColor: T.text, borderRadius: 6, fontSize: 18, fontFamily: T.font, fontStyle: '400' } },
      { id: 'calc-btn-add', name: 'btn_add', type: 'button', pageId: 'page-calc-1',
        x: 298, y: 198, width: 72, height: 52, zIndex: 11, visible: true,
        props: { label: '+', fillGradient: ['#d97706', '#b45309'], labelColor: T.text, borderRadius: 6, fontSize: 18, fontFamily: T.font } },

      // Number row 4-5-6
      { id: 'calc-btn-4', name: 'btn_4', type: 'button', pageId: 'page-calc-1',
        x: 40, y: 258, width: 72, height: 52, zIndex: 12, visible: true,
        props: { label: '4', bgColor: 'rgba(30, 41, 59, 0.8)', labelColor: T.text, borderRadius: 6, fontSize: 18, fontFamily: T.font, fontStyle: '400' } },
      { id: 'calc-btn-5', name: 'btn_5', type: 'button', pageId: 'page-calc-1',
        x: 126, y: 258, width: 72, height: 52, zIndex: 13, visible: true,
        props: { label: '5', bgColor: 'rgba(30, 41, 59, 0.8)', labelColor: T.text, borderRadius: 6, fontSize: 18, fontFamily: T.font, fontStyle: '400' } },
      { id: 'calc-btn-6', name: 'btn_6', type: 'button', pageId: 'page-calc-1',
        x: 212, y: 258, width: 72, height: 52, zIndex: 14, visible: true,
        props: { label: '6', bgColor: 'rgba(30, 41, 59, 0.8)', labelColor: T.text, borderRadius: 6, fontSize: 18, fontFamily: T.font, fontStyle: '400' } },
      { id: 'calc-btn-eq', name: 'btn_eq', type: 'button', pageId: 'page-calc-1',
        x: 298, y: 258, width: 72, height: 112, zIndex: 15, visible: true,
        props: { label: '=', fillGradient: ['#10b981', '#059669'], labelColor: T.text, borderRadius: 6, fontSize: 22, fontFamily: T.font, fontStyle: 'bold',
                 shadowBlur: 10, shadowColor: T.green, shadowOpacity: 0.3 } },

      // Number row 1-2-3
      { id: 'calc-btn-1', name: 'btn_1', type: 'button', pageId: 'page-calc-1',
        x: 40, y: 318, width: 72, height: 52, zIndex: 16, visible: true,
        props: { label: '1', bgColor: 'rgba(30, 41, 59, 0.8)', labelColor: T.text, borderRadius: 6, fontSize: 18, fontFamily: T.font, fontStyle: '400' } },
      { id: 'calc-btn-2', name: 'btn_2', type: 'button', pageId: 'page-calc-1',
        x: 126, y: 318, width: 72, height: 52, zIndex: 17, visible: true,
        props: { label: '2', bgColor: 'rgba(30, 41, 59, 0.8)', labelColor: T.text, borderRadius: 6, fontSize: 18, fontFamily: T.font, fontStyle: '400' } },
      { id: 'calc-btn-3', name: 'btn_3', type: 'button', pageId: 'page-calc-1',
        x: 212, y: 318, width: 72, height: 52, zIndex: 18, visible: true,
        props: { label: '3', bgColor: 'rgba(30, 41, 59, 0.8)', labelColor: T.text, borderRadius: 6, fontSize: 18, fontFamily: T.font, fontStyle: '400' } },

      // Zero button
      { id: 'calc-btn-0', name: 'btn_0', type: 'button', pageId: 'page-calc-1',
        x: 40, y: 378, width: 244, height: 50, zIndex: 19, visible: true,
        props: { label: '0', bgColor: 'rgba(30, 41, 59, 0.8)', labelColor: T.text, borderRadius: 6, fontSize: 18, fontFamily: T.font, fontStyle: '400' } },
    ],

    // ═════════════════════════════════════════════════════════════════════════
    // SCREEN-MESSAGES — Chat bubbles
    // ═════════════════════════════════════════════════════════════════════════
    'screen-messages': [
      { id: 'msg-back-icon', name: 'msg_back_btn', type: 'button', pageId: 'page-msg-1',
        x: 40, y: 30, width: 72, height: 34, zIndex: 1, visible: true,
        onTap: { action: 'navigate_screen', targetScreenId: 'screen-main', animation: 'slide_right', duration: 300 },
        props: { label: '< Back', bgColor: 'rgba(255,255,255,0.08)', labelColor: T.text,
                 borderRadius: 17, fontSize: 12, fontFamily: T.font, fontStyle: '500',
                 borderColor: 'rgba(255,255,255,0.1)', borderSize: 1 } },
      { id: 'msg-header', name: 'msg_header_title', type: 'text', pageId: 'page-msg-1',
        x: 120, y: 34, width: 260, height: 24, zIndex: 2, visible: true,
        props: { text: 'ALEX WALKER', color: T.green, fontSize: 12, fontFamily: T.font, letterSpacing: 2, fontStyle: '600' } },
      // Incoming bubble
      { id: 'msg-bubble-in', name: 'msg_bubble_left', type: 'button', pageId: 'page-msg-1',
        x: 40, y: 76, width: 270, height: 72, zIndex: 3, visible: true,
        props: { label: 'Are you ready for the\nLVGL watch demo today?', bgColor: 'rgba(30, 41, 59, 0.7)',
                 labelColor: T.text, borderRadius: 18, fontSize: 13, fontFamily: T.font, fontStyle: '400',
                 borderColor: 'rgba(255,255,255,0.06)', borderSize: 1 } },
      // Outgoing bubble
      { id: 'msg-bubble-out', name: 'msg_bubble_right', type: 'button', pageId: 'page-msg-1',
        x: 100, y: 160, width: 270, height: 64, zIndex: 4, visible: true,
        props: { label: 'Yes! CO5300 firmware\nis fully compiled!', fillGradient: ['#059669', '#047857'],
                 labelColor: T.text, borderRadius: 18, fontSize: 13, fontFamily: T.font, fontStyle: '400',
                 shadowBlur: 8, shadowColor: T.green, shadowOpacity: 0.2 } },
      // Quick replies
      { id: 'msg-quick-1', name: 'btn_quick_ok', type: 'button', pageId: 'page-msg-1',
        x: 40, y: 248, width: 156, height: 44, zIndex: 5, visible: true,
        props: { label: 'Sounds Great', bgColor: 'rgba(15, 23, 42, 0.6)', labelColor: T.sky,
                 borderRadius: 16, fontSize: 12, fontFamily: T.font, fontStyle: '500',
                 borderColor: 'rgba(56, 189, 248, 0.15)', borderSize: 1 } },
      { id: 'msg-quick-2', name: 'btn_quick_way', type: 'button', pageId: 'page-msg-1',
        x: 214, y: 248, width: 156, height: 44, zIndex: 6, visible: true,
        props: { label: 'On my way!', bgColor: 'rgba(15, 23, 42, 0.6)', labelColor: T.sky,
                 borderRadius: 16, fontSize: 12, fontFamily: T.font, fontStyle: '500',
                 borderColor: 'rgba(56, 189, 248, 0.15)', borderSize: 1 } },
      { id: 'msg-quick-3', name: 'btn_quick_later', type: 'button', pageId: 'page-msg-1',
        x: 50, y: 306, width: 310, height: 44, zIndex: 7, visible: true,
        props: { label: 'Call you in 5 minutes', bgColor: 'rgba(15, 23, 42, 0.6)', labelColor: T.sky,
                 borderRadius: 16, fontSize: 12, fontFamily: T.font, fontStyle: '500',
                 borderColor: 'rgba(56, 189, 248, 0.15)', borderSize: 1 } },
    ],

    // ═════════════════════════════════════════════════════════════════════════
    // SCREEN-CLOCK — Alarms & World Time
    // ═════════════════════════════════════════════════════════════════════════
    'screen-clock': [
      { id: 'clk-back-icon', name: 'clock_back_btn', type: 'button', pageId: 'page-clk-1',
        x: 40, y: 30, width: 72, height: 34, zIndex: 1, visible: true,
        onTap: { action: 'navigate_screen', targetScreenId: 'screen-main', animation: 'slide_right', duration: 300 },
        props: { label: '< Back', bgColor: 'rgba(255,255,255,0.08)', labelColor: T.text,
                 borderRadius: 17, fontSize: 12, fontFamily: T.font, fontStyle: '500',
                 borderColor: 'rgba(255,255,255,0.1)', borderSize: 1 } },
      { id: 'clk-title', name: 'clock_app_title', type: 'text', pageId: 'page-clk-1',
        x: 120, y: 34, width: 260, height: 24, zIndex: 2, visible: true,
        props: { text: 'ALARMS', color: T.purple, fontSize: 12, fontFamily: T.font, letterSpacing: 3, fontStyle: '600' } },
      // World clocks card
      { id: 'clk-card-world', name: 'card_world_clocks', type: 'button', pageId: 'page-clk-1',
        x: 40, y: 76, width: 330, height: 76, zIndex: 3, visible: true,
        props: { label: 'London 03:09\nTokyo 12:09 - NY 22:09', bgColor: 'rgba(15, 23, 42, 0.6)',
                 labelColor: '#a78bfa', borderRadius: 18, fontSize: 13, fontFamily: T.font, fontStyle: '400',
                 borderColor: 'rgba(139, 92, 246, 0.15)', borderSize: 1 } },
      // Alarm 1
      { id: 'clk-card-alarm1', name: 'card_alarm_1', type: 'rect', pageId: 'page-clk-1',
        x: 40, y: 168, width: 330, height: 76, zIndex: 4, visible: true,
        props: { ...glassCard('rgba(124, 58, 237, 0.2)', 18) } },
      { id: 'clk-alarm1-time', name: 'alarm1_time', type: 'text', pageId: 'page-clk-1',
        x: 54, y: 176, width: 200, height: 30, zIndex: 5, visible: true,
        props: { text: '07:00 AM', color: T.text, fontSize: 22, fontFamily: T.font, fontStyle: '300', align: 'left' } },
      { id: 'clk-alarm1-days', name: 'alarm1_days', type: 'text', pageId: 'page-clk-1',
        x: 54, y: 210, width: 200, height: 18, zIndex: 6, visible: true,
        props: { text: 'Mon Tue Wed Thu Fri', color: T.textDim, fontSize: 10, fontFamily: T.font, fontStyle: '400', align: 'left', letterSpacing: 1 } },
      { id: 'clk-sw-alarm1', name: 'sw_alarm_1', type: 'switch', pageId: 'page-clk-1',
        x: 300, y: 192, width: 56, height: 30, zIndex: 7, visible: true,
        props: { checked: true, activeColor: T.purple, inactiveColor: '#334155' } },
      // Alarm 2
      { id: 'clk-card-alarm2', name: 'card_alarm_2', type: 'rect', pageId: 'page-clk-1',
        x: 40, y: 260, width: 330, height: 76, zIndex: 8, visible: true,
        props: { ...glassCard('rgba(71, 85, 105, 0.3)', 18) } },
      { id: 'clk-alarm2-time', name: 'alarm2_time', type: 'text', pageId: 'page-clk-1',
        x: 54, y: 268, width: 200, height: 30, zIndex: 9, visible: true,
        props: { text: '09:30 AM', color: T.textMute, fontSize: 22, fontFamily: T.font, fontStyle: '300', align: 'left' } },
      { id: 'clk-alarm2-days', name: 'alarm2_days', type: 'text', pageId: 'page-clk-1',
        x: 54, y: 302, width: 200, height: 18, zIndex: 10, visible: true,
        props: { text: 'Weekends only', color: T.textFaint, fontSize: 10, fontFamily: T.font, fontStyle: '400', align: 'left' } },
      { id: 'clk-sw-alarm2', name: 'sw_alarm_2', type: 'switch', pageId: 'page-clk-1',
        x: 300, y: 284, width: 56, height: 30, zIndex: 11, visible: true,
        props: { checked: false, activeColor: T.purple, inactiveColor: '#334155' } },
      // Add alarm button
      { id: 'clk-btn-add', name: 'btn_add_alarm', type: 'button', pageId: 'page-clk-1',
        x: 54, y: 360, width: 300, height: 46, zIndex: 12, visible: true,
        props: { label: '+ Add Alarm', fillGradient: ['#7c3aed', '#6d28d9'], labelColor: T.text,
                 borderRadius: 23, fontSize: 13, fontFamily: T.font, fontStyle: '600',
                 shadowBlur: 10, shadowColor: T.purple, shadowOpacity: 0.25 } },
    ],

    // ═════════════════════════════════════════════════════════════════════════
    // SCREEN-SETTINGS — System preferences
    // ═════════════════════════════════════════════════════════════════════════
    'screen-settings': [
      { id: 'set-back-icon', name: 'settings_back_btn', type: 'button', pageId: 'page-set-1',
        x: 40, y: 30, width: 80, height: 34, zIndex: 1, visible: true,
        onTap: { action: 'navigate_screen', targetScreenId: 'screen-main', animation: 'slide_right', duration: 300 },
        props: { label: 'Back', icon: ICON_BACK_ARROW, iconSize: 16, bgColor: 'rgba(255,255,255,0.08)', labelColor: T.text,
                 borderRadius: 17, fontSize: 12, fontFamily: T.font, fontStyle: '500',
                 borderColor: 'rgba(255,255,255,0.1)', borderSize: 1 } },
      { id: 'set-title', name: 'settings_app_title', type: 'text', pageId: 'page-set-1',
        x: 130, y: 34, width: 250, height: 24, zIndex: 2, visible: true,
        props: { text: 'SETTINGS', color: T.textDim, fontSize: 12, fontFamily: T.font, letterSpacing: 3, fontStyle: '600' } },
      // Device info card
      { id: 'set-card-device', name: 'card_device_info', type: 'button', pageId: 'page-set-1',
        x: 40, y: 76, width: 330, height: 72, zIndex: 3, visible: true,
        props: { label: 'WatchForge OS v2.0\nESP32-S3 - CO5300 AMOLED', icon: ICON_SETTINGS, iconSize: 24, bgColor: 'rgba(15, 23, 42, 0.6)',
                 labelColor: T.sky, borderRadius: 18, fontSize: 12, fontFamily: T.font, fontStyle: '400',
                 borderColor: 'rgba(56, 189, 248, 0.15)', borderSize: 1 } },
      // Bluetooth setting row
      { id: 'set-row-bt', name: 'row_bt_setting', type: 'button', pageId: 'page-set-1',
        x: 40, y: 164, width: 250, height: 52, zIndex: 4, visible: true,
        props: { label: 'Bluetooth Sync', icon: ICON_BLUETOOTH, iconSize: 22, bgColor: 'rgba(30, 41, 59, 0.5)', labelColor: T.text,
                 borderRadius: 16, fontSize: 13, fontFamily: T.font, fontStyle: '400' } },
      { id: 'set-sw-bt', name: 'sw_bt_setting', type: 'switch', pageId: 'page-set-1',
        x: 304, y: 176, width: 56, height: 30, zIndex: 5, visible: true,
        props: { checked: true, activeColor: T.blue, inactiveColor: '#334155' } },
      // Haptic setting row
      { id: 'set-row-haptic', name: 'row_haptic_setting', type: 'button', pageId: 'page-set-1',
        x: 40, y: 230, width: 250, height: 52, zIndex: 6, visible: true,
        props: { label: 'Touch & Haptic', icon: ICON_TOUCH, iconSize: 22, bgColor: 'rgba(30, 41, 59, 0.5)', labelColor: T.text,
                 borderRadius: 16, fontSize: 13, fontFamily: T.font, fontStyle: '400' } },
      { id: 'set-sw-haptic', name: 'sw_haptic_setting', type: 'switch', pageId: 'page-set-1',
        x: 304, y: 242, width: 56, height: 30, zIndex: 7, visible: true,
        props: { checked: true, activeColor: T.green, inactiveColor: '#334155' } },
      // Brightness slider
      { id: 'set-row-bright', name: 'row_bright_title', type: 'text', pageId: 'page-set-1',
        x: 50, y: 306, width: 310, height: 20, zIndex: 8, visible: true,
        props: { text: 'Display Brightness', color: T.textDim, fontSize: 12, fontFamily: T.font, fontStyle: '500', align: 'left' } },
      { id: 'set-bright-slider', name: 'settings_brightness_slider', type: 'slider', pageId: 'page-set-1',
        x: 50, y: 336, width: 310, height: 24, zIndex: 9, visible: true,
        props: { value: 80, min: 0, max: 100, activeColor: T.sky, trackColor: 'rgba(255,255,255,0.08)',
                 knobColor: T.text, trackHeight: 10, knobSize: 12, fillGradient: ['#38bdf8', '#0284c7'] } },
    ]
  },

  // ═════════════════════════════════════════════════════════════════════════
  // NAVIGATION FLOW EDGES
  // ═════════════════════════════════════════════════════════════════════════
  edges: [
    { id: 'edge-app-camera', source: 'screen-main', target: 'screen-camera',
      sourceScreenId: 'screen-main', targetScreenId: 'screen-camera',
      triggerWidgetId: 'ap-icon-camera', trigger: 'button_press', animation: 'slide_left', duration: 300,
      label: '[Camera] Click -> slide_left', type: 'transitionEdge', animated: true,
      style: { strokeDasharray: '5,5', stroke: T.rose } },
    { id: 'edge-cam-back', source: 'screen-camera', target: 'screen-main',
      sourceScreenId: 'screen-camera', targetScreenId: 'screen-main',
      triggerWidgetId: 'cam-back-icon', trigger: 'button_press', animation: 'slide_right', duration: 300,
      label: '[Back] -> slide_right', type: 'transitionEdge', animated: true },
    { id: 'edge-app-maps', source: 'screen-main', target: 'screen-maps',
      sourceScreenId: 'screen-main', targetScreenId: 'screen-maps',
      triggerWidgetId: 'ap-icon-maps', trigger: 'button_press', animation: 'slide_left', duration: 300,
      label: '[Maps] Click -> slide_left', type: 'transitionEdge', animated: true,
      style: { strokeDasharray: '5,5', stroke: T.sky } },
    { id: 'edge-maps-back', source: 'screen-maps', target: 'screen-main',
      sourceScreenId: 'screen-maps', targetScreenId: 'screen-main',
      triggerWidgetId: 'map-back-icon', trigger: 'button_press', animation: 'slide_right', duration: 300,
      label: '[Back] -> slide_right', type: 'transitionEdge', animated: true },
    { id: 'edge-app-calc', source: 'screen-main', target: 'screen-calc',
      sourceScreenId: 'screen-main', targetScreenId: 'screen-calc',
      triggerWidgetId: 'ap-icon-calc', trigger: 'button_press', animation: 'slide_left', duration: 300,
      label: '[Calculator] Click -> slide_left', type: 'transitionEdge', animated: true,
      style: { strokeDasharray: '5,5', stroke: T.amber } },
    { id: 'edge-calc-back', source: 'screen-calc', target: 'screen-main',
      sourceScreenId: 'screen-calc', targetScreenId: 'screen-main',
      triggerWidgetId: 'calc-back-icon', trigger: 'button_press', animation: 'slide_right', duration: 300,
      label: '[Back] -> slide_right', type: 'transitionEdge', animated: true },
    { id: 'edge-app-messages', source: 'screen-main', target: 'screen-messages',
      sourceScreenId: 'screen-main', targetScreenId: 'screen-messages',
      triggerWidgetId: 'ap-icon-messages', trigger: 'button_press', animation: 'slide_left', duration: 300,
      label: '[Messages] Click -> slide_left', type: 'transitionEdge', animated: true,
      style: { strokeDasharray: '5,5', stroke: T.green } },
    { id: 'edge-msg-back', source: 'screen-messages', target: 'screen-main',
      sourceScreenId: 'screen-messages', targetScreenId: 'screen-main',
      triggerWidgetId: 'msg-back-icon', trigger: 'button_press', animation: 'slide_right', duration: 300,
      label: '[Back] -> slide_right', type: 'transitionEdge', animated: true },
    { id: 'edge-app-clock', source: 'screen-main', target: 'screen-clock',
      sourceScreenId: 'screen-main', targetScreenId: 'screen-clock',
      triggerWidgetId: 'ap-icon-clock', trigger: 'button_press', animation: 'slide_left', duration: 300,
      label: '[Clock] Click -> slide_left', type: 'transitionEdge', animated: true,
      style: { strokeDasharray: '5,5', stroke: T.purple } },
    { id: 'edge-clk-back', source: 'screen-clock', target: 'screen-main',
      sourceScreenId: 'screen-clock', targetScreenId: 'screen-main',
      triggerWidgetId: 'clk-back-icon', trigger: 'button_press', animation: 'slide_right', duration: 300,
      label: '[Back] -> slide_right', type: 'transitionEdge', animated: true },
    { id: 'edge-app-settings', source: 'screen-main', target: 'screen-settings',
      sourceScreenId: 'screen-main', targetScreenId: 'screen-settings',
      triggerWidgetId: 'ap-icon-settings', trigger: 'button_press', animation: 'slide_left', duration: 300,
      label: '[Settings] Click -> slide_left', type: 'transitionEdge', animated: true,
      style: { strokeDasharray: '5,5', stroke: '#64748b' } },
    { id: 'edge-set-back', source: 'screen-settings', target: 'screen-main',
      sourceScreenId: 'screen-settings', targetScreenId: 'screen-main',
      triggerWidgetId: 'set-back-icon', trigger: 'button_press', animation: 'slide_right', duration: 300,
      label: '[Back] -> slide_right', type: 'transitionEdge', animated: true },
  ]
};

// ── FACTORY: Create MCU High-Performance Safe Template (Zero Shadow Blur, Solid AMOLED) ──
export function createSafeAmoledTemplate(base = ULTRA_SMARTWATCH_TEMPLATE) {
  const safe = JSON.parse(JSON.stringify(base));
  safe.id = 'tpl-ultra-os-safe';
  safe.name = 'Ultra AMOLED OS (Premium Safe)';
  safe.badge = '60 FPS Safe';
  safe.accent = '#10b981';
  safe.description = 'Optimized for ESP32-S3: Solid AMOLED dark cards (#0c101c), 1px crisp borders, zero software shadow blur, instant 60 FPS navigation.';

  // Ensure true black on all screens for maximum AMOLED power efficiency
  safe.screens.forEach((screen) => {
    screen.bgColor = '#000000';
  });

  Object.values(safe.widgets).forEach((screenWidgets) => {
    screenWidgets.forEach((w) => {
      if (!w.props) return;

      // 1. Remove all CPU-heavy software shadow blurs
      if (w.props.shadowBlur > 0 || w.props.shadowOpacity > 0) {
        w.props.shadowBlur = 0;
        w.props.shadowOpacity = 0;
        w.props.shadowColor = '#000000';
      }

      // 2. Solidify translucent cards to AMOLED deep navy-black with crisp 1px borders
      if (w.type === 'rect') {
        if (w.props.opacity !== undefined && w.props.opacity < 1) {
          w.props.opacity = 1.0;
        }
        if (typeof w.props.bgColor === 'string' && w.props.bgColor.includes('rgba')) {
          w.props.bgColor = '#0c101c';
        }
        if (!w.props.borderColor || w.props.borderColor.includes('rgba')) {
          w.props.borderColor = '#1e293b';
        }
        if (w.props.borderSize === undefined || w.props.borderSize === 0) {
          w.props.borderSize = 1;
        }
      }

      // 3. Buttons: make fully opaque, retain smooth linear gradients
      if (w.type === 'button') {
        if (w.props.opacity !== undefined && w.props.opacity < 1) {
          w.props.opacity = 1.0;
        }
      }

      // 4. Arcs / Activity rings: optimize thickness for ESP32 and disable CPU glow blur
      if (w.type === 'activity_rings') {
        w.props.ring1Glow = false;
        w.props.ring2Glow = false;
        w.props.ring3Glow = false;
        w.props.glowBlur = 0;
        if (w.props.ring1Thickness && w.props.ring1Thickness > 10) w.props.ring1Thickness = 10;
        if (w.props.ring2Thickness && w.props.ring2Thickness > 8) w.props.ring2Thickness = 8;
        if (w.props.ring3Thickness && w.props.ring3Thickness > 8) w.props.ring3Thickness = 8;
        if (w.props.ringGap && w.props.ringGap > 3) w.props.ringGap = 3;
      }
      if (w.type === 'arc') {
        if (w.props.thickness && w.props.thickness > 10) w.props.thickness = 10;
      }

      // 5. Sliders: disable glow
      if (w.type === 'slider') {
        w.props.glowColor = null;
      }
    });
  });

  return safe;
}

export const ULTRA_SMARTWATCH_SAFE_TEMPLATE = createSafeAmoledTemplate(ULTRA_SMARTWATCH_TEMPLATE);

export const SETTINGS_APP_TEMPLATE = {
  id: 'tpl-settings-app',
  name: 'Settings App (Xiaomi Style)',
  targetId: 'esp32s3-devkit',
  device: CO5300_DEVICE,
  description: 'Xiaomi MIUI/HyperOS-style Settings App: 8 full scrollable screens (Home, Wi-Fi, Bluetooth, Battery, About, Theme, Wallpaper, Sound & Vibration) with interactive navigation and Flow diagram.',
  accent: '#2196F3',
  badge: 'Scrollable OS',
  activeScreenId: 'scr-settings-home',
  activePageId: 'page-home',
  screens: [
  {
    "id": "scr-settings-home",
    "name": "Settings Home",
    "isRoot": true,
    "type": "normal",
    "bgColor": "#0A0A0F",
    "contentHeight": 1100,
    "scroll": {
      "direction": "vertical",
      "snapToPage": false,
      "pageIndicator": "none"
    },
    "pages": [
      {
        "id": "page-home",
        "name": "Settings Home",
        "gridX": 0,
        "gridY": 0,
        "widgetIds": [
          "w-scr-settings-home-1",
          "w-scr-settings-home-2",
          "w-scr-settings-home-3",
          "w-scr-settings-home-4",
          "w-scr-settings-home-5",
          "w-scr-settings-home-6",
          "w-scr-settings-home-7",
          "w-scr-settings-home-8",
          "w-scr-settings-home-9",
          "w-scr-settings-home-10",
          "w-scr-settings-home-11",
          "w-scr-settings-home-12",
          "w-scr-settings-home-13",
          "w-scr-settings-home-14",
          "w-scr-settings-home-15",
          "w-scr-settings-home-16",
          "w-scr-settings-home-17",
          "w-scr-settings-home-18",
          "w-scr-settings-home-19",
          "w-scr-settings-home-20",
          "w-scr-settings-home-21",
          "w-scr-settings-home-22",
          "w-scr-settings-home-23",
          "w-scr-settings-home-24",
          "w-scr-settings-home-25",
          "w-scr-settings-home-26",
          "w-scr-settings-home-27",
          "w-scr-settings-home-28",
          "w-scr-settings-home-29",
          "w-scr-settings-home-30",
          "w-scr-settings-home-31",
          "w-scr-settings-home-32",
          "w-scr-settings-home-33",
          "w-scr-settings-home-34",
          "w-scr-settings-home-35",
          "w-scr-settings-home-36",
          "w-scr-settings-home-37",
          "w-scr-settings-home-38",
          "w-scr-settings-home-39",
          "w-scr-settings-home-40",
          "w-scr-settings-home-41",
          "w-scr-settings-home-42",
          "w-scr-settings-home-43",
          "w-scr-settings-home-44",
          "w-scr-settings-home-45",
          "w-scr-settings-home-46",
          "w-scr-settings-home-47",
          "w-scr-settings-home-48",
          "w-scr-settings-home-49",
          "w-scr-settings-home-50",
          "w-scr-settings-home-51",
          "w-scr-settings-home-52",
          "w-scr-settings-home-53",
          "w-scr-settings-home-54",
          "w-scr-settings-home-55",
          "w-scr-settings-home-56",
          "w-scr-settings-home-57",
          "w-scr-settings-home-58",
          "w-scr-settings-home-59",
          "w-scr-settings-home-60",
          "w-scr-settings-home-61",
          "w-scr-settings-home-62",
          "w-scr-settings-home-63",
          "w-scr-settings-home-64",
          "w-scr-settings-home-65",
          "w-scr-settings-home-66",
          "w-scr-settings-home-67",
          "w-scr-settings-home-68",
          "w-scr-settings-home-69",
          "w-scr-settings-home-70",
          "w-scr-settings-home-71",
          "w-scr-settings-home-72",
          "w-scr-settings-home-73",
          "w-scr-settings-home-74",
          "w-scr-settings-home-75",
          "w-scr-settings-home-76",
          "w-scr-settings-home-77",
          "w-scr-settings-home-78",
          "w-scr-settings-home-79",
          "w-scr-settings-home-80",
          "w-scr-settings-home-81",
          "w-scr-settings-home-82",
          "w-scr-settings-home-83",
          "w-scr-settings-home-84",
          "w-scr-settings-home-85",
          "w-scr-settings-home-86",
          "w-scr-settings-home-87",
          "w-scr-settings-home-88",
          "w-scr-settings-home-89",
          "w-scr-settings-home-90",
          "w-scr-settings-home-91",
          "w-scr-settings-home-92",
          "w-scr-settings-home-93",
          "w-scr-settings-home-94",
          "w-scr-settings-home-95",
          "w-scr-settings-home-96",
          "w-scr-settings-home-97",
          "w-scr-settings-home-98",
          "w-scr-settings-home-99",
          "w-scr-settings-home-100",
          "w-scr-settings-home-101"
        ]
      }
    ]
  },
  {
    "id": "scr-settings-wifi",
    "name": "Wi-Fi Settings",
    "isRoot": false,
    "type": "normal",
    "bgColor": "#0A0A0F",
    "contentHeight": 680,
    "scroll": {
      "direction": "vertical",
      "snapToPage": false,
      "pageIndicator": "none"
    },
    "pages": [
      {
        "id": "page-wifi",
        "name": "Wi-Fi Settings",
        "gridX": 0,
        "gridY": 0,
        "widgetIds": [
          "w-scr-settings-wifi-1",
          "w-scr-settings-wifi-2",
          "w-scr-settings-wifi-3",
          "w-scr-settings-wifi-4",
          "w-scr-settings-wifi-5",
          "w-scr-settings-wifi-6",
          "w-scr-settings-wifi-7",
          "w-scr-settings-wifi-8",
          "w-scr-settings-wifi-9",
          "w-scr-settings-wifi-10",
          "w-scr-settings-wifi-11",
          "w-scr-settings-wifi-12",
          "w-scr-settings-wifi-13",
          "w-scr-settings-wifi-14",
          "w-scr-settings-wifi-15",
          "w-scr-settings-wifi-16",
          "w-scr-settings-wifi-17",
          "w-scr-settings-wifi-18",
          "w-scr-settings-wifi-19",
          "w-scr-settings-wifi-20",
          "w-scr-settings-wifi-21",
          "w-scr-settings-wifi-22",
          "w-scr-settings-wifi-23",
          "w-scr-settings-wifi-24",
          "w-scr-settings-wifi-25",
          "w-scr-settings-wifi-26",
          "w-scr-settings-wifi-27",
          "w-scr-settings-wifi-28",
          "w-scr-settings-wifi-29",
          "w-scr-settings-wifi-30",
          "w-scr-settings-wifi-31",
          "w-scr-settings-wifi-32",
          "w-scr-settings-wifi-33",
          "w-scr-settings-wifi-34",
          "w-scr-settings-wifi-35",
          "w-scr-settings-wifi-36",
          "w-scr-settings-wifi-37",
          "w-scr-settings-wifi-38",
          "w-scr-settings-wifi-39",
          "w-scr-settings-wifi-40",
          "w-scr-settings-wifi-41",
          "w-scr-settings-wifi-42",
          "w-scr-settings-wifi-43",
          "w-scr-settings-wifi-44"
        ]
      }
    ]
  },
  {
    "id": "scr-settings-bt",
    "name": "Bluetooth Settings",
    "isRoot": false,
    "type": "normal",
    "bgColor": "#0A0A0F",
    "contentHeight": 780,
    "scroll": {
      "direction": "vertical",
      "snapToPage": false,
      "pageIndicator": "none"
    },
    "pages": [
      {
        "id": "page-bt",
        "name": "Bluetooth Settings",
        "gridX": 0,
        "gridY": 0,
        "widgetIds": [
          "w-scr-settings-bt-1",
          "w-scr-settings-bt-2",
          "w-scr-settings-bt-3",
          "w-scr-settings-bt-4",
          "w-scr-settings-bt-5",
          "w-scr-settings-bt-6",
          "w-scr-settings-bt-7",
          "w-scr-settings-bt-8",
          "w-scr-settings-bt-9",
          "w-scr-settings-bt-10",
          "w-scr-settings-bt-11",
          "w-scr-settings-bt-12",
          "w-scr-settings-bt-13",
          "w-scr-settings-bt-14",
          "w-scr-settings-bt-15",
          "w-scr-settings-bt-16",
          "w-scr-settings-bt-17",
          "w-scr-settings-bt-18",
          "w-scr-settings-bt-19",
          "w-scr-settings-bt-20",
          "w-scr-settings-bt-21",
          "w-scr-settings-bt-22",
          "w-scr-settings-bt-23",
          "w-scr-settings-bt-24",
          "w-scr-settings-bt-25",
          "w-scr-settings-bt-26",
          "w-scr-settings-bt-27",
          "w-scr-settings-bt-28",
          "w-scr-settings-bt-29",
          "w-scr-settings-bt-30",
          "w-scr-settings-bt-31",
          "w-scr-settings-bt-32",
          "w-scr-settings-bt-33",
          "w-scr-settings-bt-34",
          "w-scr-settings-bt-35",
          "w-scr-settings-bt-36",
          "w-scr-settings-bt-37",
          "w-scr-settings-bt-38",
          "w-scr-settings-bt-39",
          "w-scr-settings-bt-40",
          "w-scr-settings-bt-41",
          "w-scr-settings-bt-42",
          "w-scr-settings-bt-43",
          "w-scr-settings-bt-44",
          "w-scr-settings-bt-45",
          "w-scr-settings-bt-46",
          "w-scr-settings-bt-47",
          "w-scr-settings-bt-48",
          "w-scr-settings-bt-49",
          "w-scr-settings-bt-50",
          "w-scr-settings-bt-51",
          "w-scr-settings-bt-52",
          "w-scr-settings-bt-53"
        ]
      }
    ]
  },
  {
    "id": "scr-settings-battery",
    "name": "Battery & Power",
    "isRoot": false,
    "type": "normal",
    "bgColor": "#0A0A0F",
    "contentHeight": 820,
    "scroll": {
      "direction": "vertical",
      "snapToPage": false,
      "pageIndicator": "none"
    },
    "pages": [
      {
        "id": "page-battery",
        "name": "Battery & Power",
        "gridX": 0,
        "gridY": 0,
        "widgetIds": [
          "w-scr-settings-battery-1",
          "w-scr-settings-battery-2",
          "w-scr-settings-battery-3",
          "w-scr-settings-battery-4",
          "w-scr-settings-battery-5",
          "w-scr-settings-battery-6",
          "w-scr-settings-battery-7",
          "w-scr-settings-battery-8",
          "w-scr-settings-battery-9",
          "w-scr-settings-battery-10",
          "w-scr-settings-battery-11",
          "w-scr-settings-battery-12",
          "w-scr-settings-battery-13",
          "w-scr-settings-battery-14",
          "w-scr-settings-battery-15",
          "w-scr-settings-battery-16",
          "w-scr-settings-battery-17",
          "w-scr-settings-battery-18",
          "w-scr-settings-battery-19",
          "w-scr-settings-battery-20",
          "w-scr-settings-battery-21",
          "w-scr-settings-battery-22",
          "w-scr-settings-battery-23",
          "w-scr-settings-battery-24",
          "w-scr-settings-battery-25",
          "w-scr-settings-battery-26",
          "w-scr-settings-battery-27",
          "w-scr-settings-battery-28",
          "w-scr-settings-battery-29",
          "w-scr-settings-battery-30",
          "w-scr-settings-battery-31",
          "w-scr-settings-battery-32",
          "w-scr-settings-battery-33",
          "w-scr-settings-battery-34",
          "w-scr-settings-battery-35",
          "w-scr-settings-battery-36",
          "w-scr-settings-battery-37",
          "w-scr-settings-battery-38",
          "w-scr-settings-battery-39"
        ]
      }
    ]
  },
  {
    "id": "scr-settings-about",
    "name": "About Device",
    "isRoot": false,
    "type": "normal",
    "bgColor": "#0A0A0F",
    "contentHeight": 680,
    "scroll": {
      "direction": "vertical",
      "snapToPage": false,
      "pageIndicator": "none"
    },
    "pages": [
      {
        "id": "page-about",
        "name": "About Device",
        "gridX": 0,
        "gridY": 0,
        "widgetIds": [
          "w-scr-settings-about-1",
          "w-scr-settings-about-2",
          "w-scr-settings-about-3",
          "w-scr-settings-about-4",
          "w-scr-settings-about-5",
          "w-scr-settings-about-6",
          "w-scr-settings-about-7",
          "w-scr-settings-about-8",
          "w-scr-settings-about-9",
          "w-scr-settings-about-10",
          "w-scr-settings-about-11",
          "w-scr-settings-about-12",
          "w-scr-settings-about-13",
          "w-scr-settings-about-14",
          "w-scr-settings-about-15",
          "w-scr-settings-about-16",
          "w-scr-settings-about-17",
          "w-scr-settings-about-18",
          "w-scr-settings-about-19",
          "w-scr-settings-about-20",
          "w-scr-settings-about-21",
          "w-scr-settings-about-22",
          "w-scr-settings-about-23",
          "w-scr-settings-about-24",
          "w-scr-settings-about-25",
          "w-scr-settings-about-26",
          "w-scr-settings-about-27",
          "w-scr-settings-about-28",
          "w-scr-settings-about-29",
          "w-scr-settings-about-30",
          "w-scr-settings-about-31",
          "w-scr-settings-about-32",
          "w-scr-settings-about-33",
          "w-scr-settings-about-34",
          "w-scr-settings-about-35",
          "w-scr-settings-about-36",
          "w-scr-settings-about-37",
          "w-scr-settings-about-38",
          "w-scr-settings-about-39",
          "w-scr-settings-about-40",
          "w-scr-settings-about-41",
          "w-scr-settings-about-42",
          "w-scr-settings-about-43"
        ]
      }
    ]
  },
  {
    "id": "scr-settings-theme",
    "name": "Theme & Display",
    "isRoot": false,
    "type": "normal",
    "bgColor": "#0A0A0F",
    "contentHeight": 740,
    "scroll": {
      "direction": "vertical",
      "snapToPage": false,
      "pageIndicator": "none"
    },
    "pages": [
      {
        "id": "page-theme",
        "name": "Theme & Display",
        "gridX": 0,
        "gridY": 0,
        "widgetIds": [
          "w-scr-settings-theme-1",
          "w-scr-settings-theme-2",
          "w-scr-settings-theme-3",
          "w-scr-settings-theme-4",
          "w-scr-settings-theme-5",
          "w-scr-settings-theme-6",
          "w-scr-settings-theme-7",
          "w-scr-settings-theme-8",
          "w-scr-settings-theme-9",
          "w-scr-settings-theme-10",
          "w-scr-settings-theme-11",
          "w-scr-settings-theme-12",
          "w-scr-settings-theme-13",
          "w-scr-settings-theme-14",
          "w-scr-settings-theme-15",
          "w-scr-settings-theme-16",
          "w-scr-settings-theme-17",
          "w-scr-settings-theme-18",
          "w-scr-settings-theme-19",
          "w-scr-settings-theme-20",
          "w-scr-settings-theme-21",
          "w-scr-settings-theme-22",
          "w-scr-settings-theme-23",
          "w-scr-settings-theme-24",
          "w-scr-settings-theme-25",
          "w-scr-settings-theme-26",
          "w-scr-settings-theme-27",
          "w-scr-settings-theme-28",
          "w-scr-settings-theme-29",
          "w-scr-settings-theme-30",
          "w-scr-settings-theme-31",
          "w-scr-settings-theme-32",
          "w-scr-settings-theme-33",
          "w-scr-settings-theme-34",
          "w-scr-settings-theme-35",
          "w-scr-settings-theme-36",
          "w-scr-settings-theme-37",
          "w-scr-settings-theme-38",
          "w-scr-settings-theme-39"
        ]
      }
    ]
  },
  {
    "id": "scr-settings-wallpaper",
    "name": "Wallpaper",
    "isRoot": false,
    "type": "normal",
    "bgColor": "#0A0A0F",
    "contentHeight": 640,
    "scroll": {
      "direction": "vertical",
      "snapToPage": false,
      "pageIndicator": "none"
    },
    "pages": [
      {
        "id": "page-wallpaper",
        "name": "Wallpaper",
        "gridX": 0,
        "gridY": 0,
        "widgetIds": [
          "w-scr-settings-wallpaper-1",
          "w-scr-settings-wallpaper-2",
          "w-scr-settings-wallpaper-3",
          "w-scr-settings-wallpaper-4",
          "w-scr-settings-wallpaper-5",
          "w-scr-settings-wallpaper-6",
          "w-scr-settings-wallpaper-7",
          "w-scr-settings-wallpaper-8",
          "w-scr-settings-wallpaper-9",
          "w-scr-settings-wallpaper-10",
          "w-scr-settings-wallpaper-11",
          "w-scr-settings-wallpaper-12",
          "w-scr-settings-wallpaper-13",
          "w-scr-settings-wallpaper-14",
          "w-scr-settings-wallpaper-15",
          "w-scr-settings-wallpaper-16",
          "w-scr-settings-wallpaper-17",
          "w-scr-settings-wallpaper-18",
          "w-scr-settings-wallpaper-19"
        ]
      }
    ]
  },
  {
    "id": "scr-settings-sound",
    "name": "Sound & Vibration",
    "isRoot": false,
    "type": "normal",
    "bgColor": "#0A0A0F",
    "contentHeight": 840,
    "scroll": {
      "direction": "vertical",
      "snapToPage": false,
      "pageIndicator": "none"
    },
    "pages": [
      {
        "id": "page-sound",
        "name": "Sound & Vibration",
        "gridX": 0,
        "gridY": 0,
        "widgetIds": [
          "w-scr-settings-sound-1",
          "w-scr-settings-sound-2",
          "w-scr-settings-sound-3",
          "w-scr-settings-sound-4",
          "w-scr-settings-sound-5",
          "w-scr-settings-sound-6",
          "w-scr-settings-sound-7",
          "w-scr-settings-sound-8",
          "w-scr-settings-sound-9",
          "w-scr-settings-sound-10",
          "w-scr-settings-sound-11",
          "w-scr-settings-sound-12",
          "w-scr-settings-sound-13",
          "w-scr-settings-sound-14",
          "w-scr-settings-sound-15",
          "w-scr-settings-sound-16",
          "w-scr-settings-sound-17",
          "w-scr-settings-sound-18",
          "w-scr-settings-sound-19",
          "w-scr-settings-sound-20",
          "w-scr-settings-sound-21",
          "w-scr-settings-sound-22",
          "w-scr-settings-sound-23",
          "w-scr-settings-sound-24",
          "w-scr-settings-sound-25",
          "w-scr-settings-sound-26",
          "w-scr-settings-sound-27",
          "w-scr-settings-sound-28",
          "w-scr-settings-sound-29",
          "w-scr-settings-sound-30",
          "w-scr-settings-sound-31",
          "w-scr-settings-sound-32",
          "w-scr-settings-sound-33",
          "w-scr-settings-sound-34",
          "w-scr-settings-sound-35",
          "w-scr-settings-sound-36",
          "w-scr-settings-sound-37",
          "w-scr-settings-sound-38",
          "w-scr-settings-sound-39",
          "w-scr-settings-sound-40",
          "w-scr-settings-sound-41",
          "w-scr-settings-sound-42",
          "w-scr-settings-sound-43",
          "w-scr-settings-sound-44",
          "w-scr-settings-sound-45",
          "w-scr-settings-sound-46",
          "w-scr-settings-sound-47",
          "w-scr-settings-sound-48",
          "w-scr-settings-sound-49",
          "w-scr-settings-sound-50",
          "w-scr-settings-sound-51",
          "w-scr-settings-sound-52",
          "w-scr-settings-sound-53",
          "w-scr-settings-sound-54",
          "w-scr-settings-sound-55",
          "w-scr-settings-sound-56",
          "w-scr-settings-sound-57",
          "w-scr-settings-sound-58",
          "w-scr-settings-sound-59",
          "w-scr-settings-sound-60",
          "w-scr-settings-sound-61",
          "w-scr-settings-sound-62"
        ]
      }
    ]
  }
],
  widgets: {
  "scr-settings-home": [
    {
      "id": "w-scr-settings-home-1",
      "name": "settings_header_bg",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 0,
      "y": 0,
      "width": 410,
      "height": 80,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "#0D0D14",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-2",
      "name": "settings_title",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 20,
      "y": 30,
      "width": 200,
      "height": 32,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Settings",
        "fontSize": 26,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "700",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-3",
      "name": "settings_search_bg",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 68,
      "width": 378,
      "height": 40,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 20,
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-4",
      "name": "settings_search_icon",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 26,
      "y": 74,
      "width": 30,
      "height": 28,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "🔍",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#606880"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-5",
      "name": "settings_search_hint",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 76,
      "width": 250,
      "height": 24,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Search settings",
        "fontSize": 13,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-6",
      "name": "settings_section_connectivity",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 120,
      "width": 300,
      "height": 20,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "text": "CONNECTIVITY",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "700",
        "color": "#606880",
        "align": "left",
        "letterSpacing": 2
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-7",
      "name": "settings_wifi_bg",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 0,
      "y": 144,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "screen_transition",
        "targetScreenId": "scr-settings-wifi",
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-8",
      "name": "settings_wifi_icon",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 155,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(33,150,243,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-9",
      "name": "settings_wifi_ico_label",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 160,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "📡",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-10",
      "name": "settings_wifi_label",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 154,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Wi-Fi",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-11",
      "name": "settings_wifi_sublabel",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 172,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Starlink-5G • Connected",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-12",
      "name": "settings_wifi_arrow",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 370,
      "y": 160,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "screen_transition",
        "targetScreenId": "scr-settings-wifi",
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-13",
      "name": "settings_wifi_divider",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 195,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-14",
      "name": "settings_bt_bg",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 0,
      "y": 196,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "screen_transition",
        "targetScreenId": "scr-settings-bt",
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-15",
      "name": "settings_bt_icon",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 207,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(76,175,80,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-16",
      "name": "settings_bt_ico_label",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 212,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "🔵",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-17",
      "name": "settings_bt_label",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 206,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Bluetooth",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-18",
      "name": "settings_bt_sublabel",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 224,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "On • 2 connected devices",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-19",
      "name": "settings_bt_arrow",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 370,
      "y": 212,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "screen_transition",
        "targetScreenId": "scr-settings-bt",
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-20",
      "name": "settings_bt_divider",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 247,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-21",
      "name": "settings_mobile_bg",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 0,
      "y": 248,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-22",
      "name": "settings_mobile_icon",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 259,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,152,0,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-23",
      "name": "settings_mobile_ico_label",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 264,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "📦",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-24",
      "name": "settings_mobile_label",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 258,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Mobile Network",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-25",
      "name": "settings_mobile_sublabel",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 276,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "SIM 1 • LTE",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-26",
      "name": "settings_mobile_arrow",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 370,
      "y": 264,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-27",
      "name": "settings_mobile_divider",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 299,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-28",
      "name": "settings_section_device",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 312,
      "width": 300,
      "height": 20,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "text": "DEVICE",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "700",
        "color": "#606880",
        "align": "left",
        "letterSpacing": 2
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-29",
      "name": "settings_battery_bg",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 0,
      "y": 336,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "screen_transition",
        "targetScreenId": "scr-settings-battery",
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-30",
      "name": "settings_battery_icon",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 347,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(76,175,80,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-31",
      "name": "settings_battery_ico_label",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 352,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "🔋",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-32",
      "name": "settings_battery_label",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 346,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Battery & Power",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-33",
      "name": "settings_battery_sublabel",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 364,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "88% • Ultra Saving off",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-34",
      "name": "settings_battery_arrow",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 370,
      "y": 352,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "screen_transition",
        "targetScreenId": "scr-settings-battery",
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-35",
      "name": "settings_battery_divider",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 387,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-36",
      "name": "settings_display_bg",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 0,
      "y": 388,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "screen_transition",
        "targetScreenId": "scr-settings-theme",
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-37",
      "name": "settings_display_icon",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 399,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,193,7,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-38",
      "name": "settings_display_ico_label",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 404,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "💡",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-39",
      "name": "settings_display_label",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 398,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Display",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-40",
      "name": "settings_display_sublabel",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 416,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Always On • Auto-brightness",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-41",
      "name": "settings_display_arrow",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 370,
      "y": 404,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "screen_transition",
        "targetScreenId": "scr-settings-theme",
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-42",
      "name": "settings_display_divider",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 439,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-43",
      "name": "settings_sound_bg",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 0,
      "y": 440,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "screen_transition",
        "targetScreenId": "scr-settings-sound",
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-44",
      "name": "settings_sound_icon",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 451,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(156,39,176,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-45",
      "name": "settings_sound_ico_label",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 456,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "🔔",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-46",
      "name": "settings_sound_label",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 450,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Sound & Vibration",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-47",
      "name": "settings_sound_sublabel",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 468,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Ring • Vol 70%",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-48",
      "name": "settings_sound_arrow",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 370,
      "y": 456,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "screen_transition",
        "targetScreenId": "scr-settings-sound",
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-49",
      "name": "settings_sound_divider",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 491,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-50",
      "name": "settings_section_personalization",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 504,
      "width": 300,
      "height": 20,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "text": "PERSONALIZATION",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "700",
        "color": "#606880",
        "align": "left",
        "letterSpacing": 2
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-51",
      "name": "settings_theme_bg",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 0,
      "y": 528,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "screen_transition",
        "targetScreenId": "scr-settings-theme",
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-52",
      "name": "settings_theme_icon",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 539,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(33,150,243,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-53",
      "name": "settings_theme_ico_label",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 544,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "🎨",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-54",
      "name": "settings_theme_label",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 538,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Theme & Display",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-55",
      "name": "settings_theme_sublabel",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 556,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Dark • Blue accent",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-56",
      "name": "settings_theme_arrow",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 370,
      "y": 544,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "screen_transition",
        "targetScreenId": "scr-settings-theme",
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-57",
      "name": "settings_theme_divider",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 579,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-58",
      "name": "settings_wallpaper_bg",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 0,
      "y": 580,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "screen_transition",
        "targetScreenId": "scr-settings-wallpaper",
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-59",
      "name": "settings_wallpaper_icon",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 591,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(233,30,99,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-60",
      "name": "settings_wallpaper_ico_label",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 596,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "🖼️",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-61",
      "name": "settings_wallpaper_label",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 590,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Wallpaper",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-62",
      "name": "settings_wallpaper_sublabel",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 608,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Dynamic • Space",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-63",
      "name": "settings_wallpaper_arrow",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 370,
      "y": 596,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "screen_transition",
        "targetScreenId": "scr-settings-wallpaper",
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-64",
      "name": "settings_wallpaper_divider",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 631,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-65",
      "name": "settings_lock_bg",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 0,
      "y": 632,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-66",
      "name": "settings_lock_icon",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 643,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(96,125,139,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-67",
      "name": "settings_lock_ico_label",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 648,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "🔒",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-68",
      "name": "settings_lock_label",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 642,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Lock Screen",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-69",
      "name": "settings_lock_sublabel",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 660,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Pattern • FaceID on",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-70",
      "name": "settings_lock_arrow",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 370,
      "y": 648,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-71",
      "name": "settings_lock_divider",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 683,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-72",
      "name": "settings_section_system",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 696,
      "width": 300,
      "height": 20,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "text": "SYSTEM",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "700",
        "color": "#606880",
        "align": "left",
        "letterSpacing": 2
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-73",
      "name": "settings_storage_bg",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 0,
      "y": 720,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-74",
      "name": "settings_storage_icon",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 731,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(121,85,72,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-75",
      "name": "settings_storage_ico_label",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 736,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "💾",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-76",
      "name": "settings_storage_label",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 730,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Storage",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-77",
      "name": "settings_storage_sublabel",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 748,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "64 GB used of 256 GB",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-78",
      "name": "settings_storage_arrow",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 370,
      "y": 736,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-79",
      "name": "settings_storage_divider",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 771,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-80",
      "name": "settings_privacy_bg",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 0,
      "y": 772,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-81",
      "name": "settings_privacy_icon",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 783,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(244,67,54,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-82",
      "name": "settings_privacy_ico_label",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 788,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "🔐",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-83",
      "name": "settings_privacy_label",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 782,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Privacy & Security",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-84",
      "name": "settings_privacy_sublabel",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 800,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "App permissions",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-85",
      "name": "settings_privacy_arrow",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 370,
      "y": 788,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-86",
      "name": "settings_privacy_divider",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 823,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-87",
      "name": "settings_access_bg",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 0,
      "y": 824,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-88",
      "name": "settings_access_icon",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 835,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(0,188,212,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-89",
      "name": "settings_access_ico_label",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 840,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "♿",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-90",
      "name": "settings_access_label",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 834,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Accessibility",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-91",
      "name": "settings_access_sublabel",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 852,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Font size, Display size",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-92",
      "name": "settings_access_arrow",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 370,
      "y": 840,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-93",
      "name": "settings_access_divider",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 875,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-94",
      "name": "settings_about_bg",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 0,
      "y": 876,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "screen_transition",
        "targetScreenId": "scr-settings-about",
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-95",
      "name": "settings_about_icon",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 887,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(96,125,139,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-96",
      "name": "settings_about_ico_label",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 16,
      "y": 892,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "ℹ️",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-97",
      "name": "settings_about_label",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 886,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "About Device",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-98",
      "name": "settings_about_sublabel",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 904,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "WatchForge Smartwatch OS 1.0",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-99",
      "name": "settings_about_arrow",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 370,
      "y": 892,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "screen_transition",
        "targetScreenId": "scr-settings-about",
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-100",
      "name": "settings_about_divider",
      "type": "rect",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 58,
      "y": 927,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-home-101",
      "name": "settings_footer",
      "type": "text",
      "pageId": "page-home",
      "screenId": "scr-settings-home",
      "x": 0,
      "y": 960,
      "width": 410,
      "height": 20,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "text": "WatchForge OS 1.0  •  LVGL v8",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    }
  ],
  "scr-settings-wifi": [
    {
      "id": "w-scr-settings-wifi-1",
      "name": "wifi_bar_bg",
      "type": "rect",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 0,
      "y": 0,
      "width": 410,
      "height": 56,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "#0D0D14",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-2",
      "name": "wifi_back_btn",
      "type": "button",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 8,
      "y": 10,
      "width": 36,
      "height": 36,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "label": "←",
        "bgColor": "rgba(255,255,255,0.08)",
        "labelColor": "#FFFFFF",
        "borderRadius": 18,
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif"
      },
      "onTap": {
        "action": "screen_transition",
        "targetScreenId": "scr-settings-home",
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_right",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-3",
      "name": "wifi_screen_title",
      "type": "text",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 52,
      "y": 16,
      "width": 200,
      "height": 26,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Wi-Fi",
        "fontSize": 18,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "600",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-4",
      "name": "wifi_toggle_bg",
      "type": "rect",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 0,
      "y": 68,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-5",
      "name": "wifi_toggle_icon",
      "type": "rect",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 16,
      "y": 79,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(33,150,243,0.25)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-6",
      "name": "wifi_toggle_ico_label",
      "type": "text",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 16,
      "y": 84,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "📡",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-7",
      "name": "wifi_toggle_label",
      "type": "text",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 58,
      "y": 78,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Wi-Fi",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-8",
      "name": "wifi_toggle_sublabel",
      "type": "text",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 58,
      "y": 96,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Turn on or off Wi-Fi",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-9",
      "name": "wifi_toggle_switch",
      "type": "switch",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 358,
      "y": 82,
      "width": 44,
      "height": 24,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "checked": true,
        "activeColor": "#2196F3",
        "knobColor": "#FFFFFF",
        "trackColor": "rgba(255,255,255,0.1)"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-10",
      "name": "wifi_toggle_divider",
      "type": "rect",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 58,
      "y": 119,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-11",
      "name": "wifi_connected_card",
      "type": "rect",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 16,
      "y": 136,
      "width": 378,
      "height": 72,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(33,150,243,0.12)",
        "borderRadius": 14,
        "borderColor": "rgba(33,150,243,0.35)",
        "borderSize": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-12",
      "name": "wifi_connected_label",
      "type": "text",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 24,
      "y": 144,
      "width": 260,
      "height": 20,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Starlink-5G",
        "fontSize": 15,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "600",
        "color": "#4FC3F7",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-13",
      "name": "wifi_connected_status",
      "type": "text",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 24,
      "y": 166,
      "width": 260,
      "height": 16,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "●  Connected • WPA3 • -48 dBm",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#4CAF50",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-14",
      "name": "wifi_signal_icon",
      "type": "text",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 354,
      "y": 148,
      "width": 30,
      "height": 30,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "📡",
        "fontSize": 18,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#4FC3F7"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-15",
      "name": "wifi_available_label",
      "type": "text",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 16,
      "y": 224,
      "width": 300,
      "height": 18,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "text": "AVAILABLE NETWORKS",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "700",
        "color": "#606880",
        "align": "left",
        "letterSpacing": 2
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-16",
      "name": "wifi_net1_bg",
      "type": "rect",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 0,
      "y": 248,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-17",
      "name": "wifi_net1_icon",
      "type": "rect",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 16,
      "y": 259,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(33,150,243,0.15)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-18",
      "name": "wifi_net1_ico_label",
      "type": "text",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 16,
      "y": 264,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "📡",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-19",
      "name": "wifi_net1_label",
      "type": "text",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 58,
      "y": 258,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "HomeNet_Plus",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-20",
      "name": "wifi_net1_sublabel",
      "type": "text",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 58,
      "y": 276,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Saved • 5 GHz • -62 dBm",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-21",
      "name": "wifi_net1_arrow",
      "type": "text",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 370,
      "y": 264,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-22",
      "name": "wifi_net1_divider",
      "type": "rect",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 58,
      "y": 299,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-23",
      "name": "wifi_net2_bg",
      "type": "rect",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 0,
      "y": 300,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-24",
      "name": "wifi_net2_icon",
      "type": "rect",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 16,
      "y": 311,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(33,150,243,0.15)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-25",
      "name": "wifi_net2_ico_label",
      "type": "text",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 16,
      "y": 316,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "📡",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-26",
      "name": "wifi_net2_label",
      "type": "text",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 58,
      "y": 310,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "MIFI_4G_Pro",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-27",
      "name": "wifi_net2_sublabel",
      "type": "text",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 58,
      "y": 328,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "5 GHz • -71 dBm",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-28",
      "name": "wifi_net2_arrow",
      "type": "text",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 370,
      "y": 316,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-29",
      "name": "wifi_net2_divider",
      "type": "rect",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 58,
      "y": 351,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-30",
      "name": "wifi_net3_bg",
      "type": "rect",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 0,
      "y": 352,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-31",
      "name": "wifi_net3_icon",
      "type": "rect",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 16,
      "y": 363,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(33,150,243,0.15)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-32",
      "name": "wifi_net3_ico_label",
      "type": "text",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 16,
      "y": 368,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "📡",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-33",
      "name": "wifi_net3_label",
      "type": "text",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 58,
      "y": 362,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Redmi-Guest",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-34",
      "name": "wifi_net3_sublabel",
      "type": "text",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 58,
      "y": 380,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "2.4 GHz • -80 dBm",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-35",
      "name": "wifi_net3_arrow",
      "type": "text",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 370,
      "y": 368,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-36",
      "name": "wifi_net3_divider",
      "type": "rect",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 58,
      "y": 403,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-37",
      "name": "wifi_net4_bg",
      "type": "rect",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 0,
      "y": 404,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-38",
      "name": "wifi_net4_icon",
      "type": "rect",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 16,
      "y": 415,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(96,125,139,0.15)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-39",
      "name": "wifi_net4_ico_label",
      "type": "text",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 16,
      "y": 420,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "🔒",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-40",
      "name": "wifi_net4_label",
      "type": "text",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 58,
      "y": 414,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Enterprise_Corp",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-41",
      "name": "wifi_net4_sublabel",
      "type": "text",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 58,
      "y": 432,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "WPA2 Enterprise • -75 dBm",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-42",
      "name": "wifi_net4_arrow",
      "type": "text",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 370,
      "y": 420,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-43",
      "name": "wifi_net4_divider",
      "type": "rect",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 58,
      "y": 455,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wifi-44",
      "name": "wifi_add_network_btn",
      "type": "button",
      "pageId": "page-wifi",
      "screenId": "scr-settings-wifi",
      "x": 16,
      "y": 480,
      "width": 378,
      "height": 44,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "label": "+ Add Network",
        "bgColor": "rgba(33,150,243,0.12)",
        "labelColor": "#4FC3F7",
        "borderRadius": 12,
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "600",
        "borderColor": "rgba(33,150,243,0.30)",
        "borderSize": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    }
  ],
  "scr-settings-bt": [
    {
      "id": "w-scr-settings-bt-1",
      "name": "bt_bar_bg",
      "type": "rect",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 0,
      "y": 0,
      "width": 410,
      "height": 56,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "#0D0D14",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-2",
      "name": "bt_back_btn",
      "type": "button",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 8,
      "y": 10,
      "width": 36,
      "height": 36,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "label": "←",
        "bgColor": "rgba(255,255,255,0.08)",
        "labelColor": "#FFFFFF",
        "borderRadius": 18,
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif"
      },
      "onTap": {
        "action": "screen_transition",
        "targetScreenId": "scr-settings-home",
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_right",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-3",
      "name": "bt_screen_title",
      "type": "text",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 52,
      "y": 16,
      "width": 200,
      "height": 26,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Bluetooth",
        "fontSize": 18,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "600",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-4",
      "name": "bt_toggle_bg",
      "type": "rect",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 0,
      "y": 68,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-5",
      "name": "bt_toggle_icon",
      "type": "rect",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 16,
      "y": 79,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(76,175,80,0.25)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-6",
      "name": "bt_toggle_ico_label",
      "type": "text",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 16,
      "y": 84,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "🔵",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-7",
      "name": "bt_toggle_label",
      "type": "text",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 58,
      "y": 78,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Bluetooth",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-8",
      "name": "bt_toggle_sublabel",
      "type": "text",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 58,
      "y": 96,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Discoverable as \"WatchForge-1\"",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-9",
      "name": "bt_toggle_switch",
      "type": "switch",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 358,
      "y": 82,
      "width": 44,
      "height": 24,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "checked": true,
        "activeColor": "#2196F3",
        "knobColor": "#FFFFFF",
        "trackColor": "rgba(255,255,255,0.1)"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-10",
      "name": "bt_toggle_divider",
      "type": "rect",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 58,
      "y": 119,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-11",
      "name": "bt_mode_card",
      "type": "rect",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 16,
      "y": 136,
      "width": 378,
      "height": 80,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.04)",
        "borderRadius": 14,
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-12",
      "name": "bt_mode_label",
      "type": "text",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 24,
      "y": 144,
      "width": 150,
      "height": 18,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Mode",
        "fontSize": 12,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "600",
        "color": "#B0B8C8",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-13",
      "name": "bt_mode_classic",
      "type": "button",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 24,
      "y": 162,
      "width": 110,
      "height": 36,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "label": "Classic",
        "bgColor": "rgba(255,255,255,0.08)",
        "labelColor": "#FFFFFF",
        "borderRadius": 10,
        "fontSize": 12,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "600",
        "borderColor": "rgba(255,255,255,0.15)",
        "borderSize": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-14",
      "name": "bt_mode_ble",
      "type": "button",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 142,
      "y": 162,
      "width": 110,
      "height": 36,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "label": "BLE",
        "fillGradient": [
          "#1565C0",
          "#1976D2"
        ],
        "labelColor": "#FFFFFF",
        "borderRadius": 10,
        "fontSize": 12,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "600"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-15",
      "name": "bt_mode_both",
      "type": "button",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 260,
      "y": 162,
      "width": 110,
      "height": 36,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "label": "Dual (BT+BLE)",
        "bgColor": "rgba(255,255,255,0.08)",
        "labelColor": "#B0B8C8",
        "borderRadius": 10,
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "borderColor": "rgba(255,255,255,0.10)",
        "borderSize": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-16",
      "name": "bt_paired_label",
      "type": "text",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 16,
      "y": 234,
      "width": 300,
      "height": 18,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "text": "PAIRED DEVICES",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "700",
        "color": "#606880",
        "align": "left",
        "letterSpacing": 2
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-17",
      "name": "bt_device1_bg",
      "type": "rect",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 0,
      "y": 258,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-18",
      "name": "bt_device1_icon",
      "type": "rect",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 16,
      "y": 269,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(76,175,80,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-19",
      "name": "bt_device1_ico_label",
      "type": "text",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 16,
      "y": 274,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "🎧",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-20",
      "name": "bt_device1_label",
      "type": "text",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 58,
      "y": 268,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "WH-1000XM5",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-21",
      "name": "bt_device1_sublabel",
      "type": "text",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 58,
      "y": 286,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Headphones • Connected",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-22",
      "name": "bt_device1_arrow",
      "type": "text",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 370,
      "y": 274,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-23",
      "name": "bt_device1_divider",
      "type": "rect",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 58,
      "y": 309,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-24",
      "name": "bt_device2_bg",
      "type": "rect",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 0,
      "y": 310,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-25",
      "name": "bt_device2_icon",
      "type": "rect",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 16,
      "y": 321,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(33,150,243,0.15)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-26",
      "name": "bt_device2_ico_label",
      "type": "text",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 16,
      "y": 326,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "⌨️",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-27",
      "name": "bt_device2_label",
      "type": "text",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 58,
      "y": 320,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "MK750 Keyboard",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-28",
      "name": "bt_device2_sublabel",
      "type": "text",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 58,
      "y": 338,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Keyboard • Paired",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-29",
      "name": "bt_device2_arrow",
      "type": "text",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 370,
      "y": 326,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-30",
      "name": "bt_device2_divider",
      "type": "rect",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 58,
      "y": 361,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-31",
      "name": "bt_nearby_label",
      "type": "text",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 16,
      "y": 374,
      "width": 300,
      "height": 18,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "text": "NEARBY DEVICES",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "700",
        "color": "#606880",
        "align": "left",
        "letterSpacing": 2
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-32",
      "name": "bt_nearby1_bg",
      "type": "rect",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 0,
      "y": 398,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-33",
      "name": "bt_nearby1_icon",
      "type": "rect",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 16,
      "y": 409,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(96,125,139,0.15)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-34",
      "name": "bt_nearby1_ico_label",
      "type": "text",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 16,
      "y": 414,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "📱",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-35",
      "name": "bt_nearby1_label",
      "type": "text",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 58,
      "y": 408,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Xiaomi Watch S3",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-36",
      "name": "bt_nearby1_sublabel",
      "type": "text",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 58,
      "y": 426,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Smartwatch",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-37",
      "name": "bt_nearby1_arrow",
      "type": "text",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 370,
      "y": 414,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-38",
      "name": "bt_nearby1_divider",
      "type": "rect",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 58,
      "y": 449,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-39",
      "name": "bt_nearby2_bg",
      "type": "rect",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 0,
      "y": 450,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-40",
      "name": "bt_nearby2_icon",
      "type": "rect",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 16,
      "y": 461,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(96,125,139,0.15)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-41",
      "name": "bt_nearby2_ico_label",
      "type": "text",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 16,
      "y": 466,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "🔊",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-42",
      "name": "bt_nearby2_label",
      "type": "text",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 58,
      "y": 460,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "BT Speaker Pro",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-43",
      "name": "bt_nearby2_sublabel",
      "type": "text",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 58,
      "y": 478,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Audio Speaker",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-44",
      "name": "bt_nearby2_arrow",
      "type": "text",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 370,
      "y": 466,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-45",
      "name": "bt_nearby2_divider",
      "type": "rect",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 58,
      "y": 501,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-46",
      "name": "bt_nearby3_bg",
      "type": "rect",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 0,
      "y": 502,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-47",
      "name": "bt_nearby3_icon",
      "type": "rect",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 16,
      "y": 513,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(96,125,139,0.15)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-48",
      "name": "bt_nearby3_ico_label",
      "type": "text",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 16,
      "y": 518,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "💁",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-49",
      "name": "bt_nearby3_label",
      "type": "text",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 58,
      "y": 512,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Unknown Device",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-50",
      "name": "bt_nearby3_sublabel",
      "type": "text",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 58,
      "y": 530,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "BLE Peripheral",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-51",
      "name": "bt_nearby3_arrow",
      "type": "text",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 370,
      "y": 518,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-52",
      "name": "bt_nearby3_divider",
      "type": "rect",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 58,
      "y": 553,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-bt-53",
      "name": "bt_scan_btn",
      "type": "button",
      "pageId": "page-bt",
      "screenId": "scr-settings-bt",
      "x": 16,
      "y": 580,
      "width": 378,
      "height": 44,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "label": "↻  Scan for Devices",
        "bgColor": "rgba(76,175,80,0.12)",
        "labelColor": "#81C784",
        "borderRadius": 12,
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "600",
        "borderColor": "rgba(76,175,80,0.30)",
        "borderSize": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    }
  ],
  "scr-settings-battery": [
    {
      "id": "w-scr-settings-battery-1",
      "name": "bat_bar_bg",
      "type": "rect",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 0,
      "y": 0,
      "width": 410,
      "height": 56,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "#0D0D14",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-2",
      "name": "bat_back_btn",
      "type": "button",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 8,
      "y": 10,
      "width": 36,
      "height": 36,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "label": "←",
        "bgColor": "rgba(255,255,255,0.08)",
        "labelColor": "#FFFFFF",
        "borderRadius": 18,
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif"
      },
      "onTap": {
        "action": "screen_transition",
        "targetScreenId": "scr-settings-home",
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_right",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-3",
      "name": "bat_screen_title",
      "type": "text",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 52,
      "y": 16,
      "width": 200,
      "height": 26,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Battery & Power",
        "fontSize": 18,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "600",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-4",
      "name": "bat_level_card",
      "type": "rect",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 16,
      "y": 68,
      "width": 378,
      "height": 100,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(76,175,80,0.10)",
        "borderRadius": 18,
        "borderColor": "rgba(76,175,80,0.25)",
        "borderSize": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-5",
      "name": "bat_percentage",
      "type": "text",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 24,
      "y": 80,
      "width": 100,
      "height": 56,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "text": "88%",
        "fontSize": 44,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "700",
        "color": "#81C784",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-6",
      "name": "bat_status_text",
      "type": "text",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 24,
      "y": 136,
      "width": 200,
      "height": 18,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "⚡ Charging • ~1h 20m to full",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#FFB74D",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-7",
      "name": "bat_level_progressbar",
      "type": "bar",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 24,
      "y": 118,
      "width": 362,
      "height": 12,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "value": 88,
        "min": 0,
        "max": 100,
        "color": "#66BB6A",
        "trackColor": "rgba(255,255,255,0.08)",
        "borderRadius": 6
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-8",
      "name": "bat_threshold_label",
      "type": "text",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 16,
      "y": 186,
      "width": 300,
      "height": 18,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "text": "CHARGING THRESHOLD",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "700",
        "color": "#606880",
        "align": "left",
        "letterSpacing": 2
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-9",
      "name": "bat_threshold_card",
      "type": "rect",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 16,
      "y": 208,
      "width": 378,
      "height": 72,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderRadius": 14,
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-10",
      "name": "bat_threshold_title",
      "type": "text",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 24,
      "y": 216,
      "width": 250,
      "height": 18,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Charge Limit",
        "fontSize": 13,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-11",
      "name": "bat_threshold_value",
      "type": "text",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 330,
      "y": 216,
      "width": 56,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "80%",
        "fontSize": 13,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "700",
        "color": "#81C784",
        "align": "right"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-12",
      "name": "bat_threshold_slider",
      "type": "slider",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 24,
      "y": 240,
      "width": 362,
      "height": 20,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "value": 80,
        "min": 60,
        "max": 100,
        "activeColor": "#66BB6A",
        "trackColor": "rgba(255,255,255,0.08)",
        "knobColor": "#FFFFFF",
        "trackHeight": 6,
        "knobSize": 14
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-13",
      "name": "bat_sot_label",
      "type": "text",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 16,
      "y": 300,
      "width": 300,
      "height": 18,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "text": "SCREEN-ON TIME",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "700",
        "color": "#606880",
        "align": "left",
        "letterSpacing": 2
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-14",
      "name": "bat_sot_row_bg",
      "type": "rect",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 0,
      "y": 322,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-15",
      "name": "bat_sot_row_icon",
      "type": "rect",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 16,
      "y": 333,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,193,7,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-16",
      "name": "bat_sot_row_ico_label",
      "type": "text",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 16,
      "y": 338,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "⏱️",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-17",
      "name": "bat_sot_row_label",
      "type": "text",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 58,
      "y": 332,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Screen Timeout",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-18",
      "name": "bat_sot_row_sublabel",
      "type": "text",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 58,
      "y": 350,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "30 seconds",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-19",
      "name": "bat_sot_row_arrow",
      "type": "text",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 370,
      "y": 338,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-20",
      "name": "bat_sot_row_divider",
      "type": "rect",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 58,
      "y": 373,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-21",
      "name": "bat_modes_label",
      "type": "text",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 16,
      "y": 390,
      "width": 300,
      "height": 18,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "text": "POWER MODE",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "700",
        "color": "#606880",
        "align": "left",
        "letterSpacing": 2
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-22",
      "name": "bat_mode_performance",
      "type": "button",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 16,
      "y": 414,
      "width": 120,
      "height": 72,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "label": "⚡ Performance",
        "bgColor": "rgba(244,67,54,0.12)",
        "labelColor": "#EF9A9A",
        "borderRadius": 14,
        "fontSize": 13,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "600",
        "borderColor": "rgba(244,67,54,0.25)",
        "borderSize": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-23",
      "name": "bat_mode_balanced",
      "type": "button",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 145,
      "y": 414,
      "width": 120,
      "height": 72,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "label": "⚖️ Balanced",
        "fillGradient": [
          "#1565C0",
          "#1976D2"
        ],
        "labelColor": "#FFFFFF",
        "borderRadius": 14,
        "fontSize": 13,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "600"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-24",
      "name": "bat_mode_saving",
      "type": "button",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 274,
      "y": 414,
      "width": 120,
      "height": 72,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "label": "🌿 Eco Saving",
        "bgColor": "rgba(76,175,80,0.12)",
        "labelColor": "#A5D6A7",
        "borderRadius": 14,
        "fontSize": 13,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "600",
        "borderColor": "rgba(76,175,80,0.25)",
        "borderSize": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-25",
      "name": "bat_wake_label",
      "type": "text",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 16,
      "y": 506,
      "width": 300,
      "height": 18,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "text": "WAKE GESTURES",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "700",
        "color": "#606880",
        "align": "left",
        "letterSpacing": 2
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-26",
      "name": "bat_wrist_raise_bg",
      "type": "rect",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 0,
      "y": 528,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-27",
      "name": "bat_wrist_raise_icon",
      "type": "rect",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 16,
      "y": 539,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,193,7,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-28",
      "name": "bat_wrist_raise_ico_label",
      "type": "text",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 16,
      "y": 544,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "🤚",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-29",
      "name": "bat_wrist_raise_label",
      "type": "text",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 58,
      "y": 538,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Raise to Wake",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-30",
      "name": "bat_wrist_raise_sublabel",
      "type": "text",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 58,
      "y": 556,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Lift wrist to turn on display",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-31",
      "name": "bat_wrist_raise_switch",
      "type": "switch",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 358,
      "y": 542,
      "width": 44,
      "height": 24,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "checked": true,
        "activeColor": "#2196F3",
        "knobColor": "#FFFFFF",
        "trackColor": "rgba(255,255,255,0.1)"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-32",
      "name": "bat_wrist_raise_divider",
      "type": "rect",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 58,
      "y": 579,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-33",
      "name": "bat_double_tap_bg",
      "type": "rect",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 0,
      "y": 580,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-34",
      "name": "bat_double_tap_icon",
      "type": "rect",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 16,
      "y": 591,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,193,7,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-35",
      "name": "bat_double_tap_ico_label",
      "type": "text",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 16,
      "y": 596,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "✌️",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-36",
      "name": "bat_double_tap_label",
      "type": "text",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 58,
      "y": 590,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Double Tap to Wake",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-37",
      "name": "bat_double_tap_sublabel",
      "type": "text",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 58,
      "y": 608,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Double tap screen to wake",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-38",
      "name": "bat_double_tap_switch",
      "type": "switch",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 358,
      "y": 594,
      "width": 44,
      "height": 24,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "checked": false,
        "activeColor": "rgba(255,255,255,0.2)",
        "knobColor": "#FFFFFF",
        "trackColor": "rgba(255,255,255,0.1)"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-battery-39",
      "name": "bat_double_tap_divider",
      "type": "rect",
      "pageId": "page-battery",
      "screenId": "scr-settings-battery",
      "x": 58,
      "y": 631,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    }
  ],
  "scr-settings-about": [
    {
      "id": "w-scr-settings-about-1",
      "name": "about_bar_bg",
      "type": "rect",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 0,
      "y": 0,
      "width": 410,
      "height": 56,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "#0D0D14",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-2",
      "name": "about_back_btn",
      "type": "button",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 8,
      "y": 10,
      "width": 36,
      "height": 36,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "label": "←",
        "bgColor": "rgba(255,255,255,0.08)",
        "labelColor": "#FFFFFF",
        "borderRadius": 18,
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif"
      },
      "onTap": {
        "action": "screen_transition",
        "targetScreenId": "scr-settings-home",
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_right",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-3",
      "name": "about_screen_title",
      "type": "text",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 52,
      "y": 16,
      "width": 300,
      "height": 26,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "About Device",
        "fontSize": 18,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "600",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-4",
      "name": "about_identity_card",
      "type": "rect",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 16,
      "y": 68,
      "width": 378,
      "height": 90,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.04)",
        "borderRadius": 16,
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-5",
      "name": "about_model_name",
      "type": "text",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 24,
      "y": 82,
      "width": 362,
      "height": 28,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "text": "WatchForge Pro S3",
        "fontSize": 22,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "700",
        "color": "#FFFFFF",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-6",
      "name": "about_model_sub",
      "type": "text",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 24,
      "y": 112,
      "width": 362,
      "height": 18,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "ESP32-S3 • CO5300 AMOLED 410×502",
        "fontSize": 12,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-7",
      "name": "about_os_badge",
      "type": "text",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 164,
      "y": 134,
      "width": 82,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "WF OS 1.0",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "700",
        "color": "#90CAF9",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-8",
      "name": "about_os_ver_bg",
      "type": "rect",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 0,
      "y": 176,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-9",
      "name": "about_os_ver_icon",
      "type": "rect",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 16,
      "y": 187,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(96,125,139,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-10",
      "name": "about_os_ver_ico_label",
      "type": "text",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 16,
      "y": 192,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "📦",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-11",
      "name": "about_os_ver_label",
      "type": "text",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 58,
      "y": 186,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "OS Version",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-12",
      "name": "about_os_ver_sublabel",
      "type": "text",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 58,
      "y": 204,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "WatchForge OS 1.0.0 (stable)",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-13",
      "name": "about_os_ver_arrow",
      "type": "text",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 370,
      "y": 192,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-14",
      "name": "about_os_ver_divider",
      "type": "rect",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 58,
      "y": 227,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-15",
      "name": "about_firmware_bg",
      "type": "rect",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 0,
      "y": 228,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-16",
      "name": "about_firmware_icon",
      "type": "rect",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 16,
      "y": 239,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(96,125,139,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-17",
      "name": "about_firmware_ico_label",
      "type": "text",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 16,
      "y": 244,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "🔧",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-18",
      "name": "about_firmware_label",
      "type": "text",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 58,
      "y": 238,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Firmware",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-19",
      "name": "about_firmware_sublabel",
      "type": "text",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 58,
      "y": 256,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "LVGL v8.3.11 • ESP-IDF 5.2",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-20",
      "name": "about_firmware_arrow",
      "type": "text",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 370,
      "y": 244,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-21",
      "name": "about_firmware_divider",
      "type": "rect",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 58,
      "y": 279,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-22",
      "name": "about_serial_bg",
      "type": "rect",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 0,
      "y": 280,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-23",
      "name": "about_serial_icon",
      "type": "rect",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 16,
      "y": 291,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(96,125,139,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-24",
      "name": "about_serial_ico_label",
      "type": "text",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 16,
      "y": 296,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "🔖",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-25",
      "name": "about_serial_label",
      "type": "text",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 58,
      "y": 290,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Serial Number",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-26",
      "name": "about_serial_sublabel",
      "type": "text",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 58,
      "y": 308,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "WF-S3-2026-001A",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-27",
      "name": "about_serial_arrow",
      "type": "text",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 370,
      "y": 296,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-28",
      "name": "about_serial_divider",
      "type": "rect",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 58,
      "y": 331,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-29",
      "name": "about_storage_bg",
      "type": "rect",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 0,
      "y": 332,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-30",
      "name": "about_storage_icon",
      "type": "rect",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 16,
      "y": 343,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(96,125,139,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-31",
      "name": "about_storage_ico_label",
      "type": "text",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 16,
      "y": 348,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "💾",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-32",
      "name": "about_storage_label",
      "type": "text",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 58,
      "y": 342,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Storage",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-33",
      "name": "about_storage_sublabel",
      "type": "text",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 58,
      "y": 360,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "4 MB Flash • 8 MB PSRAM",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-34",
      "name": "about_storage_arrow",
      "type": "text",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 370,
      "y": 348,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-35",
      "name": "about_storage_divider",
      "type": "rect",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 58,
      "y": 383,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-36",
      "name": "about_mac_bg",
      "type": "rect",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 0,
      "y": 384,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-37",
      "name": "about_mac_icon",
      "type": "rect",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 16,
      "y": 395,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(96,125,139,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-38",
      "name": "about_mac_ico_label",
      "type": "text",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 16,
      "y": 400,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "🔗",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-39",
      "name": "about_mac_label",
      "type": "text",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 58,
      "y": 394,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "MAC Address",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-40",
      "name": "about_mac_sublabel",
      "type": "text",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 58,
      "y": 412,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "AA:BB:CC:DD:EE:FF",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-41",
      "name": "about_mac_arrow",
      "type": "text",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 370,
      "y": 400,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-42",
      "name": "about_mac_divider",
      "type": "rect",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 58,
      "y": 435,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-about-43",
      "name": "about_update_btn",
      "type": "button",
      "pageId": "page-about",
      "screenId": "scr-settings-about",
      "x": 16,
      "y": 460,
      "width": 378,
      "height": 48,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "label": "⬆️  Check for Software Update",
        "bgColor": "rgba(33,150,243,0.12)",
        "labelColor": "#90CAF9",
        "borderRadius": 14,
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "600",
        "borderColor": "rgba(33,150,243,0.30)",
        "borderSize": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    }
  ],
  "scr-settings-theme": [
    {
      "id": "w-scr-settings-theme-1",
      "name": "theme_bar_bg",
      "type": "rect",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 0,
      "y": 0,
      "width": 410,
      "height": 56,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "#0D0D14",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-2",
      "name": "theme_back_btn",
      "type": "button",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 8,
      "y": 10,
      "width": 36,
      "height": 36,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "label": "←",
        "bgColor": "rgba(255,255,255,0.08)",
        "labelColor": "#FFFFFF",
        "borderRadius": 18,
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif"
      },
      "onTap": {
        "action": "screen_transition",
        "targetScreenId": "scr-settings-home",
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_right",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-3",
      "name": "theme_screen_title",
      "type": "text",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 52,
      "y": 16,
      "width": 300,
      "height": 26,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Theme & Display",
        "fontSize": 18,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "600",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-4",
      "name": "theme_mode_label",
      "type": "text",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 16,
      "y": 70,
      "width": 300,
      "height": 18,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "text": "COLOR MODE",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "700",
        "color": "#606880",
        "align": "left",
        "letterSpacing": 2
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-5",
      "name": "theme_dark_btn",
      "type": "button",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 16,
      "y": 94,
      "width": 183,
      "height": 64,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "label": "🌙  Dark Mode",
        "fillGradient": [
          "#1565C0",
          "#1976D2"
        ],
        "labelColor": "#FFFFFF",
        "borderRadius": 14,
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "600"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-6",
      "name": "theme_light_btn",
      "type": "button",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 209,
      "y": 94,
      "width": 183,
      "height": 64,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "label": "☀️  Light Mode",
        "bgColor": "rgba(255,255,255,0.07)",
        "labelColor": "#B0B8C8",
        "borderRadius": 14,
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-7",
      "name": "theme_accent_label",
      "type": "text",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 16,
      "y": 174,
      "width": 300,
      "height": 18,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "text": "ACCENT COLOR",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "700",
        "color": "#606880",
        "align": "left",
        "letterSpacing": 2
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-8",
      "name": "theme_accent_color_0",
      "type": "rect",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 16,
      "y": 198,
      "width": 52,
      "height": 52,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "#2196F3",
        "borderRadius": 26,
        "borderColor": "#FFFFFF",
        "borderSize": 3
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-9",
      "name": "theme_accent_color_1",
      "type": "rect",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 80,
      "y": 198,
      "width": 52,
      "height": 52,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "#9C27B0",
        "borderRadius": 26,
        "borderColor": "transparent",
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-10",
      "name": "theme_accent_color_2",
      "type": "rect",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 144,
      "y": 198,
      "width": 52,
      "height": 52,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "#F44336",
        "borderRadius": 26,
        "borderColor": "transparent",
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-11",
      "name": "theme_accent_color_3",
      "type": "rect",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 208,
      "y": 198,
      "width": 52,
      "height": 52,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "#4CAF50",
        "borderRadius": 26,
        "borderColor": "transparent",
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-12",
      "name": "theme_accent_color_4",
      "type": "rect",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 272,
      "y": 198,
      "width": 52,
      "height": 52,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "#FF9800",
        "borderRadius": 26,
        "borderColor": "transparent",
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-13",
      "name": "theme_accent_color_5",
      "type": "rect",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 336,
      "y": 198,
      "width": 52,
      "height": 52,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "#009688",
        "borderRadius": 26,
        "borderColor": "transparent",
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-14",
      "name": "theme_font_label",
      "type": "text",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 16,
      "y": 268,
      "width": 300,
      "height": 18,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "text": "FONT SIZE",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "700",
        "color": "#606880",
        "align": "left",
        "letterSpacing": 2
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-15",
      "name": "theme_font_size_slider",
      "type": "slider",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 16,
      "y": 294,
      "width": 378,
      "height": 24,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "value": 60,
        "min": 0,
        "max": 100,
        "activeColor": "#2196F3",
        "trackColor": "rgba(255,255,255,0.08)",
        "knobColor": "#FFFFFF",
        "trackHeight": 6,
        "knobSize": 16
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-16",
      "name": "theme_font_small_label",
      "type": "text",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 16,
      "y": 322,
      "width": 60,
      "height": 16,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Small",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-17",
      "name": "theme_font_large_label",
      "type": "text",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 340,
      "y": 322,
      "width": 54,
      "height": 16,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Large",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "color": "#606880",
        "align": "right"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-18",
      "name": "theme_display_label",
      "type": "text",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 16,
      "y": 356,
      "width": 300,
      "height": 18,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "text": "DISPLAY SETTINGS",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "700",
        "color": "#606880",
        "align": "left",
        "letterSpacing": 2
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-19",
      "name": "theme_aod_bg",
      "type": "rect",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 0,
      "y": 378,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-20",
      "name": "theme_aod_icon",
      "type": "rect",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 16,
      "y": 389,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(33,150,243,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-21",
      "name": "theme_aod_ico_label",
      "type": "text",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 16,
      "y": 394,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "🎨",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-22",
      "name": "theme_aod_label",
      "type": "text",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 58,
      "y": 388,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Always-On Display",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-23",
      "name": "theme_aod_sublabel",
      "type": "text",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 58,
      "y": 406,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Show clock when screen is dimmed",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-24",
      "name": "theme_aod_switch",
      "type": "switch",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 358,
      "y": 392,
      "width": 44,
      "height": 24,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "checked": true,
        "activeColor": "#2196F3",
        "knobColor": "#FFFFFF",
        "trackColor": "rgba(255,255,255,0.1)"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-25",
      "name": "theme_aod_divider",
      "type": "rect",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 58,
      "y": 429,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-26",
      "name": "theme_animations_bg",
      "type": "rect",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 0,
      "y": 430,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-27",
      "name": "theme_animations_icon",
      "type": "rect",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 16,
      "y": 441,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(33,150,243,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-28",
      "name": "theme_animations_ico_label",
      "type": "text",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 16,
      "y": 446,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "💫",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-29",
      "name": "theme_animations_label",
      "type": "text",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 58,
      "y": 440,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Transition Effects",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-30",
      "name": "theme_animations_sublabel",
      "type": "text",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 58,
      "y": 458,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Smooth screen animations",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-31",
      "name": "theme_animations_switch",
      "type": "switch",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 358,
      "y": 444,
      "width": 44,
      "height": 24,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "checked": true,
        "activeColor": "#2196F3",
        "knobColor": "#FFFFFF",
        "trackColor": "rgba(255,255,255,0.1)"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-32",
      "name": "theme_animations_divider",
      "type": "rect",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 58,
      "y": 481,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-33",
      "name": "theme_haptic_bg",
      "type": "rect",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 0,
      "y": 482,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-34",
      "name": "theme_haptic_icon",
      "type": "rect",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 16,
      "y": 493,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(33,150,243,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-35",
      "name": "theme_haptic_ico_label",
      "type": "text",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 16,
      "y": 498,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "📳",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-36",
      "name": "theme_haptic_label",
      "type": "text",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 58,
      "y": 492,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Haptic Feedback",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-37",
      "name": "theme_haptic_sublabel",
      "type": "text",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 58,
      "y": 510,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Vibrate on UI interactions",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-38",
      "name": "theme_haptic_switch",
      "type": "switch",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 358,
      "y": 496,
      "width": 44,
      "height": 24,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "checked": false,
        "activeColor": "rgba(255,255,255,0.2)",
        "knobColor": "#FFFFFF",
        "trackColor": "rgba(255,255,255,0.1)"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-theme-39",
      "name": "theme_haptic_divider",
      "type": "rect",
      "pageId": "page-theme",
      "screenId": "scr-settings-theme",
      "x": 58,
      "y": 533,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    }
  ],
  "scr-settings-wallpaper": [
    {
      "id": "w-scr-settings-wallpaper-1",
      "name": "wp_bar_bg",
      "type": "rect",
      "pageId": "page-wallpaper",
      "screenId": "scr-settings-wallpaper",
      "x": 0,
      "y": 0,
      "width": 410,
      "height": 56,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "#0D0D14",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wallpaper-2",
      "name": "wp_back_btn",
      "type": "button",
      "pageId": "page-wallpaper",
      "screenId": "scr-settings-wallpaper",
      "x": 8,
      "y": 10,
      "width": 36,
      "height": 36,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "label": "←",
        "bgColor": "rgba(255,255,255,0.08)",
        "labelColor": "#FFFFFF",
        "borderRadius": 18,
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif"
      },
      "onTap": {
        "action": "screen_transition",
        "targetScreenId": "scr-settings-home",
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_right",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wallpaper-3",
      "name": "wp_screen_title",
      "type": "text",
      "pageId": "page-wallpaper",
      "screenId": "scr-settings-wallpaper",
      "x": 52,
      "y": 16,
      "width": 300,
      "height": 26,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Wallpaper",
        "fontSize": 18,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "600",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wallpaper-4",
      "name": "wp_tab_static",
      "type": "button",
      "pageId": "page-wallpaper",
      "screenId": "scr-settings-wallpaper",
      "x": 16,
      "y": 68,
      "width": 112,
      "height": 32,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "label": "Static",
        "fillGradient": [
          "#1565C0",
          "#1976D2"
        ],
        "labelColor": "#FFFFFF",
        "borderRadius": 16,
        "fontSize": 12,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "600"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wallpaper-5",
      "name": "wp_tab_dynamic",
      "type": "button",
      "pageId": "page-wallpaper",
      "screenId": "scr-settings-wallpaper",
      "x": 136,
      "y": 68,
      "width": 112,
      "height": 32,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "label": "Dynamic",
        "bgColor": "rgba(255,255,255,0.06)",
        "labelColor": "#B0B8C8",
        "borderRadius": 16,
        "fontSize": 12,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wallpaper-6",
      "name": "wp_tab_clock",
      "type": "button",
      "pageId": "page-wallpaper",
      "screenId": "scr-settings-wallpaper",
      "x": 256,
      "y": 68,
      "width": 138,
      "height": 32,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "label": "Clock Faces",
        "bgColor": "rgba(255,255,255,0.06)",
        "labelColor": "#B0B8C8",
        "borderRadius": 16,
        "fontSize": 12,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wallpaper-7",
      "name": "wp_card_0",
      "type": "rect",
      "pageId": "page-wallpaper",
      "screenId": "scr-settings-wallpaper",
      "x": 16,
      "y": 116,
      "width": 118,
      "height": 162,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "fillGradient": [
          "#1a1a2e",
          "#16213e"
        ],
        "borderRadius": 18,
        "borderColor": "#2196F3",
        "borderSize": 2
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wallpaper-8",
      "name": "wp_card_label_0",
      "type": "text",
      "pageId": "page-wallpaper",
      "screenId": "scr-settings-wallpaper",
      "x": 16,
      "y": 284,
      "width": 118,
      "height": 16,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Space Dark",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "color": "#90CAF9",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wallpaper-9",
      "name": "wp_card_1",
      "type": "rect",
      "pageId": "page-wallpaper",
      "screenId": "scr-settings-wallpaper",
      "x": 146,
      "y": 116,
      "width": 118,
      "height": 162,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "fillGradient": [
          "#0d0d0d",
          "#1a1a1a"
        ],
        "borderRadius": 18,
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wallpaper-10",
      "name": "wp_card_label_1",
      "type": "text",
      "pageId": "page-wallpaper",
      "screenId": "scr-settings-wallpaper",
      "x": 146,
      "y": 284,
      "width": 118,
      "height": 16,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Pure Black",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "color": "#B0B8C8",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wallpaper-11",
      "name": "wp_card_2",
      "type": "rect",
      "pageId": "page-wallpaper",
      "screenId": "scr-settings-wallpaper",
      "x": 276,
      "y": 116,
      "width": 118,
      "height": 162,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "fillGradient": [
          "#1b0030",
          "#2d004d"
        ],
        "borderRadius": 18,
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wallpaper-12",
      "name": "wp_card_label_2",
      "type": "text",
      "pageId": "page-wallpaper",
      "screenId": "scr-settings-wallpaper",
      "x": 276,
      "y": 284,
      "width": 118,
      "height": 16,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Deep Purple",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "color": "#B0B8C8",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wallpaper-13",
      "name": "wp_card2_0",
      "type": "rect",
      "pageId": "page-wallpaper",
      "screenId": "scr-settings-wallpaper",
      "x": 16,
      "y": 316,
      "width": 118,
      "height": 162,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "fillGradient": [
          "#0a1628",
          "#133055"
        ],
        "borderRadius": 18,
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wallpaper-14",
      "name": "wp_card2_label_0",
      "type": "text",
      "pageId": "page-wallpaper",
      "screenId": "scr-settings-wallpaper",
      "x": 16,
      "y": 484,
      "width": 118,
      "height": 16,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Ocean Deep",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "color": "#B0B8C8",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wallpaper-15",
      "name": "wp_card2_1",
      "type": "rect",
      "pageId": "page-wallpaper",
      "screenId": "scr-settings-wallpaper",
      "x": 146,
      "y": 316,
      "width": 118,
      "height": 162,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "fillGradient": [
          "#1a0a00",
          "#3d1a00"
        ],
        "borderRadius": 18,
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wallpaper-16",
      "name": "wp_card2_label_1",
      "type": "text",
      "pageId": "page-wallpaper",
      "screenId": "scr-settings-wallpaper",
      "x": 146,
      "y": 484,
      "width": 118,
      "height": 16,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Sunset",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "color": "#B0B8C8",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wallpaper-17",
      "name": "wp_card2_2",
      "type": "rect",
      "pageId": "page-wallpaper",
      "screenId": "scr-settings-wallpaper",
      "x": 276,
      "y": 316,
      "width": 118,
      "height": 162,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "fillGradient": [
          "#001220",
          "#003040"
        ],
        "borderRadius": 18,
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wallpaper-18",
      "name": "wp_card2_label_2",
      "type": "text",
      "pageId": "page-wallpaper",
      "screenId": "scr-settings-wallpaper",
      "x": 276,
      "y": 484,
      "width": 118,
      "height": 16,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Teal Abyss",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "color": "#B0B8C8",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-wallpaper-19",
      "name": "wp_apply_btn",
      "type": "button",
      "pageId": "page-wallpaper",
      "screenId": "scr-settings-wallpaper",
      "x": 16,
      "y": 514,
      "width": 378,
      "height": 48,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "label": "✓  Apply Wallpaper",
        "fillGradient": [
          "#1565C0",
          "#1976D2"
        ],
        "labelColor": "#FFFFFF",
        "borderRadius": 14,
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "700"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    }
  ],
  "scr-settings-sound": [
    {
      "id": "w-scr-settings-sound-1",
      "name": "sound_bar_bg",
      "type": "rect",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 0,
      "y": 0,
      "width": 410,
      "height": 56,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "#0D0D14",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-2",
      "name": "sound_back_btn",
      "type": "button",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 8,
      "y": 10,
      "width": 36,
      "height": 36,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "label": "←",
        "bgColor": "rgba(255,255,255,0.08)",
        "labelColor": "#FFFFFF",
        "borderRadius": 18,
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif"
      },
      "onTap": {
        "action": "screen_transition",
        "targetScreenId": "scr-settings-home",
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_right",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-3",
      "name": "sound_screen_title",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 52,
      "y": 16,
      "width": 300,
      "height": 26,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Sound & Vibration",
        "fontSize": 18,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "600",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-4",
      "name": "sound_mode_label",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 16,
      "y": 70,
      "width": 300,
      "height": 18,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "text": "SOUND MODE",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "700",
        "color": "#606880",
        "align": "left",
        "letterSpacing": 2
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-5",
      "name": "sound_mode_ring",
      "type": "button",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 16,
      "y": 94,
      "width": 118,
      "height": 60,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "label": "🔔 Ring",
        "fillGradient": [
          "#6A1B9A",
          "#7B1FA2"
        ],
        "labelColor": "#FFFFFF",
        "borderRadius": 14,
        "fontSize": 12,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "600"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-6",
      "name": "sound_mode_vibrate",
      "type": "button",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 146,
      "y": 94,
      "width": 118,
      "height": 60,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "label": "📳 Vibrate",
        "bgColor": "rgba(255,255,255,0.06)",
        "labelColor": "#B0B8C8",
        "borderRadius": 14,
        "fontSize": 12,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-7",
      "name": "sound_mode_silent",
      "type": "button",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 276,
      "y": 94,
      "width": 118,
      "height": 60,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "label": "🔇 Silent",
        "bgColor": "rgba(255,255,255,0.06)",
        "labelColor": "#B0B8C8",
        "borderRadius": 14,
        "fontSize": 12,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-8",
      "name": "sound_volume_label",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 16,
      "y": 172,
      "width": 300,
      "height": 18,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "text": "VOLUME",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "700",
        "color": "#606880",
        "align": "left",
        "letterSpacing": 2
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-9",
      "name": "sound_ring_icon",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 16,
      "y": 200,
      "width": 24,
      "height": 24,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "text": "🔔",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#CE93D8"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-10",
      "name": "sound_ring_label",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 46,
      "y": 202,
      "width": 80,
      "height": 18,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Ringtone",
        "fontSize": 12,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-11",
      "name": "sound_ring_slider",
      "type": "slider",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 130,
      "y": 202,
      "width": 264,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "value": 70,
        "min": 0,
        "max": 100,
        "activeColor": "#AB47BC",
        "trackColor": "rgba(255,255,255,0.08)",
        "knobColor": "#FFFFFF",
        "trackHeight": 5,
        "knobSize": 14
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-12",
      "name": "sound_notif_icon",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 16,
      "y": 238,
      "width": 24,
      "height": 24,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "text": "🔔",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#90CAF9"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-13",
      "name": "sound_notif_label",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 46,
      "y": 240,
      "width": 80,
      "height": 18,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Notif.",
        "fontSize": 12,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-14",
      "name": "sound_notif_slider",
      "type": "slider",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 130,
      "y": 240,
      "width": 264,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "value": 50,
        "min": 0,
        "max": 100,
        "activeColor": "#64B5F6",
        "trackColor": "rgba(255,255,255,0.08)",
        "knobColor": "#FFFFFF",
        "trackHeight": 5,
        "knobSize": 14
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-15",
      "name": "sound_alarm_icon",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 16,
      "y": 276,
      "width": 24,
      "height": 24,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "text": "⏰",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFCC80"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-16",
      "name": "sound_alarm_label",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 46,
      "y": 278,
      "width": 80,
      "height": 18,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Alarm",
        "fontSize": 12,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-17",
      "name": "sound_alarm_slider",
      "type": "slider",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 130,
      "y": 278,
      "width": 264,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "value": 90,
        "min": 0,
        "max": 100,
        "activeColor": "#FFA726",
        "trackColor": "rgba(255,255,255,0.08)",
        "knobColor": "#FFFFFF",
        "trackHeight": 5,
        "knobSize": 14
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-18",
      "name": "sound_vib_label",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 16,
      "y": 316,
      "width": 300,
      "height": 18,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "text": "VIBRATION",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "700",
        "color": "#606880",
        "align": "left",
        "letterSpacing": 2
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-19",
      "name": "sound_vib_calls_bg",
      "type": "rect",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 0,
      "y": 338,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-20",
      "name": "sound_vib_calls_icon",
      "type": "rect",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 16,
      "y": 349,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(156,39,176,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-21",
      "name": "sound_vib_calls_ico_label",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 16,
      "y": 354,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "📞",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-22",
      "name": "sound_vib_calls_label",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 58,
      "y": 348,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Vibrate for Calls",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-23",
      "name": "sound_vib_calls_sublabel",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 58,
      "y": 366,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Haptic feedback on incoming calls",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-24",
      "name": "sound_vib_calls_switch",
      "type": "switch",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 358,
      "y": 352,
      "width": 44,
      "height": 24,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "checked": true,
        "activeColor": "#2196F3",
        "knobColor": "#FFFFFF",
        "trackColor": "rgba(255,255,255,0.1)"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-25",
      "name": "sound_vib_calls_divider",
      "type": "rect",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 58,
      "y": 389,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-26",
      "name": "sound_vib_notifs_bg",
      "type": "rect",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 0,
      "y": 390,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-27",
      "name": "sound_vib_notifs_icon",
      "type": "rect",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 16,
      "y": 401,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(156,39,176,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-28",
      "name": "sound_vib_notifs_ico_label",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 16,
      "y": 406,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "🔔",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-29",
      "name": "sound_vib_notifs_label",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 58,
      "y": 400,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Vibrate for Alerts",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-30",
      "name": "sound_vib_notifs_sublabel",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 58,
      "y": 418,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Haptic on notifications",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-31",
      "name": "sound_vib_notifs_switch",
      "type": "switch",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 358,
      "y": 404,
      "width": 44,
      "height": 24,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "checked": true,
        "activeColor": "#2196F3",
        "knobColor": "#FFFFFF",
        "trackColor": "rgba(255,255,255,0.1)"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-32",
      "name": "sound_vib_notifs_divider",
      "type": "rect",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 58,
      "y": 441,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-33",
      "name": "sound_vib_touch_bg",
      "type": "rect",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 0,
      "y": 442,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-34",
      "name": "sound_vib_touch_icon",
      "type": "rect",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 16,
      "y": 453,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(156,39,176,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-35",
      "name": "sound_vib_touch_ico_label",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 16,
      "y": 458,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "✍️",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-36",
      "name": "sound_vib_touch_label",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 58,
      "y": 452,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Touch Feedback",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-37",
      "name": "sound_vib_touch_sublabel",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 58,
      "y": 470,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Light vibration on taps",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-38",
      "name": "sound_vib_touch_switch",
      "type": "switch",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 358,
      "y": 456,
      "width": 44,
      "height": 24,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "checked": false,
        "activeColor": "rgba(255,255,255,0.2)",
        "knobColor": "#FFFFFF",
        "trackColor": "rgba(255,255,255,0.1)"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-39",
      "name": "sound_vib_touch_divider",
      "type": "rect",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 58,
      "y": 493,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-40",
      "name": "sound_pattern_label",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 16,
      "y": 510,
      "width": 300,
      "height": 18,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "text": "VIBRATION PATTERN",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "700",
        "color": "#606880",
        "align": "left",
        "letterSpacing": 2
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-41",
      "name": "sound_vib_pattern_bg",
      "type": "rect",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 0,
      "y": 532,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-42",
      "name": "sound_vib_pattern_icon",
      "type": "rect",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 16,
      "y": 543,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(156,39,176,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-43",
      "name": "sound_vib_pattern_ico_label",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 16,
      "y": 548,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "📳",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-44",
      "name": "sound_vib_pattern_label",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 58,
      "y": 542,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Vibration Pattern",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-45",
      "name": "sound_vib_pattern_sublabel",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 58,
      "y": 560,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Standard • Heartbeat • Buzz",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-46",
      "name": "sound_vib_pattern_arrow",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 370,
      "y": 548,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-47",
      "name": "sound_vib_pattern_divider",
      "type": "rect",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 58,
      "y": 583,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-48",
      "name": "sound_dnd_label",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 16,
      "y": 598,
      "width": 300,
      "height": 18,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "text": "DO NOT DISTURB",
        "fontSize": 10,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "700",
        "color": "#606880",
        "align": "left",
        "letterSpacing": 2
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-49",
      "name": "sound_dnd_toggle_bg",
      "type": "rect",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 0,
      "y": 620,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-50",
      "name": "sound_dnd_toggle_icon",
      "type": "rect",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 16,
      "y": 631,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(96,125,139,0.20)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-51",
      "name": "sound_dnd_toggle_ico_label",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 16,
      "y": 636,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "🌙",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-52",
      "name": "sound_dnd_toggle_label",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 58,
      "y": 630,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Do Not Disturb",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-53",
      "name": "sound_dnd_toggle_sublabel",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 58,
      "y": 648,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Silence all alerts • Off",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-54",
      "name": "sound_dnd_toggle_switch",
      "type": "switch",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 358,
      "y": 634,
      "width": 44,
      "height": 24,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "checked": false,
        "activeColor": "rgba(255,255,255,0.2)",
        "knobColor": "#FFFFFF",
        "trackColor": "rgba(255,255,255,0.1)"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-55",
      "name": "sound_dnd_toggle_divider",
      "type": "rect",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 58,
      "y": 671,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-56",
      "name": "sound_dnd_schedule_bg",
      "type": "rect",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 0,
      "y": 672,
      "width": 410,
      "height": 52,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255, 255, 255, 0.05)",
        "borderColor": "rgba(255, 255, 255, 0.07)",
        "borderSize": 1,
        "borderRadius": 0,
        "opacity": 1
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-57",
      "name": "sound_dnd_schedule_icon",
      "type": "rect",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 16,
      "y": 683,
      "width": 30,
      "height": 30,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(96,125,139,0.15)",
        "borderRadius": 8,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-58",
      "name": "sound_dnd_schedule_ico_label",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 16,
      "y": 688,
      "width": 30,
      "height": 20,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "🗓️",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "align": "center",
        "color": "#FFFFFF"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-59",
      "name": "sound_dnd_schedule_label",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 58,
      "y": 682,
      "width": 240,
      "height": 18,
      "zIndex": 3,
      "visible": true,
      "locked": false,
      "props": {
        "text": "DND Schedule",
        "fontSize": 14,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "500",
        "color": "#FFFFFF",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-60",
      "name": "sound_dnd_schedule_sublabel",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 58,
      "y": 700,
      "width": 240,
      "height": 14,
      "zIndex": 4,
      "visible": true,
      "locked": false,
      "props": {
        "text": "Weekdays 11PM – 7AM",
        "fontSize": 11,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "400",
        "color": "#606880",
        "align": "left"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-61",
      "name": "sound_dnd_schedule_arrow",
      "type": "text",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 370,
      "y": 688,
      "width": 20,
      "height": 20,
      "zIndex": 5,
      "visible": true,
      "locked": false,
      "props": {
        "text": "›",
        "fontSize": 20,
        "fontFamily": "Inter, sans-serif",
        "fontStyle": "300",
        "color": "#606880",
        "align": "center"
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    },
    {
      "id": "w-scr-settings-sound-62",
      "name": "sound_dnd_schedule_divider",
      "type": "rect",
      "pageId": "page-sound",
      "screenId": "scr-settings-sound",
      "x": 58,
      "y": 723,
      "width": 340,
      "height": 1,
      "zIndex": 6,
      "visible": true,
      "locked": false,
      "props": {
        "bgColor": "rgba(255,255,255,0.06)",
        "borderRadius": 0,
        "borderSize": 0
      },
      "onTap": {
        "action": "none",
        "targetScreenId": null,
        "targetPageIndex": null,
        "overlayScreenId": null,
        "customEventName": null,
        "animation": "slide_left",
        "duration": 300
      }
    }
  ]
},
  edges: [
  {
    "id": "edge-home-to-scr-settings-wifi",
    "source": "scr-settings-home",
    "target": "scr-settings-wifi",
    "sourceScreenId": "scr-settings-home",
    "targetScreenId": "scr-settings-wifi",
    "trigger": "button_press",
    "animation": "slide_left",
    "duration": 300,
    "label": "Wi-Fi Settings -> slide_left",
    "type": "transitionEdge",
    "animated": true,
    "style": {
      "stroke": "#2196F3"
    }
  },
  {
    "id": "edge-scr-settings-wifi-to-home",
    "source": "scr-settings-wifi",
    "target": "scr-settings-home",
    "sourceScreenId": "scr-settings-wifi",
    "targetScreenId": "scr-settings-home",
    "trigger": "button_press",
    "animation": "slide_right",
    "duration": 300,
    "label": "[Back] -> slide_right",
    "type": "transitionEdge",
    "animated": true
  },
  {
    "id": "edge-home-to-scr-settings-bt",
    "source": "scr-settings-home",
    "target": "scr-settings-bt",
    "sourceScreenId": "scr-settings-home",
    "targetScreenId": "scr-settings-bt",
    "trigger": "button_press",
    "animation": "slide_left",
    "duration": 300,
    "label": "Bluetooth Settings -> slide_left",
    "type": "transitionEdge",
    "animated": true,
    "style": {
      "stroke": "#2196F3"
    }
  },
  {
    "id": "edge-scr-settings-bt-to-home",
    "source": "scr-settings-bt",
    "target": "scr-settings-home",
    "sourceScreenId": "scr-settings-bt",
    "targetScreenId": "scr-settings-home",
    "trigger": "button_press",
    "animation": "slide_right",
    "duration": 300,
    "label": "[Back] -> slide_right",
    "type": "transitionEdge",
    "animated": true
  },
  {
    "id": "edge-home-to-scr-settings-battery",
    "source": "scr-settings-home",
    "target": "scr-settings-battery",
    "sourceScreenId": "scr-settings-home",
    "targetScreenId": "scr-settings-battery",
    "trigger": "button_press",
    "animation": "slide_left",
    "duration": 300,
    "label": "Battery & Power -> slide_left",
    "type": "transitionEdge",
    "animated": true,
    "style": {
      "stroke": "#2196F3"
    }
  },
  {
    "id": "edge-scr-settings-battery-to-home",
    "source": "scr-settings-battery",
    "target": "scr-settings-home",
    "sourceScreenId": "scr-settings-battery",
    "targetScreenId": "scr-settings-home",
    "trigger": "button_press",
    "animation": "slide_right",
    "duration": 300,
    "label": "[Back] -> slide_right",
    "type": "transitionEdge",
    "animated": true
  },
  {
    "id": "edge-home-to-scr-settings-about",
    "source": "scr-settings-home",
    "target": "scr-settings-about",
    "sourceScreenId": "scr-settings-home",
    "targetScreenId": "scr-settings-about",
    "trigger": "button_press",
    "animation": "slide_left",
    "duration": 300,
    "label": "About Device -> slide_left",
    "type": "transitionEdge",
    "animated": true,
    "style": {
      "stroke": "#2196F3"
    }
  },
  {
    "id": "edge-scr-settings-about-to-home",
    "source": "scr-settings-about",
    "target": "scr-settings-home",
    "sourceScreenId": "scr-settings-about",
    "targetScreenId": "scr-settings-home",
    "trigger": "button_press",
    "animation": "slide_right",
    "duration": 300,
    "label": "[Back] -> slide_right",
    "type": "transitionEdge",
    "animated": true
  },
  {
    "id": "edge-home-to-scr-settings-theme",
    "source": "scr-settings-home",
    "target": "scr-settings-theme",
    "sourceScreenId": "scr-settings-home",
    "targetScreenId": "scr-settings-theme",
    "trigger": "button_press",
    "animation": "slide_left",
    "duration": 300,
    "label": "Theme & Display -> slide_left",
    "type": "transitionEdge",
    "animated": true,
    "style": {
      "stroke": "#2196F3"
    }
  },
  {
    "id": "edge-scr-settings-theme-to-home",
    "source": "scr-settings-theme",
    "target": "scr-settings-home",
    "sourceScreenId": "scr-settings-theme",
    "targetScreenId": "scr-settings-home",
    "trigger": "button_press",
    "animation": "slide_right",
    "duration": 300,
    "label": "[Back] -> slide_right",
    "type": "transitionEdge",
    "animated": true
  },
  {
    "id": "edge-home-to-scr-settings-wallpaper",
    "source": "scr-settings-home",
    "target": "scr-settings-wallpaper",
    "sourceScreenId": "scr-settings-home",
    "targetScreenId": "scr-settings-wallpaper",
    "trigger": "button_press",
    "animation": "slide_left",
    "duration": 300,
    "label": "Wallpaper -> slide_left",
    "type": "transitionEdge",
    "animated": true,
    "style": {
      "stroke": "#2196F3"
    }
  },
  {
    "id": "edge-scr-settings-wallpaper-to-home",
    "source": "scr-settings-wallpaper",
    "target": "scr-settings-home",
    "sourceScreenId": "scr-settings-wallpaper",
    "targetScreenId": "scr-settings-home",
    "trigger": "button_press",
    "animation": "slide_right",
    "duration": 300,
    "label": "[Back] -> slide_right",
    "type": "transitionEdge",
    "animated": true
  },
  {
    "id": "edge-home-to-scr-settings-sound",
    "source": "scr-settings-home",
    "target": "scr-settings-sound",
    "sourceScreenId": "scr-settings-home",
    "targetScreenId": "scr-settings-sound",
    "trigger": "button_press",
    "animation": "slide_left",
    "duration": 300,
    "label": "Sound & Vibration -> slide_left",
    "type": "transitionEdge",
    "animated": true,
    "style": {
      "stroke": "#2196F3"
    }
  },
  {
    "id": "edge-scr-settings-sound-to-home",
    "source": "scr-settings-sound",
    "target": "scr-settings-home",
    "sourceScreenId": "scr-settings-sound",
    "targetScreenId": "scr-settings-home",
    "trigger": "button_press",
    "animation": "slide_right",
    "duration": 300,
    "label": "[Back] -> slide_right",
    "type": "transitionEdge",
    "animated": true
  }
]
};

import { PREMIUM_SMARTWATCH_OS_TEMPLATE, createPremiumSmartwatchTemplate } from './premiumWidgetBundle.js';
export { PREMIUM_SMARTWATCH_OS_TEMPLATE };

import {
  TACTILE_NEUMORPHIC_OS_TEMPLATE,
  OLED_MINIMALIST_SPORT_OS_TEMPLATE,
  CYBER_MODULAR_PRO_OS_TEMPLATE
} from './styleBundlesTemplates.js';
export {
  TACTILE_NEUMORPHIC_OS_TEMPLATE,
  OLED_MINIMALIST_SPORT_OS_TEMPLATE,
  CYBER_MODULAR_PRO_OS_TEMPLATE
};

import { VOLTA_ATHLETIC_OS_TEMPLATE } from './voltaWidgetBundle.js';
import { NOTHING_CMF_OS_TEMPLATE } from './nothingWidgetBundle.js';
import { CMF_CREATIVE_OS_TEMPLATE } from './cmfCreativeBundle.js';
import { CMF_WATCH_PRO_OS_TEMPLATE } from './cmfWatchProBundle.js';
export { CMF_WATCH_PRO_OS_TEMPLATE };

export const SMARTWATCH_TEMPLATES = [
  CMF_WATCH_PRO_OS_TEMPLATE,
  CMF_CREATIVE_OS_TEMPLATE,
  NOTHING_CMF_OS_TEMPLATE,
  VOLTA_ATHLETIC_OS_TEMPLATE,
  TACTILE_NEUMORPHIC_OS_TEMPLATE,
  OLED_MINIMALIST_SPORT_OS_TEMPLATE,
  CYBER_MODULAR_PRO_OS_TEMPLATE,
  ULTRA_SMARTWATCH_SAFE_TEMPLATE,
  ULTRA_SMARTWATCH_TEMPLATE,
  SETTINGS_APP_TEMPLATE,
  PREMIUM_SMARTWATCH_OS_TEMPLATE,
  createPremiumSmartwatchTemplate('vibrant'),
  {
    id: 'tpl-round',
    name: 'Round Smartwatch',
    targetId: 'round-watch-240',
    description: '240x240 circle face with arc-based metrics & digital clock',
    accent: '#8b5cf6',
    screenName: 'Main Screen',
    initialWidgets: [
      { id: 'w-clock-1', name: 'clock_1', type: 'clock', pageId: 'page-1', x: 20, y: 84, width: 200, height: 60, zIndex: 0, visible: true,
        props: { fontSize: 42, color: '#22d3ee', showSeconds: false, format12h: false } },
      { id: 'w-arc-1', name: 'arc_1', type: 'arc', pageId: 'page-1', x: 20, y: 20, width: 200, height: 200, zIndex: 1, visible: true,
        props: { value: 75, min: 0, max: 100, color: '#8b5cf6', bgOpacity: 0.2, strokeWidth: 10 } },
      { id: 'w-date-1', name: 'date_1', type: 'date', pageId: 'page-1', x: 20, y: 154, width: 200, height: 20, zIndex: 2, visible: true,
        props: { text: 'MON 22 JUL', fontSize: 12, color: '#94a3b8' } }
    ]
  },
  {
    id: 'tpl-square',
    name: 'Square Smartwatch',
    targetId: 'square-watch-240',
    description: '240x280 rect face with vertical widget stack & battery bar',
    accent: '#06b6d4',
    screenName: 'Main Screen',
    initialWidgets: [
      { id: 'w-clock-2', name: 'clock_1', type: 'clock', pageId: 'page-1', x: 10, y: 50, width: 220, height: 70, zIndex: 0, visible: true,
        props: { fontSize: 48, color: '#06b6d4', showSeconds: true, format12h: false } },
      { id: 'w-date-2', name: 'date_1', type: 'date', pageId: 'page-1', x: 10, y: 124, width: 220, height: 24, zIndex: 1, visible: true,
        props: { text: 'Mon, 22 July', fontSize: 14, color: '#94a3b8' } },
      { id: 'w-bar-1', name: 'bar_1', type: 'bar', pageId: 'page-1', x: 20, y: 190, width: 200, height: 12, zIndex: 2, visible: true,
        props: { value: 85, min: 0, max: 100, color: '#10b981' } }
    ]
  }
];
