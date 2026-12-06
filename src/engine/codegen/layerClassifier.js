/**
 * layerClassifier.js — Whole-Tile Bake: Layer Classification & Occlusion Check
 *
 * Phase 1 of the Whole-Tile Bake Architecture.
 * Pure logic module — no DOM, no canvas, testable with Node.js.
 *
 * CRITICAL PHILOSOPHY (FAIL-SAFE WHITELIST):
 * If in doubt, classify as DYNAMIC or DISQUALIFY — NEVER classify as STATIC by default.
 * Losing FPS optimization on one tile is a minor cost; losing live widgets or text
 * from hardware is a fatal user-facing bug.
 */

/**
 * Whitelist of widget types that are safe to consider for static baking.
 * ONLY pure decorative non-data shapes may be candidates for static baking.
 * All other widget types (text labels, sliders, bars, buttons, switches, clocks, dates,
 * indicators, arcs, rings, etc., and any unknown widget type) MUST BE DYNAMIC BY DEFAULT.
 */
const SAFE_TO_BAKE_TYPES = new Set([
  'rect',
  'divider',
  'static_icon',
  'decorative_border',
]);

// onTap actions that mean "navigation only" (visual statics, do NOT force DYNAMIC)
const NAVIGATE_ONLY_ACTIONS = new Set([
  'none',
  'navigate',
  'navigate_screen',
  'change_screen',
  'screen_change',
  'screen_transition',
  'open_overlay',
  'close_overlay',
]);

/**
 * Classify every widget in a tile as STATIC or DYNAMIC using a strict fail-safe whitelist.
 *
 * DYNAMIC BY DEFAULT:
 *  - Every widget whose type is NOT in SAFE_TO_BAKE_TYPES (text, slider, bar, clock, button, etc.)
 *  - Any unknown / unrecognized widget type
 *  - Any widget with w.props.isTelemetry === true
 *  - Any widget with multi-state variants (w.states.length > 1)
 *  - Any widget with interactive onTap that changes state/visuals
 *  - Any widget with w.props.animated === true
/**
 * Resolves bake decision based on project mode and widget override.
 *
 * @param {object} widget - Widget object
 * @param {'auto'|'hybrid'} projectBakeMode - Project-wide bake mode
 * @returns {'FORCE_IMAGE'|'FORCE_NATIVE'|null}
 */
export function resolveBakeDecision(widget, projectBakeMode = 'auto') {
  if (projectBakeMode !== 'hybrid') return null; // In auto mode, follow heuristics
  const mode = widget?.props?.bakeMode;
  if (mode === 'image') return 'FORCE_IMAGE';
  if (mode === 'native') return 'FORCE_NATIVE';
  return null;
}

/**
 * Classify every widget in a tile as STATIC or DYNAMIC using a strict fail-safe whitelist.
 *
 * DYNAMIC BY DEFAULT:
 *  - Every widget whose type is NOT in SAFE_TO_BAKE_TYPES (text, slider, bar, clock, button, etc.)
 *  - Any unknown / unrecognized widget type
 *  - Any widget with w.props.isTelemetry === true
 *  - Any widget with multi-state variants (w.states.length > 1)
 *  - Any widget with interactive onTap that changes state/visuals
 *  - Any widget with w.props.animated === true
 *  - Any widget with explicit override w.props.bakeOverride === 'dynamic' or bakeMode === 'native' in hybrid mode
 *
 * STATIC CANDIDATES (ONLY IF ALL CONDITIONS MET):
 *  - w.type in SAFE_TO_BAKE_TYPES (pure decorative shape)
 *  - No telemetry, single state, non-animated, no state-changing onTap
 *  - OR user explicit override w.props.bakeOverride === 'static' or bakeMode === 'image' in hybrid mode
 *
 * @param {object[]} widgets  Widget array for a single tile/page
 * @param {string}   screenId Parent screen ID
 * @param {string}   pageId   Page/tile ID
 * @param {'auto'|'hybrid'} [projectBakeMode='auto'] Project bake mode
 * @returns {{ staticElements, dynamicElements, tileId }}
 */
export function classifyLayers(widgets, screenId, pageId, projectBakeMode = 'auto') {
  const staticElements = [];
  const dynamicElements = [];

  widgets.forEach((w, idx) => {
    const zIndex = typeof w.zIndex === 'number' ? w.zIndex : idx;
    const bbox = { x: w.x || 0, y: w.y || 0, w: w.width || 0, h: w.height || 0 };

    // 1. Explicit user overrides take priority
    const decision = resolveBakeDecision(w, projectBakeMode);
    if (decision === 'FORCE_IMAGE' || w.props?.bakeOverride === 'static') {
      staticElements.push({ id: w.id, zIndex, bbox, widget: w });
      return;
    }
    if (decision === 'FORCE_NATIVE' || w.props?.bakeOverride === 'dynamic') {
      dynamicElements.push({ id: w.id, zIndex, bbox, widget: w });
      return;
    }

    // 2. Fail-Safe Whitelist Check:
    // If widget type is NOT in SAFE_TO_BAKE_TYPES, it is DYNAMIC BY DEFAULT.
    // (This ensures labels, sliders, bars, buttons, clocks, dates, and all unknown types
    // NEVER get swallowed or skipped).
    const isSafeType = SAFE_TO_BAKE_TYPES.has(w.type);
    if (!isSafeType) {
      dynamicElements.push({ id: w.id, zIndex, bbox, widget: w });
      return;
    }

    // 3. For safe types (e.g. rect), verify that no dynamic behavior is attached:
    const hasDynamicBehavior = (
      w.props?.isTelemetry === true ||
      (w.states && w.states.length > 1) ||
      (w.onTap && w.onTap.action && !NAVIGATE_ONLY_ACTIONS.has(w.onTap.action)) ||
      w.props?.animated === true
    );

    if (hasDynamicBehavior) {
      dynamicElements.push({ id: w.id, zIndex, bbox, widget: w });
    } else {
      staticElements.push({ id: w.id, zIndex, bbox, widget: w });
    }
  });

  return { staticElements, dynamicElements, tileId: `${screenId}_${pageId}` };
}

/**
 * Calculates the transparent / uncovered area ratio of a tile given its static elements.
 * Returns a value between 0.0 (100% covered by static shapes) and 1.0 (100% empty/transparent).
 *
 * Used to detect "mostly transparent" tiles (e.g. watchfaces or wallpaper backgrounds)
 * where baking a 410x502 background would waste 411KB Flash and cover the wallpaper with black.
 *
 * @param {object[]} staticElements - Static elements candidate list
 * @param {{ width: number, height: number }} tileBounds - Tile dimensions
 * @returns {number} Ratio between 0.0 and 1.0
 */
export function transparentAreaRatio(staticElements, tileBounds) {
  const tw = tileBounds?.width || 410;
  const th = tileBounds?.height || 502;
  const totalArea = tw * th;
  if (totalArea <= 0) return 1.0;
  if (!staticElements || staticElements.length === 0) return 1.0;

  // Fast path: Check if any single static element covers the full tile
  const fullCover = staticElements.some((e) => {
    const b = e.bbox || e;
    return (b.x || 0) <= 0 && (b.y || 0) <= 0 && (b.w || 0) >= tw && (b.h || 0) >= th;
  });
  if (fullCover) return 0.0;

  // 2D grid sampling: 20 cols x 25 rows = 500 sample points
  // Accurately determines covered vs empty space with sub-millisecond overhead
  const cols = 20;
  const rows = 25;
  const cellW = tw / cols;
  const cellH = th / rows;
  let coveredCells = 0;

  for (let r = 0; r < rows; r++) {
    const cy = (r + 0.5) * cellH;
    for (let c = 0; c < cols; c++) {
      const cx = (c + 0.5) * cellW;
      const isCovered = staticElements.some((e) => {
        const b = e.bbox || e;
        const bx = b.x || 0;
        const by = b.y || 0;
        const bw = b.w || 0;
        const bh = b.h || 0;
        return cx >= bx && cx < bx + bw && cy >= by && cy < cy + bh;
      });
      if (isCovered) coveredCells++;
    }
  }

  const coveredRatio = coveredCells / (cols * rows);
  return 1.0 - coveredRatio;
}

function bboxOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

/**
 * Occlusion analysis to determine bake mode.
 *
 * @returns {{
 *   mode: 'FULL'|'OVERLAY'|'DISQUALIFIED',
 *   backgroundIds: string[],
 *   overlayIds: string[],
 *   dynamicHoles: { id, bbox }[],
 *   violators: ElementInfo[],
 *   disqualifyReasons: string[],
 * }}
 */
export function checkOcclusion(staticElements, dynamicElements) {
  if (dynamicElements.length === 0) {
    return { mode: 'FULL', backgroundIds: staticElements.map((e) => e.id), overlayIds: [], dynamicHoles: [], violators: [], disqualifyReasons: [] };
  }
  if (staticElements.length === 0) {
    return { mode: 'DISQUALIFIED', backgroundIds: [], overlayIds: [], dynamicHoles: [], violators: [], disqualifyReasons: ['No static elements — nothing to bake'] };
  }

  const violations = [];
  for (const S of staticElements) {
    for (const D of dynamicElements) {
      if (bboxOverlap(S.bbox, D.bbox) && S.zIndex > D.zIndex) {
        if (!violations.find((v) => v.id === S.id)) violations.push(S);
      }
    }
  }

  if (violations.length === 0) {
    return { mode: 'FULL', backgroundIds: staticElements.map((e) => e.id), overlayIds: [], dynamicHoles: [], violators: [], disqualifyReasons: [] };
  }

  const violatorIds = new Set(violations.map((v) => v.id));
  const nonViolatorStatics = staticElements.filter((e) => !violatorIds.has(e.id));
  const maxViolatorZ = Math.max(...violations.map((v) => v.zIndex));

  const disqualifyReasons = [];

  for (const D of dynamicElements) {
    // Only disqualify if D is above an overlay static (V) AND their bounding boxes overlap,
    // creating a 3+ layer ordering (sandwich) at the same physical display position.
    // If D does not overlap V, D being at higher zIndex elsewhere on the screen does not conflict
    // with V being rendered into the overlay layer.
    const overlappingViolator = violations.find((V) => bboxOverlap(V.bbox, D.bbox) && D.zIndex > V.zIndex);
    if (overlappingViolator) {
      disqualifyReasons.push(
        `Widget "${D.widget?.name || D.id}" (dynamic z=${D.zIndex}) is above overlapping overlay static "${overlappingViolator.widget?.name || overlappingViolator.id}" (z=${overlappingViolator.zIndex}), creating 3+ layer ordering at overlapping position`
      );
    }
  }

  for (const S of nonViolatorStatics) {
    for (const D of dynamicElements) {
      if (S.zIndex > D.zIndex && bboxOverlap(S.bbox, D.bbox)) {
        disqualifyReasons.push(
          `Widget "${S.widget?.name || S.id}" (static z=${S.zIndex}) overlaps dynamic "${D.widget?.name || D.id}" (z=${D.zIndex}) but not in violation group`
        );
      }
    }
  }

  if (disqualifyReasons.length > 0) {
    return { mode: 'DISQUALIFIED', backgroundIds: [], overlayIds: [], dynamicHoles: [], violators: violations, disqualifyReasons };
  }

  const dynamicHoles = dynamicElements
    .filter((D) => violations.some((V) => bboxOverlap(V.bbox, D.bbox) && V.zIndex > D.zIndex))
    .map((D) => ({ id: D.id, bbox: D.bbox }));

  return {
    mode: 'OVERLAY',
    backgroundIds: nonViolatorStatics.map((e) => e.id),
    overlayIds: violations.map((e) => e.id),
    dynamicHoles,
    violators: violations,
    disqualifyReasons: [],
  };
}

/**
 * Returns true if a static widget has navigation onTap (needs invisible hitbox proxy when baked).
 */
export function staticNeedsProxy(w) {
  if (!w.onTap || w.onTap.action === 'none') return false;
  return NAVIGATE_ONLY_ACTIONS.has(w.onTap.action);
}
