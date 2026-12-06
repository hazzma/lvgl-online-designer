// ── WATCHFORGE PREMIUM THEME TOKENS & FACTORIES ─────────────────────────────
// Dual-Mood Palette: Minimal Dark Elegant (Apple Watch Ultra aesthetic) &
// Vibrant Colorful Modern (Wear OS Material You aesthetic).
// Hardware Invariant: Dark base in both moods for OLED efficiency & 60 FPS LVGL blits.

export const MINIMAL_DARK_ELEGANT = {
  id: 'minimal',
  name: 'Minimal Dark Elegant',
  description: 'Nordic slate dark aesthetic with muted titanium & soft blue accents',
  bgBase: '#000000',
  cardBg: '#18181B',
  cardBgAlt: '#202024',
  accentPrimary: '#4A9EFF',   // Soft Nordic Blue
  accentSecondary: '#3B82F6', // Tonal Blue
  accentWarm: '#E8DCC8',      // Warm Titanium
  accentSuccess: '#34D399',   // Soft Emerald
  accentWarning: '#FBBF24',   // Muted Amber
  accentDanger: '#F87171',    // Soft Coral Red
  textPrimary: '#FFFFFF',
  textSecondary: '#8E8E93',
  textMuted: '#52525B',
  divider: '#27272A',
  border: '#27272A',
  font: 'Inter, sans-serif',
};

export const VIBRANT_COLORFUL_MODERN = {
  id: 'vibrant',
  name: 'Vibrant Colorful Modern',
  description: 'High-energy Material You dark base with saturated coral, teal & amber accents',
  bgBase: '#0A0A0C',
  cardBg: '#1C1C1E',
  cardBgAlt: '#252528',
  accentPrimary: '#FF6B5B',   // Saturated Coral
  accentSecondary: '#00D9C0', // Vibrant Teal
  accentWarm: '#FFC857',      // Energetic Gold
  accentSuccess: '#10B981',   // Electric Emerald
  accentWarning: '#F59E0B',   // High-Vis Amber
  accentDanger: '#EF4444',    // Vivid Crimson
  textPrimary: '#FFFFFF',
  textSecondary: '#A8A8AC',
  textMuted: '#636366',
  divider: '#2C2C2E',
  border: '#2C2C2E',
  font: 'Inter, sans-serif',
};

export const PREMIUM_THEMES = {
  minimal: MINIMAL_DARK_ELEGANT,
  vibrant: VIBRANT_COLORFUL_MODERN,
};

/**
 * Resolves theme tokens by mood identifier.
 * @param {'minimal'|'vibrant'|string} [mood='minimal']
 * @returns {typeof MINIMAL_DARK_ELEGANT}
 */
export function getPremiumTheme(mood = 'minimal') {
  return PREMIUM_THEMES[mood] || MINIMAL_DARK_ELEGANT;
}

/**
 * Factory for creating hardware-compliant native card properties.
 * Invariant: Large cards use solid background + 1px border instead of expensive software blur.
 */
export function createPremiumCardProps(theme, options = {}) {
  const t = theme || MINIMAL_DARK_ELEGANT;
  return {
    bgColor: options.alt ? t.cardBgAlt : t.cardBg,
    borderColor: options.borderColor || t.divider,
    borderSize: options.borderSize !== undefined ? options.borderSize : 1,
    borderRadius: options.borderRadius !== undefined ? options.borderRadius : 20,
    opacity: 1,
    bgOpacity: 1,
    shadowBlur: 0,
    shadowOpacity: 0,
    ...options.overrides,
  };
}

/**
 * Factory for creating tactile toggle / button properties.
 */
export function createPremiumButtonProps(theme, options = {}) {
  const t = theme || MINIMAL_DARK_ELEGANT;
  return {
    bgColor: options.bgColor || t.cardBgAlt,
    labelColor: options.labelColor || t.textPrimary,
    borderColor: options.borderColor || t.divider,
    borderSize: options.borderSize !== undefined ? options.borderSize : 1,
    borderRadius: options.borderRadius !== undefined ? options.borderRadius : 16,
    fontSize: options.fontSize || 12,
    fontFamily: t.font,
    fontStyle: '500',
    layout: options.layout || 'vertical',
    ...options.overrides,
  };
}
