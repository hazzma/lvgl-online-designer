import { getAnimConstant } from './animGenerator.js';
import { standardizeFontSize } from './fontGenerator.js';

// Helper to parse hex and rgba colors into 0xRRGGBB hex and opacity (0-255)
export function parseColor(colorStr) {
  if (!colorStr || colorStr === 'transparent') {
    return { hex: '0x000000', opa: 0 };
  }
  const str = String(colorStr).trim();

  // 1. rgba(r, g, b, a) or rgb(r, g, b)
  const rgbMatch = str.match(/rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/i);
  if (rgbMatch) {
    const r = Math.min(255, Math.max(0, parseInt(rgbMatch[1], 10))).toString(16).padStart(2, '0');
    const g = Math.min(255, Math.max(0, parseInt(rgbMatch[2], 10))).toString(16).padStart(2, '0');
    const b = Math.min(255, Math.max(0, parseInt(rgbMatch[3], 10))).toString(16).padStart(2, '0');
    let opa = 255;
    if (rgbMatch[4] !== undefined) {
      const a = parseFloat(rgbMatch[4]);
      opa = Math.round(Math.min(1, Math.max(0, a)) * 255);
    }
    return { hex: '0x' + (r + g + b).toUpperCase(), opa };
  }

  // 2. Hex formats
  let cleanHex = str.replace(/[^0-9A-Fa-f]/g, '');
  if (cleanHex.length === 8) {
    const hex = cleanHex.substring(0, 6);
    const aHex = cleanHex.substring(6, 8);
    const opa = parseInt(aHex, 16);
    return { hex: '0x' + hex.toUpperCase(), opa };
  }
  if (cleanHex.length === 3 || cleanHex.length === 4) {
    const r = cleanHex[0], g = cleanHex[1], b = cleanHex[2];
    const hex = `${r}${r}${g}${g}${b}${b}`;
    let opa = 255;
    if (cleanHex.length === 4) {
      const a = cleanHex[3];
      opa = parseInt(`${a}${a}`, 16);
    }
    return { hex: '0x' + hex.toUpperCase(), opa };
  }
  if (cleanHex.length > 6) {
    cleanHex = cleanHex.substring(0, 6);
  } else if (cleanHex.length < 6) {
    cleanHex = cleanHex.padEnd(6, '0');
  }
  return { hex: '0x' + cleanHex.toUpperCase(), opa: 255 };
}

// Sanitizes widget or asset name to valid C identifier
export function sanitizeName(name) {
  return String(name || 'widget')
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_')
    .replace(/^(\d)/, 'img_$1');
}

// Strictly returns 0xRRGGBB hex constant (never raw rgba() string)
export function convertColor(colorStr) {
  return parseColor(colorStr).hex;
}

// Pre-bake translucent colors against a solid background (Optimasi 1: Avoid Software Alpha Blending)
export function blendColors(fgColorStr, bgColorStr = '#000000') {
  if (!fgColorStr || fgColorStr === 'transparent') {
    return convertColor(bgColorStr);
  }
  const fg = parseColor(fgColorStr);
  if (fg.opa >= 255) {
    return fg.hex;
  }
  if (fg.opa <= 0) {
    return convertColor(bgColorStr);
  }

  const bg = parseColor(bgColorStr || '#000000');
  const alpha = fg.opa / 255;
  const invAlpha = 1 - alpha;

  const fgR = parseInt(fg.hex.substring(2, 4), 16);
  const fgG = parseInt(fg.hex.substring(4, 6), 16);
  const fgB = parseInt(fg.hex.substring(6, 8), 16);

  const bgR = parseInt(bg.hex.substring(2, 4), 16);
  const bgG = parseInt(bg.hex.substring(4, 6), 16);
  const bgB = parseInt(bg.hex.substring(6, 8), 16);

  let r = Math.min(255, Math.max(0, Math.round(fgR * alpha + bgR * invAlpha)));
  let g = Math.min(255, Math.max(0, Math.round(fgG * alpha + bgG * invAlpha)));
  let b = Math.min(255, Math.max(0, Math.round(fgB * alpha + bgB * invAlpha)));

  // RGB565 AMOLED Anti-Green Tint Correction:
  // In RGB565 (16-bit), Green has 6 bits (step of 4) while Red & Blue have 5 bits (step of 8).
  // Neutral dark grays (e.g. rgba(255,255,255,0.05) -> 13,13,13) cause Green to quantize to
  // 3/63 (12.1) while Red & Blue quantize to 1/31 (8.2), resulting in a visible greenish tint.
  const isNeutralGray = Math.abs(r - g) <= 5 && Math.abs(g - b) <= 5;
  if (isNeutralGray && r < 60) {
    const r5 = r >> 3;
    g = Math.min(r, r5 * 8);
    b = Math.min(255, Math.max(r, b) + 2);
  }

  return '0x' + r.toString(16).padStart(2, '0') + g.toString(16).padStart(2, '0') + b.toString(16).padStart(2, '0');
}

// LVGL Official FontAwesome Built-in Symbols Mapping (LV_SYMBOL_*)
export const LV_SYMBOL_MAP = {
  '📡': 'LV_SYMBOL_WIFI',
  '📶': 'LV_SYMBOL_WIFI',
  '🔵': 'LV_SYMBOL_BLUETOOTH',
  '🔋': 'LV_SYMBOL_BATTERY_FULL',
  '💡': 'LV_SYMBOL_EYE_OPEN',
  '👁️': 'LV_SYMBOL_EYE_OPEN',
  '👁': 'LV_SYMBOL_EYE_OPEN',
  '🔔': 'LV_SYMBOL_BELL',
  '🔊': 'LV_SYMBOL_VOLUME_MAX',
  '🔈': 'LV_SYMBOL_VOLUME_MID',
  '🔇': 'LV_SYMBOL_MUTE',
  '🎨': 'LV_SYMBOL_IMAGE',
  '🖼️': 'LV_SYMBOL_IMAGE',
  '🖼': 'LV_SYMBOL_IMAGE',
  '📷': 'LV_SYMBOL_IMAGE',
  '🔒': 'LV_SYMBOL_BELL',
  '🔓': 'LV_SYMBOL_OK',
  '📦': 'LV_SYMBOL_DRIVE',
  '💾': 'LV_SYMBOL_DRIVE',
  '🗄️': 'LV_SYMBOL_DRIVE',
  '🗄': 'LV_SYMBOL_DRIVE',
  '🛡️': 'LV_SYMBOL_POWER',
  '🛡': 'LV_SYMBOL_POWER',
  '⚙️': 'LV_SYMBOL_SETTINGS',
  '⚙': 'LV_SYMBOL_SETTINGS',
  '🔧': 'LV_SYMBOL_SETTINGS',
  '🛠️': 'LV_SYMBOL_SETTINGS',
  '🛠': 'LV_SYMBOL_SETTINGS',
  '⚠️': 'LV_SYMBOL_WARNING',
  '⚠': 'LV_SYMBOL_WARNING',
  '🔍': 'LV_SYMBOL_SEARCH',
  '🔎': 'LV_SYMBOL_SEARCH',
  '📡': 'LV_SYMBOL_WIFI',
  '📶': 'LV_SYMBOL_WIFI',
  '🔵': 'LV_SYMBOL_BLUETOOTH',
  '💾': 'LV_SYMBOL_SD_CARD',
  '🔔': 'LV_SYMBOL_BELL',
  '🔕': 'LV_SYMBOL_MUTE',
  '🔋': 'LV_SYMBOL_BATTERY_FULL',
  '🖼️': 'LV_SYMBOL_IMAGE',
  '🖼': 'LV_SYMBOL_IMAGE',
  '⚙️': 'LV_SYMBOL_SETTINGS',
  '⚙': 'LV_SYMBOL_SETTINGS',
  '🔧': 'LV_SYMBOL_SETTINGS',
  '📦': 'LV_SYMBOL_DIRECTORY',
  '♿': 'LV_SYMBOL_OK',
  '🏠': 'LV_SYMBOL_HOME',
  '›': 'LV_SYMBOL_RIGHT',
  '‹': 'LV_SYMBOL_LEFT',
  '▲': 'LV_SYMBOL_UP',
  '▼': 'LV_SYMBOL_DOWN',
  '◀': 'LV_SYMBOL_LEFT',
  '▶': 'LV_SYMBOL_RIGHT',
  '✓': 'LV_SYMBOL_OK',
  '✔': 'LV_SYMBOL_OK',
  '✕': 'LV_SYMBOL_CLOSE',
  '✖': 'LV_SYMBOL_CLOSE',
  '❌': 'LV_SYMBOL_CLOSE',
  '➕': 'LV_SYMBOL_PLUS',
  '➖': 'LV_SYMBOL_MINUS',
  '🗑️': 'LV_SYMBOL_TRASH',
  '🗑': 'LV_SYMBOL_TRASH',
  '🔄': 'LV_SYMBOL_REFRESH',
  '🔃': 'LV_SYMBOL_REFRESH',
  '📍': 'LV_SYMBOL_GPS',
  '🗺️': 'LV_SYMBOL_GPS',
  '🗺': 'LV_SYMBOL_GPS',
  '🎵': 'LV_SYMBOL_AUDIO',
  '🎶': 'LV_SYMBOL_AUDIO',
  '⏯️': 'LV_SYMBOL_PLAY',
  '⏯': 'LV_SYMBOL_PLAY',
  '▶️': 'LV_SYMBOL_PLAY',
  '⏸️': 'LV_SYMBOL_PAUSE',
  '⏸': 'LV_SYMBOL_PAUSE',
  '⏹️': 'LV_SYMBOL_STOP',
  '⏹': 'LV_SYMBOL_STOP',
  '⏮️': 'LV_SYMBOL_PREV',
  '⏮': 'LV_SYMBOL_PREV',
  '⏭️': 'LV_SYMBOL_NEXT',
  '⏭': 'LV_SYMBOL_NEXT',
  '💬': 'LV_SYMBOL_EDIT',
  '📝': 'LV_SYMBOL_EDIT',
  '✏️': 'LV_SYMBOL_EDIT',
  '✏': 'LV_SYMBOL_EDIT',
  '⏰': 'LV_SYMBOL_BELL',
  '⚡': 'LV_SYMBOL_CHARGE',
  '🔌': 'LV_SYMBOL_USB',
  '📋': 'LV_SYMBOL_LIST',
  '📄': 'LV_SYMBOL_FILE',
  '📁': 'LV_SYMBOL_DIRECTORY',
  '📂': 'LV_SYMBOL_DIRECTORY',
  '📞': 'LV_SYMBOL_CALL',
  '📱': 'LV_SYMBOL_KEYBOARD',
  '📥': 'LV_SYMBOL_DOWNLOAD',
  '📤': 'LV_SYMBOL_UPLOAD',
  '🔗': 'LV_SYMBOL_USB',
  '❤️': 'LV_SYMBOL_AUDIO',
  '🔥': 'LV_SYMBOL_CHARGE',
  '👟': 'LV_SYMBOL_GPS',
  '🏃': 'LV_SYMBOL_PLAY',
  '🌤️': 'LV_SYMBOL_IMAGE',
  '⛅': 'LV_SYMBOL_IMAGE',
  '☀️': 'LV_SYMBOL_IMAGE',
  '☁️': 'LV_SYMBOL_IMAGE',
  '🌧️': 'LV_SYMBOL_IMAGE',
  '💧': 'LV_SYMBOL_REFRESH',
  '🌡️': 'LV_SYMBOL_WARNING',
  '🔊': 'LV_SYMBOL_VOLUME_MAX',
  '📢': 'LV_SYMBOL_VOLUME_MAX',
  '🔉': 'LV_SYMBOL_VOLUME_MID',
  '🔈': 'LV_SYMBOL_VOLUME_MID',
  '🔇': 'LV_SYMBOL_MUTE',
  '✉️': 'LV_SYMBOL_ENVELOPE',
  '✉': 'LV_SYMBOL_ENVELOPE',
  '📩': 'LV_SYMBOL_ENVELOPE',
  '📫': 'LV_SYMBOL_ENVELOPE',
  '💡': 'LV_SYMBOL_EYE_OPEN',
  'ᛒ': 'LV_SYMBOL_BLUETOOTH',
  '⏱️': 'LV_SYMBOL_BELL',
  '⏱': 'LV_SYMBOL_BELL',
  '⌚': 'LV_SYMBOL_BELL',
  '🔀': 'LV_SYMBOL_SHUFFLE',
  '🔁': 'LV_SYMBOL_LOOP',
  '🔂': 'LV_SYMBOL_LOOP',
  '⏻': 'LV_SYMBOL_POWER'
};

// Formats string/symbols for C lv_label_set_text call
export function formatCLabelText(rawText) {
  if (rawText === null || rawText === undefined) return '""';
  const str = String(rawText).trim();
  if (str.length === 0) return '""';

  // Exact symbol match
  if (LV_SYMBOL_MAP[str]) {
    return LV_SYMBOL_MAP[str];
  }
  if (str === '🌙') return 'LV_SYMBOL_EYE_CLOSE';
  if (str === '🔦') return 'LV_SYMBOL_CHARGE';
  if (str === '🔒' || str === '🔐') return 'LV_SYMBOL_KEYBOARD';
  if (str === '🔓') return 'LV_SYMBOL_OK';
  if (str === 'ℹ️' || str === 'ℹ') return 'LV_SYMBOL_WARNING';
  if (str === '🎨') return 'LV_SYMBOL_IMAGE';
  if (str === '✍️' || str === '✍') return 'LV_SYMBOL_EDIT';

  let s = String(rawText);

  // Replace recognized symbols with placeholder tokens (e.g. 💡 -> LV_SYMBOL_EYE_OPEN)
  const tokens = [];
  let tokenIdx = 0;
  for (const [emoji, symMacro] of Object.entries(LV_SYMBOL_MAP)) {
    if (s.includes(emoji)) {
      const placeholder = `__SYM_${tokenIdx++}__`;
      tokens.push({ placeholder, symMacro });
      s = s.replaceAll(emoji, placeholder);
    }
  }

  // Pre-sanitize descriptive emoji to readable ASCII tokens
  s = s.replaceAll('ℹ️', '[INFO]')
       .replaceAll('ℹ', '[INFO]')
       .replaceAll('🎨', '[THM]')
       .replaceAll('🔒', '[LOCK]')
       .replaceAll('🔐', '[SEC]')
       .replaceAll('🌙', '[DND]')
       .replaceAll('🔦', '[TORCH]')
       .replaceAll('✍️', '[TOUCH]')
       .replaceAll('✍', '[TOUCH]');

  // Sanitize common typography chars
  s = s.replaceAll('•', '-')
       .replaceAll('·', '-')
       .replaceAll('—', '-')
       .replaceAll('→', '->')
       .replaceAll('←', '<-')
       .replaceAll('°', ' C')
       .replaceAll('÷', '/')
       .replaceAll('×', '*');

  // Strip unsupported non-ASCII chars
  s = s.replace(/[^\x20-\x7E\r\n\t]/g, '');

  // Escape C string characters
  s = s.replace(/\\/g, '\\\\')
       .replace(/"/g, '\\"')
       .replace(/\r\n/g, '\\n')
       .replace(/\n/g, '\\n')
       .replace(/\r/g, '\\n');

  if (tokens.length > 0) {
    let result = `"${s}"`;
    for (const { placeholder, symMacro } of tokens) {
      result = result.replaceAll(placeholder, `" ${symMacro} "`);
    }
    result = result.replace(/^""\s*/, '')
                   .replace(/\s*""$/, '')
                   .replace(/""\s*/g, '')
                   .trim();
    return result || '""';
  }

  return `"${s}"`;
}

// Helper to escape plain string literals
function escapeString(str) {
  if (str === null || str === undefined) return '';
  let s = String(str);
  for (const [emoji, symMacro] of Object.entries(LV_SYMBOL_MAP)) {
    s = s.replaceAll(emoji, `[${symMacro.replace('LV_SYMBOL_', '')}]`);
  }
  s = s.replaceAll('ℹ️', '[INFO]')
       .replaceAll('ℹ', '[INFO]')
       .replaceAll('💡', '[DSP]')
       .replaceAll('🎨', '[THM]')
       .replaceAll('🔒', '[LOCK]')
       .replaceAll('🔐', '[SEC]')
       .replaceAll('🌙', '[DND]')
       .replaceAll('🔦', '[TORCH]')
       .replaceAll('✍️', '[TOUCH]')
       .replaceAll('✍', '[TOUCH]');
  s = s.replaceAll('•', '-')
       .replaceAll('·', '-')
       .replaceAll('—', '-')
       .replaceAll('→', '->')
       .replaceAll('←', '<-')
       .replaceAll('°', ' C')
       .replaceAll('÷', '/')
       .replaceAll('×', '*');
  s = s.replace(/[^\x20-\x7E\r\n\t]/g, '');
  return s
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\r\n/g, '\\n')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\n');
}

export function generateWidgets(screenId, widgetsList, screens, edges = []) {
  const currentScreen = screens.find((s) => s.id === screenId);
  const screenBgColor = currentScreen?.bgColor || '#000000';

  let declarations = '';
  let instantiations = '';
  let eventCallbacks = '';
  let eventDeclarations = '';

  // Sort widgets so background cards are created before labels and foreground elements
  const sortedWidgets = [...widgetsList].sort((a, b) => {
    const zDiff = (a.zIndex || 0) - (b.zIndex || 0);
    if (zDiff !== 0) return zDiff;
    if (a.type === 'rect' && b.type !== 'rect') return -1;
    if (a.type !== 'rect' && b.type === 'rect') return 1;
    return 0;
  });

  // Identify candidate cards (rects that are not whole-tile baked away)
  const candidateCards = sortedWidgets.filter((cw) =>
    cw.type === 'rect' &&
    !cw.props?._skip &&
    (cw.width || 0) > 20 &&
    (cw.height || 0) > 20
  );

  function findEnclosingCard(widget) {
    const wx = widget.x || 0;
    const wy = widget.y || 0;
    const ww = widget.width || 0;
    const wh = widget.height || 0;
    const tol = 4; // Tolerance for layout borders / margins

    const enclosing = candidateCards.filter((c) => {
      if (c.id === widget.id) return false;
      const cx = c.x || 0;
      const cy = c.y || 0;
      const cw = c.width || 0;
      const ch = c.height || 0;
      return (
        wx >= cx - tol &&
        wy >= cy - tol &&
        (wx + ww) <= (cx + cw + tol) &&
        (wy + wh) <= (cy + ch + tol)
      );
    });

    if (enclosing.length === 0) return null;
    // Pick innermost enclosing card (smallest area)
    enclosing.sort((a, b) => ((a.width || 0) * (a.height || 0)) - ((b.width || 0) * (b.height || 0)));
    return enclosing[0];
  }

  sortedWidgets.forEach((rawWidget) => {
    const w = { ...rawWidget, props: { ...(rawWidget.props || {}) } };
    const varName = `ui_${w.id.replace(/-/g, '_')}`;
    const isLabelWidget = (w.type === 'text' || w.type === 'label' || w.type === 'clock');
    const enclosingCard = isLabelWidget ? findEnclosingCard(w) : null;
    const cardVarName = enclosingCard ? `ui_${enclosingCard.id.replace(/-/g, '_')}` : null;
    const widgetParent = cardVarName || 'parent';
    declarations += `lv_obj_t *${varName};\n`;
    if (w.type === 'status_battery' || w.type === 'battery') {
      declarations += `lv_obj_t *${varName}_bar;\n`;
      declarations += `lv_obj_t *${varName}_lbl;\n`;
    }

    // Phase 5: Whole-Tile Bake skip guard
    // If this widget was baked into a tile background/overlay image, skip lv_obj_create entirely.
    // Only generate an invisible hitbox proxy if the widget has navigation onTap.
    if (w.props?._skip) {
      if (w.props?._needsProxy && w.onTap && w.onTap.action && w.onTap.action !== 'none') {
        // Generate transparent hitbox proxy: catches touch events for baked navigational elements
        const proxyVar = `proxy_${varName}`;
        instantiations += `    // Phase 5: Transparent hitbox proxy for baked widget "${w.name || w.id}"\n`;
        instantiations += `    lv_obj_t *${proxyVar} = lv_obj_create(parent);\n`;
        instantiations += `    lv_obj_set_pos(${proxyVar}, ${Math.round(w.x || 0)}, ${Math.round(w.y || 0)});\n`;
        instantiations += `    lv_obj_set_size(${proxyVar}, ${Math.round(w.width || 0)}, ${Math.round(w.height || 0)});\n`;
        instantiations += `    lv_obj_set_style_bg_opa(${proxyVar}, LV_OPA_TRANSP, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_border_width(${proxyVar}, 0, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_add_flag(${proxyVar}, LV_OBJ_FLAG_CLICKABLE);\n`;
        instantiations += `    lv_obj_clear_flag(${proxyVar}, LV_OBJ_FLAG_SCROLLABLE);\n`;

        // Attach the navigation event (reuse onTap logic)
        const onTap = w.onTap;
        if (onTap?.action === 'navigate' || onTap?.action === 'screen_change' || onTap?.action === 'navigate_screen' || onTap?.action === 'change_screen') {
          const targetScreen = screens?.find?.((s) => s.id === onTap.targetScreenId);
          if (targetScreen) {
            const targetVarName = `ui_${targetScreen.id.replace(/-/g, '_')}`;
            const animConst = getAnimConstant ? getAnimConstant(onTap.animation || 'slide_left') : 'LV_SCR_LOAD_ANIM_MOVE_LEFT';
            const dur = onTap.duration || 300;
            const proxyCbName = `ui_event_proxy_${w.id.replace(/-/g, '_')}`;
            const proxyCb = `void ${proxyCbName}(lv_event_t * e) {\n    lv_event_code_t event_code = lv_event_get_code(e);\n    if (event_code == LV_EVENT_CLICKED) {\n        _ui_screen_change(&${targetVarName}, ${animConst}, ${dur}, 0, &${targetVarName}_screen_init);\n    }\n}\n\n`;
            eventCallbacks += proxyCb;
            eventDeclarations += `void ${proxyCbName}(lv_event_t * e);\n`;
            instantiations += `    lv_obj_add_event_cb(${proxyVar}, ${proxyCbName}, LV_EVENT_ALL, NULL);\n`;
          }
        }
        instantiations += `\n`;
      }
      // Widget was whole-tile baked — skip all lv_obj_create logic
      return;
    }

    // 1. Instantiate widget bases
    switch (w.type) {
      case 'label':
      case 'text': {
        instantiations += `    ${varName} = lv_label_create(${widgetParent});\n`;
        if (!w.onTap || w.onTap.action === 'none') {
          instantiations += `    lv_obj_clear_flag(${varName}, LV_OBJ_FLAG_CLICKABLE);\n`;
        }
        instantiations += `    lv_label_set_text(${varName}, ${formatCLabelText(w.props.text || 'Text Label')});\n`;
        instantiations += `    lv_obj_set_style_text_color(${varName}, lv_color_hex(${convertColor(w.props.color || '#ffffff')}), LV_PART_MAIN);\n`;
        const alignMap = { left: 'LV_TEXT_ALIGN_LEFT', right: 'LV_TEXT_ALIGN_RIGHT', center: 'LV_TEXT_ALIGN_CENTER' };
        const textAlign = alignMap[w.props?.align] || 'LV_TEXT_ALIGN_CENTER';
        instantiations += `    lv_obj_set_style_text_align(${varName}, ${textAlign}, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_pad_all(${varName}, 0, LV_PART_MAIN);\n`;
        if (w.props.fontSize) {
          const stdFont = standardizeFontSize(w.props.fontSize);
          instantiations += `    lv_obj_set_style_text_font(${varName}, &ui_font_montserrat_${stdFont}, LV_PART_MAIN);\n`;
        }
        break;
      }

      case 'rect': {
        // ── Smart Bake Fast Path ─────────────────────────────────────────────
        // If this rect was pre-rendered to a LVGL image asset during export
        // (useExport.js Smart Bake pipeline), generate lv_img_create instead.
        // The ESP32-S3 will use memcpy (or DMA burst) instead of per-frame
        // trigonometric calculations for rounded corners and gradient fills.
        if (w.props?._bakedImageVarName) {
          instantiations += `    // -- Smart Bake: pre-rendered rect (zero CPU math on ESP32-S3) --\n`;
          instantiations += `    ${varName} = lv_img_create(parent);\n`;
          instantiations += `    lv_img_set_src(${varName}, &${w.props._bakedImageVarName});\n`;
          instantiations += `    lv_obj_clear_flag(${varName}, LV_OBJ_FLAG_SCROLLABLE);\n`;
          if ((!w.onTap || w.onTap.action === 'none') && (!w.states || w.states.length <= 1)) {
            instantiations += `    lv_obj_clear_flag(${varName}, LV_OBJ_FLAG_CLICKABLE);\n`;
          } else {
            // Images are NOT clickable by default in LVGL v8 — must explicitly add flag
            instantiations += `    lv_obj_add_flag(${varName}, LV_OBJ_FLAG_CLICKABLE);\n`;
            instantiations += `    lv_obj_set_style_img_recolor(${varName}, lv_color_black(), LV_STATE_PRESSED);\n`;
            instantiations += `    lv_obj_set_style_img_recolor_opa(${varName}, 40, LV_STATE_PRESSED);\n`;
          }
          break; // Skip all lv_obj_create / radius / border / shadow logic below
        }

        // ── Standard lv_obj_create path (non-baked rects) ──────────────────
        // Optimasi 2: Skip empty invisible wrapper rects with no styling and no interaction
        const isZeroVisualWrapper = (!w.onTap || w.onTap.action === 'none') &&
          (!w.states || w.states.length <= 1) &&
          (!w.props?.bgColor || w.props.bgColor === 'transparent' || w.props.bgColor === 'none') &&
          (!w.props?.borderColor || w.props.borderColor === 'transparent' || w.props.borderSize === 0) &&
          (!w.props?.shadowBlur || w.props.shadowBlur === 0);

        if (isZeroVisualWrapper) {
          break;
        }

        instantiations += `    ${varName} = lv_obj_create(parent);\n`;
        instantiations += `    lv_obj_clear_flag(${varName}, LV_OBJ_FLAG_SCROLLABLE);\n`;
        if ((!w.onTap || w.onTap.action === 'none') && (!w.states || w.states.length <= 1)) {
          instantiations += `    lv_obj_clear_flag(${varName}, LV_OBJ_FLAG_CLICKABLE);\n`;
        } else {
          instantiations += `    lv_obj_add_flag(${varName}, LV_OBJ_FLAG_CLICKABLE);\n`;
          instantiations += `    lv_obj_set_style_opa(${varName}, 200, LV_STATE_PRESSED);\n`;
        }

        // Lightweight dividers: 1px dividers have zero padding, zero radius, zero border width
        const isDivider = (w.height <= 2 || w.width <= 2);
        if (isDivider) {
          instantiations += `    lv_obj_set_style_pad_all(${varName}, 0, LV_PART_MAIN);\n`;
        }

        // Optimasi 1: Pre-Bake Solid Color against background
        const solidBgHex = blendColors(w.props?.bgColor || '#1e293b', screenBgColor);
        instantiations += `    lv_obj_set_style_bg_color(${varName}, lv_color_hex(${solidBgHex}), LV_PART_MAIN);\n`;
        const isTransparentDesign = (w.props?.bgOpacity !== undefined && w.props.bgOpacity < 1) ||
                                    (w.props?.bgColor === 'transparent' || w.props?.bgColor === 'none');
        if (!isTransparentDesign) {
          instantiations += `    lv_obj_set_style_bg_opa(${varName}, LV_OPA_COVER, LV_PART_MAIN);\n`;
        }
        instantiations += `    lv_obj_set_style_pad_all(${varName}, 0, LV_PART_MAIN);\n`;

        if (w.props?.fillGradient && w.props.fillGradient.length >= 2) {
          const g0 = blendColors(w.props.fillGradient[0], screenBgColor);
          const g1 = blendColors(w.props.fillGradient[1], screenBgColor);
          instantiations += `    lv_obj_set_style_bg_color(${varName}, lv_color_hex(${g0}), LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_bg_grad_color(${varName}, lv_color_hex(${g1}), LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_bg_grad_dir(${varName}, LV_GRAD_DIR_VER, LV_PART_MAIN);\n`;
        }

        // Hardware Optimasi 2: Border stroke elimination
        // If border color matches background or borderSize is 0, do not stroke border
        const borderHex = blendColors(w.props?.borderColor || '#282C37', screenBgColor);
        const reqBorderSize = w.props?.borderSize !== undefined ? w.props.borderSize : (w.props?.shadowBlur > 0 ? 1 : 0);
        const hasDistinctBorder = reqBorderSize > 0 && (solidBgHex.toLowerCase() !== borderHex.toLowerCase());

        if (!isDivider && hasDistinctBorder) {
          instantiations += `    lv_obj_set_style_border_color(${varName}, lv_color_hex(${borderHex}), LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_border_width(${varName}, ${reqBorderSize}, LV_PART_MAIN);\n`;
        } else {
          instantiations += `    lv_obj_set_style_border_width(${varName}, 0, LV_PART_MAIN);\n`;
        }

        // Hardware Optimasi 1: Sederhanakan Math Radius Anti-Aliasing
        // Spec: radius 1–7 forced to 0 (visually imperceptible, eliminates all corner AA math).
        // radius >= 8 is kept as-is. Large full-width rects clamped to 8.
        let radius = isDivider ? 0 : (w.props?.borderRadius || 0);
        if (radius > 0 && radius <= 7) {
          radius = 0; // Pure memset — zero trigonometry for sub-8px radii
        } else if (radius > 8 && w.width >= 350) {
          radius = 8; // Large card radius quantized to 8 (4 tile-sizes saved per scanline)
        }
        instantiations += `    lv_obj_set_style_radius(${varName}, ${radius}, LV_PART_MAIN);\n`;

        // Optimasi 3: Matikan Software Shadows (ganti dengan 1px border tipis jika shadow diminta)
        if (w.props?.shadowBlur > 0 && (!w.props.borderSize || w.props.borderSize === 0) && solidBgHex.toLowerCase() !== '0x282c37') {
          instantiations += `    lv_obj_set_style_border_width(${varName}, 1, LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_border_color(${varName}, lv_color_hex(0x282C37), LV_PART_MAIN);\n`;
        }
        break;
      }

      case 'navbar': {
        instantiations += `    ${varName} = lv_obj_create(parent);\n`;
        instantiations += `    lv_obj_add_flag(${varName}, LV_OBJ_FLAG_CLICKABLE);\n`;
        instantiations += `    lv_obj_add_flag(${varName}, LV_OBJ_FLAG_FLOATING);\n`;
        instantiations += `    lv_obj_clear_flag(${varName}, LV_OBJ_FLAG_SCROLLABLE);\n`;
        instantiations += `    lv_obj_clear_flag(${varName}, LV_OBJ_FLAG_GESTURE_BUBBLE);\n`;
        instantiations += `    lv_obj_set_ext_click_area(${varName}, 15);\n`;

        const isVisibleBar = w.props?.showBar !== false;
        if (isVisibleBar) {
          // Solid crisp frosted appearance: bright soft white #cbd5e1 or user's chosen hex
          const rawBg = w.props?.bgColor;
          const chosenColor = (rawBg && !rawBg.startsWith('rgba') && rawBg !== '#71767b') ? rawBg : '#cbd5e1';
          const solidBarBg = blendColors(chosenColor, screenBgColor);
          instantiations += `    lv_obj_set_style_bg_color(${varName}, lv_color_hex(${solidBarBg}), LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_bg_opa(${varName}, LV_OPA_COVER, LV_PART_MAIN);\n`;
          const radius = w.props?.borderRadius !== undefined ? w.props.borderRadius : Math.round((w.height || 5) / 2);
          instantiations += `    lv_obj_set_style_radius(${varName}, ${radius}, LV_PART_MAIN);\n`;
        } else {
          // Invisible / Hidden Gesture Trigger Area: completely transparent background, gestures still 100% active!
          instantiations += `    lv_obj_set_style_bg_opa(${varName}, LV_OPA_TRANSP, LV_PART_MAIN);\n`;
        }
        instantiations += `    lv_obj_set_style_border_width(${varName}, 0, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_pad_all(${varName}, 0, LV_PART_MAIN);\n`;

        // Find home/root screen
        const rootScreen = screens.find((s) => s.isRoot) || screens[0];
        const rootVarName = `ui_${rootScreen.id.replace(/-/g, '_')}`;

        // Find parent screen for back navigation
        const incomingEdge = (edges || []).find((e) => e.target === screenId);
        const parentScreenId = incomingEdge ? incomingEdge.source : (screens[0]?.id !== screenId ? screens[0]?.id : null);
        const parentScreen = screens.find((s) => s.id === parentScreenId);
        const parentVarName = parentScreen ? `ui_${parentScreen.id.replace(/-/g, '_')}` : rootVarName;

        // Smart gesture handler callback for navbar (handles both SWIPE and TAP/CLICK)
        const cbName = `ui_event_${w.id.replace(/-/g, '_')}_navbar`;
        eventDeclarations += `void ${cbName}(lv_event_t * e);\n`;
        instantiations += `    lv_obj_add_event_cb(${varName}, ${cbName}, LV_EVENT_ALL, NULL);\n`;

        eventCallbacks += `void ${cbName}(lv_event_t * e) {\n`;
        eventCallbacks += `    lv_event_code_t event_code = lv_event_get_code(e);\n`;
        eventCallbacks += `    if (event_code == LV_EVENT_GESTURE) {\n`;
        eventCallbacks += `        lv_dir_t dir = lv_indev_get_gesture_dir(lv_indev_get_act());\n`;
        eventCallbacks += `        if (dir == LV_DIR_TOP) {\n`;
        eventCallbacks += `            _ui_screen_change(&${rootVarName}, LV_SCR_LOAD_ANIM_MOVE_BOTTOM, 250, 0, &${rootVarName}_screen_init);\n`;
        eventCallbacks += `        } else if (dir == LV_DIR_RIGHT || dir == LV_DIR_LEFT) {\n`;
        eventCallbacks += `            _ui_screen_change(&${parentVarName}, LV_SCR_LOAD_ANIM_MOVE_RIGHT, 250, 0, &${parentVarName}_screen_init);\n`;
        eventCallbacks += `        }\n`;
        eventCallbacks += `    }\n`;
        eventCallbacks += `    else if (event_code == LV_EVENT_CLICKED || event_code == LV_EVENT_SHORT_CLICKED) {\n`;
        eventCallbacks += `        _ui_screen_change(&${parentVarName}, LV_SCR_LOAD_ANIM_MOVE_RIGHT, 200, 0, &${parentVarName}_screen_init);\n`;
        eventCallbacks += `    }\n`;
        eventCallbacks += `}\n\n`;
        break;
      }

      case 'button': {
        if (w.props?._bakedImageVarName) {
          instantiations += `    // -- Smart Bake: pre-rendered button background (zero CPU math on ESP32-S3) --\n`;
          instantiations += `    ${varName} = lv_img_create(parent);\n`;
          instantiations += `    lv_img_set_src(${varName}, &${w.props._bakedImageVarName});\n`;
          instantiations += `    lv_obj_add_flag(${varName}, LV_OBJ_FLAG_CLICKABLE);\n`;
          instantiations += `    lv_obj_clear_flag(${varName}, LV_OBJ_FLAG_SCROLLABLE);\n`;
          instantiations += `    lv_obj_set_style_img_recolor(${varName}, lv_color_black(), LV_STATE_PRESSED);\n`;
          instantiations += `    lv_obj_set_style_img_recolor_opa(${varName}, 40, LV_STATE_PRESSED);\n`;
        } else {
          instantiations += `    ${varName} = lv_btn_create(parent);\n`;
          instantiations += `    lv_obj_add_flag(${varName}, LV_OBJ_FLAG_CLICKABLE);\n`;
          instantiations += `    lv_obj_clear_flag(${varName}, LV_OBJ_FLAG_SCROLLABLE);\n`;

          // Optimasi 1: Pre-Bake Solid Color
          const solidBtnBg = blendColors(w.props?.bgColor || '#3b82f6', screenBgColor);
          instantiations += `    lv_obj_set_style_bg_color(${varName}, lv_color_hex(${solidBtnBg}), LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_bg_opa(${varName}, LV_OPA_COVER, LV_PART_MAIN);\n`;

          if (w.props?.fillGradient && w.props.fillGradient.length >= 2) {
            const g0 = blendColors(w.props.fillGradient[0], screenBgColor);
            const g1 = blendColors(w.props.fillGradient[1], screenBgColor);
            instantiations += `    lv_obj_set_style_bg_color(${varName}, lv_color_hex(${g0}), LV_PART_MAIN);\n`;
            instantiations += `    lv_obj_set_style_bg_grad_color(${varName}, lv_color_hex(${g1}), LV_PART_MAIN);\n`;
            instantiations += `    lv_obj_set_style_bg_grad_dir(${varName}, LV_GRAD_DIR_VER, LV_PART_MAIN);\n`;
          }
          const rawBtnRadius = w.props?.borderRadius !== undefined ? w.props.borderRadius : 4;
          const clampedBtnRadius = rawBtnRadius <= 2 ? 0 : rawBtnRadius;
          instantiations += `    lv_obj_set_style_radius(${varName}, ${clampedBtnRadius}, LV_PART_MAIN);\n`;
          if (w.props?.borderSize > 0) {
            instantiations += `    lv_obj_set_style_border_color(${varName}, lv_color_hex(${convertColor(w.props.borderColor)}), LV_PART_MAIN);\n`;
            instantiations += `    lv_obj_set_style_border_width(${varName}, ${w.props.borderSize}, LV_PART_MAIN);\n`;
          }

          // Optimasi 3: Matikan Software Shadows
          if (w.props?.shadowBlur > 0 && (!w.props.borderSize || w.props.borderSize === 0)) {
            instantiations += `    lv_obj_set_style_border_width(${varName}, 1, LV_PART_MAIN);\n`;
            instantiations += `    lv_obj_set_style_border_color(${varName}, lv_color_hex(0x282C37), LV_PART_MAIN);\n`;
          }
        }

        // Add nested icon or label with Optimasi 6 Event Bubble
        const hasExplicitEmpty = w.props?.label === '' || w.props?.showLabel === false;
        const hasBtnIcon = !!w.props?.icon;
        const hasBtnLabel = !hasExplicitEmpty && (w.props?.label !== undefined ? String(w.props.label).trim() !== '' : !hasBtnIcon);
        const isTileLayout = w.props?.layout === 'vertical' || (!w.props?.layout && (w.height || 0) >= 60);

        if (hasBtnIcon) {
          const btnImgName = `${varName}_icon`;
          const rawIconName = w.props?.assetName ? w.props.assetName.replace(/^ui_/, '') : `img_${sanitizeName(w.name || w.id)}_icon`;
          const iconAssetName = `ui_${sanitizeName(rawIconName)}`;
          instantiations += `    lv_obj_t *${btnImgName} = lv_img_create(${varName});\n`;
          instantiations += `    lv_obj_add_flag(${btnImgName}, LV_OBJ_FLAG_EVENT_BUBBLE);\n`;
          instantiations += `    lv_img_set_src(${btnImgName}, &${iconAssetName});\n`;

          const iconTint = w.props?.iconColor || (w.props?.recolor ? w.props.labelColor : null);
          if (iconTint) {
            instantiations += `    lv_obj_set_style_img_recolor(${btnImgName}, lv_color_hex(${convertColor(iconTint)}), LV_PART_MAIN);\n`;
            instantiations += `    lv_obj_set_style_img_recolor_opa(${btnImgName}, LV_OPA_COVER, LV_PART_MAIN);\n`;
          }

          if (hasBtnLabel && isTileLayout) {
            instantiations += `    lv_obj_align(${btnImgName}, LV_ALIGN_TOP_MID, 0, 8);\n`;
          } else if (hasBtnLabel) {
            instantiations += `    lv_obj_align(${btnImgName}, LV_ALIGN_LEFT_MID, 10, 0);\n`;
          } else {
            instantiations += `    lv_obj_center(${btnImgName});\n`;
          }
        }

        if (hasBtnLabel) {
          const btnLabelName = `${varName}_label`;
          const rawText = w.props?.label !== undefined ? w.props.label : 'Button';
          instantiations += `    lv_obj_t *${btnLabelName} = lv_label_create(${varName});\n`;
          instantiations += `    lv_obj_add_flag(${btnLabelName}, LV_OBJ_FLAG_EVENT_BUBBLE);\n`;
          instantiations += `    lv_label_set_text(${btnLabelName}, ${formatCLabelText(rawText)});\n`;
          const btnLabelColor = w.props?.labelColor || w.props?.textColor || '#FFFFFF';
          instantiations += `    lv_obj_set_style_text_color(${btnLabelName}, lv_color_hex(${convertColor(btnLabelColor)}), LV_PART_MAIN);\n`;
          if (w.props?.fontSize) {
            const stdBtnFont = standardizeFontSize(w.props.fontSize);
            instantiations += `    lv_obj_set_style_text_font(${btnLabelName}, &ui_font_montserrat_${stdBtnFont}, LV_PART_MAIN);\n`;
          }
          if (hasBtnIcon && isTileLayout) {
            instantiations += `    lv_obj_align(${btnLabelName}, LV_ALIGN_BOTTOM_MID, 0, -6);\n`;
          } else if (hasBtnIcon) {
            instantiations += `    lv_obj_align(${btnLabelName}, LV_ALIGN_LEFT_MID, 36, 0);\n`;
          } else {
            instantiations += `    lv_obj_center(${btnLabelName});\n`;
          }
        }
        break;
      }

      case 'clock': {
        instantiations += `    ${varName} = lv_label_create(parent);\n`;
        instantiations += `    lv_obj_clear_flag(${varName}, LV_OBJ_FLAG_CLICKABLE);\n`;
        instantiations += `    lv_label_set_text(${varName}, ${formatCLabelText(w.props.text || '10:09')});\n`;
        instantiations += `    lv_obj_set_style_text_color(${varName}, lv_color_hex(${convertColor(w.props.hourColor || w.props.color || '#ffffff')}), LV_PART_MAIN);\n`;
        const alignMap = { left: 'LV_TEXT_ALIGN_LEFT', right: 'LV_TEXT_ALIGN_RIGHT', center: 'LV_TEXT_ALIGN_CENTER' };
        const textAlign = alignMap[w.props?.align] || 'LV_TEXT_ALIGN_CENTER';
        instantiations += `    lv_obj_set_style_text_align(${varName}, ${textAlign}, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_pad_all(${varName}, 0, LV_PART_MAIN);\n`;
        if (w.props.fontSize || w.props.hourFontSize) {
          const stdFont = standardizeFontSize(w.props.fontSize || w.props.hourFontSize);
          instantiations += `    lv_obj_set_style_text_font(${varName}, &ui_font_montserrat_${stdFont}, LV_PART_MAIN);\n`;
        }
        break;
      }

      // Split clock sub-widgets — each generates an independent lv_label
      case 'clock_hour': {
        instantiations += `    ${varName} = lv_label_create(parent);\n`;
        instantiations += `    lv_obj_clear_flag(${varName}, LV_OBJ_FLAG_CLICKABLE);\n`;
        instantiations += `    lv_label_set_text(${varName}, ${formatCLabelText(w.props.text || '10')});\n`;
        instantiations += `    lv_obj_set_style_text_color(${varName}, lv_color_hex(${convertColor(w.props.color || '#ffffff')}), LV_PART_MAIN);\n`;
        const alignMap = { left: 'LV_TEXT_ALIGN_LEFT', right: 'LV_TEXT_ALIGN_RIGHT', center: 'LV_TEXT_ALIGN_CENTER' };
        const textAlign = alignMap[w.props?.align] || 'LV_TEXT_ALIGN_CENTER';
        instantiations += `    lv_obj_set_style_text_align(${varName}, ${textAlign}, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_pad_all(${varName}, 0, LV_PART_MAIN);\n`;
        if (w.props.fontSize) {
          const stdFont = standardizeFontSize(w.props.fontSize);
          instantiations += `    lv_obj_set_style_text_font(${varName}, &ui_font_montserrat_${stdFont}, LV_PART_MAIN);\n`;
        }
        break;
      }

      case 'clock_minute': {
        instantiations += `    ${varName} = lv_label_create(parent);\n`;
        instantiations += `    lv_obj_clear_flag(${varName}, LV_OBJ_FLAG_CLICKABLE);\n`;
        instantiations += `    lv_label_set_text(${varName}, ${formatCLabelText(w.props.text || '09')});\n`;
        instantiations += `    lv_obj_set_style_text_color(${varName}, lv_color_hex(${convertColor(w.props.color || '#ffffff')}), LV_PART_MAIN);\n`;
        const alignMap = { left: 'LV_TEXT_ALIGN_LEFT', right: 'LV_TEXT_ALIGN_RIGHT', center: 'LV_TEXT_ALIGN_CENTER' };
        const textAlign = alignMap[w.props?.align] || 'LV_TEXT_ALIGN_CENTER';
        instantiations += `    lv_obj_set_style_text_align(${varName}, ${textAlign}, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_pad_all(${varName}, 0, LV_PART_MAIN);\n`;
        if (w.props.fontSize) {
          const stdFont = standardizeFontSize(w.props.fontSize);
          instantiations += `    lv_obj_set_style_text_font(${varName}, &ui_font_montserrat_${stdFont}, LV_PART_MAIN);\n`;
        }
        break;
      }

      case 'clock_separator': {
        instantiations += `    ${varName} = lv_label_create(parent);\n`;
        instantiations += `    lv_obj_clear_flag(${varName}, LV_OBJ_FLAG_CLICKABLE);\n`;
        instantiations += `    lv_label_set_text(${varName}, ${formatCLabelText(w.props.text || ':')});\n`;
        instantiations += `    lv_obj_set_style_text_color(${varName}, lv_color_hex(${convertColor(w.props.color || '#ffffff')}), LV_PART_MAIN);\n`;
        const alignMap = { left: 'LV_TEXT_ALIGN_LEFT', right: 'LV_TEXT_ALIGN_RIGHT', center: 'LV_TEXT_ALIGN_CENTER' };
        const textAlign = alignMap[w.props?.align] || 'LV_TEXT_ALIGN_CENTER';
        instantiations += `    lv_obj_set_style_text_align(${varName}, ${textAlign}, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_pad_all(${varName}, 0, LV_PART_MAIN);\n`;
        if (w.props.fontSize) {
          const stdFont = standardizeFontSize(w.props.fontSize);
          instantiations += `    lv_obj_set_style_text_font(${varName}, &ui_font_montserrat_${stdFont}, LV_PART_MAIN);\n`;
        }
        break;
      }

      case 'date': {
        instantiations += `    ${varName} = lv_label_create(parent);\n`;
        instantiations += `    lv_obj_clear_flag(${varName}, LV_OBJ_FLAG_CLICKABLE);\n`;
        instantiations += `    lv_label_set_text(${varName}, ${formatCLabelText(w.props.text || 'Wednesday, 15 Jul')});\n`;
        instantiations += `    lv_obj_set_style_text_color(${varName}, lv_color_hex(${convertColor(w.props.color || '#94a3b8')}), LV_PART_MAIN);\n`;
        const alignMap = { left: 'LV_TEXT_ALIGN_LEFT', right: 'LV_TEXT_ALIGN_RIGHT', center: 'LV_TEXT_ALIGN_CENTER' };
        const textAlign = alignMap[w.props?.align] || 'LV_TEXT_ALIGN_CENTER';
        instantiations += `    lv_obj_set_style_text_align(${varName}, ${textAlign}, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_pad_all(${varName}, 0, LV_PART_MAIN);\n`;
        if (w.props.fontSize) {
          const stdFont = standardizeFontSize(w.props.fontSize);
          instantiations += `    lv_obj_set_style_text_font(${varName}, &ui_font_montserrat_${stdFont}, LV_PART_MAIN);\n`;
        }
        break;
      }

      case 'notification_bar':
        instantiations += `    ${varName} = lv_obj_create(parent);\n`;
        instantiations += `    lv_obj_clear_flag(${varName}, LV_OBJ_FLAG_SCROLLABLE);\n`;
        
        // ── Apply Opacity ──
        if (w.props.opacity !== undefined) {
          const opaVal = Math.round(w.props.opacity * 255);
          instantiations += `    lv_obj_set_style_opa(${varName}, ${opaVal}, LV_PART_MAIN);\n`;
        }

        // ── Apply Style Presets ──
        const barStyle = w.props.barStyle || 'classic';
        const isTransparentBar = barStyle === 'transparent' || w.props.transparentBg === true || w.props.showBg === false;

        if (isTransparentBar) {
          instantiations += `    lv_obj_set_style_bg_opa(${varName}, LV_OPA_TRANSP, LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_border_width(${varName}, 0, LV_PART_MAIN);\n`;
        } else if (barStyle === 'glassmorphism') {
          instantiations += `    lv_obj_set_style_bg_color(${varName}, lv_color_hex(0xffffff), LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_bg_opa(${varName}, 30, LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_border_color(${varName}, lv_color_hex(0xffffff), LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_border_width(${varName}, 1, LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_radius(${varName}, 4, LV_PART_MAIN);\n`;
        } else if (barStyle === 'neumorphism') {
          instantiations += `    lv_obj_set_style_bg_color(${varName}, lv_color_hex(${convertColor(w.props.bgColor)}), LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_radius(${varName}, 3, LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_shadow_width(${varName}, 8, LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_shadow_color(${varName}, lv_color_hex(0x000000), LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_shadow_opa(${varName}, 100, LV_PART_MAIN);\n`;
        } else if (barStyle === 'neo-brutalism') {
          instantiations += `    lv_obj_set_style_bg_color(${varName}, lv_color_hex(${convertColor(w.props.bgColor)}) || lv_color_hex(0xfacc15), LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_border_color(${varName}, lv_color_hex(0x000000), LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_border_width(${varName}, 2, LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_radius(${varName}, 0, LV_PART_MAIN);\n`;
        } else {
          // Classic solid
          instantiations += `    lv_obj_set_style_bg_color(${varName}, lv_color_hex(${convertColor(w.props.bgColor)}), LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_border_width(${varName}, 0, LV_PART_MAIN);\n`;
        }
        break;

      case 'status_clock':
        instantiations += `    ${varName} = lv_label_create(parent);\n`;
        instantiations += `    lv_label_set_text(${varName}, "${escapeString(w.props.text || '10:09')}");\n`;
        instantiations += `    lv_obj_set_style_text_color(${varName}, lv_color_hex(${convertColor(w.props.color)}), LV_PART_MAIN);\n`;
        const alignMap = { left: 'LV_TEXT_ALIGN_LEFT', right: 'LV_TEXT_ALIGN_RIGHT', center: 'LV_TEXT_ALIGN_CENTER' };
        const textAlign = alignMap[w.props?.align] || 'LV_TEXT_ALIGN_CENTER';
        instantiations += `    lv_obj_set_style_text_align(${varName}, ${textAlign}, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_pad_all(${varName}, 0, LV_PART_MAIN);\n`;
        if (w.props.fontSize) {
          instantiations += `    lv_obj_set_style_text_font(${varName}, &ui_font_montserrat_${Math.max(4, w.props.fontSize)}, LV_PART_MAIN);\n`;
        }
        break;

      case 'status_wifi':
        instantiations += `    // -- Status Wi-Fi Indicator --\n`;
        instantiations += `    ${varName} = lv_label_create(parent);\n`;
        instantiations += `    lv_obj_clear_flag(${varName}, LV_OBJ_FLAG_CLICKABLE | LV_OBJ_FLAG_SCROLLABLE);\n`;
        instantiations += `    lv_label_set_text(${varName}, LV_SYMBOL_WIFI);\n`;
        instantiations += `    lv_obj_set_style_text_color(${varName}, lv_color_hex(${convertColor(w.props.color || '#ffffff')}), LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_pad_all(${varName}, 0, LV_PART_MAIN);\n`;
        break;

      case 'status_battery':
        // -- Status Battery Pill Badge --
        instantiations += `    // -- Status Battery Pill Badge --\n`;
        instantiations += `    ${varName} = lv_obj_create(parent);\n`;
        instantiations += `    lv_obj_clear_flag(${varName}, LV_OBJ_FLAG_SCROLLABLE);\n`;
        instantiations += `    lv_obj_set_style_bg_opa(${varName}, LV_OPA_TRANSP, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_border_width(${varName}, 0, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_pad_all(${varName}, 0, LV_PART_MAIN);\n\n`;

        if (w.props.showPercentage !== false) {
          instantiations += `    // 1. Percentage Text Label\n`;
          instantiations += `    ${varName}_lbl = lv_label_create(${varName});\n`;
          instantiations += `    lv_label_set_text(${varName}_lbl, "${escapeString(w.props.batteryLevel !== undefined ? w.props.batteryLevel + '%' : '88%')}");\n`;
          instantiations += `    lv_obj_set_style_text_color(${varName}_lbl, lv_color_hex(${convertColor(w.props.color || '#ffffff')}), LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_text_font(${varName}_lbl, &ui_font_montserrat_${Math.max(4, w.props.fontSize || 12)}, LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_align(${varName}_lbl, LV_ALIGN_LEFT_MID);\n\n`;
        }

        instantiations += `    // 2. Battery Pill Outer Frame\n`;
        instantiations += `    lv_obj_t *${varName}_pill = lv_obj_create(${varName});\n`;
        instantiations += `    lv_obj_clear_flag(${varName}_pill, LV_OBJ_FLAG_SCROLLABLE);\n`;
        instantiations += `    lv_obj_set_size(${varName}_pill, 24, 13);\n`;
        instantiations += `    lv_obj_set_align(${varName}_pill, LV_ALIGN_RIGHT_MID);\n`;
        instantiations += `    lv_obj_set_style_bg_opa(${varName}_pill, LV_OPA_TRANSP, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_border_color(${varName}_pill, lv_color_hex(${convertColor(w.props.color || '#ffffff')}), LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_border_width(${varName}_pill, 1, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_radius(${varName}_pill, 3, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_pad_all(${varName}_pill, 2, LV_PART_MAIN);\n\n`;

        instantiations += `    // 3. Battery Inner Fill Level (Bar)\n`;
        instantiations += `    ${varName}_bar = lv_bar_create(${varName}_pill);\n`;
        instantiations += `    lv_obj_set_size(${varName}_bar, LV_PCT(100), LV_PCT(100));\n`;
        instantiations += `    lv_bar_set_range(${varName}_bar, 0, 100);\n`;
        instantiations += `    lv_bar_set_value(${varName}_bar, ${w.props.batteryLevel ?? 88}, LV_ANIM_OFF);\n`;
        instantiations += `    lv_obj_set_style_bg_opa(${varName}_bar, LV_OPA_TRANSP, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_border_width(${varName}_bar, 0, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_pad_all(${varName}_bar, 0, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_border_width(${varName}_bar, 0, LV_PART_INDICATOR);\n`;
        instantiations += `    lv_obj_set_style_pad_all(${varName}_bar, 0, LV_PART_INDICATOR);\n`;
        instantiations += `    lv_obj_set_style_bg_color(${varName}_bar, lv_color_hex(${convertColor(w.props.baseColor || '#10b981')}), LV_PART_INDICATOR);\n`;
        instantiations += `    lv_obj_set_style_radius(${varName}_bar, 1, LV_PART_INDICATOR);\n`;
        if ((w.props.batteryLevel ?? 88) <= 0) {
          instantiations += `    lv_obj_set_style_bg_opa(${varName}_bar, LV_OPA_TRANSP, LV_PART_INDICATOR);\n`;
        }
        break;

      case 'battery':
        instantiations += `    // -- Status Battery Pill Badge --\n`;
        instantiations += `    ${varName} = lv_obj_create(parent);\n`;
        instantiations += `    lv_obj_clear_flag(${varName}, LV_OBJ_FLAG_SCROLLABLE);\n`;
        instantiations += `    lv_obj_set_style_bg_opa(${varName}, LV_OPA_TRANSP, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_border_width(${varName}, 0, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_pad_all(${varName}, 0, LV_PART_MAIN);\n\n`;

        if (w.props.showPercentage !== false) {
          instantiations += `    // 1. Percentage Text Label\n`;
          instantiations += `    ${varName}_lbl = lv_label_create(${varName});\n`;
          instantiations += `    lv_label_set_text(${varName}_lbl, "${escapeString(w.props.batteryLevel !== undefined ? w.props.batteryLevel + '%' : '88%')}");\n`;
          instantiations += `    lv_obj_set_style_text_color(${varName}_lbl, lv_color_hex(${convertColor(w.props.color || '#ffffff')}), LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_text_font(${varName}_lbl, &ui_font_montserrat_${Math.max(4, w.props.fontSize || 12)}, LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_align(${varName}_lbl, LV_ALIGN_LEFT_MID);\n\n`;
        }

        instantiations += `    // 2. Battery Pill Outer Frame\n`;
        instantiations += `    lv_obj_t *${varName}_pill = lv_obj_create(${varName});\n`;
        instantiations += `    lv_obj_clear_flag(${varName}_pill, LV_OBJ_FLAG_SCROLLABLE);\n`;
        instantiations += `    lv_obj_set_size(${varName}_pill, 24, 13);\n`;
        instantiations += `    lv_obj_set_align(${varName}_pill, LV_ALIGN_RIGHT_MID);\n`;
        instantiations += `    lv_obj_set_style_bg_opa(${varName}_pill, LV_OPA_TRANSP, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_border_color(${varName}_pill, lv_color_hex(${convertColor(w.props.color || '#ffffff')}), LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_border_width(${varName}_pill, 1, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_radius(${varName}_pill, 3, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_pad_all(${varName}_pill, 2, LV_PART_MAIN);\n\n`;

        instantiations += `    // 3. Battery Inner Fill Level (Bar)\n`;
        instantiations += `    ${varName}_bar = lv_bar_create(${varName}_pill);\n`;
        instantiations += `    lv_obj_set_size(${varName}_bar, LV_PCT(100), LV_PCT(100));\n`;
        instantiations += `    lv_bar_set_range(${varName}_bar, 0, 100);\n`;
        instantiations += `    lv_bar_set_value(${varName}_bar, ${w.props.batteryLevel ?? 88}, LV_ANIM_OFF);\n`;
        instantiations += `    lv_obj_set_style_bg_opa(${varName}_bar, LV_OPA_TRANSP, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_border_width(${varName}_bar, 0, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_pad_all(${varName}_bar, 0, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_border_width(${varName}_bar, 0, LV_PART_INDICATOR);\n`;
        instantiations += `    lv_obj_set_style_pad_all(${varName}_bar, 0, LV_PART_INDICATOR);\n`;
        instantiations += `    lv_obj_set_style_bg_color(${varName}_bar, lv_color_hex(${convertColor(w.props.baseColor || '#10b981')}), LV_PART_INDICATOR);\n`;
        instantiations += `    lv_obj_set_style_radius(${varName}_bar, 1, LV_PART_INDICATOR);\n`;
        if ((w.props.batteryLevel ?? 88) <= 0) {
          instantiations += `    lv_obj_set_style_bg_opa(${varName}_bar, LV_OPA_TRANSP, LV_PART_INDICATOR);\n`;
        }
        break;

      case 'textarea':
        instantiations += `    ${varName} = lv_textarea_create(parent);\n`;
        instantiations += `    lv_textarea_set_placeholder_text(${varName}, "${escapeString(w.props.placeholder || 'Enter text...')}");\n`;
        if (w.props.text && String(w.props.text).length > 0) {
          instantiations += `    lv_textarea_set_text(${varName}, "${escapeString(w.props.text)}");\n`;
        }
        instantiations += `    lv_obj_set_style_bg_color(${varName}, lv_color_hex(${convertColor(w.props.bgColor)}), LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_text_color(${varName}, lv_color_hex(${convertColor(w.props.color)}), LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_radius(${varName}, ${w.props.borderRadius !== undefined ? w.props.borderRadius : 6}, LV_PART_MAIN);\n`;
        break;

      case 'keyboard':
        instantiations += `    ${varName} = lv_keyboard_create(parent);\n`;
        // Hide keyboard initially unless focused
        instantiations += `    lv_obj_add_flag(${varName}, LV_OBJ_FLAG_HIDDEN);\n`;
        break;

      case 'image': {
        const rawName = w.props.assetName || `img_${w.id.replace(/-/g, '_')}`;
        const assetName = `ui_${rawName.toLowerCase().replace(/[^a-z0-9_]/g, '_')}`;
        instantiations += `    ${varName} = lv_img_create(parent);\n`;
        if (w.onTap && w.onTap.action !== 'none' || (w.states && w.states.length > 1)) {
          instantiations += `    lv_obj_add_flag(${varName}, LV_OBJ_FLAG_CLICKABLE);\n`;
          instantiations += `    lv_obj_set_style_img_recolor(${varName}, lv_color_black(), LV_STATE_PRESSED);\n`;
          instantiations += `    lv_obj_set_style_img_recolor_opa(${varName}, 40, LV_STATE_PRESSED);\n`;
        }
        if (w.props.src) {
          instantiations += `    lv_img_set_src(${varName}, &${assetName});\n`;
        }

        // Optimasi 5: Dynamic Recolor when explicit recolor/iconColor is specified
        const hasExplicitRecolor = Boolean(w.props.recolor || w.props.iconColor || w.props.tintColor);
        if (hasExplicitRecolor) {
          const tintHex = convertColor(w.props.iconColor || w.props.recolor || w.props.tintColor);
          instantiations += `    lv_obj_set_style_img_recolor(${varName}, lv_color_hex(${tintHex}), LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_img_recolor_opa(${varName}, LV_OPA_COVER, LV_PART_MAIN);\n`;
        }

        if (w.props.opacity !== undefined && w.props.opacity !== 1) {
          const opa = Math.round(w.props.opacity * 255);
          instantiations += `    lv_obj_set_style_img_opa(${varName}, ${opa}, LV_PART_MAIN);\n`;
        }
        break;
      }

      // -- NEW LVGL Widget Types --

      case 'slider':
        instantiations += `    ${varName} = lv_slider_create(parent);\n`;
        instantiations += `    lv_slider_set_range(${varName}, ${w.props.min ?? 0}, ${w.props.max ?? 100});\n`;
        instantiations += `    lv_slider_set_value(${varName}, ${w.props.value ?? 50}, LV_ANIM_OFF);\n`;
        instantiations += `    lv_obj_set_style_bg_color(${varName}, lv_color_hex(${convertColor(w.props.trackColor)}), LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_bg_color(${varName}, lv_color_hex(${convertColor(w.props.activeColor)}), LV_PART_INDICATOR);\n`;
        instantiations += `    lv_obj_set_style_bg_color(${varName}, lv_color_hex(${convertColor(w.props.knobColor)}), LV_PART_KNOB);\n`;
        break;

      case 'switch':
        instantiations += `    ${varName} = lv_switch_create(parent);\n`;
        if (w.props.checked) {
          instantiations += `    lv_obj_add_state(${varName}, LV_STATE_CHECKED);\n`;
        }
        instantiations += `    lv_obj_set_style_bg_color(${varName}, lv_color_hex(${convertColor(w.props.inactiveColor)}), LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_bg_color(${varName}, lv_color_hex(${convertColor(w.props.activeColor)}), LV_PART_INDICATOR | LV_STATE_CHECKED);\n`;
        instantiations += `    lv_obj_set_style_bg_color(${varName}, lv_color_hex(${convertColor(w.props.knobColor)}), LV_PART_KNOB);\n`;
        break;

      case 'arc': {
        const startAng = ((w.props.startAngle ?? 135) % 360 + 360) % 360;
        const endAng = ((w.props.endAngle !== undefined ? w.props.endAngle : 45) % 360 + 360) % 360;

        instantiations += `    ${varName} = lv_arc_create(parent);\n`;
        instantiations += `    lv_arc_set_range(${varName}, ${w.props.min ?? 0}, ${w.props.max ?? 100});\n`;
        instantiations += `    lv_arc_set_value(${varName}, ${w.props.value ?? 65});\n`;
        instantiations += `    lv_arc_set_bg_angles(${varName}, ${startAng}, ${endAng});\n`;
        instantiations += `    lv_obj_set_style_arc_color(${varName}, lv_color_hex(${convertColor(w.props.bgArcColor)}), LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_arc_color(${varName}, lv_color_hex(${convertColor(w.props.arcColor)}), LV_PART_INDICATOR);\n`;
        instantiations += `    lv_obj_set_style_arc_width(${varName}, ${w.props.thickness ?? 8}, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_arc_width(${varName}, ${w.props.thickness ?? 8}, LV_PART_INDICATOR);\n`;
        // Hardware Opt: Disable rounded end caps to cut square-root & atan2 trigonometric math by 50%
        instantiations += `    lv_obj_set_style_arc_rounded(${varName}, false, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_arc_rounded(${varName}, false, LV_PART_INDICATOR);\n`;

        // If used as non-interactive metric/progress arc, remove knob and clear click flag
        if (w.props.interactive !== true) {
          instantiations += `    lv_obj_remove_style(${varName}, NULL, LV_PART_KNOB);\n`;
          instantiations += `    lv_obj_clear_flag(${varName}, LV_OBJ_FLAG_CLICKABLE);\n`;
        }
        break;
      }

      case 'activity_rings': {
        const startAng = ((w.props.startAngle ?? 135) % 360 + 360) % 360;
        const endAng = ((w.props.endAngle !== undefined ? w.props.endAngle : 45) % 360 + 360) % 360;

        instantiations += `    // -- Activity Rings Container --\n`;
        instantiations += `    ${varName} = lv_obj_create(parent);\n`;
        instantiations += `    lv_obj_clear_flag(${varName}, LV_OBJ_FLAG_SCROLLABLE | LV_OBJ_FLAG_CLICKABLE);\n`;
        instantiations += `    lv_obj_set_style_bg_opa(${varName}, LV_OPA_TRANSP, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_border_width(${varName}, 0, LV_PART_MAIN);\n`;

        // Pre-baked static background track (1 lv_img replaces 3 vector background sweeps)
        const trackImgVar = `${varName}_bg_track`;
        const trackAsset = w.props?._bakedTrackAsset || w.props?._trackAsset || 'ui_img_activity_track';
        instantiations += `    lv_obj_t *${trackImgVar} = lv_img_create(${varName});\n`;
        instantiations += `    lv_img_set_src(${trackImgVar}, &${trackAsset});\n`;
        instantiations += `    lv_obj_center(${trackImgVar});\n`;
        instantiations += `    lv_obj_clear_flag(${trackImgVar}, LV_OBJ_FLAG_CLICKABLE | LV_OBJ_FLAG_SCROLLABLE);\n`;

        const r1Thick = w.props.ring1Thickness ?? 10;
        const r2Thick = w.props.ring2Thickness ?? 8;
        const r3Thick = w.props.ring3Thickness ?? 8;
        const rGap = w.props.ringGap ?? 3;

        // Ring 1 (Outer)
        if (w.props.ring1Enabled !== false) {
          const r1Name = `${varName}_r1`;
          instantiations += `    lv_obj_t *${r1Name} = lv_arc_create(${varName});\n`;
          instantiations += `    lv_obj_set_size(${r1Name}, ${w.width}, ${w.height});\n`;
          instantiations += `    lv_obj_center(${r1Name});\n`;
          instantiations += `    lv_arc_set_range(${r1Name}, 0, ${w.props.ring1Max || 100});\n`;
          instantiations += `    lv_arc_set_value(${r1Name}, ${w.props.ring1Value ?? 84});\n`;
          instantiations += `    lv_arc_set_bg_angles(${r1Name}, ${startAng}, ${endAng});\n`;
          instantiations += `    lv_obj_set_style_arc_color(${r1Name}, lv_color_hex(${convertColor(w.props.ring1BgColor || '#132e22')}), LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_arc_color(${r1Name}, lv_color_hex(${convertColor(w.props.ring1Color || '#10b981')}), LV_PART_INDICATOR);\n`;
          // Optimasi: Set MAIN arc_width to 0 to eliminate double-vector-sweep background track.
          // Only the INDICATOR arc (the progress ring) is drawn as a vector arc.
          // The dark background circle is NOT rendered (zero CPU cost) — saving ~50% per ring.
          instantiations += `    lv_obj_set_style_arc_width(${r1Name}, 0, LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_arc_width(${r1Name}, ${r1Thick}, LV_PART_INDICATOR);\n`;
          instantiations += `    lv_obj_set_style_arc_rounded(${r1Name}, false, LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_arc_rounded(${r1Name}, false, LV_PART_INDICATOR);\n`;
          instantiations += `    lv_obj_remove_style(${r1Name}, NULL, LV_PART_KNOB);\n`;
          instantiations += `    lv_obj_clear_flag(${r1Name}, LV_OBJ_FLAG_CLICKABLE | LV_OBJ_FLAG_SCROLLABLE);\n`;
        }

        // Ring 2 (Middle)
        if (w.props.ring2Enabled !== false) {
          const r2Name = `${varName}_r2`;
          const r2Size = Math.max(20, w.width - (r1Thick + rGap) * 2);
          instantiations += `    lv_obj_t *${r2Name} = lv_arc_create(${varName});\n`;
          instantiations += `    lv_obj_set_size(${r2Name}, ${r2Size}, ${r2Size});\n`;
          instantiations += `    lv_obj_center(${r2Name});\n`;
          instantiations += `    lv_arc_set_range(${r2Name}, 0, ${w.props.ring2Max || 100});\n`;
          instantiations += `    lv_arc_set_value(${r2Name}, ${w.props.ring2Value ?? 68});\n`;
          instantiations += `    lv_arc_set_bg_angles(${r2Name}, ${startAng}, ${endAng});\n`;
          instantiations += `    lv_obj_set_style_arc_color(${r2Name}, lv_color_hex(${convertColor(w.props.ring2BgColor || '#2e230e')}), LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_arc_color(${r2Name}, lv_color_hex(${convertColor(w.props.ring2Color || '#f59e0b')}), LV_PART_INDICATOR);\n`;
          // Optimasi: Zero-width background track = zero vector sweep on LV_PART_MAIN.
          instantiations += `    lv_obj_set_style_arc_width(${r2Name}, 0, LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_arc_width(${r2Name}, ${r2Thick}, LV_PART_INDICATOR);\n`;
          instantiations += `    lv_obj_set_style_arc_rounded(${r2Name}, false, LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_arc_rounded(${r2Name}, false, LV_PART_INDICATOR);\n`;
          instantiations += `    lv_obj_remove_style(${r2Name}, NULL, LV_PART_KNOB);\n`;
          instantiations += `    lv_obj_clear_flag(${r2Name}, LV_OBJ_FLAG_CLICKABLE | LV_OBJ_FLAG_SCROLLABLE);\n`;
        }

        // Ring 3 (Inner)
        if (w.props.ring3Enabled !== false) {
          const r3Name = `${varName}_r3`;
          const r3Size = Math.max(20, w.width - (r1Thick + r2Thick + rGap * 2) * 2);
          instantiations += `    lv_obj_t *${r3Name} = lv_arc_create(${varName});\n`;
          instantiations += `    lv_obj_set_size(${r3Name}, ${r3Size}, ${r3Size});\n`;
          instantiations += `    lv_obj_center(${r3Name});\n`;
          instantiations += `    lv_arc_set_range(${r3Name}, 0, ${w.props.ring3Max || 100});\n`;
          instantiations += `    lv_arc_set_value(${r3Name}, ${w.props.ring3Value ?? 75});\n`;
          instantiations += `    lv_arc_set_bg_angles(${r3Name}, ${startAng}, ${endAng});\n`;
          instantiations += `    lv_obj_set_style_arc_color(${r3Name}, lv_color_hex(${convertColor(w.props.ring3BgColor || '#0d2733')}), LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_arc_color(${r3Name}, lv_color_hex(${convertColor(w.props.ring3Color || '#06b6d4')}), LV_PART_INDICATOR);\n`;
          // Optimasi: Zero-width background track = zero vector sweep on LV_PART_MAIN.
          instantiations += `    lv_obj_set_style_arc_width(${r3Name}, 0, LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_arc_width(${r3Name}, ${r3Thick}, LV_PART_INDICATOR);\n`;
          instantiations += `    lv_obj_set_style_arc_rounded(${r3Name}, false, LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_set_style_arc_rounded(${r3Name}, false, LV_PART_INDICATOR);\n`;
          instantiations += `    lv_obj_remove_style(${r3Name}, NULL, LV_PART_KNOB);\n`;
          instantiations += `    lv_obj_clear_flag(${r3Name}, LV_OBJ_FLAG_CLICKABLE | LV_OBJ_FLAG_SCROLLABLE);\n`;
        }

        // Single Center Display Label
        if (w.props.showCenterText !== false) {
          const centerLabel = `${varName}_center_lbl`;
          const textVal = w.props.centerMode === 'custom' ? (w.props.centerCustomText || '84%') : `${w.props.ring1Value ?? 84}%`;
          instantiations += `    lv_obj_t *${centerLabel} = lv_label_create(${varName});\n`;
          instantiations += `    lv_obj_clear_flag(${centerLabel}, LV_OBJ_FLAG_CLICKABLE);\n`;
          instantiations += `    lv_label_set_text(${centerLabel}, "${escapeString(textVal)}");\n`;
          instantiations += `    lv_obj_set_style_text_color(${centerLabel}, lv_color_hex(${convertColor(w.props.centerColor || '#ffffff')}), LV_PART_MAIN);\n`;
          instantiations += `    lv_obj_center(${centerLabel});\n`;
        }
        break;
      }

      case 'bar':
        instantiations += `    ${varName} = lv_bar_create(parent);\n`;
        instantiations += `    lv_bar_set_range(${varName}, ${w.props.min ?? 0}, ${w.props.max ?? 100});\n`;
        instantiations += `    lv_bar_set_value(${varName}, ${w.props.value ?? 60}, LV_ANIM_OFF);\n`;
        instantiations += `    lv_obj_set_style_bg_color(${varName}, lv_color_hex(${convertColor(w.props.bgColor)}), LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_bg_color(${varName}, lv_color_hex(${convertColor(w.props.barColor)}), LV_PART_INDICATOR);\n`;
        instantiations += `    lv_obj_set_style_radius(${varName}, ${w.props.borderRadius ?? 4}, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_radius(${varName}, ${w.props.borderRadius ?? 4}, LV_PART_INDICATOR);\n`;
        break;

      case 'checkbox':
        instantiations += `    ${varName} = lv_checkbox_create(parent);\n`;
        instantiations += `    lv_checkbox_set_text(${varName}, "${escapeString(w.props.label || 'Option')}");\n`;
        if (w.props.checked) {
          instantiations += `    lv_obj_add_state(${varName}, LV_STATE_CHECKED);\n`;
        }
        instantiations += `    lv_obj_set_style_text_color(${varName}, lv_color_hex(${convertColor(w.props.labelColor)}), LV_PART_MAIN);\n`;
        break;

      case 'dropdown':
        instantiations += `    ${varName} = lv_dropdown_create(parent);\n`;
        if (Array.isArray(w.props.options)) {
          instantiations += `    lv_dropdown_set_options(${varName}, "${w.props.options.map(escapeString).join('\\n')}");\n`;
        }
        instantiations += `    lv_dropdown_set_selected(${varName}, ${w.props.selectedIndex ?? 0});\n`;
        instantiations += `    lv_obj_set_style_bg_color(${varName}, lv_color_hex(${convertColor(w.props.bgColor)}), LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_text_color(${varName}, lv_color_hex(${convertColor(w.props.textColor)}), LV_PART_MAIN);\n`;
        break;

      case 'spinner':
        instantiations += `    ${varName} = lv_spinner_create(parent, 1000, 60);\n`;
        instantiations += `    lv_obj_set_style_arc_color(${varName}, lv_color_hex(${convertColor(w.props.bgColor)}), LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_arc_color(${varName}, lv_color_hex(${convertColor(w.props.spinnerColor)}), LV_PART_INDICATOR);\n`;
        instantiations += `    lv_obj_set_style_arc_width(${varName}, ${w.props.thickness ?? 4}, LV_PART_MAIN);\n`;
        instantiations += `    lv_obj_set_style_arc_width(${varName}, ${w.props.thickness ?? 4}, LV_PART_INDICATOR);\n`;
        break;

      default:
        instantiations += `    ${varName} = lv_obj_create(parent);\n`;
    }

    // 2. Set generic dimensions and positioning (Even-aligned for QSPI DMA & CO5300 16-bit word boundary)
    const rawX = Math.round(w.x || 0);
    const rawY = Math.round(w.y || 0);
    const rawW = Math.max(2, Math.round(w.width || 2));
    const rawH = Math.max(2, Math.round(w.height || 2));

    const evenX = rawX % 2 !== 0 ? (rawX > 0 ? rawX - 1 : rawX + 1) : rawX;
    let evenY = rawY % 2 !== 0 ? (rawY > 0 ? rawY - 1 : rawY + 1) : rawY;
    const evenW = rawW % 2 !== 0 ? rawW + 1 : rawW;
    const evenH = rawH % 2 !== 0 ? rawH + 1 : rawH;

    // Safety guard: prevent status bar and indicator elements from having negative Y coordinates (which clips icons like Wi-Fi off-screen)
    if (w.isStatusBar || w.type === 'status_wifi' || w.type === 'status_battery' || w.type === 'status_clock' || w.type === 'notification_bar') {
      if (evenY < 0) {
        evenY = 4;
      }
    } else if (evenY < 0 && !w.allowNegativeY) {
      evenY = Math.max(0, evenY);
    }

    instantiations += `    lv_obj_set_width(${varName}, ${evenW});\n`;
    instantiations += `    lv_obj_set_height(${varName}, ${evenH});\n`;
    if (w.type === 'navbar') {
      instantiations += `    lv_obj_align(${varName}, LV_ALIGN_BOTTOM_MID, 0, -8);\n`;
      instantiations += `    lv_obj_move_foreground(${varName});\n`;
    } else if (enclosingCard) {
      // Reparented to card: compute local coordinate relative to card top-left
      const cardRawX = Math.round(enclosingCard.x || 0);
      const cardRawY = Math.round(enclosingCard.y || 0);
      const cardEvenX = cardRawX % 2 !== 0 ? (cardRawX > 0 ? cardRawX - 1 : cardRawX + 1) : cardRawX;
      const cardEvenY = cardRawY % 2 !== 0 ? (cardRawY > 0 ? cardRawY - 1 : cardRawY + 1) : cardRawY;
      const localX = evenX - cardEvenX;
      const localY = evenY - cardEvenY;
      instantiations += `    lv_obj_set_pos(${varName}, ${localX}, ${localY});\n`;
    } else {
      instantiations += `    lv_obj_set_pos(${varName}, ${evenX}, ${evenY});\n`;
    }

    // 2.1 Set rotation angle transformation if specified
    const widgetRot = w.rotation !== undefined ? w.rotation : (w.props?.rotation || 0);
    if (widgetRot && widgetRot !== 0) {
      const angle01deg = Math.round((widgetRot % 360) * 10);
      instantiations += `    lv_obj_set_style_transform_angle(${varName}, ${angle01deg}, LV_PART_MAIN | LV_STATE_DEFAULT);\n`;
      instantiations += `    lv_obj_set_style_transform_pivot_x(${varName}, lv_pct(50), LV_PART_MAIN | LV_STATE_DEFAULT);\n`;
      instantiations += `    lv_obj_set_style_transform_pivot_y(${varName}, lv_pct(50), LV_PART_MAIN | LV_STATE_DEFAULT);\n`;
    }

    // 3. Set custom interactive events (onTap transitions & Sub-Screen Back Navigation)
    const rawLabel = String(w.props?.label || w.props?.text || '').trim();
    const isBackBtn = (w.type === 'button' || w.type === 'image') &&
      (!w.onTap || !w.onTap.targetScreenId || w.onTap.action === 'none') &&
      (w.name?.toLowerCase().includes('back') ||
       ['<-', '←', '<', '< back', 'back'].includes(rawLabel.toLowerCase()) ||
       rawLabel.startsWith('<-') || rawLabel.startsWith('←') || rawLabel.startsWith('< '));

    if (w.onTap && (w.onTap.action === 'navigate_screen' || w.onTap.action === 'change_screen') && w.onTap.targetScreenId) {
      const targetScreen = screens.find((s) => s.id === w.onTap.targetScreenId);
      if (targetScreen) {
        const targetVarName = `ui_${targetScreen.id.replace(/-/g, '_')}`;
        const eventCbName = `ui_event_${w.id.replace(/-/g, '_')}`;

        instantiations += `    lv_obj_add_flag(${varName}, LV_OBJ_FLAG_CLICKABLE);\n`;
        instantiations += `    lv_obj_add_event_cb(${varName}, ${eventCbName}, LV_EVENT_CLICKED, NULL);\n`;

        eventDeclarations += `void ${eventCbName}(lv_event_t * e);\n`;
        eventCallbacks += `void ${eventCbName}(lv_event_t * e) {\n`;
        eventCallbacks += `    lv_event_code_t event_code = lv_event_get_code(e);\n`;
        eventCallbacks += `    if (event_code == LV_EVENT_CLICKED) {\n`;
        eventCallbacks += `        _ui_screen_change(&${targetVarName}, ${getAnimConstant(w.onTap.animation)}, ${w.onTap.duration || 300}, 0, &${targetVarName}_screen_init);\n`;
        eventCallbacks += `    }\n`;
        eventCallbacks += `}\n\n`;
      }
    } else if (isBackBtn) {
      // 3a. Auto-Resolve Back Button Navigation on Sub-screens (Problem 3)
      // Determine parent screen: incoming edge in flow diagram or root/settings screen
      const incomingEdge = (edges || []).find((e) => e.target === screenId);
      const parentScreenId = incomingEdge ? incomingEdge.source : (screens.find((s) => s.isRoot)?.id || (screens[0]?.id !== screenId ? screens[0]?.id : null));
      const parentScreen = screens.find((s) => s.id === parentScreenId);
      if (parentScreen) {
        const parentVarName = `ui_${parentScreen.id.replace(/-/g, '_')}`;
        const eventCbName = `ui_event_back_${w.id.replace(/-/g, '_')}`;

        instantiations += `    lv_obj_add_flag(${varName}, LV_OBJ_FLAG_CLICKABLE);\n`;
        instantiations += `    lv_obj_add_event_cb(${varName}, ${eventCbName}, LV_EVENT_CLICKED, NULL);\n`;

        eventDeclarations += `void ${eventCbName}(lv_event_t * e);\n`;
        eventCallbacks += `void ${eventCbName}(lv_event_t * e) {\n`;
        eventCallbacks += `    lv_event_code_t event_code = lv_event_get_code(e);\n`;
        eventCallbacks += `    if (event_code == LV_EVENT_CLICKED) {\n`;
        eventCallbacks += `        _ui_screen_change(&${parentVarName}, LV_SCR_LOAD_ANIM_MOVE_RIGHT, 300, 0, &${parentVarName}_screen_init);\n`;
        eventCallbacks += `    }\n`;
        eventCallbacks += `}\n\n`;
      }
    } else if (w.states && w.states.length > 1 && (!w.onTap || w.onTap.action === 'cycle_state' || w.onTap.action === 'toggle_state' || w.onTap.action === 'none')) {
      // 3b. Interactive Multi-State Variants (Figma-Style Variants)
      const eventCbName = `ui_event_state_${w.id.replace(/-/g, '_')}`;
      instantiations += `    lv_obj_add_flag(${varName}, LV_OBJ_FLAG_CLICKABLE);\n`;
      instantiations += `    lv_obj_add_event_cb(${varName}, ${eventCbName}, LV_EVENT_CLICKED, NULL);\n`;

      eventDeclarations += `void ${eventCbName}(lv_event_t * e);\n`;
      eventCallbacks += `void ${eventCbName}(lv_event_t * e) {\n`;
      eventCallbacks += `    lv_event_code_t event_code = lv_event_get_code(e);\n`;
      eventCallbacks += `    lv_obj_t * target = lv_event_get_target(e);\n`;
      eventCallbacks += `    if (event_code == LV_EVENT_CLICKED) {\n`;
      eventCallbacks += `        static uint8_t s_idx = 0;\n`;
      eventCallbacks += `        s_idx = (s_idx + 1) % ${w.states.length};\n`;
      eventCallbacks += `        switch(s_idx) {\n`;
      w.states.forEach((st, idx) => {
        eventCallbacks += `            case ${idx}: {\n`;
        if (st.props?.label && w.type === 'button') {
          const labelChildIdx = w.props?.icon ? 1 : 0;
          eventCallbacks += `                lv_obj_t * label = lv_obj_get_child(target, ${labelChildIdx});\n`;
          eventCallbacks += `                if(label) lv_label_set_text(label, ${formatCLabelText(st.props.label)});\n`;
        }
        if (st.props?.bgColor) {
          const bakedStateBg = blendColors(st.props.bgColor, screenBgColor);
          eventCallbacks += `                lv_obj_set_style_bg_color(target, lv_color_hex(${bakedStateBg}), LV_PART_MAIN | LV_STATE_DEFAULT);\n`;
          eventCallbacks += `                lv_obj_set_style_bg_opa(target, LV_OPA_COVER, LV_PART_MAIN | LV_STATE_DEFAULT);\n`;
        }
        eventCallbacks += `                break;\n`;
        eventCallbacks += `            }\n`;
      });
      eventCallbacks += `        }\n`;
      eventCallbacks += `    }\n`;
      eventCallbacks += `}\n\n`;
    }

    // 4. Focus binders for textareas on the screen
    if (w.type === 'textarea') {
      const keyboardWidget = widgetsList.find((other) => other.type === 'keyboard');
      if (keyboardWidget) {
        const kbVarName = `ui_${keyboardWidget.id.replace(/-/g, '_')}`;
        const focusCbName = `ui_event_focus_${w.id.replace(/-/g, '_')}`;

        instantiations += `    lv_obj_add_event_cb(${varName}, ${focusCbName}, LV_EVENT_ALL, NULL);\n`;

        eventDeclarations += `void ${focusCbName}(lv_event_t * e);\n`;
        eventCallbacks += `void ${focusCbName}(lv_event_t * e) {\n`;
        eventCallbacks += `    lv_event_code_t event_code = lv_event_get_code(e);\n`;
        eventCallbacks += `    lv_obj_t * target = lv_event_get_target(e);\n`;
        eventCallbacks += `    if (event_code == LV_EVENT_FOCUSED) {\n`;
        eventCallbacks += `        lv_keyboard_set_textarea(${kbVarName}, target);\n`;
        eventCallbacks += `        lv_obj_clear_flag(${kbVarName}, LV_OBJ_FLAG_HIDDEN);\n`;
        eventCallbacks += `    }\n`;
        eventCallbacks += `    if (event_code == LV_EVENT_DEFOCUSED) {\n`;
        eventCallbacks += `        lv_obj_add_flag(${kbVarName}, LV_OBJ_FLAG_HIDDEN);\n`;
        eventCallbacks += `    }\n`;
        eventCallbacks += `}\n\n`;
      }
    }
  });

  return {
    declarations,
    instantiations,
    eventCallbacks,
    eventDeclarations,
  };
}
