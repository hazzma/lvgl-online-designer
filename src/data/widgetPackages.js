// ── WATCHFORGE MODULAR PACKAGE WIDGETS (WIDGET BUNDLES) ──────────────────────
// Pre-configured, production-quality, responsive multi-widget UI components.
// Users can insert any package directly into ANY screen or page with 1-click.
// Every widget remains 100% independent and fully editable!

import {
  ICON_HEART,
  ICON_STEPS,
  ICON_FIRE,
  ICON_SPO2,
  ICON_WORKOUT,
  ICON_PLAY,
  ICON_PREV,
  ICON_NEXT,
  ICON_VOLUME,
  ICON_WIFI,
  ICON_BLUETOOTH,
  ICON_BLE,
  ICON_TORCH,
  ICON_DND,
  ICON_ROTATE,
  ICON_CAMERA,
  ICON_MAPS,
  ICON_CALCULATOR,
  ICON_MESSAGES,
  ICON_CLOCK,
  ICON_SETTINGS
} from './iconLibrary.js';

// Design tokens
const T = {
  bg: '#05070f',
  card: 'rgba(15, 23, 42, 0.65)',
  cardSolid: '#0c101c',
  glassBorder: 'rgba(255, 255, 255, 0.10)',
  cyan: '#06b6d4',
  pink: '#ec4899',
  green: '#10b981',
  amber: '#f59e0b',
  blue: '#3b82f6',
  purple: '#8b5cf6',
  indigo: '#818cf8',
  red: '#ef4444',
  sky: '#38bdf8',
  rose: '#f43f5e',
  text: '#ffffff',
  textDim: '#94a3b8',
  textMute: '#64748b',
  textFaint: '#475569',
  font: 'Inter, sans-serif',
};

export const PACKAGE_CATEGORIES = [
  { id: 'all', name: 'All Packages', icon: '✦' },
  { id: 'cmf', name: 'CMF Creative (Card-less)', icon: '🟠' },
  { id: 'nothing', name: 'Nothing / CMF Dot Matrix', icon: '🔴' },
  { id: 'volta', name: 'Volta V1 Athletic (Orange)', icon: '⚡' },
  { id: 'style1-tactile', name: 'Neumorphic Soft (Style 1)', icon: '🟠' },
  { id: 'style2-oled', name: 'OLED Sport Minimal (Style 2)', icon: '⚡' },
  { id: 'style3-cyber', name: 'Cyber Modular Pro (Style 3)', icon: '🟢' },
  { id: 'premium', name: 'Premium Bundle (v2)', icon: '👑' },
  { id: 'media', name: 'Media & Audio', icon: '🎵' },
  { id: 'fitness', name: 'Fitness & Sports', icon: '🏃' },
  { id: 'health', name: 'Health & Biometrics', icon: '❤️' },
  { id: 'system', name: 'System & Controls', icon: '🎛️' },
  { id: 'utility', name: 'Tools & Utilities', icon: '🧮' },
  { id: 'watchface', name: 'Watchface Elements', icon: '🕒' },
  { id: 'settings', name: 'Settings & System UI', icon: '⚙️' },
];

export const WIDGET_PACKAGES = [
  // ═══════════════════════════════════════════════════════════════════════════
  // 1. MUSIC PLAYER CONTROLLER
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'pkg-music-player',
    name: 'Music Player Controller',
    category: 'media',
    icon: '🎵',
    badge: 'Media Controller',
    accentColor: T.purple,
    description: 'Complete now-playing controller with album art, track details, scrubber progress bar, and playback buttons.',
    width: 330,
    height: 244,
    widgets: [
      {
        subId: 'bg-card',
        name: 'music_card_bg',
        type: 'rect',
        x: 0,
        y: 0,
        width: 330,
        height: 244,
        zIndex: 0,
        props: {
          bgColor: '#0c101c',
          borderColor: 'rgba(139, 92, 246, 0.3)',
          borderSize: 1,
          borderRadius: 22,
          opacity: 0.95,
          shadowBlur: 0,
          shadowOpacity: 0
        }
      },
      {
        subId: 'album-art',
        name: 'album_art',
        type: 'rect',
        x: 20,
        y: 18,
        width: 68,
        height: 68,
        zIndex: 1,
        props: {
          bgColor: '#1e1b4b',
          borderRadius: 16,
          borderColor: 'rgba(139, 92, 246, 0.4)',
          borderSize: 1,
          fillGradient: ['#4338ca', '#1e1b4b']
        }
      },
      {
        subId: 'song-title',
        name: 'music_title',
        type: 'text',
        x: 100,
        y: 22,
        width: 210,
        height: 24,
        zIndex: 2,
        props: {
          text: 'Midnight City',
          color: T.text,
          fontSize: 15,
          fontFamily: T.font,
          fontStyle: '600',
          align: 'left'
        }
      },
      {
        subId: 'artist-name',
        name: 'music_artist',
        type: 'text',
        x: 100,
        y: 48,
        width: 210,
        height: 20,
        zIndex: 3,
        props: {
          text: "M83 - Hurry Up, We're Dreaming",
          color: T.purple,
          fontSize: 11,
          fontFamily: T.font,
          fontStyle: '400',
          align: 'left'
        }
      },
      {
        subId: 'progress-bar',
        name: 'music_progress',
        type: 'slider',
        x: 20,
        y: 102,
        width: 290,
        height: 18,
        zIndex: 4,
        props: {
          value: 42,
          min: 0,
          max: 100,
          activeColor: T.purple,
          trackColor: 'rgba(255,255,255,0.08)',
          knobColor: T.text,
          trackHeight: 6,
          knobSize: 10,
          fillGradient: ['#8b5cf6', '#7c3aed']
        }
      },
      {
        subId: 'time-cur',
        name: 'music_time_cur',
        type: 'text',
        x: 20,
        y: 124,
        width: 60,
        height: 16,
        zIndex: 5,
        props: {
          text: '1:48',
          color: T.textFaint,
          fontSize: 10,
          fontFamily: T.font,
          align: 'left'
        }
      },
      {
        subId: 'time-end',
        name: 'music_time_end',
        type: 'text',
        x: 250,
        y: 124,
        width: 60,
        height: 16,
        zIndex: 6,
        props: {
          text: '4:04',
          color: T.textFaint,
          fontSize: 10,
          fontFamily: T.font,
          align: 'right'
        }
      },
      {
        subId: 'btn-prev',
        name: 'btn_music_prev',
        type: 'button',
        x: 40,
        y: 154,
        width: 50,
        height: 50,
        zIndex: 7,
        props: {
          label: '[PREV]',
          bgColor: 'rgba(255,255,255,0.08)',
          labelColor: T.text,
          borderRadius: 25,
          fontSize: 10,
          fontFamily: T.font,
          fontStyle: '600'
        }
      },
      {
        subId: 'btn-play',
        name: 'btn_music_play',
        type: 'button',
        x: 134,
        y: 148,
        width: 62,
        height: 62,
        zIndex: 8,
        props: {
          label: '[PLAY]',
          fillGradient: ['#7c3aed', '#6d28d9'],
          labelColor: T.text,
          borderRadius: 31,
          fontSize: 11,
          fontFamily: T.font,
          fontStyle: '600'
        }
      },
      {
        subId: 'btn-next',
        name: 'btn_music_next',
        type: 'button',
        x: 240,
        y: 154,
        width: 50,
        height: 50,
        zIndex: 9,
        props: {
          label: '[NEXT]',
          bgColor: 'rgba(255,255,255,0.08)',
          labelColor: T.text,
          borderRadius: 25,
          fontSize: 10,
          fontFamily: T.font,
          fontStyle: '600'
        }
      }
    ]
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. FITNESS & ACTIVITY DASHBOARD
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'pkg-fitness-rings',
    name: 'Fitness & Activity Dashboard',
    category: 'fitness',
    icon: '🏃',
    badge: '3-Ring Fitness',
    accentColor: T.green,
    description: 'Triple concentric activity rings (Calories, Exercise, Stand) paired with 3 glass metric cards and workout CTA.',
    width: 330,
    height: 380,
    widgets: [
      {
        subId: 'act-title',
        name: 'activity_heading',
        type: 'text',
        x: 10,
        y: 0,
        width: 310,
        height: 24,
        zIndex: 0,
        props: {
          text: 'ACTIVITY RINGS',
          color: T.green,
          fontSize: 12,
          fontFamily: T.font,
          letterSpacing: 3,
          fontStyle: '600'
        }
      },
      {
        subId: 'act-rings',
        name: 'activity_triple_rings',
        type: 'activity_rings',
        x: 65,
        y: 30,
        width: 200,
        height: 200,
        zIndex: 1,
        props: {
          startAngle: 135,
          endAngle: 45,
          ringGap: 3,
          ring1Enabled: true,
          ring1Value: 84,
          ring1Max: 100,
          ring1Thickness: 10,
          ring1Color: '#10b981',
          ring1BgColor: '#132e22',
          ring2Enabled: true,
          ring2Value: 68,
          ring2Max: 100,
          ring2Thickness: 8,
          ring2Color: '#f59e0b',
          ring2BgColor: '#2e230e',
          ring3Enabled: true,
          ring3Value: 75,
          ring3Max: 100,
          ring3Thickness: 8,
          ring3Color: '#06b6d4',
          ring3BgColor: '#0d2733',
          showCenterText: true,
          centerColor: '#ffffff',
          centerMode: 'ring1'
        }
      },
      {
        subId: 'card-cal',
        name: 'card_calories',
        type: 'button',
        x: 0,
        y: 240,
        width: 102,
        height: 76,
        zIndex: 2,
        props: {
          label: '540 kcal\nActive',
          bgColor: '#0c1e2e',
          labelColor: T.green,
          borderRadius: 18,
          fontSize: 12,
          fontFamily: T.font,
          fontStyle: '500',
          borderColor: 'rgba(16, 185, 129, 0.3)',
          borderSize: 1
        }
      },
      {
        subId: 'card-ex',
        name: 'card_exercise',
        type: 'button',
        x: 114,
        y: 240,
        width: 102,
        height: 76,
        zIndex: 3,
        props: {
          label: '42 min\nExercise',
          bgColor: '#1e1a0c',
          labelColor: T.amber,
          borderRadius: 18,
          fontSize: 12,
          fontFamily: T.font,
          fontStyle: '500',
          borderColor: 'rgba(245, 158, 11, 0.3)',
          borderSize: 1
        }
      },
      {
        subId: 'card-stand',
        name: 'card_stand',
        type: 'button',
        x: 228,
        y: 240,
        width: 102,
        height: 76,
        zIndex: 4,
        props: {
          label: '9 / 12 h\nStand',
          bgColor: '#0c1a2e',
          labelColor: T.cyan,
          borderRadius: 18,
          fontSize: 12,
          fontFamily: T.font,
          fontStyle: '500',
          borderColor: 'rgba(6, 182, 212, 0.3)',
          borderSize: 1
        }
      },
      {
        subId: 'btn-workout',
        name: 'btn_start_workout',
        type: 'button',
        x: 15,
        y: 326,
        width: 300,
        height: 48,
        zIndex: 5,
        props: {
          label: 'Start Workout',
          fillGradient: ['#059669', '#047857'],
          labelColor: T.text,
          borderRadius: 24,
          fontSize: 14,
          fontFamily: T.font,
          fontStyle: '600'
        }
      }
    ]
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. HEALTH & BIOMETRICS HUD
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'pkg-health-biometrics',
    name: 'Health & Biometrics HUD',
    category: 'health',
    icon: '❤️',
    badge: 'Biometrics',
    accentColor: T.rose,
    description: 'Comprehensive health monitoring module featuring Heart Rate BPM hero card, Blood Oxygen SpO2 card, and Stress level indicator.',
    width: 330,
    height: 340,
    widgets: [
      {
        subId: 'card-hr-bg',
        name: 'card_hr_bg',
        type: 'rect',
        x: 0,
        y: 0,
        width: 330,
        height: 140,
        zIndex: 0,
        props: {
          bgColor: '#160d14',
          borderColor: 'rgba(244, 63, 94, 0.3)',
          borderSize: 1,
          borderRadius: 20
        }
      },
      {
        subId: 'hr-tag',
        name: 'hr_tag',
        type: 'text',
        x: 20,
        y: 14,
        width: 200,
        height: 20,
        zIndex: 1,
        props: {
          text: 'HEART RATE',
          color: T.rose,
          fontSize: 11,
          fontFamily: T.font,
          letterSpacing: 2,
          fontStyle: '600',
          align: 'left'
        }
      },
      {
        subId: 'hr-val',
        name: 'hr_large_val',
        type: 'text',
        x: 20,
        y: 36,
        width: 120,
        height: 48,
        zIndex: 2,
        props: {
          text: '78',
          color: T.text,
          fontSize: 44,
          fontFamily: T.font,
          fontStyle: '200',
          align: 'left'
        }
      },
      {
        subId: 'hr-unit',
        name: 'hr_unit_tag',
        type: 'text',
        x: 146,
        y: 56,
        width: 60,
        height: 24,
        zIndex: 3,
        props: {
          text: 'BPM',
          color: T.rose,
          fontSize: 14,
          fontFamily: T.font,
          fontStyle: '600',
          align: 'left'
        }
      },
      {
        subId: 'hr-desc',
        name: 'hr_status_text',
        type: 'text',
        x: 20,
        y: 96,
        width: 280,
        height: 20,
        zIndex: 4,
        props: {
          text: 'Resting: 62 BPM - Normal Sinus',
          color: T.textDim,
          fontSize: 11,
          fontFamily: T.font,
          align: 'left'
        }
      },
      {
        subId: 'card-spo2',
        name: 'card_spo2_bg',
        type: 'rect',
        x: 0,
        y: 154,
        width: 156,
        height: 104,
        zIndex: 5,
        props: {
          bgColor: '#081722',
          borderColor: 'rgba(6, 182, 212, 0.3)',
          borderSize: 1,
          borderRadius: 18
        }
      },
      {
        subId: 'spo2-label',
        name: 'spo2_tag',
        type: 'text',
        x: 14,
        y: 164,
        width: 130,
        height: 18,
        zIndex: 6,
        props: {
          text: 'SpO2 BLOOD',
          color: T.cyan,
          fontSize: 10,
          fontFamily: T.font,
          letterSpacing: 1,
          fontStyle: '600',
          align: 'left'
        }
      },
      {
        subId: 'spo2-val',
        name: 'spo2_val',
        type: 'text',
        x: 14,
        y: 186,
        width: 130,
        height: 36,
        zIndex: 7,
        props: {
          text: '98%',
          color: T.text,
          fontSize: 28,
          fontFamily: T.font,
          fontStyle: '300',
          align: 'left'
        }
      },
      {
        subId: 'spo2-desc',
        name: 'spo2_status',
        type: 'text',
        x: 14,
        y: 226,
        width: 130,
        height: 18,
        zIndex: 8,
        props: {
          text: 'Optimal Level',
          color: T.green,
          fontSize: 10,
          fontFamily: T.font,
          align: 'left'
        }
      },
      {
        subId: 'card-stress',
        name: 'card_stress_bg',
        type: 'rect',
        x: 174,
        y: 154,
        width: 156,
        height: 104,
        zIndex: 9,
        props: {
          bgColor: '#1d1709',
          borderColor: 'rgba(245, 158, 11, 0.3)',
          borderSize: 1,
          borderRadius: 18
        }
      },
      {
        subId: 'stress-label',
        name: 'stress_tag',
        type: 'text',
        x: 188,
        y: 164,
        width: 130,
        height: 18,
        zIndex: 10,
        props: {
          text: 'STRESS LVL',
          color: T.amber,
          fontSize: 10,
          fontFamily: T.font,
          letterSpacing: 1,
          fontStyle: '600',
          align: 'left'
        }
      },
      {
        subId: 'stress-val',
        name: 'stress_val',
        type: 'text',
        x: 188,
        y: 186,
        width: 130,
        height: 36,
        zIndex: 11,
        props: {
          text: '28',
          color: T.text,
          fontSize: 28,
          fontFamily: T.font,
          fontStyle: '300',
          align: 'left'
        }
      },
      {
        subId: 'stress-desc',
        name: 'stress_status',
        type: 'text',
        x: 188,
        y: 226,
        width: 130,
        height: 18,
        zIndex: 12,
        props: {
          text: 'Relaxed - Low',
          color: T.green,
          fontSize: 10,
          fontFamily: T.font,
          align: 'left'
        }
      },
      {
        subId: 'card-aqi',
        name: 'card_air_quality',
        type: 'button',
        x: 0,
        y: 270,
        width: 330,
        height: 48,
        zIndex: 13,
        props: {
          label: 'Air Quality: 34 AQI - Good',
          bgColor: '#0c221a',
          labelColor: T.green,
          borderRadius: 18,
          fontSize: 12,
          fontFamily: T.font,
          fontStyle: '500',
          borderColor: 'rgba(16, 185, 129, 0.3)',
          borderSize: 1
        }
      }
    ]
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. WEATHER & FORECAST HUD
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'pkg-weather-hud',
    name: 'Weather & Forecast HUD',
    category: 'utility',
    icon: '⛅',
    badge: 'Weather & Forecast',
    accentColor: T.sky,
    description: 'Current temperature hero card, city weather status, humidity/UV breakdown, and 3-hour mini forecast cards.',
    width: 330,
    height: 250,
    widgets: [
      {
        subId: 'w-card-bg',
        name: 'weather_card_bg',
        type: 'rect',
        x: 0,
        y: 0,
        width: 330,
        height: 140,
        zIndex: 0,
        props: {
          bgColor: '#081726',
          borderColor: 'rgba(56, 189, 248, 0.3)',
          borderSize: 1,
          borderRadius: 20
        }
      },
      {
        subId: 'w-city',
        name: 'weather_city',
        type: 'text',
        x: 20,
        y: 14,
        width: 280,
        height: 22,
        zIndex: 1,
        props: {
          text: 'Jakarta - Sunny',
          color: T.sky,
          fontSize: 13,
          fontFamily: T.font,
          fontStyle: '500',
          align: 'left'
        }
      },
      {
        subId: 'w-temp',
        name: 'weather_temp',
        type: 'text',
        x: 20,
        y: 38,
        width: 140,
        height: 48,
        zIndex: 2,
        props: {
          text: '29 C',
          color: T.text,
          fontSize: 44,
          fontFamily: T.font,
          fontStyle: '200',
          align: 'left'
        }
      },
      {
        subId: 'w-details',
        name: 'weather_details',
        type: 'text',
        x: 20,
        y: 96,
        width: 280,
        height: 20,
        zIndex: 3,
        props: {
          text: 'H: 32 C  L: 24 C - UV: 6 - Humidity: 65%',
          color: T.textDim,
          fontSize: 10,
          fontFamily: T.font,
          align: 'left'
        }
      },
      {
        subId: 'f-card-1',
        name: 'forecast_morning',
        type: 'button',
        x: 0,
        y: 154,
        width: 102,
        height: 84,
        zIndex: 4,
        props: {
          label: '12:00\n29 C\nSunny',
          bgColor: '#0f172a',
          labelColor: T.sky,
          borderRadius: 16,
          fontSize: 11,
          fontFamily: T.font,
          fontStyle: '500',
          borderColor: 'rgba(56, 189, 248, 0.2)',
          borderSize: 1
        }
      },
      {
        subId: 'f-card-2',
        name: 'forecast_afternoon',
        type: 'button',
        x: 114,
        y: 154,
        width: 102,
        height: 84,
        zIndex: 5,
        props: {
          label: '15:00\n31 C\nCloudy',
          bgColor: '#0f172a',
          labelColor: T.text,
          borderRadius: 16,
          fontSize: 11,
          fontFamily: T.font,
          fontStyle: '500',
          borderColor: 'rgba(255, 255, 255, 0.1)',
          borderSize: 1
        }
      },
      {
        subId: 'f-card-3',
        name: 'forecast_evening',
        type: 'button',
        x: 228,
        y: 154,
        width: 102,
        height: 84,
        zIndex: 6,
        props: {
          label: '18:00\n27 C\nRain',
          bgColor: '#0f172a',
          labelColor: T.cyan,
          borderRadius: 16,
          fontSize: 11,
          fontFamily: T.font,
          fontStyle: '500',
          borderColor: 'rgba(6, 182, 212, 0.2)',
          borderSize: 1
        }
      }
    ]
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. CONTROL CENTER QUICK TOGGLES
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'pkg-control-center',
    name: 'Control Center Quick Toggles',
    category: 'system',
    icon: '🎛️',
    badge: 'System Toggles',
    accentColor: T.sky,
    description: 'Dual slider controls (Brightness & Sound) with a 2x3 grid of 6 quick toggles (Wi-Fi, BT, BLE, Rotate, Torch, DND).',
    width: 330,
    height: 380,
    widgets: [
      {
        subId: 'cc-title',
        name: 'cc_heading',
        type: 'text',
        x: 10,
        y: 0,
        width: 310,
        height: 22,
        zIndex: 0,
        props: {
          text: 'CONTROL CENTER',
          color: T.sky,
          fontSize: 11,
          fontFamily: T.font,
          letterSpacing: 3,
          fontStyle: '600'
        }
      },
      {
        subId: 'lbl-bright',
        name: 'lbl_bright',
        type: 'text',
        x: 10,
        y: 28,
        width: 140,
        height: 20,
        zIndex: 1,
        props: {
          text: 'Brightness',
          color: T.amber,
          fontSize: 12,
          fontFamily: T.font,
          fontStyle: '500',
          align: 'left'
        }
      },
      {
        subId: 'slider-bright',
        name: 'slider_brightness',
        type: 'slider',
        x: 10,
        y: 52,
        width: 310,
        height: 24,
        zIndex: 2,
        props: {
          value: 75,
          min: 0,
          max: 100,
          activeColor: T.amber,
          trackColor: 'rgba(255,255,255,0.08)',
          knobColor: T.text,
          trackHeight: 10,
          knobSize: 12,
          fillGradient: ['#f59e0b', '#d97706']
        }
      },
      {
        subId: 'lbl-vol',
        name: 'lbl_volume',
        type: 'text',
        x: 10,
        y: 86,
        width: 140,
        height: 20,
        zIndex: 3,
        props: {
          text: 'Sound & Volume',
          color: T.cyan,
          fontSize: 12,
          fontFamily: T.font,
          fontStyle: '500',
          align: 'left'
        }
      },
      {
        subId: 'slider-vol',
        name: 'slider_volume',
        type: 'slider',
        x: 10,
        y: 110,
        width: 310,
        height: 24,
        zIndex: 4,
        props: {
          value: 65,
          min: 0,
          max: 100,
          activeColor: T.cyan,
          trackColor: 'rgba(255,255,255,0.08)',
          knobColor: T.text,
          trackHeight: 10,
          knobSize: 12,
          fillGradient: ['#06b6d4', '#0891b2']
        }
      },
      {
        subId: 'btn-wifi',
        name: 'btn_wifi',
        type: 'button',
        x: 0,
        y: 154,
        width: 102,
        height: 80,
        zIndex: 5,
        props: {
          label: 'Wi-Fi',
          icon: ICON_WIFI,
          layout: 'vertical',
          bgColor: '#0c2236',
          labelColor: T.sky,
          borderRadius: 20,
          fontSize: 12,
          fontFamily: T.font,
          fontStyle: '500',
          borderColor: 'rgba(56, 189, 248, 0.3)',
          borderSize: 1
        }
      },
      {
        subId: 'btn-bt',
        name: 'btn_bluetooth',
        type: 'button',
        x: 114,
        y: 154,
        width: 102,
        height: 80,
        zIndex: 6,
        props: {
          label: 'Bluetooth',
          icon: ICON_BLUETOOTH,
          layout: 'vertical',
          bgColor: '#0d1e38',
          labelColor: T.blue,
          borderRadius: 20,
          fontSize: 12,
          fontFamily: T.font,
          fontStyle: '500',
          borderColor: 'rgba(59, 130, 246, 0.3)',
          borderSize: 1
        }
      },
      {
        subId: 'btn-ble',
        name: 'btn_ble',
        type: 'button',
        x: 228,
        y: 154,
        width: 102,
        height: 80,
        zIndex: 7,
        props: {
          label: 'BLE',
          icon: ICON_BLE,
          layout: 'vertical',
          bgColor: '#1b1236',
          labelColor: T.purple,
          borderRadius: 20,
          fontSize: 12,
          fontFamily: T.font,
          fontStyle: '500',
          borderColor: 'rgba(139, 92, 246, 0.3)',
          borderSize: 1
        }
      },
      {
        subId: 'btn-rotate',
        name: 'btn_rotate',
        type: 'button',
        x: 0,
        y: 248,
        width: 102,
        height: 80,
        zIndex: 8,
        props: {
          label: 'Rotate',
          icon: ICON_ROTATE,
          layout: 'vertical',
          bgColor: '#0c261e',
          labelColor: T.green,
          borderRadius: 20,
          fontSize: 12,
          fontFamily: T.font,
          fontStyle: '500',
          borderColor: 'rgba(16, 185, 129, 0.3)',
          borderSize: 1
        }
      },
      {
        subId: 'btn-torch',
        name: 'btn_torch',
        type: 'button',
        x: 114,
        y: 248,
        width: 102,
        height: 80,
        zIndex: 9,
        props: {
          label: 'Torch',
          icon: ICON_TORCH,
          layout: 'vertical',
          bgColor: '#281c0c',
          labelColor: T.amber,
          borderRadius: 20,
          fontSize: 12,
          fontFamily: T.font,
          fontStyle: '500',
          borderColor: 'rgba(245, 158, 11, 0.3)',
          borderSize: 1
        }
      },
      {
        subId: 'btn-dnd',
        name: 'btn_dnd',
        type: 'button',
        x: 228,
        y: 248,
        width: 102,
        height: 80,
        zIndex: 10,
        props: {
          label: 'DND',
          icon: ICON_DND,
          layout: 'vertical',
          bgColor: '#1e293b',
          labelColor: T.textDim,
          borderRadius: 20,
          fontSize: 12,
          fontFamily: T.font,
          fontStyle: '500',
          borderColor: 'rgba(100, 116, 139, 0.3)',
          borderSize: 1
        }
      }
    ]
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 6. CHAT & MESSAGES THREAD
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'pkg-chat-thread',
    name: 'Chat & Messages Thread',
    category: 'utility',
    icon: '💬',
    badge: 'Conversation Thread',
    accentColor: T.green,
    description: 'Two-way chat conversation module with contact header bar, incoming bubble, outgoing gradient bubble, and quick reply action buttons.',
    width: 330,
    height: 320,
    widgets: [
      {
        subId: 'header-contact',
        name: 'msg_contact_header',
        type: 'text',
        x: 10,
        y: 0,
        width: 310,
        height: 24,
        zIndex: 0,
        props: {
          text: 'ALEX WALKER - ONLINE',
          color: T.green,
          fontSize: 12,
          fontFamily: T.font,
          letterSpacing: 2,
          fontStyle: '600'
        }
      },
      {
        subId: 'bubble-in',
        name: 'msg_bubble_in',
        type: 'button',
        x: 0,
        y: 34,
        width: 260,
        height: 72,
        zIndex: 1,
        props: {
          label: 'Are you ready for the\nLVGL watch demo today?',
          bgColor: '#1e293b',
          labelColor: T.text,
          borderRadius: 18,
          fontSize: 13,
          fontFamily: T.font,
          fontStyle: '400',
          borderColor: 'rgba(255,255,255,0.08)',
          borderSize: 1
        }
      },
      {
        subId: 'bubble-out',
        name: 'msg_bubble_out',
        type: 'button',
        x: 70,
        y: 118,
        width: 260,
        height: 64,
        zIndex: 2,
        props: {
          label: 'Yes! ESP32 firmware\nis fully compiled!',
          fillGradient: ['#059669', '#047857'],
          labelColor: T.text,
          borderRadius: 18,
          fontSize: 13,
          fontFamily: T.font,
          fontStyle: '400'
        }
      },
      {
        subId: 'quick-1',
        name: 'btn_quick_ok',
        type: 'button',
        x: 0,
        y: 196,
        width: 156,
        height: 44,
        zIndex: 3,
        props: {
          label: 'Sounds Great',
          bgColor: '#0f172a',
          labelColor: T.sky,
          borderRadius: 16,
          fontSize: 12,
          fontFamily: T.font,
          fontStyle: '500',
          borderColor: 'rgba(56, 189, 248, 0.2)',
          borderSize: 1
        }
      },
      {
        subId: 'quick-2',
        name: 'btn_quick_way',
        type: 'button',
        x: 174,
        y: 196,
        width: 156,
        height: 44,
        zIndex: 4,
        props: {
          label: 'On my way!',
          bgColor: '#0f172a',
          labelColor: T.sky,
          borderRadius: 16,
          fontSize: 12,
          fontFamily: T.font,
          fontStyle: '500',
          borderColor: 'rgba(56, 189, 248, 0.2)',
          borderSize: 1
        }
      },
      {
        subId: 'quick-3',
        name: 'btn_quick_call',
        type: 'button',
        x: 10,
        y: 250,
        width: 310,
        height: 44,
        zIndex: 5,
        props: {
          label: 'Call you in 5 minutes',
          bgColor: '#0f172a',
          labelColor: T.sky,
          borderRadius: 16,
          fontSize: 12,
          fontFamily: T.font,
          fontStyle: '500',
          borderColor: 'rgba(56, 189, 248, 0.2)',
          borderSize: 1
        }
      }
    ]
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 7. CALCULATOR KEYPAD
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'pkg-calculator-pad',
    name: 'Calculator Keypad',
    category: 'utility',
    icon: '🧮',
    badge: 'Calculator Pad',
    accentColor: T.amber,
    description: 'Full numeric calculator with 16 responsive keys (+, -, *, /, =, C, 0-9) and numerical result display header.',
    width: 330,
    height: 380,
    widgets: [
      {
        subId: 'display',
        name: 'calc_display',
        type: 'button',
        x: 0,
        y: 0,
        width: 330,
        height: 56,
        zIndex: 0,
        props: {
          label: '2,000',
          bgColor: '#020617',
          labelColor: '#fde68a',
          borderRadius: 16,
          fontSize: 26,
          fontFamily: T.font,
          fontStyle: '300',
          letterSpacing: 2
        }
      },
      {
        subId: 'btn-c',
        name: 'calc_btn_c',
        type: 'button',
        x: 0,
        y: 68,
        width: 72,
        height: 52,
        zIndex: 1,
        props: { label: 'C', fillGradient: ['#ef4444', '#dc2626'], labelColor: T.text, borderRadius: 16, fontSize: 16, fontFamily: T.font, fontStyle: '600' }
      },
      {
        subId: 'btn-div',
        name: 'calc_btn_div',
        type: 'button',
        x: 86,
        y: 68,
        width: 72,
        height: 52,
        zIndex: 2,
        props: { label: '/', fillGradient: ['#d97706', '#b45309'], labelColor: T.text, borderRadius: 16, fontSize: 18, fontFamily: T.font }
      },
      {
        subId: 'btn-mul',
        name: 'calc_btn_mul',
        type: 'button',
        x: 172,
        y: 68,
        width: 72,
        height: 52,
        zIndex: 3,
        props: { label: '*', fillGradient: ['#d97706', '#b45309'], labelColor: T.text, borderRadius: 16, fontSize: 18, fontFamily: T.font }
      },
      {
        subId: 'btn-sub',
        name: 'calc_btn_sub',
        type: 'button',
        x: 258,
        y: 68,
        width: 72,
        height: 52,
        zIndex: 4,
        props: { label: '-', fillGradient: ['#d97706', '#b45309'], labelColor: T.text, borderRadius: 16, fontSize: 18, fontFamily: T.font }
      },
      {
        subId: 'btn-7',
        name: 'calc_btn_7',
        type: 'button',
        x: 0,
        y: 128,
        width: 72,
        height: 52,
        zIndex: 5,
        props: { label: '7', bgColor: '#1e293b', labelColor: T.text, borderRadius: 16, fontSize: 18, fontFamily: T.font, fontStyle: '400' }
      },
      {
        subId: 'btn-8',
        name: 'calc_btn_8',
        type: 'button',
        x: 86,
        y: 128,
        width: 72,
        height: 52,
        zIndex: 6,
        props: { label: '8', bgColor: '#1e293b', labelColor: T.text, borderRadius: 16, fontSize: 18, fontFamily: T.font, fontStyle: '400' }
      },
      {
        subId: 'btn-9',
        name: 'calc_btn_9',
        type: 'button',
        x: 172,
        y: 128,
        width: 72,
        height: 52,
        zIndex: 7,
        props: { label: '9', bgColor: '#1e293b', labelColor: T.text, borderRadius: 16, fontSize: 18, fontFamily: T.font, fontStyle: '400' }
      },
      {
        subId: 'btn-add',
        name: 'calc_btn_add',
        type: 'button',
        x: 258,
        y: 128,
        width: 72,
        height: 52,
        zIndex: 8,
        props: { label: '+', fillGradient: ['#d97706', '#b45309'], labelColor: T.text, borderRadius: 16, fontSize: 18, fontFamily: T.font }
      },
      {
        subId: 'btn-4',
        name: 'calc_btn_4',
        type: 'button',
        x: 0,
        y: 188,
        width: 72,
        height: 52,
        zIndex: 9,
        props: { label: '4', bgColor: '#1e293b', labelColor: T.text, borderRadius: 16, fontSize: 18, fontFamily: T.font, fontStyle: '400' }
      },
      {
        subId: 'btn-5',
        name: 'calc_btn_5',
        type: 'button',
        x: 86,
        y: 188,
        width: 72,
        height: 52,
        zIndex: 10,
        props: { label: '5', bgColor: '#1e293b', labelColor: T.text, borderRadius: 16, fontSize: 18, fontFamily: T.font, fontStyle: '400' }
      },
      {
        subId: 'btn-6',
        name: 'calc_btn_6',
        type: 'button',
        x: 172,
        y: 188,
        width: 72,
        height: 52,
        zIndex: 11,
        props: { label: '6', bgColor: '#1e293b', labelColor: T.text, borderRadius: 16, fontSize: 18, fontFamily: T.font, fontStyle: '400' }
      },
      {
        subId: 'btn-eq',
        name: 'calc_btn_eq',
        type: 'button',
        x: 258,
        y: 188,
        width: 72,
        height: 112,
        zIndex: 12,
        props: { label: '=', fillGradient: ['#10b981', '#059669'], labelColor: T.text, borderRadius: 16, fontSize: 22, fontFamily: T.font, fontStyle: 'bold' }
      },
      {
        subId: 'btn-1',
        name: 'calc_btn_1',
        type: 'button',
        x: 0,
        y: 248,
        width: 72,
        height: 52,
        zIndex: 13,
        props: { label: '1', bgColor: '#1e293b', labelColor: T.text, borderRadius: 16, fontSize: 18, fontFamily: T.font, fontStyle: '400' }
      },
      {
        subId: 'btn-2',
        name: 'calc_btn_2',
        type: 'button',
        x: 86,
        y: 248,
        width: 72,
        height: 52,
        zIndex: 14,
        props: { label: '2', bgColor: '#1e293b', labelColor: T.text, borderRadius: 16, fontSize: 18, fontFamily: T.font, fontStyle: '400' }
      },
      {
        subId: 'btn-3',
        name: 'calc_btn_3',
        type: 'button',
        x: 172,
        y: 248,
        width: 72,
        height: 52,
        zIndex: 15,
        props: { label: '3', bgColor: '#1e293b', labelColor: T.text, borderRadius: 16, fontSize: 18, fontFamily: T.font, fontStyle: '400' }
      },
      {
        subId: 'btn-0',
        name: 'calc_btn_0',
        type: 'button',
        x: 0,
        y: 308,
        width: 244,
        height: 50,
        zIndex: 16,
        props: { label: '0', bgColor: '#1e293b', labelColor: T.text, borderRadius: 16, fontSize: 18, fontFamily: T.font, fontStyle: '400' }
      }
    ]
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 8. ALARMS & WORLD CLOCKS
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'pkg-alarm-clock',
    name: 'Alarms & World Clocks',
    category: 'utility',
    icon: '⏰',
    badge: 'Alarm & Time',
    accentColor: T.purple,
    description: 'World time overview banner, 2 active alarm schedule cards with interactive on/off switches, and Add Alarm CTA button.',
    width: 330,
    height: 340,
    widgets: [
      {
        subId: 'card-world',
        name: 'card_world_clocks',
        type: 'button',
        x: 0,
        y: 0,
        width: 330,
        height: 72,
        zIndex: 0,
        props: {
          label: 'London 03:09\nTokyo 12:09 - NY 22:09',
          bgColor: '#0f172a',
          labelColor: '#a78bfa',
          borderRadius: 18,
          fontSize: 13,
          fontFamily: T.font,
          fontStyle: '400',
          borderColor: 'rgba(139, 92, 246, 0.25)',
          borderSize: 1
        }
      },
      {
        subId: 'card-alarm1-bg',
        name: 'alarm1_bg',
        type: 'rect',
        x: 0,
        y: 84,
        width: 330,
        height: 76,
        zIndex: 1,
        props: {
          bgColor: '#160d24',
          borderColor: 'rgba(124, 58, 237, 0.3)',
          borderSize: 1,
          borderRadius: 18
        }
      },
      {
        subId: 'alarm1-time',
        name: 'alarm1_time',
        type: 'text',
        x: 16,
        y: 92,
        width: 200,
        height: 30,
        zIndex: 2,
        props: {
          text: '07:00 AM',
          color: T.text,
          fontSize: 22,
          fontFamily: T.font,
          fontStyle: '300',
          align: 'left'
        }
      },
      {
        subId: 'alarm1-days',
        name: 'alarm1_days',
        type: 'text',
        x: 16,
        y: 126,
        width: 200,
        height: 18,
        zIndex: 3,
        props: {
          text: 'Mon Tue Wed Thu Fri',
          color: T.textDim,
          fontSize: 10,
          fontFamily: T.font,
          fontStyle: '400',
          align: 'left',
          letterSpacing: 1
        }
      },
      {
        subId: 'alarm1-sw',
        name: 'sw_alarm1',
        type: 'switch',
        x: 260,
        y: 106,
        width: 56,
        height: 30,
        zIndex: 4,
        props: {
          checked: true,
          activeColor: T.purple,
          inactiveColor: '#334155'
        }
      },
      {
        subId: 'card-alarm2-bg',
        name: 'alarm2_bg',
        type: 'rect',
        x: 0,
        y: 172,
        width: 330,
        height: 76,
        zIndex: 5,
        props: {
          bgColor: '#111827',
          borderColor: 'rgba(71, 85, 105, 0.3)',
          borderSize: 1,
          borderRadius: 18
        }
      },
      {
        subId: 'alarm2-time',
        name: 'alarm2_time',
        type: 'text',
        x: 16,
        y: 180,
        width: 200,
        height: 30,
        zIndex: 6,
        props: {
          text: '09:30 AM',
          color: T.textMute,
          fontSize: 22,
          fontFamily: T.font,
          fontStyle: '300',
          align: 'left'
        }
      },
      {
        subId: 'alarm2-days',
        name: 'alarm2_days',
        type: 'text',
        x: 16,
        y: 214,
        width: 200,
        height: 18,
        zIndex: 7,
        props: {
          text: 'Weekends only',
          color: T.textFaint,
          fontSize: 10,
          fontFamily: T.font,
          fontStyle: '400',
          align: 'left'
        }
      },
      {
        subId: 'alarm2-sw',
        name: 'sw_alarm2',
        type: 'switch',
        x: 260,
        y: 194,
        width: 56,
        height: 30,
        zIndex: 8,
        props: {
          checked: false,
          activeColor: T.purple,
          inactiveColor: '#334155'
        }
      },
      {
        subId: 'btn-add-alarm',
        name: 'btn_add_alarm',
        type: 'button',
        x: 15,
        y: 262,
        width: 300,
        height: 46,
        zIndex: 9,
        props: {
          label: '+ Add Alarm',
          fillGradient: ['#7c3aed', '#6d28d9'],
          labelColor: T.text,
          borderRadius: 23,
          fontSize: 13,
          fontFamily: T.font,
          fontStyle: '600'
        }
      }
    ]
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 9. DIGITAL HERO WATCHFACE STACK
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'pkg-hero-watchface',
    name: 'Digital Hero Watchface Stack',
    category: 'watchface',
    icon: '🕒',
    badge: 'Watchface Hero',
    accentColor: T.cyan,
    description: 'Split 110px bold digital clock digits, date banner, and 3-metric activity footer (Heart rate, Steps counter, Calories burned).',
    width: 330,
    height: 370,
    widgets: [
      {
        subId: 'clock-hour',
        name: 'clock_hour_hero',
        type: 'clock_hour',
        x: 0,
        y: 0,
        width: 330,
        height: 110,
        zIndex: 0,
        props: {
          text: '10',
          fontSize: 110,
          color: T.text,
          fontStyle: '200',
          fontFamily: T.font,
          letterSpacing: 8
        }
      },
      {
        subId: 'clock-min',
        name: 'clock_min_hero',
        type: 'clock_minute',
        x: 0,
        y: 104,
        width: 330,
        height: 110,
        zIndex: 1,
        props: {
          text: '09',
          fontSize: 110,
          color: T.cyan,
          fontStyle: '200',
          fontFamily: T.font,
          letterSpacing: 8
        }
      },
      {
        subId: 'date-banner',
        name: 'date_hero',
        type: 'date',
        x: 0,
        y: 220,
        width: 330,
        height: 24,
        zIndex: 2,
        props: {
          text: 'WED, 15 JULY',
          color: T.textDim,
          fontSize: 13,
          fontFamily: T.font,
          letterSpacing: 3,
          fontStyle: '500'
        }
      },
      {
        subId: 'metric-card-bg',
        name: 'metric_card_bg',
        type: 'rect',
        x: 0,
        y: 260,
        width: 330,
        height: 96,
        zIndex: 3,
        props: {
          bgColor: '#0c101c',
          borderColor: 'rgba(255, 255, 255, 0.1)',
          borderSize: 1,
          borderRadius: 24
        }
      },
      {
        subId: 'metric-heart-icon',
        name: 'metric_heart_icon',
        type: 'image',
        x: 24,
        y: 272,
        width: 28,
        height: 28,
        zIndex: 4,
        props: { src: ICON_HEART, opacity: 0.9 }
      },
      {
        subId: 'metric-heart-val',
        name: 'metric_heart_text',
        type: 'text',
        x: 10,
        y: 302,
        width: 56,
        height: 40,
        zIndex: 5,
        props: {
          text: '74\nBPM',
          color: T.pink,
          fontSize: 13,
          fontFamily: T.font,
          fontStyle: 'bold'
        }
      },
      {
        subId: 'metric-step-icon',
        name: 'metric_step_icon',
        type: 'image',
        x: 144,
        y: 272,
        width: 28,
        height: 28,
        zIndex: 6,
        props: { src: ICON_STEPS, opacity: 0.9 }
      },
      {
        subId: 'metric-step-val',
        name: 'metric_steps_text',
        type: 'text',
        x: 130,
        y: 302,
        width: 56,
        height: 40,
        zIndex: 7,
        props: {
          text: '8420\nSTEPS',
          color: T.green,
          fontSize: 13,
          fontFamily: T.font,
          fontStyle: 'bold'
        }
      },
      {
        subId: 'metric-cal-icon',
        name: 'metric_cal_icon',
        type: 'image',
        x: 264,
        y: 272,
        width: 28,
        height: 28,
        zIndex: 8,
        props: { src: ICON_FIRE, opacity: 0.9 }
      },
      {
        subId: 'metric-cal-val',
        name: 'metric_cal_text',
        type: 'text',
        x: 250,
        y: 302,
        width: 56,
        height: 40,
        zIndex: 9,
        props: {
          text: '412\nKCAL',
          color: T.amber,
          fontSize: 13,
          fontFamily: T.font,
          fontStyle: 'bold'
        }
      }
    ]
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 10. SMARTWATCH STATUS BAR OVERLAY
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'pkg-status-bar',
    name: 'Smartwatch Status Bar Overlay',
    category: 'system',
    icon: '🔋',
    badge: 'Status Bar',
    accentColor: T.green,
    description: 'Header status bar component with digital clock, Wi-Fi connectivity indicator, and battery pill gauge with percentage.',
    width: 310,
    height: 24,
    widgets: [
      {
        subId: 'status-clock',
        name: 'status_clock',
        type: 'status_clock',
        x: 10,
        y: 0,
        width: 66,
        height: 20,
        zIndex: 0,
        props: {
          text: '10:09',
          fontSize: 12,
          color: T.textDim,
          fontStyle: 'bold',
          fontFamily: T.font
        }
      },
      {
        subId: 'status-wifi',
        name: 'status_wifi',
        type: 'status_wifi',
        x: 226,
        y: 0,
        width: 24,
        height: 20,
        zIndex: 1,
        props: { color: T.cyan, showWifi: true }
      },
      {
        subId: 'status-battery',
        name: 'status_battery',
        type: 'status_battery',
        x: 236,
        y: 0,
        width: 66,
        height: 20,
        zIndex: 2,
        props: {
          color: T.text,
          batteryLevel: 88,
          baseColor: T.green,
          showPercentage: true,
          fontSize: 11
        }
      }
    ]
  }
];

// ═════════════════════════════════════════════════════════════════════════════
// SETTINGS & SYSTEM UI BUNDLES — Xiaomi MIUI / HyperOS inspired
// ═════════════════════════════════════════════════════════════════════════════
// Design tokens for settings UI
const S = {
  bg:          '#0A0A0F',
  card:        'rgba(255, 255, 255, 0.05)',
  cardHover:   'rgba(255, 255, 255, 0.08)',
  border:      'rgba(255, 255, 255, 0.07)',
  accent:      '#2196F3',
  accentDim:   'rgba(33, 150, 243, 0.15)',
  green:       '#4CAF50',
  orange:      '#FF9800',
  red:         '#F44336',
  text:        '#FFFFFF',
  textDim:     '#B0B8C8',
  textMute:    '#606880',
  divider:     'rgba(255,255,255,0.06)',
  font:        'Inter, sans-serif',
  rowH:        52,
};

// Helper: single settings list row (icon + label + sublabel + arrow)
const settingsRow = (subId, name, icon, label, sublabel, y, accent = null) => ([
  // Row background (flat, borderSize 0 to eliminate 410px border stroke loop)
  {
    subId: `${subId}-bg`,
    name: `${name}_bg`,
    type: 'rect',
    x: 0, y, width: 410, height: S.rowH, zIndex: 0,
    props: { bgColor: S.card, borderColor: S.border, borderSize: 0, borderRadius: 0, opacity: 1 }
  },
  // Icon bubble (crisp radius 6 for fast sub-pixel AA)
  {
    subId: `${subId}-icon`,
    name: `${name}_icon`,
    type: 'rect',
    x: 16, y: y + 11, width: 30, height: 30, zIndex: 1,
    props: { bgColor: accent || S.accentDim, borderRadius: 6, borderSize: 0 }
  },
  // Icon label
  {
    subId: `${subId}-ico-lbl`,
    name: `${name}_ico_label`,
    type: 'text',
    x: 16, y: y + 16, width: 30, height: 20, zIndex: 2,
    props: { text: icon, fontSize: 14, fontFamily: S.font, align: 'center', color: S.text }
  },
  // Main label
  {
    subId: `${subId}-lbl`,
    name: `${name}_label`,
    type: 'text',
    x: 58, y: y + 10, width: 240, height: 18, zIndex: 3,
    props: { text: label, fontSize: 14, fontFamily: S.font, fontStyle: '500', color: S.text, align: 'left' }
  },
  // Sub-label
  {
    subId: `${subId}-sub`,
    name: `${name}_sublabel`,
    type: 'text',
    x: 58, y: y + 28, width: 240, height: 14, zIndex: 4,
    props: { text: sublabel, fontSize: 11, fontFamily: S.font, fontStyle: '400', color: S.textMute, align: 'left' }
  },
  // Arrow
  {
    subId: `${subId}-arrow`,
    name: `${name}_arrow`,
    type: 'text',
    x: 370, y: y + 16, width: 20, height: 20, zIndex: 5,
    props: { text: '›', fontSize: 20, fontFamily: S.font, fontStyle: '300', color: S.textMute, align: 'center' }
  },
  // Bottom divider (flat 1px line)
  {
    subId: `${subId}-div`,
    name: `${name}_divider`,
    type: 'rect',
    x: 58, y: y + S.rowH - 1, width: 340, height: 1, zIndex: 6,
    props: { bgColor: S.divider, borderRadius: 0, borderSize: 0 }
  }
]);

// Helper: switch row (icon + label + sublabel + switch)
const switchRow = (subId, name, icon, label, sublabel, y, isOn = false, accent = null) => ([
  {
    subId: `${subId}-bg`,
    name: `${name}_bg`,
    type: 'rect',
    x: 0, y, width: 410, height: S.rowH, zIndex: 0,
    props: { bgColor: S.card, borderColor: S.border, borderSize: 0, borderRadius: 0, opacity: 1 }
  },
  {
    subId: `${subId}-icon`,
    name: `${name}_icon`,
    type: 'rect',
    x: 16, y: y + 11, width: 30, height: 30, zIndex: 1,
    props: { bgColor: accent || S.accentDim, borderRadius: 6, borderSize: 0 }
  },
  {
    subId: `${subId}-ico-lbl`,
    name: `${name}_ico_label`,
    type: 'text',
    x: 16, y: y + 16, width: 30, height: 20, zIndex: 2,
    props: { text: icon, fontSize: 14, fontFamily: S.font, align: 'center', color: S.text }
  },
  {
    subId: `${subId}-lbl`,
    name: `${name}_label`,
    type: 'text',
    x: 58, y: y + 10, width: 240, height: 18, zIndex: 3,
    props: { text: label, fontSize: 14, fontFamily: S.font, fontStyle: '500', color: S.text, align: 'left' }
  },
  {
    subId: `${subId}-sub`,
    name: `${name}_sublabel`,
    type: 'text',
    x: 58, y: y + 28, width: 240, height: 14, zIndex: 4,
    props: { text: sublabel, fontSize: 11, fontFamily: S.font, fontStyle: '400', color: S.textMute, align: 'left' }
  },
  {
    subId: `${subId}-sw`,
    name: `${name}_switch`,
    type: 'switch',
    x: 358, y: y + 14, width: 44, height: 24, zIndex: 5,
    props: { checked: isOn, activeColor: isOn ? S.accent : 'rgba(255,255,255,0.2)', knobColor: '#FFFFFF', trackColor: 'rgba(255,255,255,0.1)' }
  },
  {
    subId: `${subId}-div`,
    name: `${name}_divider`,
    type: 'rect',
    x: 58, y: y + S.rowH - 1, width: 340, height: 1, zIndex: 6,
    props: { bgColor: S.divider, borderRadius: 0, borderSize: 0 }
  }
]);

// Flatten nested arrays from helper
const flat = (arr) => arr.flat();

// ─────────────────────────────────────────────────────────────────────────────
export const SETTINGS_WIDGET_PACKAGES = [

  // ═════════════════════════════════════════════════════════════════════════
  // S1. SETTINGS HOME SCREEN — Full list like Xiaomi MIUI (scrollable 1100px)
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'pkg-settings-main',
    name: 'Settings Home Screen',
    category: 'settings',
    icon: '⚙️',
    badge: 'Full Settings List',
    accentColor: S.accent,
    description: 'Complete scrollable settings screen inspired by Xiaomi MIUI/HyperOS. Includes WiFi, BT, Battery, Display, About, Theme, Wallpaper, Sound rows.',
    width: 410,
    height: 1100,
    widgets: flat([
      // Header
      [
        {
          subId: 'set-header-bg',
          name: 'settings_header_bg',
          type: 'rect',
          x: 0, y: 0, width: 410, height: 80, zIndex: 0,
          props: { bgColor: '#0D0D14', borderRadius: 0, borderSize: 0 }
        },
        {
          subId: 'set-header-title',
          name: 'settings_title',
          type: 'text',
          x: 20, y: 30, width: 200, height: 32, zIndex: 1,
          props: { text: 'Settings', fontSize: 26, fontFamily: S.font, fontStyle: '700', color: S.text, align: 'left' }
        },
        {
          subId: 'set-search-bg',
          name: 'settings_search_bg',
          type: 'rect',
          x: 16, y: 68, width: 378, height: 40, zIndex: 2,
          props: { bgColor: 'rgba(255,255,255,0.06)', borderRadius: 20, borderColor: S.border, borderSize: 1 }
        },
        {
          subId: 'set-search-icon',
          name: 'settings_search_icon',
          type: 'text',
          x: 26, y: 74, width: 30, height: 28, zIndex: 3,
          props: { text: '🔍', fontSize: 14, fontFamily: S.font, align: 'center', color: S.textMute }
        },
        {
          subId: 'set-search-hint',
          name: 'settings_search_hint',
          type: 'text',
          x: 58, y: 76, width: 250, height: 24, zIndex: 4,
          props: { text: 'Search settings', fontSize: 13, fontFamily: S.font, fontStyle: '400', color: S.textMute, align: 'left' }
        }
      ],
      // Section label: Connectivity
      [{
        subId: 'set-sec-conn',
        name: 'settings_section_connectivity',
        type: 'text',
        x: 16, y: 120, width: 300, height: 20, zIndex: 0,
        props: { text: 'CONNECTIVITY', fontSize: 10, fontFamily: S.font, fontStyle: '700', color: S.textMute, align: 'left', letterSpacing: 2 }
      }],
      ...settingsRow('wifi', 'settings_wifi', '📡', 'Wi-Fi', 'Starlink-5G • Connected', 144, 'rgba(33,150,243,0.20)'),
      ...settingsRow('bt',   'settings_bt',   '🔵', 'Bluetooth', 'On • 2 connected devices', 196, 'rgba(76,175,80,0.20)'),
      ...settingsRow('mobi', 'settings_mobile','📦', 'Mobile Network', 'SIM 1 • LTE', 248, 'rgba(255,152,0,0.20)'),
      // Section label: Device
      [{
        subId: 'set-sec-dev',
        name: 'settings_section_device',
        type: 'text',
        x: 16, y: 312, width: 300, height: 20, zIndex: 0,
        props: { text: 'DEVICE', fontSize: 10, fontFamily: S.font, fontStyle: '700', color: S.textMute, align: 'left', letterSpacing: 2 }
      }],
      ...settingsRow('batt', 'settings_battery',  '🔋', 'Battery & Power', '88% • Ultra Saving off', 336, 'rgba(76,175,80,0.20)'),
      ...settingsRow('disp', 'settings_display',  '💡', 'Display', 'Always On • Auto-brightness', 388, 'rgba(255,193,7,0.20)'),
      ...settingsRow('sound','settings_sound',    '🔔', 'Sound & Vibration', 'Ring • Vol 70%', 440, 'rgba(156,39,176,0.20)'),
      // Section label: Personalization
      [{
        subId: 'set-sec-pers',
        name: 'settings_section_personalization',
        type: 'text',
        x: 16, y: 504, width: 300, height: 20, zIndex: 0,
        props: { text: 'PERSONALIZATION', fontSize: 10, fontFamily: S.font, fontStyle: '700', color: S.textMute, align: 'left', letterSpacing: 2 }
      }],
      ...settingsRow('theme','settings_theme',     '🎨', 'Theme & Display', 'Dark • Blue accent', 528, 'rgba(33,150,243,0.20)'),
      ...settingsRow('wallp','settings_wallpaper',  '🖼️', 'Wallpaper', 'Dynamic • Space', 580, 'rgba(233,30,99,0.20)'),
      ...settingsRow('lock', 'settings_lock',       '🔒', 'Lock Screen', 'Pattern • FaceID on', 632, 'rgba(96,125,139,0.20)'),
      // Section label: System
      [{
        subId: 'set-sec-sys',
        name: 'settings_section_system',
        type: 'text',
        x: 16, y: 696, width: 300, height: 20, zIndex: 0,
        props: { text: 'SYSTEM', fontSize: 10, fontFamily: S.font, fontStyle: '700', color: S.textMute, align: 'left', letterSpacing: 2 }
      }],
      ...settingsRow('storage','settings_storage',    '💾', 'Storage', '64 GB used of 256 GB', 720, 'rgba(121,85,72,0.20)'),
      ...settingsRow('priv',   'settings_privacy',    '🔐', 'Privacy & Security', 'App permissions', 772, 'rgba(244,67,54,0.20)'),
      ...settingsRow('acc',    'settings_access',     '♿', 'Accessibility', 'Font size, Display size', 824, 'rgba(0,188,212,0.20)'),
      ...settingsRow('about',  'settings_about',      'ℹ️', 'About Device', 'WatchForge Smartwatch OS 1.0', 876, 'rgba(96,125,139,0.20)'),
      // Footer
      [{
        subId: 'set-footer',
        name: 'settings_footer',
        type: 'text',
        x: 0, y: 960, width: 410, height: 20, zIndex: 0,
        props: { text: 'WatchForge OS 1.0  •  LVGL v8', fontSize: 10, fontFamily: S.font, fontStyle: '400', color: S.textMute, align: 'center' }
      }]
    ])
  },

  // ═════════════════════════════════════════════════════════════════════════
  // S2. TOP BAR for sub-settings screens
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'pkg-settings-topbar',
    name: 'Settings Top Bar',
    category: 'settings',
    icon: '⬅️',
    badge: 'Navigation Bar',
    accentColor: S.accent,
    description: 'Reusable top navigation bar for sub-settings screens. Back arrow + configurable title.',
    width: 410,
    height: 56,
    widgets: [
      {
        subId: 'topbar-bg',
        name: 'topbar_bg',
        type: 'rect',
        x: 0, y: 0, width: 410, height: 56, zIndex: 0,
        props: { bgColor: '#0D0D14', borderRadius: 0, borderColor: 'rgba(255,255,255,0.05)', borderSize: 1 }
      },
      {
        subId: 'topbar-back',
        name: 'topbar_back_btn',
        type: 'button',
        x: 8, y: 10, width: 36, height: 36, zIndex: 1,
        props: { label: '←', bgColor: 'rgba(255,255,255,0.08)', labelColor: S.text, borderRadius: 18, fontSize: 20, fontFamily: S.font }
      },
      {
        subId: 'topbar-title',
        name: 'topbar_screen_title',
        type: 'text',
        x: 52, y: 16, width: 306, height: 26, zIndex: 2,
        props: { text: 'Screen Title', fontSize: 18, fontFamily: S.font, fontStyle: '600', color: S.text, align: 'left' }
      }
    ]
  },

  // ═════════════════════════════════════════════════════════════════════════
  // S3. WI-FI SCREEN
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'pkg-settings-wifi',
    name: 'Wi-Fi Screen',
    category: 'settings',
    icon: '📡',
    badge: 'Network List',
    accentColor: '#2196F3',
    description: 'Wi-Fi settings screen with toggle, connected network, and a list of available networks to choose from.',
    width: 410,
    height: 680,
    widgets: flat([
      // Top bar
      [{
        subId: 'wifi-bar-bg',
        name: 'wifi_bar_bg',
        type: 'rect',
        x: 0, y: 0, width: 410, height: 56, zIndex: 0,
        props: { bgColor: '#0D0D14', borderRadius: 0, borderSize: 0 }
      },
      {
        subId: 'wifi-bar-back',
        name: 'wifi_back_btn',
        type: 'button',
        x: 8, y: 10, width: 36, height: 36, zIndex: 1,
        props: { label: '←', bgColor: 'rgba(255,255,255,0.08)', labelColor: S.text, borderRadius: 18, fontSize: 20, fontFamily: S.font }
      },
      {
        subId: 'wifi-bar-title',
        name: 'wifi_screen_title',
        type: 'text',
        x: 52, y: 16, width: 200, height: 26, zIndex: 2,
        props: { text: 'Wi-Fi', fontSize: 18, fontFamily: S.font, fontStyle: '600', color: S.text, align: 'left' }
      }],
      // Main toggle row
      ...switchRow('wifi-toggle', 'wifi_toggle', '📡', 'Wi-Fi', 'Turn on or off Wi-Fi', 68, true, 'rgba(33,150,243,0.25)'),
      // Connected network card
      [{
        subId: 'wifi-conn-bg',
        name: 'wifi_connected_card',
        type: 'rect',
        x: 16, y: 136, width: 378, height: 72, zIndex: 0,
        props: { bgColor: 'rgba(33,150,243,0.12)', borderRadius: 14, borderColor: 'rgba(33,150,243,0.35)', borderSize: 1 }
      },
      {
        subId: 'wifi-conn-lbl',
        name: 'wifi_connected_label',
        type: 'text',
        x: 24, y: 144, width: 260, height: 20, zIndex: 1,
        props: { text: 'Starlink-5G', fontSize: 15, fontFamily: S.font, fontStyle: '600', color: '#4FC3F7', align: 'left' }
      },
      {
        subId: 'wifi-conn-status',
        name: 'wifi_connected_status',
        type: 'text',
        x: 24, y: 166, width: 260, height: 16, zIndex: 2,
        props: { text: '●  Connected • WPA3 • -48 dBm', fontSize: 11, fontFamily: S.font, fontStyle: '400', color: '#4CAF50', align: 'left' }
      },
      {
        subId: 'wifi-conn-icon',
        name: 'wifi_signal_icon',
        type: 'text',
        x: 354, y: 148, width: 30, height: 30, zIndex: 3,
        props: { text: '📡', fontSize: 18, fontFamily: S.font, align: 'center', color: '#4FC3F7' }
      }],
      // Available networks label
      [{
        subId: 'wifi-avail-lbl',
        name: 'wifi_available_label',
        type: 'text',
        x: 16, y: 224, width: 300, height: 18, zIndex: 0,
        props: { text: 'AVAILABLE NETWORKS', fontSize: 10, fontFamily: S.font, fontStyle: '700', color: S.textMute, align: 'left', letterSpacing: 2 }
      }],
      ...settingsRow('wifi-n1', 'wifi_net1', '📡', 'HomeNet_Plus', 'Saved • 5 GHz • -62 dBm', 248, 'rgba(33,150,243,0.15)'),
      ...settingsRow('wifi-n2', 'wifi_net2', '📡', 'MIFI_4G_Pro', '5 GHz • -71 dBm', 300, 'rgba(33,150,243,0.15)'),
      ...settingsRow('wifi-n3', 'wifi_net3', '📡', 'Redmi-Guest', '2.4 GHz • -80 dBm', 352, 'rgba(33,150,243,0.15)'),
      ...settingsRow('wifi-n4', 'wifi_net4', '🔒', 'Enterprise_Corp', 'WPA2 Enterprise • -75 dBm', 404, 'rgba(96,125,139,0.15)'),
      // Add network button
      [{
        subId: 'wifi-add-btn',
        name: 'wifi_add_network_btn',
        type: 'button',
        x: 16, y: 480, width: 378, height: 44, zIndex: 0,
        props: { label: '+ Add Network', bgColor: 'rgba(33,150,243,0.12)', labelColor: '#4FC3F7', borderRadius: 12, fontSize: 14, fontFamily: S.font, fontStyle: '600', borderColor: 'rgba(33,150,243,0.30)', borderSize: 1 }
      }]
    ])
  },

  // ═════════════════════════════════════════════════════════════════════════
  // S4. BLUETOOTH SCREEN
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'pkg-settings-bluetooth',
    name: 'Bluetooth Screen',
    category: 'settings',
    icon: '🔵',
    badge: 'BT + BLE Selector',
    accentColor: '#4CAF50',
    description: 'Bluetooth settings screen with Classic/BLE/Dual mode selector, pairing status, and nearby device scan list.',
    width: 410,
    height: 780,
    widgets: flat([
      // Top bar
      [{
        subId: 'bt-bar-bg',
        name: 'bt_bar_bg',
        type: 'rect',
        x: 0, y: 0, width: 410, height: 56, zIndex: 0,
        props: { bgColor: '#0D0D14', borderRadius: 0, borderSize: 0 }
      },
      {
        subId: 'bt-bar-back',
        name: 'bt_back_btn',
        type: 'button',
        x: 8, y: 10, width: 36, height: 36, zIndex: 1,
        props: { label: '←', bgColor: 'rgba(255,255,255,0.08)', labelColor: S.text, borderRadius: 18, fontSize: 20, fontFamily: S.font }
      },
      {
        subId: 'bt-bar-title',
        name: 'bt_screen_title',
        type: 'text',
        x: 52, y: 16, width: 200, height: 26, zIndex: 2,
        props: { text: 'Bluetooth', fontSize: 18, fontFamily: S.font, fontStyle: '600', color: S.text, align: 'left' }
      }],
      // BT toggle
      ...switchRow('bt-toggle', 'bt_toggle', '🔵', 'Bluetooth', 'Discoverable as "WatchForge-1"', 68, true, 'rgba(76,175,80,0.25)'),
      // Mode selector card
      [{
        subId: 'bt-mode-bg',
        name: 'bt_mode_card',
        type: 'rect',
        x: 16, y: 136, width: 378, height: 80, zIndex: 0,
        props: { bgColor: 'rgba(255,255,255,0.04)', borderRadius: 14, borderColor: S.border, borderSize: 1 }
      },
      {
        subId: 'bt-mode-lbl',
        name: 'bt_mode_label',
        type: 'text',
        x: 24, y: 144, width: 150, height: 18, zIndex: 1,
        props: { text: 'Mode', fontSize: 12, fontFamily: S.font, fontStyle: '600', color: S.textDim, align: 'left' }
      },
      {
        subId: 'bt-mode-classic',
        name: 'bt_mode_classic',
        type: 'button',
        x: 24, y: 162, width: 110, height: 36, zIndex: 2,
        props: { label: 'Classic', bgColor: 'rgba(255,255,255,0.08)', labelColor: S.text, borderRadius: 10, fontSize: 12, fontFamily: S.font, fontStyle: '600', borderColor: 'rgba(255,255,255,0.15)', borderSize: 1 }
      },
      {
        subId: 'bt-mode-ble',
        name: 'bt_mode_ble',
        type: 'button',
        x: 142, y: 162, width: 110, height: 36, zIndex: 3,
        props: { label: 'BLE', fillGradient: ['#1565C0', '#1976D2'], labelColor: S.text, borderRadius: 10, fontSize: 12, fontFamily: S.font, fontStyle: '600' }
      },
      {
        subId: 'bt-mode-both',
        name: 'bt_mode_both',
        type: 'button',
        x: 260, y: 162, width: 110, height: 36, zIndex: 4,
        props: { label: 'Dual (BT+BLE)', bgColor: 'rgba(255,255,255,0.08)', labelColor: S.textDim, borderRadius: 10, fontSize: 10, fontFamily: S.font, fontStyle: '500', borderColor: 'rgba(255,255,255,0.10)', borderSize: 1 }
      }],
      // Paired devices label
      [{
        subId: 'bt-paired-lbl',
        name: 'bt_paired_label',
        type: 'text',
        x: 16, y: 234, width: 300, height: 18, zIndex: 0,
        props: { text: 'PAIRED DEVICES', fontSize: 10, fontFamily: S.font, fontStyle: '700', color: S.textMute, align: 'left', letterSpacing: 2 }
      }],
      ...settingsRow('bt-d1', 'bt_device1', '🎧', 'WH-1000XM5', 'Headphones • Connected', 258, 'rgba(76,175,80,0.20)'),
      ...settingsRow('bt-d2', 'bt_device2', '⌨️', 'MK750 Keyboard', 'Keyboard • Paired', 310, 'rgba(33,150,243,0.15)'),
      // Nearby devices label
      [{
        subId: 'bt-nearby-lbl',
        name: 'bt_nearby_label',
        type: 'text',
        x: 16, y: 374, width: 300, height: 18, zIndex: 0,
        props: { text: 'NEARBY DEVICES', fontSize: 10, fontFamily: S.font, fontStyle: '700', color: S.textMute, align: 'left', letterSpacing: 2 }
      }],
      ...settingsRow('bt-n1', 'bt_nearby1', '📱', 'Xiaomi Watch S3', 'Smartwatch', 398, 'rgba(96,125,139,0.15)'),
      ...settingsRow('bt-n2', 'bt_nearby2', '🔊', 'BT Speaker Pro', 'Audio Speaker', 450, 'rgba(96,125,139,0.15)'),
      ...settingsRow('bt-n3', 'bt_nearby3', '💁', 'Unknown Device', 'BLE Peripheral', 502, 'rgba(96,125,139,0.15)'),
      // Scan button
      [{
        subId: 'bt-scan-btn',
        name: 'bt_scan_btn',
        type: 'button',
        x: 16, y: 580, width: 378, height: 44, zIndex: 0,
        props: { label: '↻  Scan for Devices', bgColor: 'rgba(76,175,80,0.12)', labelColor: '#81C784', borderRadius: 12, fontSize: 14, fontFamily: S.font, fontStyle: '600', borderColor: 'rgba(76,175,80,0.30)', borderSize: 1 }
      }]
    ])
  },

  // ═════════════════════════════════════════════════════════════════════════
  // S5. BATTERY & POWER SCREEN
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'pkg-settings-battery',
    name: 'Battery & Power Screen',
    category: 'settings',
    icon: '🔋',
    badge: 'Power Management',
    accentColor: '#4CAF50',
    description: 'Battery screen with level indicator, charging threshold slider, screen-on time picker, power mode selector, and wake gesture toggles.',
    width: 410,
    height: 820,
    widgets: flat([
      [{
        subId: 'bat-bar-bg',
        name: 'bat_bar_bg',
        type: 'rect',
        x: 0, y: 0, width: 410, height: 56, zIndex: 0,
        props: { bgColor: '#0D0D14', borderRadius: 0, borderSize: 0 }
      },
      {
        subId: 'bat-bar-back',
        name: 'bat_back_btn',
        type: 'button',
        x: 8, y: 10, width: 36, height: 36, zIndex: 1,
        props: { label: '←', bgColor: 'rgba(255,255,255,0.08)', labelColor: S.text, borderRadius: 18, fontSize: 20, fontFamily: S.font }
      },
      {
        subId: 'bat-bar-title',
        name: 'bat_screen_title',
        type: 'text',
        x: 52, y: 16, width: 200, height: 26, zIndex: 2,
        props: { text: 'Battery & Power', fontSize: 18, fontFamily: S.font, fontStyle: '600', color: S.text, align: 'left' }
      }],
      // Large battery level card
      [{
        subId: 'bat-level-bg',
        name: 'bat_level_card',
        type: 'rect',
        x: 16, y: 68, width: 378, height: 100, zIndex: 0,
        props: { bgColor: 'rgba(76,175,80,0.10)', borderRadius: 18, borderColor: 'rgba(76,175,80,0.25)', borderSize: 1 }
      },
      {
        subId: 'bat-level-pct',
        name: 'bat_percentage',
        type: 'text',
        x: 24, y: 80, width: 100, height: 56, zIndex: 1,
        props: { text: '88%', fontSize: 44, fontFamily: S.font, fontStyle: '700', color: '#81C784', align: 'left' }
      },
      {
        subId: 'bat-level-status',
        name: 'bat_status_text',
        type: 'text',
        x: 24, y: 136, width: 200, height: 18, zIndex: 2,
        props: { text: '⚡ Charging • ~1h 20m to full', fontSize: 11, fontFamily: S.font, fontStyle: '400', color: '#FFB74D', align: 'left' }
      },
      {
        subId: 'bat-level-bar',
        name: 'bat_level_progressbar',
        type: 'bar',
        x: 24, y: 118, width: 362, height: 12, zIndex: 3,
        props: { value: 88, min: 0, max: 100, color: '#66BB6A', trackColor: 'rgba(255,255,255,0.08)', borderRadius: 6 }
      }],
      // Charging threshold
      [{
        subId: 'bat-thresh-lbl',
        name: 'bat_threshold_label',
        type: 'text',
        x: 16, y: 186, width: 300, height: 18, zIndex: 0,
        props: { text: 'CHARGING THRESHOLD', fontSize: 10, fontFamily: S.font, fontStyle: '700', color: S.textMute, align: 'left', letterSpacing: 2 }
      },
      {
        subId: 'bat-thresh-bg',
        name: 'bat_threshold_card',
        type: 'rect',
        x: 16, y: 208, width: 378, height: 72, zIndex: 1,
        props: { bgColor: S.card, borderRadius: 14, borderColor: S.border, borderSize: 1 }
      },
      {
        subId: 'bat-thresh-title',
        name: 'bat_threshold_title',
        type: 'text',
        x: 24, y: 216, width: 250, height: 18, zIndex: 2,
        props: { text: 'Charge Limit', fontSize: 13, fontFamily: S.font, fontStyle: '500', color: S.text, align: 'left' }
      },
      {
        subId: 'bat-thresh-val',
        name: 'bat_threshold_value',
        type: 'text',
        x: 330, y: 216, width: 56, height: 18, zIndex: 3,
        props: { text: '80%', fontSize: 13, fontFamily: S.font, fontStyle: '700', color: '#81C784', align: 'right' }
      },
      {
        subId: 'bat-thresh-slider',
        name: 'bat_threshold_slider',
        type: 'slider',
        x: 24, y: 240, width: 362, height: 20, zIndex: 4,
        props: { value: 80, min: 60, max: 100, activeColor: '#66BB6A', trackColor: 'rgba(255,255,255,0.08)', knobColor: '#FFFFFF', trackHeight: 6, knobSize: 14 }
      }],
      // Screen-on time
      [{
        subId: 'bat-sot-lbl',
        name: 'bat_sot_label',
        type: 'text',
        x: 16, y: 300, width: 300, height: 18, zIndex: 0,
        props: { text: 'SCREEN-ON TIME', fontSize: 10, fontFamily: S.font, fontStyle: '700', color: S.textMute, align: 'left', letterSpacing: 2 }
      }],
      ...settingsRow('bat-sot', 'bat_sot_row', '⏱️', 'Screen Timeout', '30 seconds', 322, 'rgba(255,193,7,0.20)'),
      // Power modes
      [{
        subId: 'bat-modes-lbl',
        name: 'bat_modes_label',
        type: 'text',
        x: 16, y: 390, width: 300, height: 18, zIndex: 0,
        props: { text: 'POWER MODE', fontSize: 10, fontFamily: S.font, fontStyle: '700', color: S.textMute, align: 'left', letterSpacing: 2 }
      },
      {
        subId: 'bat-mode-perf',
        name: 'bat_mode_performance',
        type: 'button',
        x: 16, y: 414, width: 120, height: 72, zIndex: 1,
        props: { label: '⚡ Performance', bgColor: 'rgba(244,67,54,0.12)', labelColor: '#EF9A9A', borderRadius: 14, fontSize: 13, fontFamily: S.font, fontStyle: '600', borderColor: 'rgba(244,67,54,0.25)', borderSize: 1 }
      },
      {
        subId: 'bat-mode-balanced',
        name: 'bat_mode_balanced',
        type: 'button',
        x: 145, y: 414, width: 120, height: 72, zIndex: 2,
        props: { label: '⚖️ Balanced', fillGradient: ['#1565C0', '#1976D2'], labelColor: S.text, borderRadius: 14, fontSize: 13, fontFamily: S.font, fontStyle: '600' }
      },
      {
        subId: 'bat-mode-saving',
        name: 'bat_mode_saving',
        type: 'button',
        x: 274, y: 414, width: 120, height: 72, zIndex: 3,
        props: { label: '🌿 Eco Saving', bgColor: 'rgba(76,175,80,0.12)', labelColor: '#A5D6A7', borderRadius: 14, fontSize: 13, fontFamily: S.font, fontStyle: '600', borderColor: 'rgba(76,175,80,0.25)', borderSize: 1 }
      }],
      // Wake gestures
      [{
        subId: 'bat-wake-lbl',
        name: 'bat_wake_label',
        type: 'text',
        x: 16, y: 506, width: 300, height: 18, zIndex: 0,
        props: { text: 'WAKE GESTURES', fontSize: 10, fontFamily: S.font, fontStyle: '700', color: S.textMute, align: 'left', letterSpacing: 2 }
      }],
      ...switchRow('bat-wrist', 'bat_wrist_raise', '🤚', 'Raise to Wake', 'Lift wrist to turn on display', 528, true,  'rgba(255,193,7,0.20)'),
      ...switchRow('bat-tap',   'bat_double_tap',  '✌️', 'Double Tap to Wake', 'Double tap screen to wake', 580, false, 'rgba(255,193,7,0.20)')
    ])
  },

  // ═════════════════════════════════════════════════════════════════════════
  // S6. ABOUT DEVICE SCREEN
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'pkg-settings-about',
    name: 'About Device Screen',
    category: 'settings',
    icon: 'ℹ️',
    badge: 'Device Info',
    accentColor: '#607D8B',
    description: 'About device screen showing model, OS version, serial number, storage, RAM, and software update button.',
    width: 410,
    height: 680,
    widgets: flat([
      // Top bar
      [{
        subId: 'abt-bar-bg',
        name: 'about_bar_bg',
        type: 'rect',
        x: 0, y: 0, width: 410, height: 56, zIndex: 0,
        props: { bgColor: '#0D0D14', borderRadius: 0, borderSize: 0 }
      },
      {
        subId: 'abt-bar-back',
        name: 'about_back_btn',
        type: 'button',
        x: 8, y: 10, width: 36, height: 36, zIndex: 1,
        props: { label: '←', bgColor: 'rgba(255,255,255,0.08)', labelColor: S.text, borderRadius: 18, fontSize: 20, fontFamily: S.font }
      },
      {
        subId: 'abt-bar-title',
        name: 'about_screen_title',
        type: 'text',
        x: 52, y: 16, width: 300, height: 26, zIndex: 2,
        props: { text: 'About Device', fontSize: 18, fontFamily: S.font, fontStyle: '600', color: S.text, align: 'left' }
      }],
      // Device identity card
      [{
        subId: 'abt-id-bg',
        name: 'about_identity_card',
        type: 'rect',
        x: 16, y: 68, width: 378, height: 90, zIndex: 0,
        props: { bgColor: 'rgba(255,255,255,0.04)', borderRadius: 6, borderColor: S.border, borderSize: 0 }
      },
      {
        subId: 'abt-id-model',
        name: 'about_model_name',
        type: 'text',
        x: 24, y: 82, width: 362, height: 28, zIndex: 1,
        props: { text: 'WatchForge Pro S3', fontSize: 22, fontFamily: S.font, fontStyle: '700', color: S.text, align: 'center' }
      },
      {
        subId: 'abt-id-model-sub',
        name: 'about_model_sub',
        type: 'text',
        x: 24, y: 112, width: 362, height: 18, zIndex: 2,
        props: { text: 'ESP32-S3 • CO5300 AMOLED 410×502', fontSize: 12, fontFamily: S.font, fontStyle: '400', color: S.textMute, align: 'center' }
      },
      {
        subId: 'abt-id-badge',
        name: 'about_os_badge',
        type: 'text',
        x: 164, y: 134, width: 82, height: 18, zIndex: 3,
        props: { text: 'WF OS 1.0', fontSize: 10, fontFamily: S.font, fontStyle: '700', color: '#90CAF9', align: 'center' }
      }],
      // Info rows
      ...settingsRow('abt-os', 'about_os_ver', '📦', 'OS Version', 'WatchForge OS 1.0.0 (stable)', 176, 'rgba(96,125,139,0.20)'),
      ...settingsRow('abt-fw', 'about_firmware', '🔧', 'Firmware', 'LVGL v8.3.11 • ESP-IDF 5.2', 228, 'rgba(96,125,139,0.20)'),
      ...settingsRow('abt-sn', 'about_serial', '🔖', 'Serial Number', 'WF-S3-2026-001A', 280, 'rgba(96,125,139,0.20)'),
      ...settingsRow('abt-sto', 'about_storage', '💾', 'Storage', '4 MB Flash • 8 MB PSRAM', 332, 'rgba(96,125,139,0.20)'),
      ...settingsRow('abt-mac', 'about_mac', '🔗', 'MAC Address', 'AA:BB:CC:DD:EE:FF', 384, 'rgba(96,125,139,0.20)'),
      // Update button
      [{
        subId: 'abt-update-btn',
        name: 'about_update_btn',
        type: 'button',
        x: 16, y: 460, width: 378, height: 48, zIndex: 0,
        props: { label: '⬆️  Check for Software Update', bgColor: 'rgba(33,150,243,0.12)', labelColor: '#90CAF9', borderRadius: 14, fontSize: 14, fontFamily: S.font, fontStyle: '600', borderColor: 'rgba(33,150,243,0.30)', borderSize: 1 }
      }]
    ])
  },

  // ═════════════════════════════════════════════════════════════════════════
  // S7. THEME & DISPLAY SCREEN
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'pkg-settings-theme',
    name: 'Theme & Display Screen',
    category: 'settings',
    icon: '🎨',
    badge: 'Personalization',
    accentColor: '#2196F3',
    description: 'Theme screen with Dark/Light toggle, accent color swatches, font size slider, and always-on display toggle.',
    width: 410,
    height: 740,
    widgets: flat([
      // Top bar
      [{
        subId: 'thm-bar-bg',
        name: 'theme_bar_bg',
        type: 'rect',
        x: 0, y: 0, width: 410, height: 56, zIndex: 0,
        props: { bgColor: '#0D0D14', borderRadius: 0, borderSize: 0 }
      },
      {
        subId: 'thm-bar-back',
        name: 'theme_back_btn',
        type: 'button',
        x: 8, y: 10, width: 36, height: 36, zIndex: 1,
        props: { label: '←', bgColor: 'rgba(255,255,255,0.08)', labelColor: S.text, borderRadius: 18, fontSize: 20, fontFamily: S.font }
      },
      {
        subId: 'thm-bar-title',
        name: 'theme_screen_title',
        type: 'text',
        x: 52, y: 16, width: 300, height: 26, zIndex: 2,
        props: { text: 'Theme & Display', fontSize: 18, fontFamily: S.font, fontStyle: '600', color: S.text, align: 'left' }
      }],
      // Color mode
      [{
        subId: 'thm-mode-lbl',
        name: 'theme_mode_label',
        type: 'text',
        x: 16, y: 70, width: 300, height: 18, zIndex: 0,
        props: { text: 'COLOR MODE', fontSize: 10, fontFamily: S.font, fontStyle: '700', color: S.textMute, align: 'left', letterSpacing: 2 }
      },
      {
        subId: 'thm-mode-dark',
        name: 'theme_dark_btn',
        type: 'button',
        x: 16, y: 94, width: 183, height: 64, zIndex: 1,
        props: { label: '🌙  Dark Mode', fillGradient: ['#1565C0', '#1976D2'], labelColor: S.text, borderRadius: 14, fontSize: 14, fontFamily: S.font, fontStyle: '600' }
      },
      {
        subId: 'thm-mode-light',
        name: 'theme_light_btn',
        type: 'button',
        x: 209, y: 94, width: 183, height: 64, zIndex: 2,
        props: { label: '☀️  Light Mode', bgColor: 'rgba(255,255,255,0.07)', labelColor: S.textDim, borderRadius: 14, fontSize: 14, fontFamily: S.font, fontStyle: '500', borderColor: S.border, borderSize: 1 }
      }],
      // Accent colors
      [{
        subId: 'thm-accent-lbl',
        name: 'theme_accent_label',
        type: 'text',
        x: 16, y: 174, width: 300, height: 18, zIndex: 0,
        props: { text: 'ACCENT COLOR', fontSize: 10, fontFamily: S.font, fontStyle: '700', color: S.textMute, align: 'left', letterSpacing: 2 }
      }],
      // Color swatches row
      ...['#2196F3','#9C27B0','#F44336','#4CAF50','#FF9800','#009688'].map((col, i) => [{
        subId: `thm-col-${i}`,
        name: `theme_accent_color_${i}`,
        type: 'rect',
        x: 16 + i * 64, y: 198, width: 52, height: 52, zIndex: 1,
        props: { bgColor: col, borderRadius: 26, borderColor: i === 0 ? '#FFFFFF' : 'transparent', borderSize: i === 0 ? 3 : 0 }
      }]),
      // Font size
      [{
        subId: 'thm-font-lbl',
        name: 'theme_font_label',
        type: 'text',
        x: 16, y: 268, width: 300, height: 18, zIndex: 0,
        props: { text: 'FONT SIZE', fontSize: 10, fontFamily: S.font, fontStyle: '700', color: S.textMute, align: 'left', letterSpacing: 2 }
      },
      {
        subId: 'thm-font-slider',
        name: 'theme_font_size_slider',
        type: 'slider',
        x: 16, y: 294, width: 378, height: 24, zIndex: 1,
        props: { value: 60, min: 0, max: 100, activeColor: S.accent, trackColor: 'rgba(255,255,255,0.08)', knobColor: '#FFFFFF', trackHeight: 6, knobSize: 16 }
      },
      {
        subId: 'thm-font-small',
        name: 'theme_font_small_label',
        type: 'text',
        x: 16, y: 322, width: 60, height: 16, zIndex: 2,
        props: { text: 'Small', fontSize: 10, fontFamily: S.font, color: S.textMute, align: 'left' }
      },
      {
        subId: 'thm-font-large',
        name: 'theme_font_large_label',
        type: 'text',
        x: 340, y: 322, width: 54, height: 16, zIndex: 3,
        props: { text: 'Large', fontSize: 10, fontFamily: S.font, color: S.textMute, align: 'right' }
      }],
      // AoD & Transitions
      [{
        subId: 'thm-disp-lbl',
        name: 'theme_display_label',
        type: 'text',
        x: 16, y: 356, width: 300, height: 18, zIndex: 0,
        props: { text: 'DISPLAY SETTINGS', fontSize: 10, fontFamily: S.font, fontStyle: '700', color: S.textMute, align: 'left', letterSpacing: 2 }
      }],
      ...switchRow('thm-aod', 'theme_aod',       '🎨', 'Always-On Display', 'Show clock when screen is dimmed', 378, true,  'rgba(33,150,243,0.20)'),
      ...switchRow('thm-ani', 'theme_animations', '💫', 'Transition Effects',  'Smooth screen animations',        430, true,  'rgba(33,150,243,0.20)'),
      ...switchRow('thm-hap', 'theme_haptic',     '📳', 'Haptic Feedback',     'Vibrate on UI interactions',       482, false, 'rgba(33,150,243,0.20)')
    ])
  },

  // ═════════════════════════════════════════════════════════════════════════
  // S8. WALLPAPER SCREEN
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'pkg-settings-wallpaper',
    name: 'Wallpaper Screen',
    category: 'settings',
    icon: '🖼️',
    badge: 'Wallpaper Chooser',
    accentColor: '#E91E63',
    description: 'Wallpaper selection screen with watchface-style preview cards and category tabs (Static, Dynamic, Clock Faces).',
    width: 410,
    height: 640,
    widgets: flat([
      // Top bar
      [{
        subId: 'wp-bar-bg',
        name: 'wp_bar_bg',
        type: 'rect',
        x: 0, y: 0, width: 410, height: 56, zIndex: 0,
        props: { bgColor: '#0D0D14', borderRadius: 0, borderSize: 0 }
      },
      {
        subId: 'wp-bar-back',
        name: 'wp_back_btn',
        type: 'button',
        x: 8, y: 10, width: 36, height: 36, zIndex: 1,
        props: { label: '←', bgColor: 'rgba(255,255,255,0.08)', labelColor: S.text, borderRadius: 18, fontSize: 20, fontFamily: S.font }
      },
      {
        subId: 'wp-bar-title',
        name: 'wp_screen_title',
        type: 'text',
        x: 52, y: 16, width: 300, height: 26, zIndex: 2,
        props: { text: 'Wallpaper', fontSize: 18, fontFamily: S.font, fontStyle: '600', color: S.text, align: 'left' }
      }],
      // Category tabs
      [{
        subId: 'wp-tab-static',
        name: 'wp_tab_static',
        type: 'button',
        x: 16, y: 68, width: 112, height: 32, zIndex: 0,
        props: { label: 'Static', fillGradient: ['#1565C0','#1976D2'], labelColor: S.text, borderRadius: 6, fontSize: 12, fontFamily: S.font, fontStyle: '600' }
      },
      {
        subId: 'wp-tab-dynamic',
        name: 'wp_tab_dynamic',
        type: 'button',
        x: 136, y: 68, width: 112, height: 32, zIndex: 1,
        props: { label: 'Dynamic', bgColor: 'rgba(255,255,255,0.06)', labelColor: S.textDim, borderRadius: 6, fontSize: 12, fontFamily: S.font, fontStyle: '500', borderColor: S.border, borderSize: 0 }
      },
      {
        subId: 'wp-tab-clock',
        name: 'wp_tab_clock',
        type: 'button',
        x: 256, y: 68, width: 138, height: 32, zIndex: 2,
        props: { label: 'Clock Faces', bgColor: 'rgba(255,255,255,0.06)', labelColor: S.textDim, borderRadius: 6, fontSize: 12, fontFamily: S.font, fontStyle: '500', borderColor: S.border, borderSize: 0 }
      }],
      // Preview cards row 1
      ...[[0,'#1a1a2e','#16213e','Space Dark'],
          [1,'#0d0d0d','#1a1a1a','Pure Black'],
          [2,'#1b0030','#2d004d','Deep Purple']].map(([i, c1, c2, label]) => [{
        subId: `wp-card-${i}`,
        name: `wp_card_${i}`,
        type: 'rect',
        x: 16 + i * 130, y: 116, width: 118, height: 162, zIndex: 0,
        props: { fillGradient: [c1, c2], borderRadius: 6, borderColor: i === 0 ? '#2196F3' : S.border, borderSize: i === 0 ? 2 : 0 }
      },
      {
        subId: `wp-card-lbl-${i}`,
        name: `wp_card_label_${i}`,
        type: 'text',
        x: 16 + i * 130, y: 284, width: 118, height: 16, zIndex: 1,
        props: { text: label, fontSize: 10, fontFamily: S.font, color: i === 0 ? '#90CAF9' : S.textDim, align: 'center' }
      }]),
      // Preview cards row 2
      ...[[0,'#0a1628','#133055','Ocean Deep'],
          [1,'#1a0a00','#3d1a00','Sunset'],
          [2,'#001220','#003040','Teal Abyss']].map(([i, c1, c2, label]) => [{
        subId: `wp-card2-${i}`,
        name: `wp_card2_${i}`,
        type: 'rect',
        x: 16 + i * 130, y: 316, width: 118, height: 162, zIndex: 0,
        props: { fillGradient: [c1, c2], borderRadius: 18, borderColor: S.border, borderSize: 1 }
      },
      {
        subId: `wp-card2-lbl-${i}`,
        name: `wp_card2_label_${i}`,
        type: 'text',
        x: 16 + i * 130, y: 484, width: 118, height: 16, zIndex: 1,
        props: { text: label, fontSize: 10, fontFamily: S.font, color: S.textDim, align: 'center' }
      }]),
      // Apply button
      [{
        subId: 'wp-apply-btn',
        name: 'wp_apply_btn',
        type: 'button',
        x: 16, y: 514, width: 378, height: 48, zIndex: 0,
        props: { label: '✓  Apply Wallpaper', fillGradient: ['#1565C0','#1976D2'], labelColor: S.text, borderRadius: 14, fontSize: 14, fontFamily: S.font, fontStyle: '700' }
      }]
    ])
  },

  // ═════════════════════════════════════════════════════════════════════════
  // S9. SOUND & VIBRATION SCREEN
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'pkg-settings-sound',
    name: 'Sound & Vibration Screen',
    category: 'settings',
    icon: '🔔',
    badge: 'Audio & Haptics',
    accentColor: '#9C27B0',
    description: 'Sound settings with ring/silent/vibrate mode selector, volume sliders for ring/notification/alarm, and vibration pattern selector.',
    width: 410,
    height: 840,
    widgets: flat([
      // Top bar
      [{
        subId: 'snd-bar-bg',
        name: 'sound_bar_bg',
        type: 'rect',
        x: 0, y: 0, width: 410, height: 56, zIndex: 0,
        props: { bgColor: '#0D0D14', borderRadius: 0, borderSize: 0 }
      },
      {
        subId: 'snd-bar-back',
        name: 'sound_back_btn',
        type: 'button',
        x: 8, y: 10, width: 36, height: 36, zIndex: 1,
        props: { label: '←', bgColor: 'rgba(255,255,255,0.08)', labelColor: S.text, borderRadius: 18, fontSize: 20, fontFamily: S.font }
      },
      {
        subId: 'snd-bar-title',
        name: 'sound_screen_title',
        type: 'text',
        x: 52, y: 16, width: 300, height: 26, zIndex: 2,
        props: { text: 'Sound & Vibration', fontSize: 18, fontFamily: S.font, fontStyle: '600', color: S.text, align: 'left' }
      }],
      // Sound mode selector
      [{
        subId: 'snd-mode-lbl',
        name: 'sound_mode_label',
        type: 'text',
        x: 16, y: 70, width: 300, height: 18, zIndex: 0,
        props: { text: 'SOUND MODE', fontSize: 10, fontFamily: S.font, fontStyle: '700', color: S.textMute, align: 'left', letterSpacing: 2 }
      },
      {
        subId: 'snd-mode-ring',
        name: 'sound_mode_ring',
        type: 'button',
        x: 16, y: 94, width: 118, height: 60, zIndex: 1,
        props: { label: '🔔 Ring', fillGradient: ['#6A1B9A','#7B1FA2'], labelColor: S.text, borderRadius: 14, fontSize: 12, fontFamily: S.font, fontStyle: '600' }
      },
      {
        subId: 'snd-mode-vibrate',
        name: 'sound_mode_vibrate',
        type: 'button',
        x: 146, y: 94, width: 118, height: 60, zIndex: 2,
        props: { label: '📳 Vibrate', bgColor: 'rgba(255,255,255,0.06)', labelColor: S.textDim, borderRadius: 14, fontSize: 12, fontFamily: S.font, fontStyle: '500', borderColor: S.border, borderSize: 1 }
      },
      {
        subId: 'snd-mode-silent',
        name: 'sound_mode_silent',
        type: 'button',
        x: 276, y: 94, width: 118, height: 60, zIndex: 3,
        props: { label: '🔇 Silent', bgColor: 'rgba(255,255,255,0.06)', labelColor: S.textDim, borderRadius: 14, fontSize: 12, fontFamily: S.font, fontStyle: '500', borderColor: S.border, borderSize: 1 }
      }],
      // Volume sliders
      [{
        subId: 'snd-vol-lbl',
        name: 'sound_volume_label',
        type: 'text',
        x: 16, y: 172, width: 300, height: 18, zIndex: 0,
        props: { text: 'VOLUME', fontSize: 10, fontFamily: S.font, fontStyle: '700', color: S.textMute, align: 'left', letterSpacing: 2 }
      }],
      // Ring volume
      [{
        subId: 'snd-ring-icon',
        name: 'sound_ring_icon',
        type: 'text',
        x: 16, y: 200, width: 24, height: 24, zIndex: 0,
        props: { text: '🔔', fontSize: 14, fontFamily: S.font, align: 'center', color: '#CE93D8' }
      },
      {
        subId: 'snd-ring-lbl',
        name: 'sound_ring_label',
        type: 'text',
        x: 46, y: 202, width: 80, height: 18, zIndex: 1,
        props: { text: 'Ringtone', fontSize: 12, fontFamily: S.font, fontStyle: '500', color: S.text, align: 'left' }
      },
      {
        subId: 'snd-ring-slider',
        name: 'sound_ring_slider',
        type: 'slider',
        x: 130, y: 202, width: 264, height: 20, zIndex: 2,
        props: { value: 70, min: 0, max: 100, activeColor: '#AB47BC', trackColor: 'rgba(255,255,255,0.08)', knobColor: '#FFFFFF', trackHeight: 5, knobSize: 14 }
      }],
      // Notification volume
      [{
        subId: 'snd-notif-icon',
        name: 'sound_notif_icon',
        type: 'text',
        x: 16, y: 238, width: 24, height: 24, zIndex: 0,
        props: { text: '🔔', fontSize: 14, fontFamily: S.font, align: 'center', color: '#90CAF9' }
      },
      {
        subId: 'snd-notif-lbl',
        name: 'sound_notif_label',
        type: 'text',
        x: 46, y: 240, width: 80, height: 18, zIndex: 1,
        props: { text: 'Notif.', fontSize: 12, fontFamily: S.font, fontStyle: '500', color: S.text, align: 'left' }
      },
      {
        subId: 'snd-notif-slider',
        name: 'sound_notif_slider',
        type: 'slider',
        x: 130, y: 240, width: 264, height: 20, zIndex: 2,
        props: { value: 50, min: 0, max: 100, activeColor: '#64B5F6', trackColor: 'rgba(255,255,255,0.08)', knobColor: '#FFFFFF', trackHeight: 5, knobSize: 14 }
      }],
      // Alarm volume
      [{
        subId: 'snd-alarm-icon',
        name: 'sound_alarm_icon',
        type: 'text',
        x: 16, y: 276, width: 24, height: 24, zIndex: 0,
        props: { text: '⏰', fontSize: 14, fontFamily: S.font, align: 'center', color: '#FFCC80' }
      },
      {
        subId: 'snd-alarm-lbl',
        name: 'sound_alarm_label',
        type: 'text',
        x: 46, y: 278, width: 80, height: 18, zIndex: 1,
        props: { text: 'Alarm', fontSize: 12, fontFamily: S.font, fontStyle: '500', color: S.text, align: 'left' }
      },
      {
        subId: 'snd-alarm-slider',
        name: 'sound_alarm_slider',
        type: 'slider',
        x: 130, y: 278, width: 264, height: 20, zIndex: 2,
        props: { value: 90, min: 0, max: 100, activeColor: '#FFA726', trackColor: 'rgba(255,255,255,0.08)', knobColor: '#FFFFFF', trackHeight: 5, knobSize: 14 }
      }],
      // Vibration
      [{
        subId: 'snd-vib-lbl',
        name: 'sound_vib_label',
        type: 'text',
        x: 16, y: 316, width: 300, height: 18, zIndex: 0,
        props: { text: 'VIBRATION', fontSize: 10, fontFamily: S.font, fontStyle: '700', color: S.textMute, align: 'left', letterSpacing: 2 }
      }],
      ...switchRow('snd-vib-call',  'sound_vib_calls',   '📞', 'Vibrate for Calls',   'Haptic feedback on incoming calls', 338, true,  'rgba(156,39,176,0.20)'),
      ...switchRow('snd-vib-notif', 'sound_vib_notifs',  '🔔', 'Vibrate for Alerts',  'Haptic on notifications',          390, true,  'rgba(156,39,176,0.20)'),
      ...switchRow('snd-vib-touch', 'sound_vib_touch',   '✍️', 'Touch Feedback',      'Light vibration on taps',          442, false, 'rgba(156,39,176,0.20)'),
      // Vibration pattern
      [{
        subId: 'snd-pat-lbl',
        name: 'sound_pattern_label',
        type: 'text',
        x: 16, y: 510, width: 300, height: 18, zIndex: 0,
        props: { text: 'VIBRATION PATTERN', fontSize: 10, fontFamily: S.font, fontStyle: '700', color: S.textMute, align: 'left', letterSpacing: 2 }
      }],
      ...settingsRow('snd-pat', 'sound_vib_pattern', '📳', 'Vibration Pattern', 'Standard • Heartbeat • Buzz', 532, 'rgba(156,39,176,0.20)'),
      // Do Not Disturb
      [{
        subId: 'snd-dnd-lbl',
        name: 'sound_dnd_label',
        type: 'text',
        x: 16, y: 598, width: 300, height: 18, zIndex: 0,
        props: { text: 'DO NOT DISTURB', fontSize: 10, fontFamily: S.font, fontStyle: '700', color: S.textMute, align: 'left', letterSpacing: 2 }
      }],
      ...switchRow('snd-dnd', 'sound_dnd_toggle', '🌙', 'Do Not Disturb', 'Silence all alerts • Off', 620, false, 'rgba(96,125,139,0.20)'),
      ...settingsRow('snd-sch', 'sound_dnd_schedule', '🗓️', 'DND Schedule', 'Weekdays 11PM – 7AM', 672, 'rgba(96,125,139,0.15)')
    ])
  }
];

// Merge settings packages into WIDGET_PACKAGES export
WIDGET_PACKAGES.push(...SETTINGS_WIDGET_PACKAGES);

// Merge WatchForge Premium Widget Bundle (Dual-Mood v2)
import { getPremiumWidgetPackages } from './premiumWidgetBundle.js';
export const PREMIUM_WIDGET_PACKAGES = getPremiumWidgetPackages('minimal');
WIDGET_PACKAGES.push(...PREMIUM_WIDGET_PACKAGES);

// Merge 3-Style Smartwatch Modular Packages (NickelFox Neumorphic, OLED Sport Minimal, Cyber Modular Pro)
import { STYLE_WIDGET_PACKAGES } from './styleBundlesPackages.js';
export { STYLE_WIDGET_PACKAGES };
WIDGET_PACKAGES.push(...STYLE_WIDGET_PACKAGES);

// Merge Volta V1 Modular Widget Bundles (Sport Athletic Orange)
import { VOLTA_BUNDLE_PACKS } from './voltaWidgetBundle.js';
export { VOLTA_BUNDLE_PACKS };
WIDGET_PACKAGES.push(...VOLTA_BUNDLE_PACKS);

// Merge Nothing / CMF Edition Modular Packages (Ndot Dot Matrix)
import { NOTHING_FACE_PACK } from './nothingWidgetBundle.js';
export { NOTHING_FACE_PACK };
WIDGET_PACKAGES.push(...NOTHING_FACE_PACK);

// Merge CMF Creative Edition Modular Packages (Card-less / Poster Layout)
import { CMF_CREATIVE_PACKAGES } from './cmfCreativeBundle.js';
export { CMF_CREATIVE_PACKAGES };
WIDGET_PACKAGES.push(...CMF_CREATIVE_PACKAGES);

// Merge CMF Watch Pro 60 FPS AMOLED Packages (11 Screens)
import { CMF_WATCH_PRO_PACKAGES } from './cmfWatchProBundle.js';
export { CMF_WATCH_PRO_PACKAGES };
WIDGET_PACKAGES.push(...CMF_WATCH_PRO_PACKAGES);


