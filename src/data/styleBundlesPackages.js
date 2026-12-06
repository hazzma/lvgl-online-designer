// â”€â”€ WATCHFORGE AMOLED PREMIUM WIDGET PACKAGES â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// 19 Premium AMOLED-Optimized Widget Packages for:
// 1. AMOLED Tactile Precision (Style 1)     â€” 6 packages
// 2. OLED Sport Companion (Style 2)          â€” 9 packages
// 3. Cyber Modular Matrix (Style 3)          â€” 4 packages
//
// Design Rules Enforced:
//   - True-black #000000 base on ALL packages (AMOLED power saving)
//   - 1 accent color per card (no mixing)
//   - Hero numbers 48-64px bold (BPM, steps, time, temp)
//   - Card border #2C2C2E 1px (no software shadow)
//   - Arc ring stroke 4-6px (lightweight, premium)
//   - No rgba() in any prop (LVGL Invariant 1)
//   - No emoji in text props (LVGL Invariant 5, escapeString applied)
//   - No LV_OBJ_FLAG_CLICKABLE on non-interactive elements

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
  ICON_BACK_ARROW,
} from './iconLibrary.js';

import {
  TACTILE_NEUMORPHIC_THEME as T1,
  OLED_MINIMALIST_SPORT_THEME as T2,
  CYBER_MODULAR_PRO_THEME as T3,
  createStyleCardProps
} from './styleBundlesTokens.js';

// â”€â”€ PACKAGE CATEGORIES â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export const STYLE_PACKAGE_CATEGORIES = [
  { id: 'style1-tactile', name: 'AMOLED Tactile Precision (Style 1)', icon: '[1]' },
  { id: 'style2-oled', name: 'OLED Sport Companion (Style 2)', icon: '[2]' },
  { id: 'style3-cyber', name: 'Cyber Modular Matrix (Style 3)', icon: '[3]' },
];

export const STYLE_WIDGET_PACKAGES = [
  // â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
  // STYLE 1: AMOLED TACTILE PRECISION (6 PACKAGES)
  // Base: #000000 | Card: #111111 | Accent: single contextual per card
  // â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•

  // 1. RUNNING MODE â€” PACE HERO CARD
  // Accent: Teal #38E1D0 (Steps/Distance)
  {
    id: 'pkg-s1-running-mode',
    name: 'Running Mode Pace Hero',
    category: 'style1-tactile',
    icon: '[RUN]',
    badge: 'Tactile Neumorphic',
    accentColor: T1.accentSteps,
    description: 'True-black running card: large pace value 48px bold, distance + elapsed time pills, single teal accent.',
    width: 330,
    height: 250,
    widgets: [
      {
        subId: 's1-rm-bg',
        name: 'running_card_bg',
        type: 'rect',
        x: 0, y: 0, width: 330, height: 250, zIndex: 0,
        props: createStyleCardProps(T1)
      },
      // Hero: Pace Value (48px â€” most important metric)
      {
        subId: 's1-rm-pace-val',
        name: 'running_pace_val',
        type: 'text',
        x: 20, y: 22, width: 290, height: 56, zIndex: 1,
        props: { text: '5:42', fontSize: 52, color: T1.textPrimary, fontStyle: 'bold', align: 'center', fontFamily: T1.font }
      },
      {
        subId: 's1-rm-pace-lbl',
        name: 'running_pace_lbl',
        type: 'text',
        x: 20, y: 78, width: 290, height: 18, zIndex: 2,
        props: { text: 'MIN/KM', fontSize: 11, color: T1.accentSteps, align: 'center', fontFamily: T1.font, letterSpacing: 3 }
      },
      // Divider line
      {
        subId: 's1-rm-divider',
        name: 'running_divider',
        type: 'rect',
        x: 24, y: 104, width: 282, height: 1, zIndex: 3,
        props: { bgColor: T1.cardBorder, borderRadius: 0 }
      },
      // Left Pill â€” Distance
      {
        subId: 's1-rm-dist-pill',
        name: 'running_dist_pill',
        type: 'rect',
        x: 20, y: 118, width: 140, height: 112, zIndex: 4,
        props: createStyleCardProps(T1, { alt: true, borderRadius: 24 })
      },
      {
        subId: 's1-rm-dist-val',
        name: 'running_dist_val',
        type: 'text',
        x: 30, y: 136, width: 120, height: 44, zIndex: 5,
        props: { text: '4.2', fontSize: 40, color: T1.accentSteps, fontStyle: 'bold', fontFamily: T1.font }
      },
      {
        subId: 's1-rm-dist-lbl',
        name: 'running_dist_lbl',
        type: 'text',
        x: 30, y: 182, width: 120, height: 18, zIndex: 6,
        props: { text: 'KM', fontSize: 11, color: T1.textSecondary, fontStyle: 'bold', fontFamily: T1.font, letterSpacing: 2 }
      },
      // Right Pill â€” Elapsed Time
      {
        subId: 's1-rm-time-pill',
        name: 'running_time_pill',
        type: 'rect',
        x: 170, y: 118, width: 140, height: 112, zIndex: 7,
        props: createStyleCardProps(T1, { alt: true, borderRadius: 24 })
      },
      {
        subId: 's1-rm-time-val',
        name: 'running_time_val',
        type: 'text',
        x: 180, y: 136, width: 120, height: 44, zIndex: 8,
        props: { text: '24:18', fontSize: 32, color: T1.textPrimary, fontStyle: 'bold', fontFamily: T1.font }
      },
      {
        subId: 's1-rm-time-lbl',
        name: 'running_time_lbl',
        type: 'text',
        x: 180, y: 182, width: 120, height: 18, zIndex: 9,
        props: { text: 'ELAPSED', fontSize: 11, color: T1.textSecondary, fontStyle: 'bold', fontFamily: T1.font, letterSpacing: 2 }
      }
    ]
  },

  // 2. HEART RATE â€” BPM HERO + ARC RING
  // Accent: Coral Red #FF3B4E (Heart)
  {
    id: 'pkg-s1-hr-equalizer',
    name: 'Heart Rate BPM Hero Ring',
    category: 'style1-tactile',
    icon: '[HR]',
    badge: 'Tactile Neumorphic',
    accentColor: T1.accentHeart,
    description: 'True-black HR card: 120 BPM 64px bold center, thin coral arc ring 5px stroke, status label.',
    width: 330,
    height: 250,
    widgets: [
      {
        subId: 's1-hr-bg',
        name: 'hr_card_bg',
        type: 'rect',
        x: 0, y: 0, width: 330, height: 250, zIndex: 0,
        props: createStyleCardProps(T1)
      },
      // Arc ring â€” thin 5px stroke (premium AMOLED look)
      {
        subId: 's1-hr-arc',
        name: 'hr_arc_ring',
        type: 'arc',
        x: 65, y: 16, width: 200, height: 200, zIndex: 1,
        props: { value: 72, min: 40, max: 200, color: T1.accentHeart, bgOpacity: 0.12, strokeWidth: 5 }
      },
      // Center: BPM Hero Value (64px)
      {
        subId: 's1-hr-bpm-val',
        name: 'hr_bpm_val',
        type: 'text',
        x: 70, y: 80, width: 190, height: 64, zIndex: 2,
        props: { text: '120', fontSize: 60, color: T1.textPrimary, fontStyle: 'bold', align: 'center', fontFamily: T1.font }
      },
      {
        subId: 's1-hr-bpm-lbl',
        name: 'hr_bpm_lbl',
        type: 'text',
        x: 70, y: 146, width: 190, height: 18, zIndex: 3,
        props: { text: 'BPM', fontSize: 12, color: T1.accentHeart, align: 'center', fontFamily: T1.font, letterSpacing: 4 }
      },
      // Status line at bottom
      {
        subId: 's1-hr-status',
        name: 'hr_status_lbl',
        type: 'text',
        x: 20, y: 222, width: 290, height: 18, zIndex: 4,
        props: { text: 'Normal resting range 60-100 BPM', fontSize: 11, color: T1.textSecondary, align: 'center', fontFamily: T1.font }
      }
    ]
  },

  // 3. WEEK ACTIVITY â€” DAY COMPLETION GRID
  // Accent: Green #30D158 (Success / Active days)
  {
    id: 'pkg-s1-week-activity',
    name: 'Week Activity Completion Grid',
    category: 'style1-tactile',
    icon: '[CAL]',
    badge: 'Tactile Neumorphic',
    accentColor: T1.accentSuccess,
    description: 'True-black weekly tracker: Mon-Sun pill grid, green = active day, steps total below.',
    width: 330,
    height: 200,
    widgets: [
      {
        subId: 's1-wa-bg',
        name: 'week_activity_bg',
        type: 'rect',
        x: 0, y: 0, width: 330, height: 200, zIndex: 0,
        props: createStyleCardProps(T1)
      },
      // Header row
      {
        subId: 's1-wa-title',
        name: 'week_activity_title',
        type: 'text',
        x: 20, y: 18, width: 200, height: 22, zIndex: 1,
        props: { text: 'This Week', fontSize: 18, color: T1.textPrimary, fontStyle: 'bold', fontFamily: T1.font }
      },
      {
        subId: 's1-wa-count',
        name: 'week_activity_count',
        type: 'text',
        x: 220, y: 18, width: 90, height: 22, zIndex: 2,
        props: { text: '5 / 7', fontSize: 16, color: T1.accentSuccess, fontStyle: 'bold', align: 'right', fontFamily: T1.font }
      },
      // Day pills â€” Active: green bg | Inactive: cardBgAlt
      { subId: 's1-wa-d1', name: 'week_mon_bg', type: 'rect', x: 20, y: 58, width: 38, height: 100, zIndex: 3, props: { bgColor: T1.accentSuccess, borderRadius: 19, borderColor: T1.cardBorder, borderSize: 0 } },
      { subId: 's1-wa-d1t', name: 'week_mon_lbl', type: 'text', x: 20, y: 62, width: 38, height: 18, zIndex: 4, props: { text: 'M', fontSize: 12, color: '#000000', fontStyle: 'bold', align: 'center', fontFamily: T1.font } },
      { subId: 's1-wa-d1v', name: 'week_mon_val', type: 'text', x: 20, y: 122, width: 38, height: 18, zIndex: 5, props: { text: '8.2k', fontSize: 9, color: '#000000', align: 'center', fontFamily: T1.font } },

      { subId: 's1-wa-d2', name: 'week_tue_bg', type: 'rect', x: 64, y: 58, width: 38, height: 100, zIndex: 6, props: { bgColor: T1.accentSuccess, borderRadius: 19, borderColor: T1.cardBorder, borderSize: 0 } },
      { subId: 's1-wa-d2t', name: 'week_tue_lbl', type: 'text', x: 64, y: 62, width: 38, height: 18, zIndex: 7, props: { text: 'T', fontSize: 12, color: '#000000', fontStyle: 'bold', align: 'center', fontFamily: T1.font } },
      { subId: 's1-wa-d2v', name: 'week_tue_val', type: 'text', x: 64, y: 122, width: 38, height: 18, zIndex: 8, props: { text: '6.5k', fontSize: 9, color: '#000000', align: 'center', fontFamily: T1.font } },

      { subId: 's1-wa-d3', name: 'week_wed_bg', type: 'rect', x: 108, y: 58, width: 38, height: 100, zIndex: 9, props: { bgColor: T1.accentSuccess, borderRadius: 19, borderColor: T1.cardBorder, borderSize: 0 } },
      { subId: 's1-wa-d3t', name: 'week_wed_lbl', type: 'text', x: 108, y: 62, width: 38, height: 18, zIndex: 10, props: { text: 'W', fontSize: 12, color: '#000000', fontStyle: 'bold', align: 'center', fontFamily: T1.font } },
      { subId: 's1-wa-d3v', name: 'week_wed_val', type: 'text', x: 108, y: 122, width: 38, height: 18, zIndex: 11, props: { text: '11k', fontSize: 9, color: '#000000', align: 'center', fontFamily: T1.font } },

      { subId: 's1-wa-d4', name: 'week_thu_bg', type: 'rect', x: 152, y: 58, width: 38, height: 100, zIndex: 12, props: { bgColor: T1.accentSuccess, borderRadius: 19, borderColor: T1.cardBorder, borderSize: 0 } },
      { subId: 's1-wa-d4t', name: 'week_thu_lbl', type: 'text', x: 152, y: 62, width: 38, height: 18, zIndex: 13, props: { text: 'T', fontSize: 12, color: '#000000', fontStyle: 'bold', align: 'center', fontFamily: T1.font } },
      { subId: 's1-wa-d4v', name: 'week_thu_val', type: 'text', x: 152, y: 122, width: 38, height: 18, zIndex: 14, props: { text: '9.1k', fontSize: 9, color: '#000000', align: 'center', fontFamily: T1.font } },

      { subId: 's1-wa-d5', name: 'week_fri_bg', type: 'rect', x: 196, y: 58, width: 38, height: 100, zIndex: 15, props: { bgColor: T1.accentSuccess, borderRadius: 19, borderColor: T1.cardBorder, borderSize: 0 } },
      { subId: 's1-wa-d5t', name: 'week_fri_lbl', type: 'text', x: 196, y: 62, width: 38, height: 18, zIndex: 16, props: { text: 'F', fontSize: 12, color: '#000000', fontStyle: 'bold', align: 'center', fontFamily: T1.font } },
      { subId: 's1-wa-d5v', name: 'week_fri_val', type: 'text', x: 196, y: 122, width: 38, height: 18, zIndex: 17, props: { text: '7.3k', fontSize: 9, color: '#000000', align: 'center', fontFamily: T1.font } },

      // Inactive days (Sat / Sun)
      { subId: 's1-wa-d6', name: 'week_sat_bg', type: 'rect', x: 240, y: 58, width: 38, height: 100, zIndex: 18, props: { bgColor: T1.cardBgAlt, borderRadius: 19, borderColor: T1.cardBorder, borderSize: 1 } },
      { subId: 's1-wa-d6t', name: 'week_sat_lbl', type: 'text', x: 240, y: 62, width: 38, height: 18, zIndex: 19, props: { text: 'S', fontSize: 12, color: T1.textSecondary, align: 'center', fontFamily: T1.font } },

      { subId: 's1-wa-d7', name: 'week_sun_bg', type: 'rect', x: 284, y: 58, width: 38, height: 100, zIndex: 20, props: { bgColor: T1.cardBgAlt, borderRadius: 19, borderColor: T1.cardBorder, borderSize: 1 } },
      { subId: 's1-wa-d7t', name: 'week_sun_lbl', type: 'text', x: 284, y: 62, width: 38, height: 18, zIndex: 21, props: { text: 'S', fontSize: 12, color: T1.textSecondary, align: 'center', fontFamily: T1.font } }
    ]
  },

  // 4. CALENDAR SCHEDULE CARD â€” CLEAN AGENDA
  // Accent: Coral Red #FF4D5E for time; rest secondary
  {
    id: 'pkg-s1-schedule',
    name: 'Clean Agenda Schedule Card',
    category: 'style1-tactile',
    icon: '[SCH]',
    badge: 'Tactile Neumorphic',
    accentColor: T1.accentPrimary,
    description: 'True-black schedule card: bold time range, event title, coral accent vertical bar.',
    width: 330,
    height: 120,
    widgets: [
      {
        subId: 's1-sc-bg',
        name: 'schedule_card_bg',
        type: 'rect',
        x: 0, y: 0, width: 330, height: 120, zIndex: 0,
        props: createStyleCardProps(T1)
      },
      // Coral vertical indicator
      {
        subId: 's1-sc-bar',
        name: 'schedule_accent_bar',
        type: 'rect',
        x: 18, y: 18, width: 3, height: 84, zIndex: 1,
        props: { bgColor: T1.accentPrimary, borderRadius: 2 }
      },
      // Time Range â€” hero bold
      {
        subId: 's1-sc-time',
        name: 'schedule_time_val',
        type: 'text',
        x: 36, y: 18, width: 278, height: 32, zIndex: 2,
        props: { text: '08:00 - 09:00 AM', fontSize: 22, color: T1.textPrimary, fontStyle: 'bold', fontFamily: T1.font }
      },
      // Event Name
      {
        subId: 's1-sc-event',
        name: 'schedule_event_title',
        type: 'text',
        x: 36, y: 54, width: 278, height: 22, zIndex: 3,
        props: { text: 'Morning Yoga Session', fontSize: 15, color: T1.textSecondary, fontFamily: T1.font }
      },
      // Category label
      {
        subId: 's1-sc-badge',
        name: 'schedule_cat_badge',
        type: 'text',
        x: 36, y: 82, width: 278, height: 18, zIndex: 4,
        props: { text: 'CALENDAR', fontSize: 11, color: T1.accentPrimary, fontStyle: 'bold', fontFamily: T1.font, letterSpacing: 2 }
      }
    ]
  },

  // 5. STEPS ARC DIAL â€” TEAL HERO
  // Accent: Teal #38E1D0 (Steps)
  {
    id: 'pkg-s1-steps-dial',
    name: 'Steps Arc Dial Hero',
    category: 'style1-tactile',
    icon: '[STP]',
    badge: 'Tactile Neumorphic',
    accentColor: T1.accentSteps,
    description: 'True-black steps arc: thin teal arc 5px stroke, 8,240 steps 48px bold, goal progress label.',
    width: 330,
    height: 260,
    widgets: [
      {
        subId: 's1-sd-bg',
        name: 'steps_dial_bg',
        type: 'rect',
        x: 0, y: 0, width: 330, height: 260, zIndex: 0,
        props: createStyleCardProps(T1)
      },
      // Thin arc ring â€” 5px stroke
      {
        subId: 's1-sd-arc',
        name: 'steps_dial_arc',
        type: 'arc',
        x: 65, y: 18, width: 200, height: 200, zIndex: 1,
        props: { value: 82, min: 0, max: 100, color: T1.accentSteps, bgOpacity: 0.10, strokeWidth: 5 }
      },
      // Hero steps value (48px)
      {
        subId: 's1-sd-val',
        name: 'steps_dial_val',
        type: 'text',
        x: 70, y: 88, width: 190, height: 52, zIndex: 2,
        props: { text: '8,240', fontSize: 44, color: T1.textPrimary, fontStyle: 'bold', align: 'center', fontFamily: T1.font }
      },
      {
        subId: 's1-sd-lbl',
        name: 'steps_dial_lbl',
        type: 'text',
        x: 70, y: 144, width: 190, height: 18, zIndex: 3,
        props: { text: 'STEPS', fontSize: 11, color: T1.accentSteps, align: 'center', fontFamily: T1.font, letterSpacing: 4 }
      },
      // Goal progress
      {
        subId: 's1-sd-goal',
        name: 'steps_dial_goal',
        type: 'text',
        x: 20, y: 228, width: 290, height: 18, zIndex: 4,
        props: { text: '82% of 10,000 goal', fontSize: 12, color: T1.textSecondary, align: 'center', fontFamily: T1.font }
      }
    ]
  },

  // 6. VITALITY BIO CARD â€” RESTING HR
  // Accent: Coral Red #FF3B4E (Heart)
  {
    id: 'pkg-s1-vitality-flower',
    name: 'Vitality Resting HR Card',
    category: 'style1-tactile',
    icon: '[BIO]',
    badge: 'Tactile Neumorphic',
    accentColor: T1.accentHeart,
    description: 'True-black vitality card: resting HR 74 BPM large, HRV status, thin arc ring progress.',
    width: 330,
    height: 200,
    widgets: [
      {
        subId: 's1-vf-bg',
        name: 'vitality_card_bg',
        type: 'rect',
        x: 0, y: 0, width: 330, height: 200, zIndex: 0,
        props: createStyleCardProps(T1)
      },
      // Left: Label stack
      {
        subId: 's1-vf-icon',
        name: 'vitality_hr_icon',
        type: 'image',
        x: 22, y: 22, width: 28, height: 28, zIndex: 1,
        props: { src: ICON_HEART, opacity: 1 }
      },
      {
        subId: 's1-vf-title',
        name: 'vitality_hr_title',
        type: 'text',
        x: 58, y: 22, width: 180, height: 28, zIndex: 2,
        props: { text: 'Resting HR', fontSize: 18, color: T1.textPrimary, fontStyle: 'bold', fontFamily: T1.font }
      },
      // Hero BPM
      {
        subId: 's1-vf-val',
        name: 'vitality_hr_val',
        type: 'text',
        x: 22, y: 62, width: 180, height: 72, zIndex: 3,
        props: { text: '74', fontSize: 68, color: T1.accentHeart, fontStyle: 'bold', fontFamily: T1.font }
      },
      {
        subId: 's1-vf-unit',
        name: 'vitality_hr_unit',
        type: 'text',
        x: 22, y: 138, width: 180, height: 18, zIndex: 4,
        props: { text: 'BPM', fontSize: 12, color: T1.textSecondary, fontStyle: 'bold', fontFamily: T1.font, letterSpacing: 3 }
      },
      // Right: Thin arc ring
      {
        subId: 's1-vf-arc',
        name: 'vitality_hr_arc',
        type: 'arc',
        x: 200, y: 18, width: 114, height: 114, zIndex: 5,
        props: { value: 74, min: 40, max: 180, color: T1.accentHeart, bgOpacity: 0.10, strokeWidth: 5 }
      },
      // Status
      {
        subId: 's1-vf-status',
        name: 'vitality_status_lbl',
        type: 'text',
        x: 20, y: 150, width: 290, height: 18, zIndex: 4,
        props: { text: 'Resting Cardio State: Optimal (60-100 BPM)', fontSize: 11, color: T1.accentGreen, align: 'center', fontFamily: T1.font }
      }
    ]
  },


  // â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
  // STYLE 2: OLED SPORT COMPANION (9 PACKAGES)
  // Base: #000000 | Card: #111111 | Accent: single sport-specific per card
  // â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•

  // 7. INCOMING CALL â€” ANSWER / DECLINE
  // Dual accent: Green (answer) + Red (decline) â€” exception for call UI
  {
    id: 'pkg-s2-incoming-call',
    name: 'Incoming Call Answer Screen',
    category: 'style2-oled',
    icon: '[CALL]',
    badge: 'OLED Sport Minimal',
    accentColor: T2.accentSuccess,
    description: 'True-black incoming call: caller name 24px bold, large green answer + red decline buttons.',
    width: 330,
    height: 250,
    widgets: [
      {
        subId: 's2-ic-bg',
        name: 'incoming_call_bg',
        type: 'rect',
        x: 0, y: 0, width: 330, height: 250, zIndex: 0,
        props: createStyleCardProps(T2)
      },
      // Caller avatar circle
      {
        subId: 's2-ic-avatar',
        name: 'incoming_call_avatar',
        type: 'rect',
        x: 133, y: 18, width: 64, height: 64, zIndex: 1,
        props: { bgColor: T2.cardBgAlt, borderColor: T2.accentSuccess, borderSize: 2, borderRadius: 32 }
      },
      {
        subId: 's2-ic-avatar-txt',
        name: 'incoming_call_initials',
        type: 'text',
        x: 133, y: 34, width: 64, height: 26, zIndex: 2,
        props: { text: 'BH', fontSize: 20, color: T2.accentSuccess, fontStyle: 'bold', align: 'center', fontFamily: T2.font }
      },
      // Caller name â€” hero
      {
        subId: 's2-ic-name',
        name: 'incoming_caller_name',
        type: 'text',
        x: 20, y: 96, width: 290, height: 30, zIndex: 3,
        props: { text: 'Brian Hallen', fontSize: 24, color: T2.textPrimary, fontStyle: 'bold', align: 'center', fontFamily: T2.font }
      },
      {
        subId: 's2-ic-sub',
        name: 'incoming_call_status',
        type: 'text',
        x: 20, y: 130, width: 290, height: 18, zIndex: 4,
        props: { text: 'Incoming Call...', fontSize: 12, color: T2.textSecondary, align: 'center', fontFamily: T2.font }
      },
      // Decline Button (Red)
      {
        subId: 's2-ic-btn-decline',
        name: 'btn_call_decline',
        type: 'button',
        x: 48, y: 162, width: 72, height: 72, zIndex: 5,
        props: { text: '', bgColor: T2.accentHeart, borderRadius: 36 },
        onTap: { action: 'custom', label: 'Decline Call' }
      },
      {
        subId: 's2-ic-ico-decline',
        name: 'ico_call_decline',
        type: 'image',
        x: 64, y: 178, width: 40, height: 40, zIndex: 6,
        props: { src: ICON_PHONE_HANGUP, opacity: 1 }
      },
      // Accept Button (Green)
      {
        subId: 's2-ic-btn-accept',
        name: 'btn_call_accept',
        type: 'button',
        x: 210, y: 162, width: 72, height: 72, zIndex: 7,
        props: { text: '', bgColor: T2.accentSuccess, borderRadius: 36 },
        onTap: { action: 'custom', label: 'Answer Call' }
      },
      {
        subId: 's2-ic-ico-accept',
        name: 'ico_call_accept',
        type: 'image',
        x: 226, y: 178, width: 40, height: 40, zIndex: 8,
        props: { src: ICON_PHONE_ANSWER, opacity: 1 }
      }
    ]
  },

  // 8. ACTIVE CALL â€” IN-PROGRESS SCREEN
  // Accent: Red #FF3B4E (Heart/Danger) for hangup CTA
  {
    id: 'pkg-s2-active-call',
    name: 'Active Phone Call Screen',
    category: 'style2-oled',
    icon: '[TEL]',
    badge: 'OLED Sport Minimal',
    accentColor: T2.accentHeart,
    description: 'True-black in-call: name bold, duration timer coral red, mute + dialpad icons, large hangup CTA.',
    width: 330,
    height: 260,
    widgets: [
      {
        subId: 's2-ac-bg',
        name: 'active_call_bg',
        type: 'rect',
        x: 0, y: 0, width: 330, height: 260, zIndex: 0,
        props: createStyleCardProps(T2)
      },
      // Avatar
      {
        subId: 's2-ac-avatar',
        name: 'active_call_avatar',
        type: 'rect',
        x: 145, y: 18, width: 40, height: 40, zIndex: 1,
        props: { bgColor: T2.cardBgAlt, borderColor: T2.cardBorder, borderSize: 1, borderRadius: 20 }
      },
      {
        subId: 's2-ac-avatar-t',
        name: 'active_call_initials',
        type: 'text',
        x: 145, y: 26, width: 40, height: 20, zIndex: 2,
        props: { text: 'AS', fontSize: 14, color: T2.textSecondary, fontStyle: 'bold', align: 'center', fontFamily: T2.font }
      },
      // Caller name
      {
        subId: 's2-ac-name',
        name: 'active_call_name',
        type: 'text',
        x: 20, y: 68, width: 290, height: 28, zIndex: 3,
        props: { text: 'Ashley Smith', fontSize: 22, color: T2.textPrimary, fontStyle: 'bold', align: 'center', fontFamily: T2.font }
      },
      // Duration â€” coral accent
      {
        subId: 's2-ac-time',
        name: 'active_call_duration',
        type: 'text',
        x: 20, y: 100, width: 290, height: 22, zIndex: 4,
        props: { text: '10:32', fontSize: 20, color: T2.accentHeart, fontStyle: 'bold', align: 'center', fontFamily: T2.font }
      },
      // Utility: Mute
      {
        subId: 's2-ac-btn-mic',
        name: 'btn_call_mute',
        type: 'button',
        x: 50, y: 138, width: 56, height: 56, zIndex: 5,
        props: { text: '', bgColor: T2.cardBgAlt, borderRadius: 28, borderColor: T2.cardBorder, borderSize: 1 },
        onTap: { action: 'custom', label: 'Toggle Mute' }
      },
      {
        subId: 's2-ac-ico-mic',
        name: 'ico_call_mic',
        type: 'image',
        x: 65, y: 153, width: 26, height: 26, zIndex: 6,
        props: { src: ICON_MIC_MUTE, opacity: 1 }
      },
      // Utility: Dialpad
      {
        subId: 's2-ac-btn-dial',
        name: 'btn_call_dialpad',
        type: 'button',
        x: 224, y: 138, width: 56, height: 56, zIndex: 7,
        props: { text: '', bgColor: T2.cardBgAlt, borderRadius: 28, borderColor: T2.cardBorder, borderSize: 1 },
        onTap: { action: 'custom', label: 'Open Dialpad' }
      },
      {
        subId: 's2-ac-ico-dial',
        name: 'ico_call_dial',
        type: 'image',
        x: 239, y: 153, width: 26, height: 26, zIndex: 8,
        props: { src: ICON_DIALPAD, opacity: 1 }
      },
      // Hang Up CTA â€” large red
      {
        subId: 's2-ac-btn-hangup',
        name: 'btn_call_hangup',
        type: 'button',
        x: 129, y: 186, width: 72, height: 72, zIndex: 9,
        props: { text: '', bgColor: T2.accentHeart, borderRadius: 36 },
        onTap: { action: 'custom', label: 'Hang Up Call' }
      },
      {
        subId: 's2-ac-ico-hangup',
        name: 'ico_call_hangup',
        type: 'image',
        x: 145, y: 202, width: 40, height: 40, zIndex: 10,
        props: { src: ICON_PHONE_HANGUP, opacity: 1 }
      }
    ]
  },

  // 9. STEPS WAVEFORM â€” TEAL HERO
  // Accent: Teal #38E1D0 (Steps)
  {
    id: 'pkg-s2-steps-wave',
    name: 'Steps Daily Waveform',
    category: 'style2-oled',
    icon: '[STP]',
    badge: 'OLED Sport Minimal',
    accentColor: T2.accentSteps,
    description: 'True-black steps card: 5,620 steps 64px hero, teal accent, waveform chart below.',
    width: 330,
    height: 190,
    widgets: [
      {
        subId: 's2-sw-bg',
        name: 'steps_wave_bg',
        type: 'rect',
        x: 0, y: 0, width: 330, height: 190, zIndex: 0,
        props: createStyleCardProps(T2)
      },
      // Hero steps value
      {
        subId: 's2-sw-val',
        name: 'steps_wave_val',
        type: 'text',
        x: 20, y: 18, width: 250, height: 68, zIndex: 1,
        props: { text: '5,620', fontSize: 60, color: T2.textPrimary, fontStyle: 'bold', fontFamily: T2.font }
      },
      {
        subId: 's2-sw-lbl',
        name: 'steps_wave_lbl',
        type: 'text',
        x: 20, y: 88, width: 200, height: 18, zIndex: 2,
        props: { text: 'STEPS', fontSize: 11, color: T2.accentSteps, fontStyle: 'bold', fontFamily: T2.font, letterSpacing: 3 }
      },
      // Goal percentage badge (top right)
      {
        subId: 's2-sw-pct',
        name: 'steps_wave_pct',
        type: 'text',
        x: 260, y: 28, width: 56, height: 28, zIndex: 3,
        props: { text: '56%', fontSize: 20, color: T2.accentSteps, fontStyle: 'bold', align: 'right', fontFamily: T2.font }
      },
      // Waveform bar strip
      { subId: 's2-sw-b1', name: 'steps_bar1', type: 'rect', x: 20, y: 120, width: 8, height: 40, zIndex: 4, props: { bgColor: T2.accentSteps, borderRadius: 4 } },
      { subId: 's2-sw-b2', name: 'steps_bar2', type: 'rect', x: 34, y: 130, width: 8, height: 30, zIndex: 5, props: { bgColor: T2.cardBgAlt, borderRadius: 4 } },
      { subId: 's2-sw-b3', name: 'steps_bar3', type: 'rect', x: 48, y: 115, width: 8, height: 45, zIndex: 6, props: { bgColor: T2.accentSteps, borderRadius: 4 } },
      { subId: 's2-sw-b4', name: 'steps_bar4', type: 'rect', x: 62, y: 128, width: 8, height: 32, zIndex: 7, props: { bgColor: T2.cardBgAlt, borderRadius: 4 } },
      { subId: 's2-sw-b5', name: 'steps_bar5', type: 'rect', x: 76, y: 110, width: 8, height: 50, zIndex: 8, props: { bgColor: T2.accentSteps, borderRadius: 4 } },
      { subId: 's2-sw-b6', name: 'steps_bar6', type: 'rect', x: 90, y: 135, width: 8, height: 25, zIndex: 9, props: { bgColor: T2.cardBgAlt, borderRadius: 4 } },
      { subId: 's2-sw-b7', name: 'steps_bar7', type: 'rect', x: 104, y: 118, width: 8, height: 42, zIndex: 10, props: { bgColor: T2.accentSteps, borderRadius: 4 } },
      { subId: 's2-sw-b8', name: 'steps_bar8', type: 'rect', x: 118, y: 125, width: 8, height: 35, zIndex: 11, props: { bgColor: T2.cardBgAlt, borderRadius: 4 } },
      // Goal label
      {
        subId: 's2-sw-goal',
        name: 'steps_wave_goal',
        type: 'text',
        x: 200, y: 122, width: 115, height: 18, zIndex: 12,
        props: { text: 'Goal: 10,000', fontSize: 11, color: T2.textSecondary, align: 'right', fontFamily: T2.font }
      }
    ]
  },

  // 10. HEART RATE AUDIO EQ â€” BPM HERO
  // Accent: Coral Red #FF3B4E (Heart Rate)
  {
    id: 'pkg-s2-audio-eq',
    name: 'Heart Rate 118 BPM Display',
    category: 'style2-oled',
    icon: '[HR]',
    badge: 'OLED Sport Minimal',
    accentColor: T2.accentHeart,
    description: 'True-black HR card: 118 BPM 64px bold, coral red accent, thin EQ bars visualization below.',
    width: 330,
    height: 200,
    widgets: [
      {
        subId: 's2-eq-bg',
        name: 'audio_eq_bg',
        type: 'rect',
        x: 0, y: 0, width: 330, height: 200, zIndex: 0,
        props: createStyleCardProps(T2)
      },
      // Hero BPM (64px)
      {
        subId: 's2-eq-val',
        name: 'audio_eq_bpm_val',
        type: 'text',
        x: 20, y: 18, width: 290, height: 68, zIndex: 1,
        props: { text: '118', fontSize: 64, color: T2.textPrimary, fontStyle: 'bold', align: 'center', fontFamily: T2.font }
      },
      {
        subId: 's2-eq-lbl',
        name: 'audio_eq_bpm_lbl',
        type: 'text',
        x: 20, y: 88, width: 290, height: 18, zIndex: 2,
        props: { text: 'BPM', fontSize: 12, color: T2.accentHeart, align: 'center', fontFamily: T2.font, letterSpacing: 4 }
      },
      // EQ bars â€” thin 8px wide, coral red accent
      { subId: 's2-eq-b1', name: 'audio_eq_b1', type: 'rect', x: 38, y: 126, width: 8, height: 48, zIndex: 3, props: { bgColor: T2.accentHeart, borderRadius: 4 } },
      { subId: 's2-eq-b2', name: 'audio_eq_b2', type: 'rect', x: 70, y: 138, width: 8, height: 36, zIndex: 4, props: { bgColor: T2.cardBgAlt, borderRadius: 4 } },
      { subId: 's2-eq-b3', name: 'audio_eq_b3', type: 'rect', x: 102, y: 118, width: 8, height: 56, zIndex: 5, props: { bgColor: T2.accentHeart, borderRadius: 4 } },
      { subId: 's2-eq-b4', name: 'audio_eq_b4', type: 'rect', x: 134, y: 132, width: 8, height: 42, zIndex: 6, props: { bgColor: T2.cardBgAlt, borderRadius: 4 } },
      { subId: 's2-eq-b5', name: 'audio_eq_b5', type: 'rect', x: 166, y: 112, width: 8, height: 62, zIndex: 7, props: { bgColor: T2.accentHeart, borderRadius: 4 } },
      { subId: 's2-eq-b6', name: 'audio_eq_b6', type: 'rect', x: 198, y: 142, width: 8, height: 32, zIndex: 8, props: { bgColor: T2.cardBgAlt, borderRadius: 4 } },
      { subId: 's2-eq-b7', name: 'audio_eq_b7', type: 'rect', x: 230, y: 124, width: 8, height: 50, zIndex: 9, props: { bgColor: T2.accentHeart, borderRadius: 4 } },
      { subId: 's2-eq-b8', name: 'audio_eq_b8', type: 'rect', x: 262, y: 136, width: 8, height: 38, zIndex: 10, props: { bgColor: T2.cardBgAlt, borderRadius: 4 } }
    ]
  },

  // 11. QUICK TRANSFER â€” AMBER HERO
  // Accent: Amber #FF9F0A (Calories/Financial)
  {
    id: 'pkg-s2-quick-transfer',
    name: 'Quick Transfer Card',
    category: 'style2-oled',
    icon: '[PAY]',
    badge: 'OLED Sport Minimal',
    accentColor: T2.accentCalories,
    description: 'True-black transfer card: $250 48px bold amber, recipient name, full-width send CTA.',
    width: 330,
    height: 190,
    widgets: [
      {
        subId: 's2-qt-bg',
        name: 'transfer_card_bg',
        type: 'rect',
        x: 0, y: 0, width: 330, height: 190, zIndex: 0,
        props: createStyleCardProps(T2)
      },
      {
        subId: 's2-qt-hdr',
        name: 'transfer_hdr_lbl',
        type: 'text',
        x: 24, y: 18, width: 280, height: 18, zIndex: 1,
        props: { text: 'TRANSFER', fontSize: 11, color: T2.textSecondary, fontFamily: T2.font, letterSpacing: 3 }
      },
      // Amount hero
      {
        subId: 's2-qt-val',
        name: 'transfer_amount_val',
        type: 'text',
        x: 24, y: 40, width: 280, height: 56, zIndex: 2,
        props: { text: '$250', fontSize: 52, color: T2.accentCalories, fontStyle: 'bold', fontFamily: T2.font }
      },
      {
        subId: 's2-qt-rec',
        name: 'transfer_recipient_lbl',
        type: 'text',
        x: 24, y: 100, width: 280, height: 18, zIndex: 3,
        props: { text: 'To Ashley Smith', fontSize: 13, color: T2.textSecondary, fontFamily: T2.font }
      },
      // Send CTA
      {
        subId: 's2-qt-btn',
        name: 'btn_transfer_send',
        type: 'button',
        x: 20, y: 128, width: 290, height: 50, zIndex: 4,
        props: { text: 'Send Now', bgColor: T2.accentCalories, borderRadius: 25, fontSize: 16, fontStyle: 'bold' },
        onTap: { action: 'custom', label: 'Execute Transfer' }
      }
    ]
  },

  // 12. WEATHER CARD â€” AMBER TEMPERATURE HERO
  // Accent: Amber #FF9F0A (Calories/Weather)
  {
    id: 'pkg-s2-weather',
    name: 'Weather Temperature Hero',
    category: 'style2-oled',
    icon: '[WX]',
    badge: 'OLED Sport Minimal',
    accentColor: T2.accentCalories,
    description: 'True-black weather card: 27 C 52px bold amber, sun icon, condition + city minimal.',
    width: 330,
    height: 190,
    widgets: [
      {
        subId: 's2-wt-bg',
        name: 'weather_card_bg',
        type: 'rect',
        x: 0, y: 0, width: 330, height: 190, zIndex: 0,
        props: createStyleCardProps(T2)
      },
      // Sun icon (left)
      {
        subId: 's2-wt-icon',
        name: 'weather_sun_icon',
        type: 'image',
        x: 22, y: 22, width: 44, height: 44, zIndex: 1,
        props: { src: ICON_WEATHER_SUN, opacity: 1 }
      },
      // Condition label
      {
        subId: 's2-wt-cond',
        name: 'weather_condition_lbl',
        type: 'text',
        x: 78, y: 22, width: 230, height: 20, zIndex: 2,
        props: { text: 'SUNNY', fontSize: 11, color: T2.accentCalories, fontStyle: 'bold', fontFamily: T2.font, letterSpacing: 3 }
      },
      {
        subId: 's2-wt-city',
        name: 'weather_city_lbl',
        type: 'text',
        x: 78, y: 44, width: 230, height: 22, zIndex: 3,
        props: { text: 'New York, US', fontSize: 16, color: T2.textSecondary, fontFamily: T2.font }
      },
      // Temperature hero
      {
        subId: 's2-wt-temp',
        name: 'weather_temp_val',
        type: 'text',
        x: 20, y: 82, width: 290, height: 60, zIndex: 4,
        props: { text: '27 C', fontSize: 54, color: T2.textPrimary, fontStyle: 'bold', align: 'center', fontFamily: T2.font }
      },
      // Feels like
      {
        subId: 's2-wt-feel',
        name: 'weather_feels_lbl',
        type: 'text',
        x: 20, y: 148, width: 290, height: 18, zIndex: 5,
        props: { text: 'Feels like 29 C  Humidity 68%', fontSize: 11, color: T2.textSecondary, align: 'center', fontFamily: T2.font }
      }
    ]
  },

  // 13. GPS LOCATION CARD â€” TEAL MINIMAL
  // Accent: Teal #38E1D0 (Steps/Location)
  {
    id: 'pkg-s2-location',
    name: 'GPS Location Minimal Card',
    category: 'style2-oled',
    icon: '[GPS]',
    badge: 'OLED Sport Minimal',
    accentColor: T2.accentSteps,
    description: 'True-black GPS card: radar icon center, coordinates teal accent, accuracy minimal.',
    width: 330,
    height: 210,
    widgets: [
      {
        subId: 's2-loc-bg',
        name: 'location_card_bg',
        type: 'rect',
        x: 0, y: 0, width: 330, height: 210, zIndex: 0,
        props: createStyleCardProps(T2)
      },
      // Header
      {
        subId: 's2-loc-hdr',
        name: 'location_header_lbl',
        type: 'text',
        x: 22, y: 18, width: 280, height: 22, zIndex: 1,
        props: { text: 'LOCATION', fontSize: 11, color: T2.textSecondary, fontStyle: 'bold', fontFamily: T2.font, letterSpacing: 3 }
      },
      // Radar icon center
      {
        subId: 's2-loc-radar',
        name: 'location_radar_img',
        type: 'image',
        x: 125, y: 48, width: 80, height: 80, zIndex: 2,
        props: { src: ICON_RADAR, opacity: 1 }
      },
      // Coordinates â€” teal accent
      {
        subId: 's2-loc-coord',
        name: 'location_coords_lbl',
        type: 'text',
        x: 20, y: 144, width: 290, height: 20, zIndex: 3,
        props: { text: '40.7128 N,  74.0060 W', fontSize: 14, color: T2.accentSteps, fontStyle: 'bold', align: 'center', fontFamily: T2.font }
      },
      {
        subId: 's2-loc-acc',
        name: 'location_accuracy_lbl',
        type: 'text',
        x: 20, y: 170, width: 290, height: 18, zIndex: 4,
        props: { text: 'GPS  +/- 3m accuracy', fontSize: 11, color: T2.textSecondary, align: 'center', fontFamily: T2.font }
      }
    ]
  },

  // 14. BIOMETRIC LOCKSCREEN â€” CLOCK HERO
  // No accent mixing â€” white clock only
  {
    id: 'pkg-s2-lockscreen',
    name: 'Biometric Lockscreen Clock',
    category: 'style2-oled',
    icon: '[LOCK]',
    badge: 'OLED Sport Minimal',
    accentColor: T2.textPrimary,
    description: 'True-black lockscreen: 13:35 clock 64px hero, date, centered fingerprint, dim hint.',
    width: 330,
    height: 260,
    widgets: [
      {
        subId: 's2-ls-bg',
        name: 'lockscreen_card_bg',
        type: 'rect',
        x: 0, y: 0, width: 330, height: 260, zIndex: 0,
        props: createStyleCardProps(T2)
      },
      // Clock hero (64px)
      {
        subId: 's2-ls-clock',
        name: 'lockscreen_time_val',
        type: 'text',
        x: 20, y: 20, width: 290, height: 72, zIndex: 1,
        props: { text: '13:35', fontSize: 68, color: T2.textPrimary, fontStyle: 'bold', align: 'center', fontFamily: T2.font }
      },
      // Date
      {
        subId: 's2-ls-date',
        name: 'lockscreen_date_val',
        type: 'text',
        x: 20, y: 96, width: 290, height: 22, zIndex: 2,
        props: { text: 'MON, MAY 11', fontSize: 14, color: T2.textSecondary, align: 'center', fontFamily: T2.font, letterSpacing: 2 }
      },
      // Divider
      {
        subId: 's2-ls-div',
        name: 'lockscreen_divider',
        type: 'rect',
        x: 100, y: 126, width: 130, height: 1, zIndex: 3,
        props: { bgColor: T2.cardBorder, borderRadius: 0 }
      },
      // Fingerprint icon
      {
        subId: 's2-ls-fp',
        name: 'lockscreen_fingerprint_img',
        type: 'image',
        x: 133, y: 142, width: 64, height: 64, zIndex: 4,
        props: { src: ICON_FINGERPRINT, opacity: 1 }
      },
      {
        subId: 's2-ls-hint',
        name: 'lockscreen_hint_lbl',
        type: 'text',
        x: 20, y: 218, width: 290, height: 18, zIndex: 5,
        props: { text: 'Touch to unlock', fontSize: 11, color: T2.textMuted, align: 'center', fontFamily: T2.font }
      }
    ]
  },

  // 15. MINIMAL ANALOG CLOCK â€” TEAL HANDS
  // Accent: Teal #38E1D0 for minute + second hands
  {
    id: 'pkg-s2-minimal-analog',
    name: 'Minimal AMOLED Analog Clock',
    category: 'style2-oled',
    icon: '[CLK]',
    badge: 'OLED Sport Minimal',
    accentColor: T2.accentSteps,
    description: 'True-black analog clock: hour hand white, minute + second hands teal, tick marks only.',
    width: 330,
    height: 260,
    widgets: [
      {
        subId: 's2-ma-bg',
        name: 'minimal_analog_bg',
        type: 'rect',
        x: 0, y: 0, width: 330, height: 260, zIndex: 0,
        props: createStyleCardProps(T2)
      },
      {
        subId: 's2-ma-hdr',
        name: 'minimal_analog_hdr',
        type: 'text',
        x: 22, y: 14, width: 280, height: 18, zIndex: 1,
        props: { text: 'TIME', fontSize: 11, color: T2.textSecondary, fontStyle: 'bold', fontFamily: T2.font, letterSpacing: 3 }
      },
      {
        subId: 's2-ma-clock',
        name: 'minimal_analog_widget',
        type: 'clock',
        x: 65, y: 36, width: 200, height: 200, zIndex: 2,
        props: {
          mode: 'analog',
          dialColor: T2.cardBg,
          dialBorderColor: T2.cardBorder,
          handHourColor: T2.textPrimary,
          handMinuteColor: T2.accentSteps,
          handSecondColor: T2.accentSteps,
          showTickMarks: true,
          showDialNumbers: false,
          dialNumberColor: T2.textSecondary,
          dialNumberFontSize: 11
        }
      }
    ]
  },

  // â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
  // STYLE 3: CYBER MODULAR MATRIX (4 PACKAGES)
  // Base: #000000 | Card: #111111 | Accent: Lime for clock, contextual per pill
  // â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•

  // 16. CYBER WATCHFACE â€” LIME CLOCK HERO + 4 PILLS
  // Clock accent: Lime #CCFF00 | Each pill: own contextual accent
  {
    id: 'pkg-s3-cyber-watchface',
    name: 'Cyber Matrix Digital Watchface',
    category: 'style3-cyber',
    icon: '[PWR]',
    badge: 'Cyber Modular Pro',
    accentColor: T3.accentPrimary,
    description: 'True-black cyber face: 09:40 lime 64px bold, 4 data pills each with 1 contextual accent (HR/BAT/STP/CAL).',
    width: 330,
    height: 290,
    widgets: [
      {
        subId: 's3-cw-bg',
        name: 'cyber_wf_bg',
        type: 'rect',
        x: 0, y: 0, width: 330, height: 290, zIndex: 0,
        props: createStyleCardProps(T3)
      },
      // Date status
      {
        subId: 's3-cw-day',
        name: 'cyber_wf_day_lbl',
        type: 'text',
        x: 20, y: 16, width: 290, height: 18, zIndex: 1,
        props: { text: 'WED  OCT 04', fontSize: 11, color: T3.textSecondary, align: 'center', fontFamily: T3.font, letterSpacing: 3 }
      },
      // Clock hero â€” electric lime 64px
      {
        subId: 's3-cw-clock',
        name: 'cyber_wf_clock_val',
        type: 'text',
        x: 20, y: 36, width: 290, height: 80, zIndex: 2,
        props: { text: '09:40', fontSize: 72, color: T3.accentPrimary, fontStyle: 'bold', align: 'center', fontFamily: T3.font, letterSpacing: 2 }
      },
      // Divider
      {
        subId: 's3-cw-div',
        name: 'cyber_wf_divider',
        type: 'rect',
        x: 20, y: 124, width: 290, height: 1, zIndex: 3,
        props: { bgColor: T3.cardBorder, borderRadius: 0 }
      },
      // Pill 1: HR â€” coral red
      { subId: 's3-cw-p1-bg', name: 'cyber_p1_bg', type: 'rect', x: 20, y: 136, width: 140, height: 56, zIndex: 4, props: { bgColor: T3.cardBgAlt, borderColor: T3.accentHeart, borderSize: 1, borderRadius: 16 } },
      { subId: 's3-cw-p1-lbl', name: 'cyber_p1_lbl', type: 'text', x: 30, y: 142, width: 120, height: 16, zIndex: 5, props: { text: 'HEART RATE', fontSize: 9, color: T3.accentHeart, fontStyle: 'bold', fontFamily: T3.font, letterSpacing: 1 } },
      { subId: 's3-cw-p1-val', name: 'cyber_p1_val', type: 'text', x: 30, y: 158, width: 120, height: 22, zIndex: 6, props: { text: '88 BPM', fontSize: 16, color: T3.textPrimary, fontStyle: 'bold', fontFamily: T3.font } },
      // Pill 2: Battery â€” success green
      { subId: 's3-cw-p2-bg', name: 'cyber_p2_bg', type: 'rect', x: 170, y: 136, width: 140, height: 56, zIndex: 7, props: { bgColor: T3.cardBgAlt, borderColor: T3.accentSuccess, borderSize: 1, borderRadius: 16 } },
      { subId: 's3-cw-p2-lbl', name: 'cyber_p2_lbl', type: 'text', x: 180, y: 142, width: 120, height: 16, zIndex: 8, props: { text: 'BATTERY', fontSize: 9, color: T3.accentSuccess, fontStyle: 'bold', fontFamily: T3.font, letterSpacing: 1 } },
      { subId: 's3-cw-p2-val', name: 'cyber_p2_val', type: 'text', x: 180, y: 158, width: 120, height: 22, zIndex: 9, props: { text: '98% FULL', fontSize: 16, color: T3.textPrimary, fontStyle: 'bold', fontFamily: T3.font } },
      // Pill 3: Steps â€” teal
      { subId: 's3-cw-p3-bg', name: 'cyber_p3_bg', type: 'rect', x: 20, y: 204, width: 140, height: 56, zIndex: 10, props: { bgColor: T3.cardBgAlt, borderColor: T3.accentSteps, borderSize: 1, borderRadius: 16 } },
      { subId: 's3-cw-p3-lbl', name: 'cyber_p3_lbl', type: 'text', x: 30, y: 210, width: 120, height: 16, zIndex: 11, props: { text: 'STEPS', fontSize: 9, color: T3.accentSteps, fontStyle: 'bold', fontFamily: T3.font, letterSpacing: 1 } },
      { subId: 's3-cw-p3-val', name: 'cyber_p3_val', type: 'text', x: 30, y: 226, width: 120, height: 22, zIndex: 12, props: { text: '3,189', fontSize: 16, color: T3.textPrimary, fontStyle: 'bold', fontFamily: T3.font } },
      // Pill 4: Calories â€” amber
      { subId: 's3-cw-p4-bg', name: 'cyber_p4_bg', type: 'rect', x: 170, y: 204, width: 140, height: 56, zIndex: 13, props: { bgColor: T3.cardBgAlt, borderColor: T3.accentCalories, borderSize: 1, borderRadius: 16 } },
      { subId: 's3-cw-p4-lbl', name: 'cyber_p4_lbl', type: 'text', x: 180, y: 210, width: 120, height: 16, zIndex: 14, props: { text: 'CALORIES', fontSize: 9, color: T3.accentCalories, fontStyle: 'bold', fontFamily: T3.font, letterSpacing: 1 } },
      { subId: 's3-cw-p4-val', name: 'cyber_p4_val', type: 'text', x: 180, y: 226, width: 120, height: 22, zIndex: 15, props: { text: '391 KCAL', fontSize: 16, color: T3.textPrimary, fontStyle: 'bold', fontFamily: T3.font } }
    ]
  },

  // 17. SPLIT SPORT DASHBOARD â€” DUAL VERTICAL CARDS
  // Accent: Lime (pace) + Amber (calories) â€” split layout, each card has 1 accent
  {
    id: 'pkg-s3-split-activity',
    name: 'Split Sport Dashboard',
    category: 'style3-cyber',
    icon: '[RUN]',
    badge: 'Cyber Modular Pro',
    accentColor: T3.accentPrimary,
    description: 'True-black dual-card layout: left=pace 42px lime, right=session timer + calories amber.',
    width: 330,
    height: 230,
    widgets: [
      // Left card: Pace â€” lime accent
      {
        subId: 's3-sa-bg-left',
        name: 'split_left_bg',
        type: 'rect',
        x: 0, y: 0, width: 158, height: 230, zIndex: 0,
        props: createStyleCardProps(T3)
      },
      {
        subId: 's3-sa-pace-lbl',
        name: 'split_pace_lbl',
        type: 'text',
        x: 14, y: 18, width: 130, height: 18, zIndex: 1,
        props: { text: 'SPEED PACE', fontSize: 9, color: T3.accentPrimary, fontStyle: 'bold', fontFamily: T3.font, letterSpacing: 1 }
      },
      {
        subId: 's3-sa-pace-val',
        name: 'split_pace_val',
        type: 'text',
        x: 14, y: 38, width: 130, height: 44, zIndex: 2,
        props: { text: '5:42', fontSize: 40, color: T3.textPrimary, fontStyle: 'bold', fontFamily: T3.font }
      },
      {
        subId: 's3-sa-pace-unit',
        name: 'split_pace_unit',
        type: 'text',
        x: 14, y: 84, width: 130, height: 18, zIndex: 3,
        props: { text: 'MIN/KM', fontSize: 10, color: T3.accentPrimary, fontStyle: 'bold', fontFamily: T3.font, letterSpacing: 1 }
      },
      {
        subId: 's3-sa-dist-val',
        name: 'split_dist_val',
        type: 'text',
        x: 14, y: 148, width: 130, height: 32, zIndex: 4,
        props: { text: '4.2 KM', fontSize: 24, color: T3.textPrimary, fontStyle: 'bold', fontFamily: T3.font }
      },
      {
        subId: 's3-sa-alt-val',
        name: 'split_alt_val',
        type: 'text',
        x: 14, y: 186, width: 130, height: 18, zIndex: 5,
        props: { text: 'ELEV +142M', fontSize: 11, color: T3.textSecondary, fontFamily: T3.font }
      },
      // Right card: Timer â€” amber accent
      {
        subId: 's3-sa-bg-right',
        name: 'split_right_bg',
        type: 'rect',
        x: 172, y: 0, width: 158, height: 230, zIndex: 6,
        props: createStyleCardProps(T3)
      },
      {
        subId: 's3-sa-time-lbl',
        name: 'split_timer_lbl',
        type: 'text',
        x: 186, y: 18, width: 130, height: 18, zIndex: 7,
        props: { text: 'SESSION TIMER', fontSize: 9, color: T3.accentCalories, fontStyle: 'bold', fontFamily: T3.font, letterSpacing: 1 }
      },
      {
        subId: 's3-sa-time-val',
        name: 'split_timer_val',
        type: 'text',
        x: 186, y: 38, width: 130, height: 36, zIndex: 8,
        props: { text: '00:32:18', fontSize: 24, color: T3.accentCalories, fontStyle: 'bold', fontFamily: T3.font }
      },
      {
        subId: 's3-sa-cal-lbl',
        name: 'split_cal_lbl',
        type: 'text',
        x: 186, y: 148, width: 130, height: 18, zIndex: 9,
        props: { text: 'CALORIES', fontSize: 9, color: T3.accentCalories, fontStyle: 'bold', fontFamily: T3.font, letterSpacing: 1 }
      },
      {
        subId: 's3-sa-cal-val',
        name: 'split_cal_val',
        type: 'text',
        x: 186, y: 168, width: 130, height: 32, zIndex: 10,
        props: { text: '420 KCAL', fontSize: 22, color: T3.textPrimary, fontStyle: 'bold', fontFamily: T3.font }
      }
    ]
  },

  // 18. MULTI-RING BIOMETRIC DASHBOARD â€” 3 THIN RINGS
  // Each ring: 1 contextual accent (HR red, Steps teal, Calories amber)
  {
    id: 'pkg-s3-multi-ring-pro',
    name: 'Triple Activity Rings Dashboard',
    category: 'style3-cyber',
    icon: '[ACT]',
    badge: 'Cyber Modular Pro',
    accentColor: T3.accentHeart,
    description: 'True-black triple rings: HR 88% coral, Steps 68% teal, Calories 75% amber â€” 5px thin strokes, center %.',
    width: 330,
    height: 270,
    widgets: [
      {
        subId: 's3-mr-bg',
        name: 'multi_ring_card_bg',
        type: 'rect',
        x: 0, y: 0, width: 330, height: 270, zIndex: 0,
        props: createStyleCardProps(T3)
      },
      // Title
      {
        subId: 's3-mr-title',
        name: 'multi_ring_title',
        type: 'text',
        x: 20, y: 16, width: 290, height: 18, zIndex: 1,
        props: { text: 'ACTIVITY RINGS', fontSize: 11, color: T3.textSecondary, align: 'center', fontFamily: T3.font, letterSpacing: 3 }
      },
      // Triple concentric rings â€” thin 5px stroke, each 1 accent
      {
        subId: 's3-mr-rings',
        name: 'multi_ring_widget',
        type: 'activity_rings',
        x: 65, y: 36, width: 200, height: 200, zIndex: 2,
        props: {
          ring1Enabled: true, ring1Value: 88, ring1Max: 100, ring1Color: T3.accentHeart, ring1BgColor: '#1C0A0A', ring1Thickness: 5,
          ring2Enabled: true, ring2Value: 68, ring2Max: 100, ring2Color: T3.accentSteps, ring2BgColor: '#0A1C1A', ring2Thickness: 5,
          ring3Enabled: true, ring3Value: 75, ring3Max: 100, ring3Color: T3.accentCalories, ring3BgColor: '#1C120A', ring3Thickness: 5,
          showCenterText: true, centerMode: 'custom', centerCustomText: '88%', centerSubText: 'MOVE',
          centerColor: T3.textPrimary, centerSubColor: T3.accentHeart, centerFontSize: 28, centerSubFontSize: 11
        }
      },
      // Footer legend â€” 1 per ring
      {
        subId: 's3-mr-legend1',
        name: 'multi_ring_legend1',
        type: 'text',
        x: 20, y: 244, width: 90, height: 16, zIndex: 3,
        props: { text: 'HR  88%', fontSize: 11, color: T3.accentHeart, fontStyle: 'bold', align: 'center', fontFamily: T3.font }
      },
      {
        subId: 's3-mr-legend2',
        name: 'multi_ring_legend2',
        type: 'text',
        x: 120, y: 244, width: 90, height: 16, zIndex: 4,
        props: { text: 'STP  68%', fontSize: 11, color: T3.accentSteps, fontStyle: 'bold', align: 'center', fontFamily: T3.font }
      },
      {
        subId: 's3-mr-legend3',
        name: 'multi_ring_legend3',
        type: 'text',
        x: 220, y: 244, width: 90, height: 16, zIndex: 5,
        props: { text: 'CAL  75%', fontSize: 11, color: T3.accentCalories, fontStyle: 'bold', align: 'center', fontFamily: T3.font }
      }
    ]
  },

  // 19. TACTICAL COMPASS â€” HEADING HERO
  // Accent: Warning Yellow #FFD60A (altitude/compass)
  {
    id: 'pkg-s3-tactical-compass',
    name: 'Tactical Heading Compass',
    category: 'style3-cyber',
    icon: '[NAV]',
    badge: 'Cyber Modular Pro',
    accentColor: T3.accentWarning,
    description: 'True-black compass card: 315 NW heading 36px bold yellow, compass icon, altitude + baro data.',
    width: 330,
    height: 240,
    widgets: [
      {
        subId: 's3-tc-bg',
        name: 'tactical_compass_bg',
        type: 'rect',
        x: 0, y: 0, width: 330, height: 240, zIndex: 0,
        props: createStyleCardProps(T3)
      },
      // Label
      {
        subId: 's3-tc-lbl',
        name: 'tactical_compass_lbl',
        type: 'text',
        x: 20, y: 16, width: 290, height: 18, zIndex: 1,
        props: { text: 'HEADING', fontSize: 11, color: T3.textSecondary, align: 'center', fontFamily: T3.font, letterSpacing: 3 }
      },
      // Compass icon
      {
        subId: 's3-tc-compass',
        name: 'tactical_compass_img',
        type: 'image',
        x: 125, y: 36, width: 80, height: 80, zIndex: 2,
        props: { src: ICON_COMPASS, opacity: 1 }
      },
      // Heading hero â€” yellow
      {
        subId: 's3-tc-heading',
        name: 'tactical_heading_val',
        type: 'text',
        x: 20, y: 128, width: 290, height: 40, zIndex: 3,
        props: { text: '315  NW', fontSize: 36, color: T3.accentWarning, fontStyle: 'bold', align: 'center', fontFamily: T3.font }
      },
      // Altitude row
      {
        subId: 's3-tc-baro',
        name: 'tactical_baro_val',
        type: 'text',
        x: 20, y: 174, width: 290, height: 20, zIndex: 4,
        props: { text: 'ALT 1,420M    BARO 1013 HPA', fontSize: 12, color: T3.textSecondary, align: 'center', fontFamily: T3.font }
      },
      // Waypoint
      {
        subId: 's3-tc-gps',
        name: 'tactical_gps_val',
        type: 'text',
        x: 20, y: 200, width: 290, height: 18, zIndex: 5,
        props: { text: 'WAYPOINT: CAMP 02 LOCKED', fontSize: 11, color: T3.accentWarning, align: 'center', fontFamily: T3.font, letterSpacing: 1 }
      }
    ]
  }
];

