/**
 * flashBudgetTracker.js — Flash Memory Budget Tracking & Reporting for Baked Assets
 *
 * Tracks whole-tile backgrounds, overlays, and per-rect smart baked assets.
 * Generates flash_budget_report.json to accompany exported firmware code.
 */

export function createFlashBudgetTracker(limitKB = 8000) {
  return {
    limitKB: Number(limitKB) || 8000,
    assets: [],
    totalBytes: 0,
    dedupSavedBytes: 0,
  };
}

/**
 * Tracks a baked asset (new unique asset or dedup reference).
 *
 * @param {object} tracker - Tracker created via createFlashBudgetTracker()
 * @param {object} info
 * @param {string} info.id - Variable name or identifier (e.g. ui_tile_bg_...)
 * @param {string} [info.tileId] - Screen / Page / Tile ID
 * @param {'whole-tile-bg'|'overlay'|'per-rect-card'} info.kind - Type of baked asset
 * @param {number} info.width - Width in pixels
 * @param {number} info.height - Height in pixels
 * @param {string} info.format - 'true_color' or 'true_color_alpha'
 * @param {number} info.byteSize - Byte size in Flash (C array size)
 * @param {string} [info.dedupedFrom] - Source varName if shared / deduped
 */
export function trackBakedAsset(tracker, { id, tileId = '', kind = 'per-rect-card', width = 0, height = 0, format = 'true_color', byteSize = 0, dedupedFrom = null }) {
  if (!tracker) return;

  const entry = {
    id,
    tileId,
    kind,
    width,
    height,
    format,
    byteSize: Math.round(byteSize),
    dedupedFrom: dedupedFrom || null,
  };

  tracker.assets.push(entry);

  if (dedupedFrom) {
    tracker.dedupSavedBytes += Math.round(byteSize);
  } else {
    tracker.totalBytes += Math.round(byteSize);
  }
}

/**
 * Returns structured budget summary.
 */
export function getSummary(tracker) {
  if (!tracker) return { totalBytes: 0, totalKB: '0.0', assetCount: 0, dedupSavedKB: '0.0', breakdownByKind: {}, largestAssets: [] };

  const breakdownByKind = {};
  for (const a of tracker.assets) {
    if (!a.dedupedFrom) {
      breakdownByKind[a.kind] = (breakdownByKind[a.kind] || 0) + a.byteSize;
    }
  }

  // Convert breakdown to KB
  const breakdownByKindKB = {};
  for (const [k, v] of Object.entries(breakdownByKind)) {
    breakdownByKindKB[k] = Number((v / 1024).toFixed(1));
  }

  const uniqueAssets = tracker.assets.filter((a) => !a.dedupedFrom);
  const largestAssets = [...uniqueAssets]
    .sort((a, b) => b.byteSize - a.byteSize)
    .slice(0, 10)
    .map((a) => ({
      id: a.id,
      tileId: a.tileId,
      kind: a.kind,
      dimensions: `${a.width}x${a.height}`,
      format: a.format,
      byteSize: a.byteSize,
      sizeKB: Number((a.byteSize / 1024).toFixed(1)),
    }));

  const totalKB = Number((tracker.totalBytes / 1024).toFixed(1));
  const dedupSavedKB = Number((tracker.dedupSavedBytes / 1024).toFixed(1));
  const limitKB = tracker.limitKB;
  const isOverBudget = totalKB > limitKB;

  return {
    totalBytes: tracker.totalBytes,
    totalKB,
    assetCount: tracker.assets.length,
    uniqueAssetCount: uniqueAssets.length,
    dedupSavedBytes: tracker.dedupSavedBytes,
    dedupSavedKB,
    limitKB,
    isOverBudget,
    breakdownByKind: breakdownByKindKB,
    largestAssets,
  };
}

/**
 * Generates JSON report content ready to write to flash_budget_report.json.
 */
export function generateFlashBudgetReportJson(tracker) {
  const summary = getSummary(tracker);
  return JSON.stringify(summary, null, 2);
}
