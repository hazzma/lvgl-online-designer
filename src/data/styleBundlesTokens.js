// ── WATCHFORGE AMOLED PREMIUM DESIGN TOKENS ───────────────────────────────────
// Spec: ESP32-S3 AMOLED 2.06" — True Black Base, 1 Accent Per Context,
// Hero Numbers 48-64px Bold, Card Radius 28px, Arc Ring 4-6px Stroke.
//
// Color rules:
//   bg.base          = #000000  (true-black AMOLED — max power saving + contrast)
//   bg.card          = #111111  (card surface — barely visible lift)
//   bg.card-elevated = #1C1C1E  (interactive buttons / toggles)
//   text.primary     = #F5F5F5  (hero numbers & main text)
//   text.secondary   = #8A8A8E  (labels & sub-text)
//   text.tertiary    = #5C5C5E  (disabled / muted)
//   divider          = #2C2C2E  (1px card border — thin separator)
//
//   accent.primary   = #FF4D5E  (coral red — brand/default)
//   accent.heart     = #FF3B4E  (heart rate cards)
//   accent.steps     = #38E1D0  (steps / distance — teal)
//   accent.calories  = #FF9F0A  (calories / activity — amber)
//   accent.sleep     = #5CC8E8  (sleep stages — soft cyan)
//   accent.success   = #30D158  (connected / confirm — green)
//   accent.warning   = #FFD60A  (low battery / alert — yellow)
//
// RULE: Only ONE accent color per card — never mix multiple accents in one widget package.
// RULE: No software shadows (shadowBlur: 0 always). Use border for depth.
// RULE: No CSS rgba() in props — hex only (LVGL invariant 1).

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
  accent: '#FF4D5E',
};

// ── GLOBAL AMOLED BASE TOKENS (shared across all 3 themes) ───────────────────
export const AMOLED_BASE = {
  bgBase:         '#000000',  // true-black — OLED pixel OFF = zero power
  cardBg:         '#111111',  // card surface
  cardBgAlt:      '#1C1C1E',  // elevated interactive (buttons, toggles)
  cardBorder:     '#2C2C2E',  // thin divider
  textPrimary:    '#F5F5F5',  // hero numbers & main text
  textSecondary:  '#8A8A8E',  // labels & sub-text
  textTertiary:   '#5C5C5E',  // disabled / muted
  // Contextual accents — use only 1 per card
  accentPrimary:  '#FF4D5E',  // coral red — brand/fallback
  accentHeart:    '#FF3B4E',  // heart rate
  accentSteps:    '#38E1D0',  // steps / distance (teal)
  accentCalories: '#FF9F0A',  // calories / activity (amber)
  accentSleep:    '#5CC8E8',  // sleep stages (soft cyan)
  accentSuccess:  '#30D158',  // confirm / connected (green)
  accentWarning:  '#FFD60A',  // alert / low battery (yellow)
  font: 'Inter, sans-serif',
};

// ── STYLE 1: AMOLED TACTILE PRECISION ────────────────────────────────────────
// True-black AMOLED base, single contextual accent per card,
// hero numerics 48-64px bold, card radius 28px.
export const TACTILE_NEUMORPHIC_THEME = {
  id: 'style1-tactile',
  name: 'AMOLED Tactile Precision',
  badge: 'Tactile Neumorphic',
  description: 'True-black AMOLED, large bold numerics, single contextual accent, precision card layout',
  bgBase:         AMOLED_BASE.bgBase,
  cardBg:         AMOLED_BASE.cardBg,
  cardBgAlt:      AMOLED_BASE.cardBgAlt,
  cardBorder:     AMOLED_BASE.cardBorder,
  accentPrimary:  AMOLED_BASE.accentPrimary,
  accentHeart:    AMOLED_BASE.accentHeart,
  accentSteps:    AMOLED_BASE.accentSteps,
  accentCalories: AMOLED_BASE.accentCalories,
  accentSuccess:  AMOLED_BASE.accentSuccess,
  accentWarning:  AMOLED_BASE.accentWarning,
  textPrimary:    AMOLED_BASE.textPrimary,
  textSecondary:  AMOLED_BASE.textSecondary,
  textMuted:      AMOLED_BASE.textTertiary,
  font: AMOLED_BASE.font,
};

// ── STYLE 2: OLED SPORT COMPANION ────────────────────────────────────────────
// Strict true-black base, sport-specific accent per card,
// minimal borders, clean typography hierarchy.
export const OLED_MINIMALIST_SPORT_THEME = {
  id: 'style2-oled',
  name: 'OLED Sport Companion',
  badge: 'OLED Sport Minimal',
  description: 'Pure AMOLED black, single sport accent per card, maximum contrast numeric display',
  bgBase:         AMOLED_BASE.bgBase,
  cardBg:         AMOLED_BASE.cardBg,
  cardBgAlt:      AMOLED_BASE.cardBgAlt,
  cardBorder:     AMOLED_BASE.cardBorder,
  accentPrimary:  AMOLED_BASE.accentPrimary,
  accentHeart:    AMOLED_BASE.accentHeart,
  accentSteps:    AMOLED_BASE.accentSteps,
  accentCalories: AMOLED_BASE.accentCalories,
  accentSleep:    AMOLED_BASE.accentSleep,
  accentSuccess:  AMOLED_BASE.accentSuccess,
  accentWarning:  AMOLED_BASE.accentWarning,
  textPrimary:    AMOLED_BASE.textPrimary,
  textSecondary:  AMOLED_BASE.textSecondary,
  textMuted:      AMOLED_BASE.textTertiary,
  font: AMOLED_BASE.font,
};

// ── STYLE 3: CYBER MODULAR MATRIX ────────────────────────────────────────────
// True-black base, electric lime clock hero, modular data pills
// each with ONE contextual accent color.
export const CYBER_MODULAR_PRO_THEME = {
  id: 'style3-cyber',
  name: 'Cyber Modular Matrix',
  badge: 'Cyber Modular Pro',
  description: 'Black AMOLED canvas, electric lime clock hero, modular data pills with single accent per module',
  bgBase:         AMOLED_BASE.bgBase,
  cardBg:         AMOLED_BASE.cardBg,
  cardBgAlt:      AMOLED_BASE.cardBgAlt,
  cardBorder:     AMOLED_BASE.cardBorder,
  accentPrimary:  '#CCFF00',  // High-voltage electric lime (clock hero only)
  accentHeart:    AMOLED_BASE.accentHeart,
  accentSteps:    AMOLED_BASE.accentSteps,
  accentCalories: AMOLED_BASE.accentCalories,
  accentSuccess:  AMOLED_BASE.accentSuccess,
  accentWarning:  AMOLED_BASE.accentWarning,
  accentDanger:   '#FF3B30',  // Alert / error red
  textPrimary:    AMOLED_BASE.textPrimary,
  textSecondary:  AMOLED_BASE.textSecondary,
  textMuted:      AMOLED_BASE.textTertiary,
  font: AMOLED_BASE.font,
};

/**
 * Standard factory for AMOLED-optimized native cards.
 * Hardware invariant: No software shadow (zero GPU cost on ESP32-S3).
 * Uses 1px border for depth instead of expensive blur/shadow.
 * Default radius 28px per AMOLED UI spec (range: 24-32px).
 */
export function createStyleCardProps(theme, options = {}) {
  const t = theme || TACTILE_NEUMORPHIC_THEME;
  return {
    bgColor: options.alt ? t.cardBgAlt : t.cardBg,
    borderColor: options.borderColor || t.cardBorder,
    borderSize: options.borderSize !== undefined ? options.borderSize : 1,
    borderRadius: options.borderRadius !== undefined ? options.borderRadius : 28,
    opacity: 1,
    bgOpacity: 1,
    shadowBlur: 0,      // No software shadow — zero CPU/GPU cost
    shadowOpacity: 0,
    ...options.overrides,
  };
}
