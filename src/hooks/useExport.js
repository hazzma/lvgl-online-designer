import { useState } from 'react';
import JSZip from 'jszip';
import { useProjectStore } from '../store/useProjectStore.js';
import { useWidgetStore } from '../store/useWidgetStore.js';
import { useFlowStore } from '../store/useFlowStore.js';
import { useDeviceStore } from '../store/useDeviceStore.js';
import { generateProject } from '../engine/codegen/index.js';
import { generateLvglCImageFile, isSmartBakeable, bakeRectToCanvas, convertCanvasToLvgl, bakeTileLayer, needsAlpha, canvasHasTransparency, bakeActivityRingsTrack } from '../engine/codegen/imageConverter.js';
import { blendColors } from '../engine/codegen/widgetGenerator.js';
import { classifyLayers, checkOcclusion, staticNeedsProxy, transparentAreaRatio, resolveBakeDecision } from '../engine/codegen/layerClassifier.js';
import { createFlashBudgetTracker, trackBakedAsset, getSummary, generateFlashBudgetReportJson } from '../engine/codegen/flashBudgetTracker.js';

export function useExport() {
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState('');

  const exportProject = async () => {
    setIsExporting(true);
    setExportProgress('Gathering project assets...');

    try {
      const rawScreens = useProjectStore.getState().screens;
      const screens = JSON.parse(JSON.stringify(rawScreens));
      const { widgets } = useWidgetStore.getState();
      const { edges } = useFlowStore.getState();
      const { selectedDevice, targetFramework, displayDriverId, touchDriverId, bufferLines, driverConfig, exportType } = useDeviceStore.getState();
      const projectBakeMode = useProjectStore.getState().bakeMode || 'auto';
      const controlCenterConfig = useProjectStore.getState().controlCenterConfig || { enabled: true, triggerDirection: 'swipe_down' };
      const flashBudgetLimitKB = useProjectStore.getState().flashBudgetLimitKB || 8000;
      const flashTracker = createFlashBudgetTracker(flashBudgetLimitKB);

      const device = {
        ...selectedDevice,
        displayDriverId,
        touchDriverId,
        bufferLines: bufferLines || 40,
        touch_swap_xy: driverConfig?.touch_swap_xy || false,
        touch_mirror_x: driverConfig?.touch_mirror_x || false,
        touch_mirror_y: driverConfig?.touch_mirror_y || false,
        displayController: selectedDevice.display_controller || selectedDevice.displayController,
        touchController: touchDriverId === 'cst9217_i2c' ? 'CST9217' : (touchDriverId === 'cst816s_i2c' ? 'CST816S' : 'none'),
        pins: driverConfig?.pins || {},
        sdaPin: driverConfig?.pins?.SDA !== undefined ? driverConfig.pins.SDA : 4,
        sclPin: driverConfig?.pins?.SCL !== undefined ? driverConfig.pins.SCL : 5,
      };

      const convertedImages = [];

      // 1. Process all screen wallpapers gallery
      for (let sIdx = 0; sIdx < screens.length; sIdx++) {
        const s = screens[sIdx];
        const wallpapers = s.wallpapers || [];

        if (wallpapers.length > 0) {
          for (let wIdx = 0; wIdx < wallpapers.length; wIdx++) {
            const wp = wallpapers[wIdx];
            const rawName = wp.name || `wallpaper_${wIdx + 1}`;
            setExportProgress(`Converting wallpaper ${wIdx + 1}/${wallpapers.length} (${rawName})...`);

            const cFileObj = await generateLvglCImageFile(
              wp.croppedSrc || wp.originalSrc,
              rawName,
              device.width,
              device.height,
              false // includeAlpha = false for wallpapers (True Color)
            );

            if (cFileObj) {
              cFileObj.isWallpaper = true;
              cFileObj.isDefault = wp.isDefault;
              convertedImages.push(cFileObj);

              if (wp.isDefault) {
                s.bgImageVarName = cFileObj.varName;
              }
            }
          }
        } else if (s.bgImage && s.bgImage.trim() !== '') {
          const rawName = s.bgAssetName || `bg_${s.id.replace(/-/g, '_')}`;
          setExportProgress(`Converting wallpaper (${rawName})...`);

          const cFileObj = await generateLvglCImageFile(
            s.bgImage,
            rawName,
            device.width,
            device.height,
            false // includeAlpha = false for wallpapers (True Color)
          );

          if (cFileObj) {
            cFileObj.isWallpaper = true;
            cFileObj.isDefault = true;
            s.bgImageVarName = cFileObj.varName;
            convertedImages.push(cFileObj);
          }
        }
      }

      // 2. Find and convert all image widgets across all screens
      const allWidgets = Object.values(widgets).flat();
      const imageWidgets = allWidgets.filter((w) => (w.type === 'image' && w.props?.src) || (w.type === 'button' && w.props?.icon));

      const processedAssets = new Set();
      if (imageWidgets.length > 0) {
        setExportProgress(`Converting image widget assets...`);
        for (let i = 0; i < imageWidgets.length; i++) {
          const w = imageWidgets[i];
          const src = w.type === 'image' ? w.props?.src : w.props?.icon;
          const rawName = w.props?.assetName
            ? w.props.assetName.replace(/^ui_/, '')
            : (w.type === 'image'
                ? `img_${w.id.replace(/[^a-zA-Z0-9_]/g, '_')}`
                : `img_${(w.name || w.id).replace(/[^a-zA-Z0-9_]/g, '_')}_icon`);

          if (processedAssets.has(rawName)) continue;
          processedAssets.add(rawName);

          setExportProgress(`Converting image asset (${rawName})...`);

          const iconDim = w.props?.iconSize || (w.type === 'button' ? (Math.min(w.width || 40, w.height || 40) >= 70 ? 28 : 24) : (w.width || 40));
          const iconH = w.props?.iconSize || (w.type === 'button' ? iconDim : (w.height || 40));

          const cFileObj = await generateLvglCImageFile(
            src,
            rawName,
            iconDim,
            iconH
          );

          if (cFileObj) {
            convertedImages.push(cFileObj);
          }
        }
      }

      const bakedWidgets = JSON.parse(JSON.stringify(widgets));

      // 2b. Activity Rings Background Track Bake
      // Render static background tracks for all activity_rings widgets into pre-baked images.
      // Eliminates 3 runtime vector background sweep calculations (~17.1ms savings on ESP32-S3).
      for (const screen of screens) {
        const screenId = screen.id;
        const screenBgColor = screen?.bgColor || '#000000';
        const widgetList = bakedWidgets[screenId] || [];
        for (let i = 0; i < widgetList.length; i++) {
          const w = widgetList[i];
          if (w.type === 'activity_rings') {
            const trackAsset = w.props?._bakedTrackAsset || w.props?._trackAsset || `ui_img_${w.id.toLowerCase().replace(/[^a-z0-9_]/g, '_')}_track`;
            setExportProgress(`Baking Activity Rings track for "${w.name || w.id}"...`);
            const bakedTrack = bakeActivityRingsTrack(w, screenBgColor, trackAsset);
            if (bakedTrack) {
              convertedImages.push(bakedTrack);
              widgetList[i] = {
                ...w,
                props: {
                  ...w.props,
                  _bakedTrackAsset: bakedTrack.varName,
                }
              };
              trackBakedAsset(flashTracker, {
                id: bakedTrack.varName,
                tileId: screenId,
                kind: 'activity-track',
                width: Math.round(w.width || 140),
                height: Math.round(w.height || 140),
                format: bakedTrack.format || 'true_color_alpha',
                byteSize: bakedTrack.byteSize,
              });
            }
          }
        }
        bakedWidgets[screenId] = widgetList;
      }

      // 3a. Whole-Tile Bake: Flatten all static elements per-page into 1-2 pre-rendered background images.
      // Tiered pipeline: FULL (1 bg image) → OVERLAY (bg + overlay image) → DISQUALIFIED (skip, fall through to 3b per-rect).
      // Annotation: baked widgets get { _skip: true } so widgetGenerator does not emit lv_obj_create.
      // Static widgets with navigation onTap get { _needsProxy: true } so screenGenerator emits a transparent hitbox.
      const processedBakeKeys = new Set();

      for (const screen of screens) {
        const screenId = screen.id;
        const screenBgColor = screen?.bgColor || '#000000';
        const widgetList = bakedWidgets[screenId] || [];
        const pages = screen.pages || [{ id: 'page-1', name: 'Main Page', gridX: 0, gridY: 0 }];
        const deviceW = device.width || 410;
        const deviceH = device.height || 502;

        for (const page of pages) {
          // Collect non-persistent, non-status-bar widgets for this page
          const pageWidgets = widgetList.filter(
            (w) => w.pageId === page.id && !w.persistent && !w.isStatusBar &&
                   w.type !== 'notification_bar' && w.type !== 'status_clock' &&
                   w.type !== 'status_wifi' && w.type !== 'status_battery'
          );
          if (pageWidgets.length < 2) continue; // Nothing meaningful to bake

          const { staticElements, dynamicElements } = classifyLayers(pageWidgets, screenId, page.id, projectBakeMode);
          if (staticElements.length === 0) continue; // Nothing static to bake

          const { mode, backgroundIds, overlayIds, dynamicHoles } = checkOcclusion(staticElements, dynamicElements);

          if (mode === 'DISQUALIFIED') continue; // Fall through to per-rect bake

          // Wallpaper & Transparent Tile check:
          // A screen wallpaper (e.g. screen.bgImage, screen.bgAssetName like "ui_koloro") sits behind
          // the entire tileview (all pages).
          // If the screen/page has a wallpaper OR if static elements do not cover the whole screen
          // (transRatio > 0.05, meaning floating cards with transparent empty space around them),
          // DO NOT bake a monolithic 410x502 whole-tile background image!
          // Doing so fills the 410x502 screen with solid black (0x00) and covers the wallpaper.
          // Instead, skip whole-tile bake so static rects (HR, Music, SpO2, etc.) fall through
          // to Step 3b (Smart Card Bake) where each card is baked individually as TRUE_COLOR_ALPHA
          // at its exact (x, y) coordinates, leaving the wallpaper completely visible!
          const wpMode = screen.wallpaperMode || 'hybrid';
          const isWatchface = page.isWatchface || (screen.isWatchface && (page.gridX === 0 || page.gridX === undefined) && (page.gridY === 0 || page.gridY === undefined)) || (screen.role === 'watchface' && (page.gridX === 0 || page.gridX === undefined) && (page.gridY === 0 || page.gridY === undefined));
          const hasRawWallpaper = Boolean(
            (screen.bgImage && screen.bgImage.trim() !== '') ||
            screen.bgAssetName ||
            screen.bgImageVarName ||
            (page.bgImage && page.bgImage.trim() !== '') ||
            page.bgAssetName ||
            isWatchface
          );
          const screenHasWallpaper = Boolean(
            wpMode !== 'none' &&
            hasRawWallpaper &&
            (wpMode === 'full' || (wpMode === 'hybrid' && isWatchface))
          );
          const transRatio = transparentAreaRatio(staticElements, { width: deviceW, height: deviceH });

          if (screenHasWallpaper || transRatio > 0.05) {
            continue; // Fall through to Step 3b per-rect Smart Card Bake
          }

          if (mode === 'FULL' || mode === 'OVERLAY') {
            const bgIds = new Set(backgroundIds);
            const overlayIdsSet = new Set(overlayIds);
            const allStaticIds = new Set([...backgroundIds, ...overlayIds]);

            const serializeElement = (e) => {
              const w = e.widget || e;
              const p = w.props || {};
              const grad = (p.fillGradient || []).join(',');
              return `${w.type}:${Math.round(w.x || 0)}:${Math.round(w.y || 0)}:${Math.round(w.width || 0)}:${Math.round(w.height || 0)}:r${p.borderRadius || 0}:bg${p.bgColor || ''}:bc${p.borderColor || ''}:bs${p.borderSize || 0}:g${grad}`;
            };

            // --- Background layer ---
            // Dedup key depends exclusively on static background widgets + dimensions + screen bg
            const bgVisualSig = staticElements
              .filter((e) => bgIds.has(e.id))
              .map(serializeElement)
              .sort()
              .join(';');
            const bgKey = `bg_tile_${bgVisualSig}_${deviceW}x${deviceH}_${screenBgColor}`;
            let bgImgVarName = null;

            if (!processedBakeKeys.has(bgKey) && bgIds.size > 0) {
              setExportProgress(`Whole-Tile Bake [${mode}]: baking background for "${screen.name || screenId}" / "${page.name || page.id}"...`);
              const bgCanvas = await bakeTileLayer(
                pageWidgets, bgIds, deviceW, deviceH, screenBgColor, blendColors, [], false
              );
              if (bgCanvas) {
                const bgName = `tile_bg_${screenId.replace(/-/g, '_')}_${page.id.replace(/-/g, '_')}`;
                const bgFormat = bgCanvas._hasAlpha ? 'true_color_alpha' : 'true_color';
                const bgImgObj = convertCanvasToLvgl(bgCanvas, bgName, bgFormat);
                  if (bgImgObj) {
                    bgImgObj._dedupeKey = bgKey;
                    bgImgObj._isTileBg = true;
                    bgImgVarName = bgImgObj.varName;
                    convertedImages.push(bgImgObj);
                    processedBakeKeys.add(bgKey);
                    trackBakedAsset(flashTracker, {
                      id: bgImgObj.varName,
                      tileId: `${screenId}_${page.id}`,
                      kind: 'whole-tile-bg',
                      width: deviceW,
                      height: deviceH,
                      format: bgFormat,
                      byteSize: bgImgObj.byteSize,
                    });
                  }
              }
            } else {
              bgImgVarName = convertedImages.find((img) => img._dedupeKey === bgKey)?.varName || null;
              if (bgImgVarName) {
                trackBakedAsset(flashTracker, {
                  id: bgImgVarName,
                  tileId: `${screenId}_${page.id}`,
                  kind: 'whole-tile-bg',
                  width: deviceW,
                  height: deviceH,
                  format: 'true_color',
                  byteSize: deviceW * deviceH * 2,
                  dedupedFrom: bgImgVarName,
                });
              }
            }

            // --- Overlay layer (OVERLAY mode only) ---
            let overlayImgVarName = null;
            if (mode === 'OVERLAY' && overlayIdsSet.size > 0) {
              // Dedup key MUST incorporate overlay static widgets AND the exact geometry of dynamicHoles
              // to prevent misaligned transparent cutouts across different pages
              const ovVisualSig = staticElements
                .filter((e) => overlayIdsSet.has(e.id))
                .map(serializeElement)
                .sort()
                .join(';');
              const holesSig = (dynamicHoles || [])
                .map((h) => `${Math.round(h.bbox?.x || 0)}:${Math.round(h.bbox?.y || 0)}:${Math.round(h.bbox?.w || 0)}:${Math.round(h.bbox?.h || 0)}`)
                .sort()
                .join(';');
              const ovKey = `ov_tile_${ovVisualSig}_holes[${holesSig}]_${deviceW}x${deviceH}_${screenBgColor}`;

              if (!processedBakeKeys.has(ovKey)) {
                setExportProgress(`Whole-Tile Bake [OVERLAY]: baking overlay for "${screen.name || screenId}" / "${page.name || page.id}"...`);
                const ovCanvas = await bakeTileLayer(
                  pageWidgets, overlayIdsSet, deviceW, deviceH, screenBgColor, blendColors, dynamicHoles, true
                );
                if (ovCanvas) {
                  const ovName = `tile_ov_${screenId.replace(/-/g, '_')}_${page.id.replace(/-/g, '_')}`;
                  const ovImgObj = convertCanvasToLvgl(ovCanvas, ovName, 'true_color_alpha');
                  if (ovImgObj) {
                    ovImgObj._dedupeKey = ovKey;
                    ovImgObj._isTileOverlay = true;
                    overlayImgVarName = ovImgObj.varName;
                    convertedImages.push(ovImgObj);
                    processedBakeKeys.add(ovKey);
                    trackBakedAsset(flashTracker, {
                      id: ovImgObj.varName,
                      tileId: `${screenId}_${page.id}`,
                      kind: 'overlay',
                      width: deviceW,
                      height: deviceH,
                      format: 'true_color_alpha',
                      byteSize: ovImgObj.byteSize,
                    });
                  }
                }
              } else {
                overlayImgVarName = convertedImages.find((img) => img._dedupeKey === ovKey)?.varName || null;
                if (overlayImgVarName) {
                  trackBakedAsset(flashTracker, {
                    id: overlayImgVarName,
                    tileId: `${screenId}_${page.id}`,
                    kind: 'overlay',
                    width: deviceW,
                    height: deviceH,
                    format: 'true_color_alpha',
                    byteSize: deviceW * deviceH * 3,
                    dedupedFrom: overlayImgVarName,
                  });
                }
              }
            }

            // Annotate baked widgets in the cloned widget list
            const screenWidgetList = bakedWidgets[screenId];
            for (let i = 0; i < screenWidgetList.length; i++) {
              const w = screenWidgetList[i];
              if (!allStaticIds.has(w.id)) continue;

              screenWidgetList[i] = {
                ...w,
                props: {
                  ...w.props,
                  _wholeTileBaked: true,
                  _skip: true, // widgetGenerator will emit nothing for this widget
                  _needsProxy: staticNeedsProxy(w), // true if it has navigation onTap
                  _bakedBgVarName: bgIds.has(w.id) ? bgImgVarName : null,
                  _bakedOverlayVarName: overlayIdsSet.has(w.id) ? overlayImgVarName : null,
                },
              };
            }

            // Inject synthetic tile-image widgets at z=0 and z=top so screenGenerator renders them
            // These are generated directly in the tile init block by screenGenerator.js
            // We signal via the page object:
            const pageRef = pages.find((p) => p.id === page.id);
            if (pageRef) {
              pageRef._wholeTileBgVar = bgImgVarName;
              pageRef._wholeTileOverlayVar = overlayImgVarName;
              pageRef._wholeTileMode = mode;
            }
          }
        }

        bakedWidgets[screenId] = widgetList;
      }

      // 3b. Per-Rect Smart Bake (fallback for DISQUALIFIED tiles and rects not caught by whole-tile)
      // Skips widgets already annotated with _skip: true from whole-tile bake.
      const processedPerRectKeys = new Set();

      for (const screenId of Object.keys(bakedWidgets)) {
        const screen = screens.find((s) => s.id === screenId);
        const screenBgColor = screen?.bgColor || '#000000';
        const widgetList = bakedWidgets[screenId] || [];

        for (let i = 0; i < widgetList.length; i++) {
          const w = widgetList[i];
          if (w.props?._skip) continue; // Already handled by whole-tile bake
          if (!isSmartBakeable(w, { projectBakeMode })) continue;

          // Dedup: rects with identical styling (same size + color + radius) share one image
          const dedupeKey = `${Math.round(w.width)}x${Math.round(w.height)}_r${w.props?.borderRadius}_bg${(w.props?.bgColor || '').replace(/[^a-z0-9]/gi, '')}_gr${(w.props?.fillGradient || []).join('')}`;
          if (processedPerRectKeys.has(dedupeKey)) {
            const existingVarName = convertedImages.find((img) => img._dedupeKey === dedupeKey)?.varName;
            if (existingVarName) {
              widgetList[i] = { ...w, props: { ...w.props, _bakedImageVarName: existingVarName } };
              const existingImg = convertedImages.find((img) => img._dedupeKey === dedupeKey);
              trackBakedAsset(flashTracker, {
                id: existingVarName,
                tileId: screenId,
                kind: 'per-rect-card',
                width: Math.round(w.width),
                height: Math.round(w.height),
                format: existingImg?.format || 'true_color_alpha',
                byteSize: existingImg?.byteSize || Math.round(w.width * w.height * 3),
                dedupedFrom: existingVarName,
              });
            }
            continue;
          }

          setExportProgress(`Smart Bake: rendering rect "${w.name || w.id}" (${Math.round(w.width)}x${Math.round(w.height)})...`);

          // For large cards (>16384px) with gradient on dark/uniform background, use TRUE_COLOR (RGB565)
          // and pre-bake outer corner pixels with screenBgColor to avoid 48ms frame tearing.
          const bakeFormat = needsAlpha(w, screenBgColor) ? 'true_color_alpha' : 'true_color';
          const forceCornerBg = (bakeFormat === 'true_color');
          const bakeName = `baked_rect_${w.id.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
          const bakedCanvas = bakeRectToCanvas(w, screenBgColor, blendColors, forceCornerBg);
          if (!bakedCanvas) continue;

          const imgObj = convertCanvasToLvgl(bakedCanvas, bakeName, bakeFormat);
          if (!imgObj) continue;

          imgObj._dedupeKey = dedupeKey;
          convertedImages.push(imgObj);
          processedPerRectKeys.add(dedupeKey);
          trackBakedAsset(flashTracker, {
            id: imgObj.varName,
            tileId: screenId,
            kind: 'per-rect-card',
            width: Math.round(w.width),
            height: Math.round(w.height),
            format: bakeFormat,
            byteSize: imgObj.byteSize,
          });

          // Annotate the cloned widget so widgetGenerator.js generates lv_img_create
          widgetList[i] = { ...w, props: { ...w.props, _bakedImageVarName: imgObj.varName } };
        }

        bakedWidgets[screenId] = widgetList;
      }

      setExportProgress('Compiling C/C++ firmware headers & drivers...');

      // Call compilation generator coordinator with converted images and export mode
      const result = generateProject('WatchForgeProject', screens, bakedWidgets, edges, device, convertedImages, targetFramework, exportType, controlCenterConfig);

      // Flash Budget Summary & Report
      const budgetSummary = getSummary(flashTracker);
      console.log(`[Bake Budget] Total baked assets: ${budgetSummary.totalKB}KB across ${budgetSummary.uniqueAssetCount} unique images (saved ${budgetSummary.dedupSavedKB}KB via dedup)`);
      if (budgetSummary.isOverBudget) {
        console.warn(`[Bake Budget] WARNING: total baked assets (${budgetSummary.totalKB}KB) exceeds recommended budget (${budgetSummary.limitKB}KB). Consider reviewing large cards or setting bakeMode to native.`);
      }

      // Add flash_budget_report.json to export files
      const reportJson = generateFlashBudgetReportJson(flashTracker);
      result.files['flash_budget_report.json'] = reportJson;

      setExportProgress('Generating ZIP archive...');

      const zip = new JSZip();

      // Fill ZIP structure recursively
      Object.entries(result.files).forEach(([path, content]) => {
        zip.file(path, content);
      });

      // Generate browser download trigger
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = exportType === 'library'
        ? 'watchforge_ui_library.zip'
        : `watchforge_${targetFramework || 'arduino'}_project.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed:', err);
      alert('Failed to export project: ' + (err.message || err));
    } finally {
      setIsExporting(false);
      setExportProgress('');
    }
  };

  return { exportProject, isExporting, exportProgress };
}
