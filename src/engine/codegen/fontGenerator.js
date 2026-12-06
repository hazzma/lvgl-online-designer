export const PACKAGED_CUSTOM_FONTS = [11, 17, 56, 64, 72, 80, 96, 110, 118, 120];
export const BUILTIN_SIZES = [12, 14, 16, 18, 24, 48];

/**
 * Standardizes font sizes:
 * - Small / Caption: 12px / 14px
 * - Body: 16px / 18px
 * - Title: 24px
 * - Clock / Hero Standard: 48px
 * - Giant Watchface Hero Numbers: Preserves packaged custom fonts (56, 64, 72, 80, 96, 110, 118, 120)
 */
export function standardizeFontSize(size) {
  const num = parseInt(size, 10);
  if (isNaN(num) || num <= 0) return 16;
  
  // If it's a giant watchface hero font (> 48), keep the exact or closest packaged size
  if (num > 48) {
    const heroSizes = PACKAGED_CUSTOM_FONTS.filter((s) => s >= 56);
    const closestHero = heroSizes.reduce((prev, curr) =>
      Math.abs(curr - num) < Math.abs(prev - num) ? curr : prev, 120
    );
    return closestHero;
  }

  // Standard UI font quantization
  if (num <= 13) return 12;
  if (num <= 15) return 14;
  if (num <= 17) return 16;
  if (num <= 20) return 18;
  if (num <= 34) return 24;
  return 48;
}

/**
 * Generates custom and standard font declarations for LVGL v8.
 */
export function generateFonts(widgets) {
  const rawFonts = new Set();
  const standardizedFonts = new Set();
  
  // Extract all unique fonts used across widgets
  Object.values(widgets || {}).forEach((screenWidgets) => {
    if (Array.isArray(screenWidgets)) {
      screenWidgets.forEach((w) => {
        if (w && w.props) {
          ['fontSize', 'hourFontSize', 'minuteFontSize', 'secFontSize', 'dialNumberFontSize'].forEach((key) => {
            if (w.props[key]) {
              const raw = parseInt(w.props[key], 10);
              if (!isNaN(raw) && raw > 0) {
                rawFonts.add(raw);
                standardizedFonts.add(standardizeFontSize(raw));
              }
            }
          });
        }
      });
    }
  });

  // Always include standard Body (16) fallback font if empty
  if (standardizedFonts.size === 0) {
    standardizedFonts.add(16);
    rawFonts.add(16);
  }

  let declarations = '';
  let mappings = '';
  const builtinFontsToEnable = new Set();
  const packagedFontsToInclude = new Set();

  standardizedFonts.forEach((size) => {
    if (PACKAGED_CUSTOM_FONTS.includes(size)) {
      packagedFontsToInclude.add(size);
      declarations += `LV_FONT_DECLARE(ui_font_montserrat_${size});\n`;
    } else {
      builtinFontsToEnable.add(size);
      declarations += `LV_FONT_DECLARE(ui_font_montserrat_${size});\n`;
      mappings += `#define ui_font_montserrat_${size} lv_font_montserrat_${size}\n`;
    }
  });

  // Provide transparent aliases for raw sizes mapping to the standardized tier
  rawFonts.forEach((raw) => {
    const std = standardizeFontSize(raw);
    if (raw !== std && !standardizedFonts.has(raw)) {
      mappings += `#define ui_font_montserrat_${raw} ui_font_montserrat_${std}\n`;
    }
  });

  return {
    declarations,
    mappings,
    usedFonts: Array.from(standardizedFonts),
    builtinFontsToEnable: Array.from(builtinFontsToEnable),
    packagedFontsToInclude: Array.from(packagedFontsToInclude)
  };
}
