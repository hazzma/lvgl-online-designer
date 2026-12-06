/**
 * Converts Base64 Data URL images (PNG/JPG) to LVGL C byte arrays & lv_img_dsc_t descriptors.
 * Also supports Auto-Bake: converting static rect widgets to pre-rendered lv_img assets.
 */

import { resolveBakeDecision } from './layerClassifier.js';

// ─── Smart Bake helpers ──────────────────────────────────────────────────────

export const SOLID_FLAT_LARGE_THRESHOLD = 16384;
export const MAX_AREA_WITH_GRADIENT = 100000;

/**
 * Determines whether a widget qualifies for Smart Bake (auto-render to lv_img).
 * Criteria:
 * - Solid-flat large cards (area > 16,384px, no gradient): NEVER baked (stays native + LV_OPA_COVER to prevent 48ms frame tearing).
 * - Large cards with gradient (16,384px < area <= 100,000px): baked as TRUE_COLOR (RGB565) with pre-baked background corners.
 * - Small components (<= 16,384px, such as Control Center buttons 102x80): baked as TRUE_COLOR_ALPHA.
 * In Hybrid mode, honors FORCE_IMAGE and FORCE_NATIVE overrides (except large solid-flat cards which remain native).
 */
export function isSmartBakeable(w, context = {}) {
  if (!w) return false;
  if (w.type !== 'rect' && w.type !== 'button') return false;

  const width = Math.round(w.width || 0);
  const height = Math.round(w.height || 0);
  const area = width * height;
  if (area < 4) return false;

  const hasGradient = Array.isArray(w.props?.fillGradient) && w.props.fillGradient.length >= 2;

  // RULE 1: Solid-Flat Large Card Guard (Anti-48ms Tearing Invariant)
  // Large cards (area > 16,384 px, e.g. HR Card 330x140 or Music 330x244) with NO gradient
  // MUST NEVER be baked into an image! They must remain native lv_obj_create with LV_OPA_COVER.
  // With LV_OPA_COVER, LVGL skips drawing the wallpaper behind the card, dropping render time to <15ms.
  // This rule takes strict precedence over FORCE_IMAGE.
  if (!hasGradient && area > SOLID_FLAT_LARGE_THRESHOLD) {
    return false;
  }

  // Giant elements exceeding 100,000 px are rejected
  if (area > MAX_AREA_WITH_GRADIENT) {
    return false;
  }

  const decision = resolveBakeDecision(w, context?.projectBakeMode);
  if (decision === 'FORCE_NATIVE') return false;
  if (decision === 'FORCE_IMAGE') {
    return true; // Large solid flat already rejected above
  }

  // General heuristics:
  if (w.states && w.states.length > 1) return false;
  const bg = w.props?.bgColor;
  if (!bg || bg === 'transparent' || bg === 'none') return false;

  const hasComplexStyle = (w.props?.borderRadius > 4) || hasGradient || (w.type === 'button');
  if (!hasComplexStyle) return false;

  if (hasGradient && area > SOLID_FLAT_LARGE_THRESHOLD) {
    const estimatedBytes = area * 2; // TRUE_COLOR (RGB565), 2 bytes/px
    console.warn(`[Bake Budget] Large gradient card baked: ${w.id || w.name}, ~${(estimatedBytes / 1024).toFixed(1)}KB`);
  }

  return true;
}

export const shouldBakeWidget = isSmartBakeable;

/**
 * Checks if a color hex string represents a dark or uniform background.
 * Luminance < 120 (covers #000000, #0C1017, #121212, #160D14, #1E293B, etc.).
 */
export function isDarkOrUniformColor(color) {
  if (!color) return true; // Default dark (#000000)
  const str = String(color).trim().toLowerCase();
  if (str === 'transparent' || str === 'none') return false;
  const clean = str.replace(/^0x/i, '').replace(/^#/, '');
  if (clean.length === 6) {
    const r = parseInt(clean.substring(0, 2), 16);
    const g = parseInt(clean.substring(2, 4), 16);
    const b = parseInt(clean.substring(4, 6), 16);
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return lum < 120;
  }
  return true; // Default dark
}

/**
 * P-1: Determine whether a baked image MUST include an alpha channel.
 *
 * RULES:
 * 1. Whole-tile bakes always need alpha (transparent cutouts for dynamic widgets).
 * 2. Explicit widget format overrides: honor w.props.colorFormat / w.props.bakeFormat.
 * 3. Large cards (> 16,384 px) with gradient:
 *    When screenBgColor is uniform/dark (e.g. #000000, #0C1017, #121212),
 *    DO NOT use TRUE_COLOR_ALPHA! Return false (TRUE_COLOR, RGB565) to eliminate 48ms frame tearing.
 *    The 4 outer corner pixels will be pre-baked to match screenBgColor.
 * 4. Small components (<= 16,384 px) with borderRadius > 0:
 *    Return true (TRUE_COLOR_ALPHA) for smooth anti-aliased alpha blending.
 * 5. Rects with radius === 0 and solid colors:
 *    Return false (TRUE_COLOR).
 *
 * @param {object} w - Widget object
 * @param {string} [screenBgColor] - Screen background color hex (e.g. '#000000', '#0C1017')
 * @returns {boolean} true = must use TRUE_COLOR_ALPHA, false = safe to use TRUE_COLOR
 */
export function needsAlpha(w, screenBgColor = null) {
  if (!w) return true;
  if (w._wholeTileBake) return true;

  // Explicit override on widget
  if (w.props?.colorFormat === 'true_color' || w.props?.bakeFormat === 'true_color') return false;
  if (w.props?.colorFormat === 'true_color_alpha' || w.props?.bakeFormat === 'true_color_alpha') return true;

  const width = Math.round(w.width || 0);
  const height = Math.round(w.height || 0);
  const area = width * height;

  // RULE 2: Large card with gradient on dark/uniform screen background
  // NEVER use TRUE_COLOR_ALPHA for large cards if screen background is dark or uniform.
  // Pre-bake the outer corner pixels to screenBgColor and export as TRUE_COLOR (RGB565).
  // Note: If screenBgColor is not provided (standalone test call without context),
  // retain default safe behavior for backward-compatibility.
  if (area > SOLID_FLAT_LARGE_THRESHOLD && screenBgColor) {
    if (isDarkOrUniformColor(screenBgColor)) {
      return false;
    }
  }

  // Small components with border radius need alpha for smooth transparency
  if ((w.props?.borderRadius || 0) > 0) return true;

  // Gradient on small components needs alpha
  if (w.props?.fillGradient && w.props.fillGradient.length >= 2) return true;

  return false;
}

/**
 * Cross-platform offscreen canvas creator (Browser HTML5 Canvas + Node.js headless testing fallback).
 */
export function createOffscreenCanvas(width, height) {
  const W = Math.max(2, Math.round(width || 2));
  const H = Math.max(2, Math.round(height || 2));
  if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    return canvas;
  }
  // Node.js / headless testing pure-JS canvas buffer fallback
  const buffer = new Uint8ClampedArray(W * H * 4);
  return {
    width: W,
    height: H,
    getContext: (type) => {
      if (type !== '2d') return null;
      let strokeColor = [0, 0, 0, 255];
      let fillColor = [0, 0, 0, 255];
      let strokeLineWidth = 1;
      return {
        getImageData: () => ({ data: buffer }),
        beginPath: () => {},
        moveTo: () => {},
        arcTo: () => {},
        closePath: () => {},
        rect: () => {},
        fillRect: (x, y, w, h) => {
          const x0 = Math.max(0, Math.floor(x));
          const y0 = Math.max(0, Math.floor(y));
          const x1 = Math.min(W, Math.ceil(x + w));
          const y1 = Math.min(H, Math.ceil(y + h));
          for (let py = y0; py < y1; py++) {
            for (let px = x0; px < x1; px++) {
              const idx = (py * W + px) * 4;
              buffer[idx] = fillColor[0];
              buffer[idx + 1] = fillColor[1];
              buffer[idx + 2] = fillColor[2];
              buffer[idx + 3] = fillColor[3];
            }
          }
        },
        save: () => {},
        restore: () => {},
        createLinearGradient: () => ({ addColorStop: () => {} }),
        set strokeStyle(val) {
          const hex = String(val).replace(/^#/, '');
          if (hex.length === 6) {
            strokeColor = [
              parseInt(hex.substring(0, 2), 16),
              parseInt(hex.substring(2, 4), 16),
              parseInt(hex.substring(4, 6), 16),
              255
            ];
          }
        },
        set fillStyle(val) {
          const hex = String(val).replace(/^#/, '');
          if (hex.length === 6) {
            fillColor = [
              parseInt(hex.substring(0, 2), 16),
              parseInt(hex.substring(2, 4), 16),
              parseInt(hex.substring(4, 6), 16),
              255
            ];
          }
        },
        set lineWidth(val) { strokeLineWidth = Number(val) || 1; },
        set lineCap(val) {},
        arc: (cx, cy, r) => {
          const halfThick = Math.max(1, strokeLineWidth / 2);
          const rMinSq = Math.max(0, (r - halfThick) * (r - halfThick));
          const rMaxSq = (r + halfThick) * (r + halfThick);
          for (let y = 0; y < H; y++) {
            for (let x = 0; x < W; x++) {
              const dSq = (x - cx) * (x - cx) + (y - cy) * (y - cy);
              if (dSq >= rMinSq && dSq <= rMaxSq) {
                const idx = (y * W + x) * 4;
                buffer[idx] = strokeColor[0];
                buffer[idx + 1] = strokeColor[1];
                buffer[idx + 2] = strokeColor[2];
                buffer[idx + 3] = strokeColor[3];
              }
            }
          }
        },
        stroke: () => {},
        fill: () => {
          let allZero = true;
          for (let i = 3; i < buffer.length; i += 4) {
            if (buffer[i] !== 0) { allZero = false; break; }
          }
          if (allZero) {
            for (let i = 0; i < buffer.length; i += 4) {
              buffer[i] = fillColor[0];
              buffer[i + 1] = fillColor[1];
              buffer[i + 2] = fillColor[2];
              buffer[i + 3] = fillColor[3];
            }
          }
        },
      };
    }
  };
}

/**
 * Renders a rect widget to an offscreen canvas using browser Canvas 2D API.
 * Supports solid colors, linear gradients, rounded corners, and optional border.
 *
 * @param {object} w - Widget object
 * @param {string} screenBgColor - Screen background hex for pre-baking translucent fills
 * @param {Function} blendColorsFn - blendColors() from widgetGenerator
 * @param {boolean} [forceCornerBg=false] - When true, pre-fills outer corner pixels with screenBgColor (for TRUE_COLOR RGB565)
 * @returns {HTMLCanvasElement|object|null}
 */
export function bakeRectToCanvas(w, screenBgColor, blendColorsFn, forceCornerBg = false) {
  const W = Math.max(2, Math.round(w.width || 2));
  const H = Math.max(2, Math.round(w.height || 2));
  const canvas = createOffscreenCanvas(W, H);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const toCss = (hex) => '#' + String(hex).replace(/^0x/i, '').replace(/^#/, '').padStart(6, '0');
  const blend = (c) => (blendColorsFn ? blendColorsFn(c, screenBgColor) : c);

  // If forceCornerBg is requested (for TRUE_COLOR large cards),
  // pre-fill the entire bounding box with the screen background color.
  // The outer corner pixels outside the rounded path will match the background seamlessly.
  if (forceCornerBg) {
    ctx.fillStyle = toCss(screenBgColor || '#000000');
    ctx.fillRect(0, 0, W, H);
  }

  let fillStyle;
  if (w.props?.fillGradient && w.props.fillGradient.length >= 2) {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    w.props.fillGradient.forEach((stop, i) => {
      grad.addColorStop(i / (w.props.fillGradient.length - 1), toCss(blend(stop)));
    });
    fillStyle = grad;
  } else {
    fillStyle = toCss(blend(w.props?.bgColor || '#1e293b'));
  }

  const radius = Math.min(w.props?.borderRadius || 0, W / 2, H / 2);
  ctx.beginPath();
  if (radius > 0) {
    ctx.moveTo(radius, 0);
    ctx.arcTo(W, 0, W, H, radius);
    ctx.arcTo(W, H, 0, H, radius);
    ctx.arcTo(0, H, 0, 0, radius);
    ctx.arcTo(0, 0, W, 0, radius);
    ctx.closePath();
  } else {
    ctx.rect(0, 0, W, H);
  }
  ctx.fillStyle = fillStyle;
  ctx.fill();

  const bSize = w.props?.borderSize || 0;
  if (bSize > 0 && w.props?.borderColor) {
    ctx.strokeStyle = toCss(blend(w.props.borderColor));
    ctx.lineWidth = bSize;
    ctx.stroke();
  }
  return canvas;
}

/**
 * Bakes the static background track for an Activity Rings widget.
 * Replaces 3 runtime vector background sweeps with 1 pre-baked bitmap asset.
 * Saves ~17.10ms of CPU rendering time per frame on ESP32-S3 AMOLED targets.
 *
 * @param {object} w - Activity Rings widget object
 * @param {string} [screenBgColor] - Screen background color hex
 * @param {string} [customName] - Optional custom C identifier name
 * @returns {object|null} Converted LVGL C image object
 */
export function bakeActivityRingsTrack(w, screenBgColor = '#000000', customName = null) {
  const width = Math.max(20, Math.round(w.width || 140));
  const height = Math.max(20, Math.round(w.height || 140));
  const canvas = createOffscreenCanvas(width, height);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const toCss = (hex) => '#' + String(hex).replace(/^0x/i, '').replace(/^#/, '').padStart(6, '0');

  // Keep background transparent so sliding tiles and wallpaper are completely visible through rings
  const cx = width / 2;
  const cy = height / 2;

  const p = w.props || {};
  const r1Thick = p.ring1Thickness ?? 10;
  const r2Thick = p.ring2Thickness ?? 8;
  const r3Thick = p.ring3Thickness ?? 8;
  const rGap = p.ringGap ?? 3;

  const maxRadius = Math.min(cx, cy) - r1Thick / 2 - 2;
  const r1 = maxRadius;
  const r2 = r1 - r1Thick / 2 - rGap - r2Thick / 2;
  const r3 = r2 - r2Thick / 2 - rGap - r3Thick / 2;

  const startAng = ((p.startAngle ?? 135) % 360 + 360) % 360;
  const endAng = ((p.endAngle !== undefined ? p.endAngle : 45) % 360 + 360) % 360;

  const startRad = (startAng * Math.PI) / 180;
  const endRad = (endAng * Math.PI) / 180;

  const rings = [
    { enabled: p.ring1Enabled !== false, radius: r1, thick: r1Thick, color: p.ring1BgColor || '#132e22' },
    { enabled: p.ring2Enabled !== false, radius: r2, thick: r2Thick, color: p.ring2BgColor || '#2e230e' },
    { enabled: p.ring3Enabled !== false, radius: r3, thick: r3Thick, color: p.ring3BgColor || '#0d2733' },
  ];

  rings.forEach(({ enabled, radius, thick, color }) => {
    if (!enabled || radius <= 0 || thick <= 0) return;
    ctx.beginPath();
    ctx.lineWidth = thick;
    ctx.strokeStyle = toCss(color);
    ctx.lineCap = 'butt'; // Invariant: no rounded caps on background tracks
    ctx.arc(cx, cy, radius, startRad, endRad, false);
    ctx.stroke();
  });

  const rawName = customName || `img_${(w.id || w.name || 'activity_rings').toLowerCase().replace(/[^a-z0-9_]/g, '_')}_track`;
  return convertCanvasToLvgl(canvas, rawName, 'true_color_alpha');
}

/**
 * Converts a pre-rendered HTMLCanvasElement directly to LVGL C image output.
 * Reads pixel data without a data-URI roundtrip for faster export performance.
 *
 * @param {HTMLCanvasElement} canvas
 * @param {string} rawName - Variable name base
 * @param {string} format - 'true_color_alpha' (default) | 'true_color'
 * @returns {object|null} Same shape as generateLvglCImageFile()
 */
export function convertCanvasToLvgl(canvas, rawName, format) {
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const width = canvas.width;
  const height = canvas.height;
  const data = ctx.getImageData(0, 0, width, height).data;
  const includeAlpha = (format !== 'true_color');
  const colorFormat = includeAlpha ? 'LV_IMG_CF_TRUE_COLOR_ALPHA' : 'LV_IMG_CF_TRUE_COLOR';
  const bytes = new Uint8Array(width * height * (includeAlpha ? 3 : 2));
  let idx = 0;
  for (let i = 0; i < data.length; i += 4) {
    const r5 = (data[i] >> 3) & 0x1f;
    const g6 = (data[i + 1] >> 2) & 0x3f;
    const b5 = (data[i + 2] >> 3) & 0x1f;
    const rgb565 = (r5 << 11) | (g6 << 5) | b5;
    bytes[idx++] = (rgb565 >> 8) & 0xff; // LV_COLOR_16_SWAP big-endian
    bytes[idx++] = rgb565 & 0xff;
    if (includeAlpha) bytes[idx++] = data[i + 3];
  }
  const hexLines = [];
  let line = '    ';
  for (let i = 0; i < bytes.length; i++) {
    line += '0x' + bytes[i].toString(16).padStart(2, '0') + ', ';
    if ((i + 1) % 12 === 0) { hexLines.push(line.trimEnd()); line = '    '; }
  }
  if (line.trim()) hexLines.push(line.trimEnd());
  const cleanRaw = (rawName || 'rect_baked').toLowerCase().replace(/^ui_/, '');
  const sanitizeName = cleanRaw.replace(/[^a-z0-9_]/g, '_').replace(/^(\d)/, 'img_$1');
  const varName = `ui_${sanitizeName}`;
  const macroName = varName.toUpperCase();
  const cContent = `#include "ui.h"

#ifndef LV_ATTRIBUTE_MEM_ALIGN
#define LV_ATTRIBUTE_MEM_ALIGN
#endif

#ifndef LV_ATTRIBUTE_IMG_${macroName}
#define LV_ATTRIBUTE_IMG_${macroName}
#endif

const LV_ATTRIBUTE_MEM_ALIGN LV_ATTRIBUTE_LARGE_CONST LV_ATTRIBUTE_IMG_${macroName} uint8_t ${varName}_map[] = {
${hexLines.join('\n')}
};

const lv_img_dsc_t ${varName} = {
  .header.cf = ${colorFormat},
  .header.always_zero = 0,
  .header.reserved = 0,
  .header.w = ${width},
  .header.h = ${height},
  .data_size = ${bytes.length},
  .data = ${varName}_map,
};`;
  const hContent = `#ifndef ${macroName}_H
#define ${macroName}_H

#include "lvgl.h"

LV_IMG_DECLARE(${varName});

#endif // ${macroName}_H
`.trim();
  return {
    varName,
    cFileName: `src/ui/images/${varName}.c`,
    hFileName: `src/ui/images/${varName}.h`,
    cContent,
    hContent,
    isBakedRect: true,
    isAlpha8Bit: false,
    byteSize: bytes.length,
    data_size: bytes.length,
    width,
    height,
    format: colorFormat,
    colorFormat,
    header: {
      cf: colorFormat,
      w: width,
      h: height,
    },
  };
}


// ─── Whole-Tile Bake ─────────────────────────────────────────────────────────

/**
 * Scans the composited canvas to determine if any pixel has transparency (alpha < 255).
 * If any pixel has alpha < 255, the exported LVGL image asset MUST use TRUE_COLOR_ALPHA.
 * If every pixel is 100% opaque (alpha === 255), TRUE_COLOR (RGB565, 2 bytes/px) is safe.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} w - Canvas width
 * @param {number} h - Canvas height
 * @returns {boolean} true if canvas contains transparent pixels
 */
export function canvasHasTransparency(ctx, w, h) {
  if (!ctx || typeof ctx.getImageData !== 'function') return true;
  try {
    const data = ctx.getImageData(0, 0, w, h).data;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 255) return true;
    }
    return false;
  } catch (e) {
    return true; // safe fallback
  }
}

/**
 * Phase 2: Render a subset of static widgets onto a full-tile canvas.
 *
 * Used by the Whole-Tile Bake pipeline in useExport.js.
 * Features:
 *   - rect: solid colors, gradients, rounded corners, borders
 *   - image: drawImage from props.src data URL (async)
 *   - label: SKIPPED by default (font mismatch — browser AA ≠ LVGL Montserrat)
 *            unless w.props.bakeOverride === 'static'
 *
 * @param {object[]} pageWidgets       All widgets in this tile (sorted by zIndex ascending)
 * @param {Set<string>} includeIds     Widget IDs to draw (static layer members)
 * @param {number} canvasW             Tile width in pixels
 * @param {number} canvasH             Tile height in pixels
 * @param {string} screenBgColor       Screen background hex (used to pre-bake transparent fills)
 * @param {Function} blendColorsFn     blendColors() from widgetGenerator
 * @param {{ id:string, bbox:object }[]} dynamicHoles  Transparent cutouts for OVERLAY mode
 * @param {boolean} isOverlay          true if rendering the overlay layer (always transparent base)
 * @returns {Promise<HTMLCanvasElement|null>}
 */
export async function bakeTileLayer(
  pageWidgets,
  includeIds,
  canvasW,
  canvasH,
  screenBgColor = '#000000',
  blendColorsFn,
  dynamicHoles = [],
  isOverlay = false
) {
  if (typeof document === 'undefined') return null;
  if (!includeIds || includeIds.size === 0) return null;

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(2, Math.round(canvasW));
  canvas.height = Math.max(2, Math.round(canvasH));
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Helper: convert 0xRRGGBB or #RRGGBB to CSS hex
  const toCss = (hex) => {
    if (!hex) return '#000000';
    return '#' + String(hex).replace(/^0x/i, '').replace(/^#/, '').padStart(6, '0');
  };
  const blend = (c) => (blendColorsFn ? blendColorsFn(c, screenBgColor) : c);

  // Clear canvas transparent by default
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Background layer only: fill screen background color if provided and not overlay
  const hasSolidBg = screenBgColor && screenBgColor !== 'transparent' && screenBgColor !== 'none';
  if (!isOverlay && dynamicHoles.length === 0 && hasSolidBg) {
    ctx.fillStyle = toCss(blend(screenBgColor));
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // Sort widgets by zIndex ascending so lower layers paint first
  const sorted = [...pageWidgets]
    .filter((w) => includeIds.has(w.id))
    .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0));

  for (const w of sorted) {
    const wx = Math.round(w.x || 0);
    const wy = Math.round(w.y || 0);
    const ww = Math.max(1, Math.round(w.width || 1));
    const wh = Math.max(1, Math.round(w.height || 1));
    const radius = Math.round(w.props?.borderRadius || 0);

    if (w.type === 'rect') {
      ctx.save();
      // Clip to rounded rect if needed
      if (radius > 0) {
        ctx.beginPath();
        ctx.roundRect(wx, wy, ww, wh, radius);
        ctx.clip();
      }
      // Fill
      if (w.props?.fillGradient && w.props.fillGradient.length >= 2) {
        const grad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
        w.props.fillGradient.forEach((stop, i) => {
          const t = i / (w.props.fillGradient.length - 1);
          grad.addColorStop(t, toCss(blend(stop)));
        });
        ctx.fillStyle = grad;
      } else {
        ctx.fillStyle = toCss(blend(w.props?.bgColor || '#1e293b'));
      }
      ctx.fillRect(wx, wy, ww, wh);

      // Border
      const borderSize = w.props?.borderSize || 0;
      if (borderSize > 0 && w.props?.borderColor && w.props.borderColor !== 'transparent') {
        ctx.strokeStyle = toCss(blend(w.props.borderColor));
        ctx.lineWidth = borderSize;
        if (radius > 0) {
          ctx.beginPath();
          ctx.roundRect(wx, wy, ww, wh, radius);
          ctx.stroke();
        } else {
          ctx.strokeRect(wx, wy, ww, wh);
        }
      }
      ctx.restore();

    } else if (w.type === 'image' && w.props?.src) {
      // Async image draw
      try {
        await new Promise((resolve) => {
          const img = new window.Image();
          img.crossOrigin = 'Anonymous';
          img.onload = () => {
            ctx.drawImage(img, wx, wy, ww, wh);
            resolve();
          };
          img.onerror = resolve; // Skip unloadable images
          img.src = w.props.src;
        });
      } catch (_) { /* skip */ }

    } else if (w.type === 'label' && w.props?.bakeOverride === 'static') {
      // Only bake labels when explicitly forced by user
      const fontSize = w.props?.fontSize || 16;
      const fontFamily = w.props?.fontFamily || 'sans-serif';
      ctx.save();
      ctx.font = `${w.props?.fontWeight || 'normal'} ${fontSize}px ${fontFamily}`;
      ctx.fillStyle = toCss(blend(w.props?.textColor || '#FFFFFF'));
      ctx.textBaseline = 'top';
      ctx.fillText(w.props?.text || '', wx, wy);
      ctx.restore();
    }
    // All other types (arc, status, etc.) are DYNAMIC and should not be in includeIds
  }

  // OVERLAY mode: punch transparent holes for dynamic elements that overlap overlay statics
  if (dynamicHoles.length > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    for (const hole of dynamicHoles) {
      const { x, y, w: hw, h: hh } = hole.bbox;
      ctx.fillStyle = 'rgba(0,0,0,1)';
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(hw), Math.round(hh));
    }
    ctx.restore();
  }

  // Scan the entire composite canvas for transparency
  const hasAlpha = canvasHasTransparency(ctx, canvas.width, canvas.height);
  canvas._hasAlpha = hasAlpha;
  canvas._wholeTileBake = true;
  return canvas;
}

export function convertImageToBase64Canvas(src, targetWidth, targetHeight, format = 'true_color_alpha') {
  return new Promise((resolve, reject) => {
    if (!src) return resolve(null);

    let finalSrc = src;
    if (typeof src === 'string' && src.startsWith('data:image/svg+xml')) {
      // Ensure SVG has explicit width and height so browser HTML5 Canvas rasterizes it without clipping to 0x0
      try {
        const svgBody = decodeURIComponent(src.replace(/^data:image\/svg\+xml;?(utf8)?,?/, ''));
        if (!svgBody.includes('width=') || !svgBody.includes('height=')) {
          const w = targetWidth || 64;
          const h = targetHeight || 64;
          const patchedSvg = svgBody.replace(/<svg\b([^>]*)>/, `<svg width="${w}" height="${h}" $1>`);
          finalSrc = `data:image/svg+xml,${encodeURIComponent(patchedSvg)}`;
        }
      } catch (e) {
        // fallback to original src
      }
    }

    const img = new window.Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      const width = targetWidth || img.width || 50;
      const height = targetHeight || img.height || 50;

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas 2D context unavailable'));

      // Draw image scaled to width & height
      ctx.drawImage(img, 0, 0, width, height);

      const imageData = ctx.getImageData(0, 0, width, height);
      const data = imageData.data; // RGBA Uint8ClampedArray

      const isAlpha8Bit = (format === 'alpha_8bit');
      const includeAlpha = format === true || format === 'true_color_alpha';
      const colorFormat = isAlpha8Bit
        ? 'LV_IMG_CF_ALPHA_8BIT'
        : (includeAlpha ? 'LV_IMG_CF_TRUE_COLOR_ALPHA' : 'LV_IMG_CF_TRUE_COLOR');

      const bytesPerPixel = isAlpha8Bit ? 1 : (includeAlpha ? 3 : 2);
      const bytes = new Uint8Array(width * height * bytesPerPixel);
      let byteIdx = 0;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const a = data[i + 3];

        if (isAlpha8Bit) {
          // ALPHA_8BIT: 1 byte per pixel representing alpha transparency / mask
          bytes[byteIdx++] = a;
        } else {
          // 16-bit RGB565 conversion
          const r5 = (r >> 3) & 0x1f;
          const g6 = (g >> 2) & 0x3f;
          const b5 = (b >> 3) & 0x1f;
          const rgb565 = (r5 << 11) | (g6 << 5) | b5;

          // Swapped (Big Endian) 16-bit for LV_COLOR_16_SWAP = 1
          bytes[byteIdx++] = (rgb565 >> 8) & 0xff;
          bytes[byteIdx++] = rgb565 & 0xff;
          
          if (includeAlpha) {
            bytes[byteIdx++] = a;
          }
        }
      }

      // Format byte array to C hex strings
      const hexLines = [];
      let line = '    ';
      for (let i = 0; i < bytes.length; i++) {
        const hex = '0x' + bytes[i].toString(16).padStart(2, '0');
        line += hex + ', ';
        if ((i + 1) % 12 === 0) {
          hexLines.push(line.trimEnd());
          line = '    ';
        }
      }
      if (line.trim().length > 0) {
        hexLines.push(line.trimEnd());
      }

      resolve({
        width,
        height,
        dataSize: bytes.length,
        colorFormat,
        hexMap: hexLines.join('\n'),
      });
    };

    img.onerror = (err) => reject(err);
    img.src = finalSrc;
  });
}

/**
 * Generates C and Header code files for a given image asset
 */
export async function generateLvglCImageFile(base64Src, rawName, width, height, format = 'true_color_alpha') {
  const sanitizeName = (rawName || 'img_asset')
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_')
    .replace(/^(\d)/, 'img_$1');

  const varName = `ui_${sanitizeName}`;

  // Preserve true_color_alpha for crisp multi-color icons, use alpha_8bit only when explicitly requested
  let selectedFormat = format;
  if (format === true) selectedFormat = 'true_color_alpha';
  if (format === false) selectedFormat = 'true_color';
  if (format === 'auto') selectedFormat = 'true_color_alpha';

  try {
    const converted = await convertImageToBase64Canvas(base64Src, width, height, selectedFormat);
    if (!converted) return null;

    const macroName = varName.toUpperCase();
    const colorFormat = converted.colorFormat;

    const cContent = `
#include "ui.h"

#ifndef LV_ATTRIBUTE_MEM_ALIGN
#define LV_ATTRIBUTE_MEM_ALIGN
#endif

#ifndef LV_ATTRIBUTE_IMG_${macroName}
#define LV_ATTRIBUTE_IMG_${macroName}
#endif

const LV_ATTRIBUTE_MEM_ALIGN LV_ATTRIBUTE_LARGE_CONST LV_ATTRIBUTE_IMG_${macroName} uint8_t ${varName}_map[] = {
${converted.hexMap}
};

const lv_img_dsc_t ${varName} = {
  .header.cf = ${colorFormat},
  .header.always_zero = 0,
  .header.reserved = 0,
  .header.w = ${converted.width},
  .header.h = ${converted.height},
  .data_size = ${converted.dataSize},
  .data = ${varName}_map,
};
`.trim();

    const hContent = `
#ifndef ${macroName}_H
#define ${macroName}_H

#include "lvgl.h"

LV_IMG_DECLARE(${varName});

#endif // ${macroName}_H
`.trim();

    return {
      varName,
      cFileName: `src/ui/images/${varName}.c`,
      hFileName: `src/ui/images/${varName}.h`,
      cContent,
      hContent,
      isAlpha8Bit: (colorFormat === 'LV_IMG_CF_ALPHA_8BIT'),
    };
  } catch (e) {
    console.error('Failed to convert image to LVGL C array:', e);
    return null;
  }
}
