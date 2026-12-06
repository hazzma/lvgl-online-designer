// ═══════════════════════════════════════════════════════════════════════════
// VOLTA V1 — MODULAR WIDGET BUNDLES & FULL OS TEMPLATE (WatchForge / LVGL v8)
// Kanvas dasar: 330px · Palet: #000000 / #0c101c / #161b26 / #1e293b
// Teks: #FFFFFF (primer) · #94a3b8 (sekunder) · Aksen: #FF4D00 / #3b82f6 / #f59e0b / #ef4444
// ═══════════════════════════════════════════════════════════════════════════

// ── 1 · MUSIC PLAYER ───────────────────────────────────────────────────────
export const VOLTA_AUDIO_DECK = {
  id: 'pkg-volta-audio-deck',
  name: 'Volta Audio Deck',
  category: 'media',
  series: 'volta',
  categoryGroup: 'volta',
  icon: '🎵',
  badge: 'Audio Deck',
  accentColor: '#FF4D00',
  description: 'Full music player dengan artwork vinil, scrubber progres, dan transport control tri-band.',
  width: 330,
  height: 240,
  widgets: [
    {
      subId: 'bg-card',
      name: 'card_bg',
      type: 'rect',
      x: 0,
      y: 0,
      width: 330,
      height: 240,
      zIndex: 0,
      props: { bgColor: '#000000', borderColor: '#1e293b', borderSize: 1, borderRadius: 22, opacity: 1 }
    },
    {
      subId: 'art-bg',
      name: 'artwork_base',
      type: 'rect',
      x: 20,
      y: 20,
      width: 90,
      height: 90,
      zIndex: 1,
      props: { bgColor: '#161b26', borderColor: '#1e293b', borderSize: 1, borderRadius: 16, opacity: 1 }
    },
    {
      subId: 'art-accent',
      name: 'artwork_accent',
      type: 'rect',
      x: 40,
      y: 40,
      width: 50,
      height: 50,
      zIndex: 2,
      props: { bgColor: '#FF4D00', borderColor: '#FF4D00', borderSize: 0, borderRadius: 16, opacity: 1 }
    },
    {
      subId: 'art-hole',
      name: 'artwork_vinyl_hole',
      type: 'rect',
      x: 57,
      y: 57,
      width: 16,
      height: 16,
      zIndex: 3,
      props: { bgColor: '#000000', borderColor: '#000000', borderSize: 0, borderRadius: 8, opacity: 1 }
    },
    {
      subId: 't-title',
      name: 'track_title',
      type: 'text',
      x: 126,
      y: 26,
      width: 184,
      height: 22,
      zIndex: 4,
      props: { text: 'MIDNIGHT TRANSIT', color: '#FFFFFF', fontSize: 16, fontStyle: 'bold', align: 'left' }
    },
    {
      subId: 't-artist',
      name: 'track_artist',
      type: 'text',
      x: 126,
      y: 50,
      width: 184,
      height: 16,
      zIndex: 5,
      props: { text: 'VOLT KID', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'left' }
    },
    {
      subId: 'chip-eq',
      name: 'chip_eq',
      type: 'button',
      x: 126,
      y: 72,
      width: 72,
      height: 24,
      zIndex: 6,
      props: {
        text: '[EQ] ON',
        label: '[EQ] ON',
        bgColor: '#161b26',
        color: '#FF4D00',
        labelColor: '#FF4D00',
        borderRadius: 8,
        fontSize: 11
      }
    },
    {
      subId: 'chip-flac',
      name: 'chip_flac',
      type: 'button',
      x: 204,
      y: 72,
      width: 72,
      height: 24,
      zIndex: 7,
      props: {
        text: 'FLAC',
        label: 'FLAC',
        bgColor: '#0c101c',
        color: '#94a3b8',
        labelColor: '#94a3b8',
        borderRadius: 8,
        fontSize: 11
      }
    },
    {
      subId: 'scrubber',
      name: 'progress_scrubber',
      type: 'slider',
      x: 20,
      y: 116,
      width: 290,
      height: 18,
      zIndex: 8,
      props: { value: 42, min: 0, max: 100, trackColor: '#161b26', progressColor: '#FF4D00', knobColor: '#FFFFFF' }
    },
    {
      subId: 't-cur',
      name: 'time_current',
      type: 'text',
      x: 20,
      y: 138,
      width: 80,
      height: 16,
      zIndex: 9,
      props: { text: '01:32', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'left' }
    },
    {
      subId: 't-dur',
      name: 'time_duration',
      type: 'text',
      x: 230,
      y: 138,
      width: 80,
      height: 16,
      zIndex: 10,
      props: { text: '03:42', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'right' }
    },
    {
      subId: 'btn-prev',
      name: 'btn_prev',
      type: 'button',
      x: 52,
      y: 168,
      width: 64,
      height: 52,
      zIndex: 11,
      props: {
        text: '<<',
        label: '<<',
        bgColor: '#0c101c',
        color: '#FFFFFF',
        labelColor: '#FFFFFF',
        borderRadius: 16,
        fontSize: 16
      }
    },
    {
      subId: 'btn-play',
      name: 'btn_play',
      type: 'button',
      x: 133,
      y: 168,
      width: 64,
      height: 52,
      zIndex: 12,
      props: {
        text: '[>]',
        label: '[>]',
        bgColor: '#FF4D00',
        color: '#000000',
        labelColor: '#000000',
        borderRadius: 16,
        fontSize: 18
      }
    },
    {
      subId: 'btn-next',
      name: 'btn_next',
      type: 'button',
      x: 214,
      y: 168,
      width: 64,
      height: 52,
      zIndex: 13,
      props: {
        text: '>>',
        label: '>>',
        bgColor: '#0c101c',
        color: '#FFFFFF',
        labelColor: '#FFFFFF',
        borderRadius: 16,
        fontSize: 16
      }
    },
  ],
};

// ── 2 · RUNNING MODE ───────────────────────────────────────────────────────
export const VOLTA_RUN_METRICS = {
  id: 'pkg-volta-run-metrics',
  name: 'Volta Run Telemetry',
  category: 'fitness',
  series: 'volta',
  categoryGroup: 'volta',
  icon: '🏃',
  badge: 'Run Telemetry',
  accentColor: '#FF4D00',
  description: 'Dashboard lari penuh: jarak raksasa, gauge target, pace/BPM, cincin aktivitas, dan auto-lap.',
  width: 330,
  height: 350,
  widgets: [
    {
      subId: 'bg-card',
      name: 'card_bg',
      type: 'rect',
      x: 0,
      y: 0,
      width: 330,
      height: 350,
      zIndex: 0,
      props: { bgColor: '#000000', borderColor: '#1e293b', borderSize: 1, borderRadius: 22, opacity: 1 }
    },
    {
      subId: 'chip-run',
      name: 'chip_mode',
      type: 'button',
      x: 20,
      y: 20,
      width: 108,
      height: 28,
      zIndex: 1,
      props: {
        text: '[RUN] ACTIVE',
        label: '[RUN] ACTIVE',
        bgColor: '#FF4D00',
        color: '#000000',
        labelColor: '#000000',
        borderRadius: 8,
        fontSize: 11
      }
    },
    {
      subId: 'chip-gps',
      name: 'chip_gps',
      type: 'button',
      x: 202,
      y: 20,
      width: 108,
      height: 28,
      zIndex: 2,
      props: {
        text: 'GPS LOCKED',
        label: 'GPS LOCKED',
        bgColor: '#0c101c',
        color: '#94a3b8',
        labelColor: '#94a3b8',
        borderRadius: 8,
        fontSize: 11
      }
    },
    {
      subId: 't-dist',
      name: 'distance_value',
      type: 'text',
      x: 20,
      y: 64,
      width: 190,
      height: 56,
      zIndex: 3,
      props: { text: '12.4', color: '#FFFFFF', fontSize: 48, fontStyle: 'bold', align: 'left' }
    },
    {
      subId: 't-dist-unit',
      name: 'distance_unit',
      type: 'text',
      x: 214,
      y: 92,
      width: 60,
      height: 24,
      zIndex: 4,
      props: { text: 'KM', color: '#94a3b8', fontSize: 16, fontStyle: 'normal', align: 'left' }
    },
    {
      subId: 'arc-goal',
      name: 'goal_gauge',
      type: 'arc',
      x: 230,
      y: 60,
      width: 80,
      height: 80,
      zIndex: 5,
      props: {
        value: 78,
        trackColor: '#161b26',
        bgArcColor: '#161b26',
        arcColor: '#FF4D00',
        arcWidth: 8,
        thickness: 8,
        rotation: 0,
        showValue: false
      }
    },
    {
      subId: 't-goal-pct',
      name: 'goal_percent',
      type: 'text',
      x: 230,
      y: 88,
      width: 80,
      height: 24,
      zIndex: 6,
      props: { text: '78%', color: '#FFFFFF', fontSize: 14, fontStyle: 'bold', align: 'center' }
    },
    {
      subId: 'div-1',
      name: 'divider_1',
      type: 'rect',
      x: 20,
      y: 160,
      width: 290,
      height: 1,
      zIndex: 7,
      props: { bgColor: '#1e293b', borderColor: '#1e293b', borderSize: 0, borderRadius: 0, opacity: 1 }
    },
    {
      subId: 'lbl-time',
      name: 'label_time',
      type: 'text',
      x: 20,
      y: 176,
      width: 96,
      height: 14,
      zIndex: 8,
      props: { text: 'TIME', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'center' }
    },
    {
      subId: 'val-time',
      name: 'value_time',
      type: 'text',
      x: 20,
      y: 192,
      width: 96,
      height: 30,
      zIndex: 9,
      props: { text: '58:12', color: '#FFFFFF', fontSize: 24, fontStyle: 'bold', align: 'center' }
    },
    {
      subId: 'lbl-pace',
      name: 'label_pace',
      type: 'text',
      x: 117,
      y: 176,
      width: 96,
      height: 14,
      zIndex: 10,
      props: { text: 'PACE', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'center' }
    },
    {
      subId: 'val-pace',
      name: 'value_pace',
      type: 'text',
      x: 117,
      y: 192,
      width: 96,
      height: 30,
      zIndex: 11,
      props: { text: "4'42\"", color: '#FF4D00', fontSize: 24, fontStyle: 'bold', align: 'center' }
    },
    {
      subId: 'lbl-hr',
      name: 'label_heart',
      type: 'text',
      x: 214,
      y: 176,
      width: 96,
      height: 14,
      zIndex: 12,
      props: { text: 'HEART', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'center' }
    },
    {
      subId: 'val-hr',
      name: 'value_heart',
      type: 'text',
      x: 214,
      y: 192,
      width: 96,
      height: 30,
      zIndex: 13,
      props: { text: '152', color: '#FFFFFF', fontSize: 24, fontStyle: 'bold', align: 'center' }
    },
    {
      subId: 'div-2',
      name: 'divider_2',
      type: 'rect',
      x: 20,
      y: 238,
      width: 290,
      height: 1,
      zIndex: 14,
      props: { bgColor: '#1e293b', borderColor: '#1e293b', borderSize: 0, borderRadius: 0, opacity: 1 }
    },
    {
      subId: 'rings-fit',
      name: 'fitness_rings',
      type: 'activity_rings',
      x: 20,
      y: 254,
      width: 72,
      height: 72,
      zIndex: 15,
      props: {
        ring1Value: 92,
        ring1Color: '#FF4D00',
        ring1Thickness: 6,
        ring2Value: 61,
        ring2Color: '#FFFFFF',
        ring2Thickness: 5,
        ring3Value: 34,
        ring3Color: '#94a3b8',
        ring3Thickness: 4,
        showCenterText: false
      }
    },
    {
      subId: 'lbl-cad',
      name: 'label_cadence',
      type: 'text',
      x: 108,
      y: 256,
      width: 110,
      height: 14,
      zIndex: 16,
      props: { text: 'CADENCE', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'left' }
    },
    {
      subId: 'val-cad',
      name: 'value_cadence',
      type: 'text',
      x: 108,
      y: 272,
      width: 110,
      height: 24,
      zIndex: 17,
      props: { text: '178 SPM', color: '#FFFFFF', fontSize: 16, fontStyle: 'bold', align: 'left' }
    },
    {
      subId: 'lbl-elev',
      name: 'label_elev',
      type: 'text',
      x: 108,
      y: 302,
      width: 110,
      height: 14,
      zIndex: 18,
      props: { text: 'ELEV GAIN', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'left' }
    },
    {
      subId: 'val-elev',
      name: 'value_elev',
      type: 'text',
      x: 108,
      y: 318,
      width: 110,
      height: 22,
      zIndex: 19,
      props: { text: '128 M', color: '#FF4D00', fontSize: 16, fontStyle: 'bold', align: 'left' }
    },
    {
      subId: 'lbl-lap',
      name: 'label_autolap',
      type: 'text',
      x: 236,
      y: 256,
      width: 74,
      height: 14,
      zIndex: 20,
      props: { text: 'AUTO LAP', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'center' }
    },
    {
      subId: 'sw-lap',
      name: 'switch_autolap',
      type: 'switch',
      x: 249,
      y: 278,
      width: 48,
      height: 24,
      zIndex: 21,
      props: { checked: true, trackColor: '#161b26', inactiveColor: '#161b26', activeColor: '#FF4D00', knobColor: '#FFFFFF' }
    },
    {
      subId: 'val-lapdist',
      name: 'value_lapdist',
      type: 'text',
      x: 236,
      y: 312,
      width: 74,
      height: 14,
      zIndex: 22,
      props: { text: '1.0 KM', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'center' }
    },
  ],
};

// ── 3 · SWIMMING MODE ──────────────────────────────────────────────────────
export const VOLTA_SWIM_METRICS = {
  id: 'pkg-volta-swim-metrics',
  name: 'Volta Pool Session',
  category: 'fitness',
  series: 'volta',
  categoryGroup: 'volta',
  icon: '🏊',
  badge: 'Pool Session',
  accentColor: '#3b82f6',
  description: 'Sesi kolam renang: total jarak meter, gauge lap, SWOLF score, dan detak jantung.',
  width: 330,
  height: 240,
  widgets: [
    {
      subId: 'bg-card',
      name: 'card_bg',
      type: 'rect',
      x: 0,
      y: 0,
      width: 330,
      height: 240,
      zIndex: 0,
      props: { bgColor: '#000000', borderColor: '#1e293b', borderSize: 1, borderRadius: 22, opacity: 1 }
    },
    {
      subId: 'chip-pool',
      name: 'chip_pool',
      type: 'button',
      x: 20,
      y: 20,
      width: 104,
      height: 28,
      zIndex: 1,
      props: {
        text: 'POOL 50M',
        label: 'POOL 50M',
        bgColor: '#0c101c',
        color: '#3b82f6',
        labelColor: '#3b82f6',
        borderRadius: 8,
        fontSize: 11
      }
    },
    {
      subId: 'chip-stroke',
      name: 'chip_stroke',
      type: 'button',
      x: 206,
      y: 20,
      width: 104,
      height: 28,
      zIndex: 2,
      props: {
        text: 'FREESTYLE',
        label: 'FREESTYLE',
        bgColor: '#0c101c',
        color: '#94a3b8',
        labelColor: '#94a3b8',
        borderRadius: 8,
        fontSize: 11
      }
    },
    {
      subId: 't-dist',
      name: 'distance_value',
      type: 'text',
      x: 20,
      y: 64,
      width: 200,
      height: 56,
      zIndex: 3,
      props: { text: '1750', color: '#FFFFFF', fontSize: 48, fontStyle: 'bold', align: 'left' }
    },
    {
      subId: 't-unit',
      name: 'distance_unit',
      type: 'text',
      x: 224,
      y: 92,
      width: 50,
      height: 24,
      zIndex: 4,
      props: { text: 'M', color: '#94a3b8', fontSize: 16, fontStyle: 'normal', align: 'left' }
    },
    {
      subId: 'arc-laps',
      name: 'lap_gauge',
      type: 'arc',
      x: 230,
      y: 60,
      width: 80,
      height: 80,
      zIndex: 5,
      props: {
        value: 70,
        trackColor: '#161b26',
        bgArcColor: '#161b26',
        arcColor: '#3b82f6',
        arcWidth: 8,
        thickness: 8,
        rotation: 0,
        showValue: false
      }
    },
    {
      subId: 't-laps',
      name: 'lap_count',
      type: 'text',
      x: 230,
      y: 88,
      width: 80,
      height: 24,
      zIndex: 6,
      props: { text: '14/20', color: '#FFFFFF', fontSize: 14, fontStyle: 'bold', align: 'center' }
    },
    {
      subId: 'div-1',
      name: 'divider_1',
      type: 'rect',
      x: 20,
      y: 160,
      width: 290,
      height: 1,
      zIndex: 7,
      props: { bgColor: '#1e293b', borderColor: '#1e293b', borderSize: 0, borderRadius: 0, opacity: 1 }
    },
    {
      subId: 'lbl-laps',
      name: 'label_laps',
      type: 'text',
      x: 20,
      y: 176,
      width: 96,
      height: 14,
      zIndex: 8,
      props: { text: 'LAPS', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'center' }
    },
    {
      subId: 'val-laps',
      name: 'value_laps',
      type: 'text',
      x: 20,
      y: 192,
      width: 96,
      height: 30,
      zIndex: 9,
      props: { text: '14', color: '#FFFFFF', fontSize: 24, fontStyle: 'bold', align: 'center' }
    },
    {
      subId: 'lbl-swolf',
      name: 'label_swolf',
      type: 'text',
      x: 117,
      y: 176,
      width: 96,
      height: 14,
      zIndex: 10,
      props: { text: 'SWOLF', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'center' }
    },
    {
      subId: 'val-swolf',
      name: 'value_swolf',
      type: 'text',
      x: 117,
      y: 192,
      width: 96,
      height: 30,
      zIndex: 11,
      props: { text: '42', color: '#3b82f6', fontSize: 24, fontStyle: 'bold', align: 'center' }
    },
    {
      subId: 'lbl-hr',
      name: 'label_heart',
      type: 'text',
      x: 214,
      y: 176,
      width: 96,
      height: 14,
      zIndex: 12,
      props: { text: 'HEART', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'center' }
    },
    {
      subId: 'val-hr',
      name: 'value_heart',
      type: 'text',
      x: 214,
      y: 192,
      width: 96,
      height: 30,
      zIndex: 13,
      props: { text: '148', color: '#FFFFFF', fontSize: 24, fontStyle: 'bold', align: 'center' }
    },
  ],
};

// ── 4 · CYCLING COMPACT ────────────────────────────────────────────────────
export const VOLTA_CYCLE_COMPACT = {
  id: 'pkg-volta-cycle-compact',
  name: 'Volta Cycle Power',
  category: 'fitness',
  series: 'volta',
  categoryGroup: 'volta',
  icon: '🚴',
  badge: 'Power Tile',
  accentColor: '#f59e0b',
  description: 'Tile kompak sepeda: kecepatan besar, power amber, kadensi, dan detak jantung.',
  width: 330,
  height: 180,
  widgets: [
    {
      subId: 'bg-card',
      name: 'card_bg',
      type: 'rect',
      x: 0,
      y: 0,
      width: 330,
      height: 180,
      zIndex: 0,
      props: { bgColor: '#000000', borderColor: '#1e293b', borderSize: 1, borderRadius: 22, opacity: 1 }
    },
    {
      subId: 'chip-bike',
      name: 'chip_mode',
      type: 'button',
      x: 20,
      y: 20,
      width: 100,
      height: 28,
      zIndex: 1,
      props: {
        text: '[BIKE] PWR',
        label: '[BIKE] PWR',
        bgColor: '#f59e0b',
        color: '#000000',
        labelColor: '#000000',
        borderRadius: 8,
        fontSize: 11
      }
    },
    {
      subId: 'chip-gps',
      name: 'chip_gps',
      type: 'button',
      x: 220,
      y: 20,
      width: 90,
      height: 28,
      zIndex: 2,
      props: {
        text: 'GPS OK',
        label: 'GPS OK',
        bgColor: '#0c101c',
        color: '#94a3b8',
        labelColor: '#94a3b8',
        borderRadius: 8,
        fontSize: 11
      }
    },
    {
      subId: 't-speed',
      name: 'speed_value',
      type: 'text',
      x: 20,
      y: 56,
      width: 200,
      height: 56,
      zIndex: 3,
      props: { text: '32.4', color: '#FFFFFF', fontSize: 48, fontStyle: 'bold', align: 'left' }
    },
    {
      subId: 't-unit',
      name: 'speed_unit',
      type: 'text',
      x: 226,
      y: 84,
      width: 84,
      height: 24,
      zIndex: 4,
      props: { text: 'KM/H', color: '#94a3b8', fontSize: 16, fontStyle: 'normal', align: 'left' }
    },
    {
      subId: 'lbl-pwr',
      name: 'label_power',
      type: 'text',
      x: 20,
      y: 124,
      width: 96,
      height: 14,
      zIndex: 5,
      props: { text: 'POWER', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'center' }
    },
    {
      subId: 'val-pwr',
      name: 'value_power',
      type: 'text',
      x: 20,
      y: 140,
      width: 96,
      height: 24,
      zIndex: 6,
      props: { text: '245', color: '#f59e0b', fontSize: 18, fontStyle: 'bold', align: 'center' }
    },
    {
      subId: 'lbl-cad',
      name: 'label_cadence',
      type: 'text',
      x: 117,
      y: 124,
      width: 96,
      height: 14,
      zIndex: 7,
      props: { text: 'CADENCE', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'center' }
    },
    {
      subId: 'val-cad',
      name: 'value_cadence',
      type: 'text',
      x: 117,
      y: 140,
      width: 96,
      height: 24,
      zIndex: 8,
      props: { text: '88', color: '#FFFFFF', fontSize: 18, fontStyle: 'bold', align: 'center' }
    },
    {
      subId: 'lbl-hr',
      name: 'label_heart',
      type: 'text',
      x: 214,
      y: 124,
      width: 96,
      height: 14,
      zIndex: 9,
      props: { text: 'HEART', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'center' }
    },
    {
      subId: 'val-hr',
      name: 'value_heart',
      type: 'text',
      x: 214,
      y: 140,
      width: 96,
      height: 24,
      zIndex: 10,
      props: { text: '152', color: '#ef4444', fontSize: 18, fontStyle: 'bold', align: 'center' }
    },
  ],
};

// ── 5 · WATCHFACE · DOT MATRIX ─────────────────────────────────────────────
export const VOLTA_DOTS_GRID = {
  id: 'pkg-volta-dots-grid',
  name: 'Volta Dot Matrix',
  category: 'watchface',
  series: 'volta',
  categoryGroup: 'volta',
  icon: '●',
  badge: 'Dot Matrix Face',
  accentColor: '#FF4D00',
  description: 'Watchface bauhaus: grid 3x3 titik raksasa dengan satu titik oranye, jam digital di kaki.',
  width: 330,
  height: 350,
  widgets: [
    {
      subId: 'bg-card',
      name: 'card_bg',
      type: 'rect',
      x: 0,
      y: 0,
      width: 330,
      height: 350,
      zIndex: 0,
      props: { bgColor: '#000000', borderColor: '#161b26', borderSize: 1, borderRadius: 22, opacity: 1 }
    },
    {
      subId: 'dot-1',
      name: 'dot_r1c1',
      type: 'rect',
      x: 22,
      y: 24,
      width: 58,
      height: 58,
      zIndex: 1,
      props: { bgColor: '#1e293b', borderColor: '#1e293b', borderSize: 0, borderRadius: 22, opacity: 1 }
    },
    {
      subId: 'dot-2',
      name: 'dot_r1c2',
      type: 'rect',
      x: 136,
      y: 24,
      width: 58,
      height: 58,
      zIndex: 2,
      props: { bgColor: '#94a3b8', borderColor: '#94a3b8', borderSize: 0, borderRadius: 22, opacity: 1 }
    },
    {
      subId: 'dot-3',
      name: 'dot_r1c3',
      type: 'rect',
      x: 250,
      y: 24,
      width: 58,
      height: 58,
      zIndex: 3,
      props: { bgColor: '#1e293b', borderColor: '#1e293b', borderSize: 0, borderRadius: 22, opacity: 1 }
    },
    {
      subId: 'dot-4',
      name: 'dot_r2c1',
      type: 'rect',
      x: 22,
      y: 116,
      width: 58,
      height: 58,
      zIndex: 4,
      props: { bgColor: '#94a3b8', borderColor: '#94a3b8', borderSize: 0, borderRadius: 22, opacity: 1 }
    },
    {
      subId: 'dot-5',
      name: 'dot_r2c2_accent',
      type: 'rect',
      x: 136,
      y: 116,
      width: 58,
      height: 58,
      zIndex: 5,
      props: { bgColor: '#FF4D00', borderColor: '#FF4D00', borderSize: 0, borderRadius: 22, opacity: 1 }
    },
    {
      subId: 'dot-6',
      name: 'dot_r2c3',
      type: 'rect',
      x: 250,
      y: 116,
      width: 58,
      height: 58,
      zIndex: 6,
      props: { bgColor: '#1e293b', borderColor: '#1e293b', borderSize: 0, borderRadius: 22, opacity: 1 }
    },
    {
      subId: 'dot-7',
      name: 'dot_r3c1',
      type: 'rect',
      x: 22,
      y: 208,
      width: 58,
      height: 58,
      zIndex: 7,
      props: { bgColor: '#1e293b', borderColor: '#1e293b', borderSize: 0, borderRadius: 22, opacity: 1 }
    },
    {
      subId: 'dot-8',
      name: 'dot_r3c2',
      type: 'rect',
      x: 136,
      y: 208,
      width: 58,
      height: 58,
      zIndex: 8,
      props: { bgColor: '#1e293b', borderColor: '#1e293b', borderSize: 0, borderRadius: 22, opacity: 1 }
    },
    {
      subId: 'dot-9',
      name: 'dot_r3c3',
      type: 'rect',
      x: 250,
      y: 208,
      width: 58,
      height: 58,
      zIndex: 9,
      props: { bgColor: '#94a3b8', borderColor: '#94a3b8', borderSize: 0, borderRadius: 22, opacity: 1 }
    },
    {
      subId: 'clock-main',
      name: 'live_clock',
      type: 'clock',
      x: 0,
      y: 268,
      width: 330,
      height: 56,
      zIndex: 10,
      props: {
        format: '24h',
        color: '#FFFFFF',
        hourColor: '#FFFFFF',
        minuteColor: '#FFFFFF',
        fontSize: 48,
        hourFontSize: 48,
        minuteFontSize: 48,
        showSeconds: false
      }
    },
    {
      subId: 't-sub',
      name: 'date_sub',
      type: 'text',
      x: 0,
      y: 328,
      width: 330,
      height: 14,
      zIndex: 11,
      props: { text: 'TUE 26 - VOLTA OS', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'center' }
    },
  ],
};

// ── 6 · WATCHFACE · EDITORIAL TYPE ─────────────────────────────────────────
export const VOLTA_TYPE_STACK = {
  id: 'pkg-volta-type-stack',
  name: 'Volta Editorial Stack',
  category: 'watchface',
  series: 'volta',
  categoryGroup: 'volta',
  icon: '⏱️',
  badge: 'Editorial Face',
  accentColor: '#FF4D00',
  description: 'Tipografi editorial: garis aksen vertikal, tanggal raksasa, jam live oranye, dan bar baterai.',
  width: 330,
  height: 350,
  widgets: [
    {
      subId: 'bg-card',
      name: 'card_bg',
      type: 'rect',
      x: 0,
      y: 0,
      width: 330,
      height: 350,
      zIndex: 0,
      props: { bgColor: '#000000', borderColor: '#161b26', borderSize: 1, borderRadius: 22, opacity: 1 }
    },
    {
      subId: 'line-accent',
      name: 'accent_spine',
      type: 'rect',
      x: 16,
      y: 32,
      width: 4,
      height: 230,
      zIndex: 1,
      props: { bgColor: '#FF4D00', borderColor: '#FF4D00', borderSize: 0, borderRadius: 0, opacity: 1 }
    },
    {
      subId: 't-day',
      name: 'day_label',
      type: 'text',
      x: 36,
      y: 28,
      width: 120,
      height: 32,
      zIndex: 2,
      props: { text: 'TUE', color: '#FFFFFF', fontSize: 24, fontStyle: 'normal', align: 'left' }
    },
    {
      subId: 't-date',
      name: 'date_big',
      type: 'text',
      x: 36,
      y: 64,
      width: 270,
      height: 60,
      zIndex: 3,
      props: { text: '26TH', color: '#FFFFFF', fontSize: 48, fontStyle: 'bold', align: 'left' }
    },
    {
      subId: 'clock-main',
      name: 'live_clock',
      type: 'clock',
      x: 36,
      y: 128,
      width: 270,
      height: 60,
      zIndex: 4,
      props: {
        format: '12h',
        color: '#FF4D00',
        hourColor: '#FF4D00',
        minuteColor: '#FFFFFF',
        fontSize: 48,
        hourFontSize: 48,
        minuteFontSize: 48,
        showSeconds: false
      }
    },
    {
      subId: 't-tz',
      name: 'timezone_label',
      type: 'text',
      x: 36,
      y: 192,
      width: 270,
      height: 16,
      zIndex: 5,
      props: { text: 'GMT+7 JAKARTA', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'left' }
    },
    {
      subId: 'div-1',
      name: 'divider_1',
      type: 'rect',
      x: 36,
      y: 232,
      width: 278,
      height: 1,
      zIndex: 6,
      props: { bgColor: '#1e293b', borderColor: '#1e293b', borderSize: 0, borderRadius: 0, opacity: 1 }
    },
    {
      subId: 'lbl-batt',
      name: 'label_battery',
      type: 'text',
      x: 36,
      y: 248,
      width: 120,
      height: 14,
      zIndex: 7,
      props: { text: 'BATTERY', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'left' }
    },
    {
      subId: 'val-batt',
      name: 'value_battery',
      type: 'text',
      x: 36,
      y: 264,
      width: 120,
      height: 24,
      zIndex: 8,
      props: { text: '86%', color: '#FFFFFF', fontSize: 18, fontStyle: 'bold', align: 'left' }
    },
    {
      subId: 'lbl-steps',
      name: 'label_steps',
      type: 'text',
      x: 190,
      y: 248,
      width: 124,
      height: 14,
      zIndex: 9,
      props: { text: 'STEPS', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'right' }
    },
    {
      subId: 'val-steps',
      name: 'value_steps',
      type: 'text',
      x: 190,
      y: 264,
      width: 124,
      height: 24,
      zIndex: 10,
      props: { text: '8432', color: '#FFFFFF', fontSize: 18, fontStyle: 'bold', align: 'right' }
    },
    {
      subId: 'bar-batt',
      name: 'battery_bar',
      type: 'bar',
      x: 36,
      y: 296,
      width: 278,
      height: 8,
      zIndex: 11,
      props: { value: 86, bgColor: '#161b26', barColor: '#FF4D00', borderRadius: 8 }
    },
    {
      subId: 't-foot',
      name: 'footer_label',
      type: 'text',
      x: 36,
      y: 312,
      width: 278,
      height: 14,
      zIndex: 12,
      props: { text: 'ALWAYS ON - TRUE BLACK', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'left' }
    },
  ],
};

// ── 7 · WATCHFACE · RADIAL INDEX ───────────────────────────────────────────
export const VOLTA_RADIAL_INDEX = {
  id: 'pkg-volta-radial-index',
  name: 'Volta Radial Index',
  category: 'watchface',
  series: 'volta',
  categoryGroup: 'volta',
  icon: '🎯',
  badge: 'Radial Index Face',
  accentColor: '#FF4D00',
  description: 'Dua cincin gauge konsentris mengapit jam live, dengan tiga kartu indeks di kaki (date/BPM/battery).',
  width: 330,
  height: 350,
  widgets: [
    {
      subId: 'bg-card',
      name: 'card_bg',
      type: 'rect',
      x: 0,
      y: 0,
      width: 330,
      height: 350,
      zIndex: 0,
      props: { bgColor: '#000000', borderColor: '#161b26', borderSize: 1, borderRadius: 22, opacity: 1 }
    },
    {
      subId: 'arc-outer',
      name: 'ring_outer',
      type: 'arc',
      x: 45,
      y: 28,
      width: 240,
      height: 240,
      zIndex: 1,
      props: {
        value: 62,
        trackColor: '#161b26',
        bgArcColor: '#161b26',
        arcColor: '#FF4D00',
        arcWidth: 10,
        thickness: 10,
        rotation: 0,
        showValue: false
      }
    },
    {
      subId: 'arc-inner',
      name: 'ring_inner',
      type: 'arc',
      x: 85,
      y: 68,
      width: 160,
      height: 160,
      zIndex: 2,
      props: {
        value: 80,
        trackColor: '#0c101c',
        bgArcColor: '#0c101c',
        arcColor: '#94a3b8',
        arcWidth: 4,
        thickness: 4,
        rotation: 0,
        showValue: false
      }
    },
    {
      subId: 'clock-main',
      name: 'live_clock',
      type: 'clock',
      x: 45,
      y: 116,
      width: 240,
      height: 64,
      zIndex: 3,
      props: {
        format: '24h',
        color: '#FFFFFF',
        hourColor: '#FFFFFF',
        minuteColor: '#FFFFFF',
        fontSize: 48,
        hourFontSize: 48,
        minuteFontSize: 48,
        showSeconds: false
      }
    },
    {
      subId: 't-brand',
      name: 'brand_label',
      type: 'text',
      x: 45,
      y: 184,
      width: 240,
      height: 16,
      zIndex: 4,
      props: { text: 'VOLTA V1', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'center' }
    },
    {
      subId: 'card-date',
      name: 'index_card_date',
      type: 'rect',
      x: 24,
      y: 282,
      width: 80,
      height: 54,
      zIndex: 5,
      props: { bgColor: '#0c101c', borderColor: '#1e293b', borderSize: 1, borderRadius: 16, opacity: 1 }
    },
    {
      subId: 'lbl-date',
      name: 'index_date_label',
      type: 'text',
      x: 24,
      y: 288,
      width: 80,
      height: 14,
      zIndex: 6,
      props: { text: 'DATE', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'center' }
    },
    {
      subId: 'val-date',
      name: 'index_date_value',
      type: 'text',
      x: 24,
      y: 300,
      width: 80,
      height: 26,
      zIndex: 7,
      props: { text: '27', color: '#FFFFFF', fontSize: 18, fontStyle: 'bold', align: 'center' }
    },
    {
      subId: 'card-bpm',
      name: 'index_card_bpm',
      type: 'rect',
      x: 125,
      y: 282,
      width: 80,
      height: 54,
      zIndex: 8,
      props: { bgColor: '#FF4D00', borderColor: '#FF4D00', borderSize: 0, borderRadius: 16, opacity: 1 }
    },
    {
      subId: 'lbl-bpm',
      name: 'index_bpm_label',
      type: 'text',
      x: 125,
      y: 288,
      width: 80,
      height: 14,
      zIndex: 9,
      props: { text: 'BPM', color: '#0c101c', fontSize: 11, fontStyle: 'normal', align: 'center' }
    },
    {
      subId: 'val-bpm',
      name: 'index_bpm_value',
      type: 'text',
      x: 125,
      y: 300,
      width: 80,
      height: 26,
      zIndex: 10,
      props: { text: '72', color: '#FFFFFF', fontSize: 18, fontStyle: 'bold', align: 'center' }
    },
    {
      subId: 'card-batt',
      name: 'index_card_batt',
      type: 'rect',
      x: 226,
      y: 282,
      width: 80,
      height: 54,
      zIndex: 11,
      props: { bgColor: '#0c101c', borderColor: '#1e293b', borderSize: 1, borderRadius: 16, opacity: 1 }
    },
    {
      subId: 'lbl-batt',
      name: 'index_batt_label',
      type: 'text',
      x: 226,
      y: 288,
      width: 80,
      height: 14,
      zIndex: 12,
      props: { text: 'BATT', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'center' }
    },
    {
      subId: 'val-batt',
      name: 'index_batt_value',
      type: 'text',
      x: 226,
      y: 300,
      width: 80,
      height: 26,
      zIndex: 13,
      props: { text: '86%', color: '#FFFFFF', fontSize: 18, fontStyle: 'bold', align: 'center' }
    },
  ],
};

// ── 8 · WATCHFACE · DAY PILLS ──────────────────────────────────────────────
export const VOLTA_DAY_PILLS = {
  id: 'pkg-volta-day-pills',
  name: 'Volta Day Pills',
  category: 'watchface',
  series: 'volta',
  categoryGroup: 'volta',
  icon: '📅',
  badge: 'Split Type Face',
  accentColor: '#FF4D00',
  description: 'Wajah split-type: tagline kecil, jam live besar, dan deretan pill hari dengan hari aktif oranye.',
  width: 330,
  height: 180,
  widgets: [
    {
      subId: 'bg-card',
      name: 'card_bg',
      type: 'rect',
      x: 0,
      y: 0,
      width: 330,
      height: 180,
      zIndex: 0,
      props: { bgColor: '#000000', borderColor: '#161b26', borderSize: 1, borderRadius: 22, opacity: 1 }
    },
    {
      subId: 't-tagline',
      name: 'tagline_label',
      type: 'text',
      x: 24,
      y: 24,
      width: 180,
      height: 18,
      zIndex: 1,
      props: { text: 'HALF PAST', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'left' }
    },
    {
      subId: 't-datechip',
      name: 'date_chip_label',
      type: 'text',
      x: 210,
      y: 24,
      width: 96,
      height: 18,
      zIndex: 2,
      props: { text: 'TUE 26', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'right' }
    },
    {
      subId: 'clock-main',
      name: 'live_clock',
      type: 'clock',
      x: 24,
      y: 44,
      width: 282,
      height: 56,
      zIndex: 3,
      props: {
        format: '24h',
        color: '#FFFFFF',
        hourColor: '#FFFFFF',
        minuteColor: '#FFFFFF',
        fontSize: 48,
        hourFontSize: 48,
        minuteFontSize: 48,
        showSeconds: false
      }
    },
    {
      subId: 'pill-m1',
      name: 'pill_mon_bg',
      type: 'rect',
      x: 25,
      y: 116,
      width: 34,
      height: 28,
      zIndex: 4,
      props: { bgColor: '#0c101c', borderColor: '#1e293b', borderSize: 1, borderRadius: 8, opacity: 1 }
    },
    {
      subId: 'pill-m1-t',
      name: 'pill_mon_txt',
      type: 'text',
      x: 25,
      y: 123,
      width: 34,
      height: 14,
      zIndex: 5,
      props: { text: 'M', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'center' }
    },
    {
      subId: 'pill-t1',
      name: 'pill_tue_bg',
      type: 'rect',
      x: 66,
      y: 116,
      width: 34,
      height: 28,
      zIndex: 6,
      props: { bgColor: '#0c101c', borderColor: '#1e293b', borderSize: 1, borderRadius: 8, opacity: 1 }
    },
    {
      subId: 'pill-t1-t',
      name: 'pill_tue_txt',
      type: 'text',
      x: 66,
      y: 123,
      width: 34,
      height: 14,
      zIndex: 7,
      props: { text: 'T', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'center' }
    },
    {
      subId: 'pill-w',
      name: 'pill_wed_bg',
      type: 'rect',
      x: 107,
      y: 116,
      width: 34,
      height: 28,
      zIndex: 8,
      props: { bgColor: '#0c101c', borderColor: '#1e293b', borderSize: 1, borderRadius: 8, opacity: 1 }
    },
    {
      subId: 'pill-w-t',
      name: 'pill_wed_txt',
      type: 'text',
      x: 107,
      y: 123,
      width: 34,
      height: 14,
      zIndex: 9,
      props: { text: 'W', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'center' }
    },
    {
      subId: 'pill-t2',
      name: 'pill_thu_bg_accent',
      type: 'rect',
      x: 148,
      y: 116,
      width: 34,
      height: 28,
      zIndex: 10,
      props: { bgColor: '#FF4D00', borderColor: '#FF4D00', borderSize: 0, borderRadius: 8, opacity: 1 }
    },
    {
      subId: 'pill-t2-t',
      name: 'pill_thu_txt',
      type: 'text',
      x: 148,
      y: 123,
      width: 34,
      height: 14,
      zIndex: 11,
      props: { text: 'T', color: '#000000', fontSize: 11, fontStyle: 'bold', align: 'center' }
    },
    {
      subId: 'pill-f',
      name: 'pill_fri_bg',
      type: 'rect',
      x: 189,
      y: 116,
      width: 34,
      height: 28,
      zIndex: 12,
      props: { bgColor: '#0c101c', borderColor: '#1e293b', borderSize: 1, borderRadius: 8, opacity: 1 }
    },
    {
      subId: 'pill-f-t',
      name: 'pill_fri_txt',
      type: 'text',
      x: 189,
      y: 123,
      width: 34,
      height: 14,
      zIndex: 13,
      props: { text: 'F', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'center' }
    },
    {
      subId: 'pill-s1',
      name: 'pill_sat_bg',
      type: 'rect',
      x: 230,
      y: 116,
      width: 34,
      height: 28,
      zIndex: 14,
      props: { bgColor: '#0c101c', borderColor: '#1e293b', borderSize: 1, borderRadius: 8, opacity: 1 }
    },
    {
      subId: 'pill-s1-t',
      name: 'pill_sat_txt',
      type: 'text',
      x: 230,
      y: 123,
      width: 34,
      height: 14,
      zIndex: 15,
      props: { text: 'S', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'center' }
    },
    {
      subId: 'pill-s2',
      name: 'pill_sun_bg',
      type: 'rect',
      x: 271,
      y: 116,
      width: 34,
      height: 28,
      zIndex: 16,
      props: { bgColor: '#0c101c', borderColor: '#1e293b', borderSize: 1, borderRadius: 8, opacity: 1 }
    },
    {
      subId: 'pill-s2-t',
      name: 'pill_sun_txt',
      type: 'text',
      x: 271,
      y: 123,
      width: 34,
      height: 14,
      zIndex: 17,
      props: { text: 'S', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'center' }
    },
    {
      subId: 't-foot',
      name: 'stats_footer',
      type: 'text',
      x: 25,
      y: 152,
      width: 280,
      height: 14,
      zIndex: 18,
      props: { text: 'BPM 72 - 8432 STEPS - BAT 86%', color: '#94a3b8', fontSize: 11, fontStyle: 'normal', align: 'left' }
    },
  ],
};

// ── INDEKS PACK (untuk galeri template / import massal) ────────────────────
export const VOLTA_BUNDLE_PACKS = [
  VOLTA_AUDIO_DECK,
  VOLTA_RUN_METRICS,
  VOLTA_SWIM_METRICS,
  VOLTA_CYCLE_COMPACT,
  VOLTA_DOTS_GRID,
  VOLTA_TYPE_STACK,
  VOLTA_RADIAL_INDEX,
  VOLTA_DAY_PILLS,
];

// ── FULL SMARTWATCH OS TEMPLATE (VOLTA V1 ATHLETIC OS) ─────────────────────
export const VOLTA_ATHLETIC_OS_TEMPLATE = {
  id: 'tpl-volta-athletic',
  name: 'Volta V1 Athletic OS',
  badge: 'Flagship Sports',
  accent: '#FF4D00',
  targetId: 'esp32s3-devkit',
  description: 'Flagship sports smartwatch OS: Editorial Watchface, Run Telemetry, Audio Deck, dan Pool Session.',
  screens: [
    {
      id: 'scr-volta-watchface',
      name: 'Editorial Watchface',
      isRoot: true,
      bgColor: '#000000',
      pages: [
        {
          id: 'page-volta-wf',
          name: 'Watchface',
          widgetIds: VOLTA_TYPE_STACK.widgets.map((_, i) => `vwf_${i}`)
        }
      ]
    },
    {
      id: 'scr-volta-run',
      name: 'Run Telemetry',
      isRoot: false,
      bgColor: '#000000',
      pages: [
        {
          id: 'page-volta-run',
          name: 'Running',
          widgetIds: VOLTA_RUN_METRICS.widgets.map((_, i) => `vrun_${i}`)
        }
      ]
    },
    {
      id: 'scr-volta-audio',
      name: 'Audio Deck',
      isRoot: false,
      bgColor: '#000000',
      pages: [
        {
          id: 'page-volta-audio',
          name: 'Music',
          widgetIds: VOLTA_AUDIO_DECK.widgets.map((_, i) => `vaudio_${i}`)
        }
      ]
    }
  ],
  widgets: {
    ...Object.fromEntries(
      VOLTA_TYPE_STACK.widgets.map((w, i) => [
        `vwf_${i}`,
        { id: `vwf_${i}`, screenId: 'scr-volta-watchface', pageId: 'page-volta-wf', ...w, x: w.x + 40, y: w.y + 76 }
      ])
    ),
    ...Object.fromEntries(
      VOLTA_RUN_METRICS.widgets.map((w, i) => [
        `vrun_${i}`,
        { id: `vrun_${i}`, screenId: 'scr-volta-run', pageId: 'page-volta-run', ...w, x: w.x + 40, y: w.y + 76 }
      ])
    ),
    ...Object.fromEntries(
      VOLTA_AUDIO_DECK.widgets.map((w, i) => [
        `vaudio_${i}`,
        { id: `vaudio_${i}`, screenId: 'scr-volta-audio', pageId: 'page-volta-audio', ...w, x: w.x + 40, y: w.y + 131 }
      ])
    ),
  }
};

