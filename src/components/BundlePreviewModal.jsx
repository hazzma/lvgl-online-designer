import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useProjectStore } from '../store/useProjectStore.js';
import { useDeviceStore } from '../store/useDeviceStore.js';
import { WIDGET_PACKAGES, PACKAGE_CATEGORIES } from '../data/widgetPackages.js';
import BundleMiniPreview from './BundleMiniPreview.jsx';

export default function BundlePreviewModal({
  packageId,
  onClose,
  onInsert,
  onCreateScreen,
}) {
  const { screens, activeScreenId, activePageId } = useProjectStore();
  const { selectedDevice } = useDeviceStore();

  // Find active package index and object
  const currentIndex = useMemo(() => {
    const idx = WIDGET_PACKAGES.findIndex((p) => p.id === packageId);
    return idx >= 0 ? idx : 0;
  }, [packageId]);

  const pkg = WIDGET_PACKAGES[currentIndex] || WIDGET_PACKAGES[0];

  // Destination screen & page selection
  const [targetScreenId, setTargetScreenId] = useState(activeScreenId || screens[0]?.id || '');
  const targetScreen = screens.find((s) => s.id === targetScreenId) || screens[0];
  const targetPages = targetScreen?.pages || [];
  const [targetPageId, setTargetPageId] = useState(
    activePageId && targetPages.some((p) => p.id === activePageId)
      ? activePageId
      : targetPages[0]?.id || 'page-1'
  );

  // When targetScreen changes, update targetPageId if needed
  useEffect(() => {
    if (targetPages.length > 0 && !targetPages.some((p) => p.id === targetPageId)) {
      setTargetPageId(targetPages[0].id);
    }
  }, [targetScreenId, targetPages, targetPageId]);

  // Stage display options
  const [viewMode, setViewMode] = useState('watch'); // 'watch' | 'package'
  const [bgTheme, setBgTheme] = useState('oled'); // 'oled' | 'slate' | 'grid'
  const [zoomLevel, setZoomLevel] = useState(1); // 0.6, 0.8, 1, 1.25 or 'fit'
  const [inspectMode, setInspectMode] = useState(true);
  const [hoveredWidget, setHoveredWidget] = useState(null);
  const [selectedWidget, setSelectedWidget] = useState(null);
  const [placementMode, setPlacementMode] = useState('center'); // 'center' | 'top'
  const [autoScroll, setAutoScroll] = useState(true);
  const [keepOpen, setKeepOpen] = useState(false);
  const [insertSuccess, setInsertSuccess] = useState(false);
  const [createScreenSuccess, setCreateScreenSuccess] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Active Category info
  const categoryInfo = useMemo(() => {
    return PACKAGE_CATEGORIES.find((c) => c.id === pkg.category) || {
      name: pkg.category,
      icon: '📦',
    };
  }, [pkg.category]);

  // Device metrics
  const devW = selectedDevice?.width || 410;
  const devH = selectedDevice?.height || 502;
  const rawShape =
    selectedDevice?.shape ||
    (selectedDevice?.display_controller === 'GC9A01' ? 'circle' : 'rounded_rect');
  const isRound = rawShape === 'circle' || rawShape === 'round';
  const cornerRadius = isRound
    ? Math.min(devW, devH) / 2
    : selectedDevice?.cornerRadius !== undefined
    ? selectedDevice.cornerRadius
    : devW === 410 && devH === 502
    ? 80
    : 28;

  // Navigation handlers
  const handlePrev = () => {
    const nextIdx = (currentIndex - 1 + WIDGET_PACKAGES.length) % WIDGET_PACKAGES.length;
    const nextPkg = WIDGET_PACKAGES[nextIdx];
    if (nextPkg) {
      setHoveredWidget(null);
      setSelectedWidget(null);
      setInsertSuccess(false);
      onNavigate(nextPkg.id);
    }
  };

  const handleNext = () => {
    const nextIdx = (currentIndex + 1) % WIDGET_PACKAGES.length;
    const nextPkg = WIDGET_PACKAGES[nextIdx];
    if (nextPkg) {
      setHoveredWidget(null);
      setSelectedWidget(null);
      setInsertSuccess(false);
      onNavigate(nextPkg.id);
    }
  };

  const onNavigate = (newPkgId) => {
    // We update through parent callback or internal state if handled
    if (onInsert && window.__watchforgeSetPreviewId) {
      window.__watchforgeSetPreviewId(newPkgId);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore if user is typing in an input
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, onClose]);

  // Handle Insert Action
  const handleExecuteInsert = () => {
    if (!pkg) return;
    onInsert(pkg, targetScreenId, targetPageId, {
      placementMode,
      autoScroll,
    });
    setInsertSuccess(true);
    setTimeout(() => {
      setInsertSuccess(false);
      if (!keepOpen) {
        onClose();
      }
    }, 900);
  };

  // Handle Create as New Screen
  const handleExecuteCreateScreen = () => {
    if (!pkg || !onCreateScreen) return;
    onCreateScreen(pkg);
    setCreateScreenSuccess(true);
    setTimeout(() => {
      setCreateScreenSuccess(false);
      if (!keepOpen) {
        onClose();
      }
    }, 900);
  };

  // Background style helper
  const getStageBg = () => {
    if (bgTheme === 'oled') return '#000000';
    if (bgTheme === 'slate') return '#0c101c';
    return '#090d16'; // Grid
  };

  // Calculate layout scale for stage preview
  const containerRef = useRef(null);
  const [containerSize, setContainerSize] = useState({ w: 600, h: 500 });

  useEffect(() => {
    if (!containerRef.current) return;
    const obs = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerSize({
          w: entry.contentRect.width,
          h: entry.contentRect.height,
        });
      }
    });
    obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, []);

  const baseStageW = viewMode === 'watch' ? devW : pkg.width;
  const baseStageH = viewMode === 'watch' ? devH : pkg.height;

  // Auto-fit scale factor
  const fitScale = useMemo(() => {
    const pad = 48;
    const availW = Math.max(100, containerSize.w - pad);
    const availH = Math.max(100, containerSize.h - pad);
    return Math.min(1.2, Math.min(availW / baseStageW, availH / baseStageH));
  }, [containerSize, baseStageW, baseStageH]);

  const effectiveScale = zoomLevel === 'fit' ? fitScale : fitScale * zoomLevel;

  // Relative position of package in watch display
  const packageOffsetX =
    viewMode === 'watch'
      ? placementMode === 'center'
        ? Math.max(0, Math.round((devW - pkg.width) / 2))
        : Math.max(0, Math.round((devW - pkg.width) / 2))
      : 0;

  const packageOffsetY =
    viewMode === 'watch'
      ? placementMode === 'center'
        ? Math.max(24, Math.round((devH - pkg.height) / 2))
        : 36 // Top layout
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Window Container */}
      <div
        className={`bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl shadow-black flex flex-col overflow-hidden transition-all duration-200 ${
          isFullscreen
            ? 'w-[98vw] h-[96vh]'
            : 'w-full max-w-5xl h-[88vh] max-h-[820px]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Window Titlebar Header ────────────────────────────────────── */}
        <div className="h-12 px-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between shrink-0 select-none">
          {/* Traffic light window controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="w-3 h-3 rounded-full bg-rose-500 hover:bg-rose-400 transition-transform active:scale-90 flex items-center justify-center group"
              title="Close window [Esc]"
            >
              <span className="text-[7px] text-rose-950 opacity-0 group-hover:opacity-100 font-bold">
                ✕
              </span>
            </button>
            <button
              onClick={() => setZoomLevel('fit')}
              className="w-3 h-3 rounded-full bg-amber-500 hover:bg-amber-400 transition-transform active:scale-90 flex items-center justify-center group"
              title="Fit zoom to window"
            >
              <span className="text-[7px] text-amber-950 opacity-0 group-hover:opacity-100 font-bold">
                −
              </span>
            </button>
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="w-3 h-3 rounded-full bg-emerald-500 hover:bg-emerald-400 transition-transform active:scale-90 flex items-center justify-center group"
              title="Toggle fullscreen"
            >
              <span className="text-[7px] text-emerald-950 opacity-0 group-hover:opacity-100 font-bold">
                +
              </span>
            </button>

            <div className="h-4 w-[1px] bg-slate-800 mx-1.5" />

            {/* Window title */}
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-base">{pkg.icon}</span>
              <span className="text-xs font-bold text-white truncate max-w-[220px] sm:max-w-xs">
                {pkg.name}
              </span>
              <span
                className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border hidden sm:inline-block"
                style={{
                  backgroundColor: `${pkg.accentColor}15`,
                  color: pkg.accentColor,
                  borderColor: `${pkg.accentColor}40`,
                }}
              >
                {pkg.badge}
              </span>
              <span className="text-[10px] text-slate-400 font-mono hidden md:inline-block">
                {pkg.width}×{pkg.height}px
              </span>
            </div>
          </div>

          {/* Quick nav & close button */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[10px] text-slate-400 font-mono hidden lg:inline-block">
              Use <kbd className="px-1 py-0.5 bg-slate-800 rounded border border-slate-700 text-slate-300">←</kbd>{' '}
              <kbd className="px-1 py-0.5 bg-slate-800 rounded border border-slate-700 text-slate-300">→</kbd> to browse
            </span>

            <div className="flex items-center bg-slate-800/80 rounded-lg p-0.5 border border-slate-700/60">
              <button
                onClick={handlePrev}
                className="px-2 py-1 rounded hover:bg-slate-700 text-slate-300 hover:text-white transition flex items-center gap-1 text-[11px] font-medium"
                title="Previous bundle (Left Arrow)"
              >
                <span>◀</span>
                <span className="hidden sm:inline">Prev</span>
              </button>
              <span className="px-2 text-[10px] text-slate-400 font-mono">
                {currentIndex + 1} / {WIDGET_PACKAGES.length}
              </span>
              <button
                onClick={handleNext}
                className="px-2 py-1 rounded hover:bg-slate-700 text-slate-300 hover:text-white transition flex items-center gap-1 text-[11px] font-medium"
                title="Next bundle (Right Arrow)"
              >
                <span className="hidden sm:inline">Next</span>
                <span>▶</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              title="Close window (Esc)"
            >
              ✕
            </button>
          </div>
        </div>

        {/* ── Main Split View ────────────────────────────────────────────── */}
        <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
          {/* ════ LEFT: Visual Smartwatch Stage Preview (60%) ══════════════ */}
          <div className="flex-1 flex flex-col min-h-0 bg-slate-950/60 relative border-b md:border-b-0 md:border-r border-slate-800">
            {/* Stage Toolbar */}
            <div className="px-3 py-2 bg-slate-900/60 border-b border-slate-800 flex items-center justify-between gap-2 shrink-0 flex-wrap">
              {/* Mode toggles */}
              <div className="flex items-center gap-1 bg-slate-800/60 p-0.5 rounded-lg border border-slate-700/50 text-[10px]">
                <button
                  onClick={() => setViewMode('watch')}
                  className={`px-2 py-1 rounded-md font-semibold transition flex items-center gap-1.5 ${
                    viewMode === 'watch'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="Simulate within smartwatch screen display"
                >
                  <span>⌚</span>
                  <span>Smartwatch Frame</span>
                </button>
                <button
                  onClick={() => setViewMode('package')}
                  className={`px-2 py-1 rounded-md font-semibold transition flex items-center gap-1.5 ${
                    viewMode === 'package'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="Show isolated package bounds"
                >
                  <span>📦</span>
                  <span>Isolated Bounds</span>
                </button>
              </div>

              {/* Background Theme */}
              <div className="flex items-center gap-1 bg-slate-800/60 p-0.5 rounded-lg border border-slate-700/50 text-[10px]">
                <button
                  onClick={() => setBgTheme('oled')}
                  className={`px-2 py-1 rounded-md font-medium transition ${
                    bgTheme === 'oled'
                      ? 'bg-slate-700 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="OLED Pure Black (#000000)"
                >
                  OLED Black
                </button>
                <button
                  onClick={() => setBgTheme('slate')}
                  className={`px-2 py-1 rounded-md font-medium transition ${
                    bgTheme === 'slate'
                      ? 'bg-slate-700 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="Dark Glass Slate (#0c101c)"
                >
                  Deep Slate
                </button>
                <button
                  onClick={() => setBgTheme('grid')}
                  className={`px-2 py-1 rounded-md font-medium transition ${
                    bgTheme === 'grid'
                      ? 'bg-slate-700 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="Technical Blueprint Grid"
                >
                  Grid
                </button>
              </div>

              {/* Zoom controls */}
              <div className="flex items-center gap-1 bg-slate-800/60 p-0.5 rounded-lg border border-slate-700/50 text-[10px]">
                <button
                  onClick={() => setZoomLevel((z) => Math.max(0.5, (typeof z === 'number' ? z : 1) - 0.2))}
                  className="w-5 h-5 rounded hover:bg-slate-700 text-slate-300 flex items-center justify-center font-bold"
                  title="Zoom out"
                >
                  −
                </button>
                <button
                  onClick={() => setZoomLevel('fit')}
                  className={`px-1.5 py-0.5 rounded text-[9px] font-mono ${
                    zoomLevel === 'fit' ? 'text-blue-400 font-bold' : 'text-slate-400'
                  }`}
                  title="Fit to stage"
                >
                  {zoomLevel === 'fit' ? 'FIT' : `${Math.round((typeof zoomLevel === 'number' ? zoomLevel : 1) * 100)}%`}
                </button>
                <button
                  onClick={() => setZoomLevel((z) => Math.min(1.8, (typeof z === 'number' ? z : 1) + 0.2))}
                  className="w-5 h-5 rounded hover:bg-slate-700 text-slate-300 flex items-center justify-center font-bold"
                  title="Zoom in"
                >
                  +
                </button>
              </div>

              {/* Inspect hover toggle */}
              <button
                onClick={() => setInspectMode(!inspectMode)}
                className={`px-2 py-1 rounded-lg text-[10px] font-semibold border transition flex items-center gap-1 ${
                  inspectMode
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-slate-800/50 text-slate-400 border-slate-700/50 hover:text-white'
                }`}
                title="Hover over widgets in the preview to inspect their names & properties"
              >
                <span>🔍</span>
                <span>Inspect</span>
              </button>
            </div>

            {/* Stage Viewport Area */}
            <div
              ref={containerRef}
              className={`flex-1 min-h-0 relative flex items-center justify-center p-4 overflow-auto select-none ${
                bgTheme === 'grid' ? 'bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px]' : ''
              }`}
              style={{
                backgroundColor: bgTheme === 'grid' ? '#090d16' : getStageBg(),
              }}
            >
              {/* Scaled Canvas Container */}
              <div
                style={{
                  transform: `scale(${effectiveScale})`,
                  transformOrigin: 'center center',
                  transition: 'transform 0.15s ease-out',
                }}
                className="relative"
              >
                {viewMode === 'watch' ? (
                  /* ── Smartwatch Device Bezel Outer Frame ── */
                  <div
                    className="relative shadow-2xl shadow-black/90 transition-all border-[10px] border-slate-800 ring-1 ring-slate-700/60 bg-black overflow-hidden"
                    style={{
                      width: devW,
                      height: devH,
                      borderRadius: cornerRadius,
                    }}
                  >
                    {/* Subtle curved glass glare reflection */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-white/[0.03] via-transparent to-white/[0.08] pointer-events-none z-30" />

                    {/* Hardware Top Status Bar Preview (subtle) */}
                    <div className="absolute top-2 left-6 right-6 h-5 flex items-center justify-between text-[10px] text-slate-400 font-mono z-20 pointer-events-none opacity-40">
                      <span>10:09</span>
                      <div className="flex items-center gap-1">
                        <span>📶</span>
                        <span>98%</span>
                      </div>
                    </div>

                    {/* Centered or Aligned Package Container */}
                    <div
                      className="absolute transition-all"
                      style={{
                        left: packageOffsetX,
                        top: packageOffsetY,
                        width: pkg.width,
                        height: pkg.height,
                      }}
                    >
                      <BundleMiniPreview
                        pkg={pkg}
                        interactive={inspectMode}
                        hoveredWidgetId={hoveredWidget?.subId || hoveredWidget?.name}
                        selectedWidgetId={selectedWidget?.subId || selectedWidget?.name}
                        onHoverWidget={(w) => setHoveredWidget(w)}
                        onClickWidget={(w) => setSelectedWidget(w)}
                      />
                    </div>
                  </div>
                ) : (
                  /* ── Isolated Package Bounding Box ── */
                  <div
                    className="relative border-2 border-dashed border-blue-500/40 rounded-2xl p-4 shadow-xl bg-slate-950/80"
                    style={{
                      width: pkg.width + 32,
                      height: pkg.height + 32,
                    }}
                  >
                    <div className="absolute -top-3 left-4 px-2 py-0.5 bg-blue-600 text-white rounded text-[9px] font-mono font-bold tracking-wider">
                      {pkg.width} × {pkg.height} px
                    </div>
                    <div
                      style={{
                        width: pkg.width,
                        height: pkg.height,
                      }}
                    >
                      <BundleMiniPreview
                        pkg={pkg}
                        interactive={inspectMode}
                        hoveredWidgetId={hoveredWidget?.subId || hoveredWidget?.name}
                        selectedWidgetId={selectedWidget?.subId || selectedWidget?.name}
                        onHoverWidget={(w) => setHoveredWidget(w)}
                        onClickWidget={(w) => setSelectedWidget(w)}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Floating Tooltip during Inspect Mode */}
              {inspectMode && (hoveredWidget || selectedWidget) && (
                <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 z-40 bg-slate-900/95 border border-amber-500/40 rounded-xl px-3 py-2 shadow-xl backdrop-blur-md max-w-xs animate-in fade-in slide-in-from-bottom-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1.5 font-bold text-amber-300 truncate">
                      <span>✦</span>
                      <span className="truncate">
                        {(hoveredWidget || selectedWidget)?.name}
                      </span>
                    </div>
                    <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-400 text-[9px] font-mono uppercase">
                      {(hoveredWidget || selectedWidget)?.type}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono mt-1 flex items-center gap-3">
                    <span>
                      X: {(hoveredWidget || selectedWidget)?.x} Y: {(hoveredWidget || selectedWidget)?.y}
                    </span>
                    <span>
                      W: {(hoveredWidget || selectedWidget)?.width} H: {(hoveredWidget || selectedWidget)?.height}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Screen Target status indicator */}
            <div className="px-4 py-2 bg-slate-900/90 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400 shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-slate-400 text-[11px]">Destination Screen:</span>
                <span className="font-semibold text-white">
                  {targetScreen?.name || 'Main Screen'}
                </span>
                <span className="text-slate-400">•</span>
                <span className="text-blue-300">
                  {targetPages.find((p) => p.id === targetPageId)?.name || 'Main Page'}
                </span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono hidden sm:inline">
                Target Display: {devW}×{devH}px ({rawShape})
              </span>
            </div>
          </div>

          {/* ════ RIGHT: Package Inspector & Action Hub (40%) ═════════════ */}
          <div className="w-full md:w-[360px] lg:w-[400px] flex flex-col min-h-0 bg-slate-900 overflow-hidden shrink-0">
            {/* Scrollable details */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Package Header Card */}
              <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2 relative overflow-hidden">
                <div
                  className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full blur-2xl pointer-events-none opacity-20"
                  style={{ backgroundColor: pkg.accentColor }}
                />
                <div className="flex items-start gap-3">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl shrink-0 border"
                    style={{
                      backgroundColor: `${pkg.accentColor}18`,
                      borderColor: `${pkg.accentColor}40`,
                    }}
                  >
                    {pkg.icon}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-white leading-tight">
                      {pkg.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-slate-300 flex items-center gap-1">
                        <span>{categoryInfo.icon}</span>
                        <span>{categoryInfo.name}</span>
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed pt-1">
                  {pkg.description}
                </p>
              </div>

              {/* Hardware & Spec Badges */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-950/50 border border-slate-800/80">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider">
                    Dimensions
                  </div>
                  <div className="text-sm font-bold text-slate-100 font-mono mt-0.5">
                    {pkg.width} × {pkg.height} px
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950/50 border border-slate-800/80">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider">
                    Total Widgets
                  </div>
                  <div className="text-sm font-bold text-slate-100 font-mono mt-0.5">
                    {pkg.widgets.length} items
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950/50 border border-slate-800/80">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider">
                    Firmware Target
                  </div>
                  <div className="text-xs font-semibold text-emerald-400 mt-0.5">
                    LVGL v8 / ESP32-S3
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950/50 border border-slate-800/80">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider">
                    Est. RAM Footprint
                  </div>
                  <div className="text-xs font-semibold text-cyan-400 font-mono mt-0.5">
                    ~{(pkg.widgets.length * 0.14).toFixed(1)} KB (Safe)
                  </div>
                </div>
              </div>

              {/* Destination Screen & Page Selectors */}
              <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800 space-y-2.5">
                <div className="text-xs font-bold text-slate-200 flex items-center justify-between">
                  <span>Target Destination</span>
                  <span className="text-[10px] text-blue-400 font-normal">Active Screen</span>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <label className="block text-[10px] text-slate-400 font-semibold mb-1">
                      Target Screen:
                    </label>
                    <select
                      value={targetScreenId}
                      onChange={(e) => setTargetScreenId(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 text-xs focus:outline-none focus:border-blue-500"
                    >
                      {screens.map((scr) => (
                        <option key={scr.id} value={scr.id}>
                          {scr.name} {scr.isRoot ? '(Root)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  {targetPages.length > 1 && (
                    <div>
                      <label className="block text-[10px] text-slate-400 font-semibold mb-1">
                        Target Page in Screen:
                      </label>
                      <select
                        value={targetPageId}
                        onChange={(e) => setTargetPageId(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 text-xs focus:outline-none focus:border-blue-500"
                      >
                        {targetPages.map((pg) => (
                          <option key={pg.id} value={pg.id}>
                            {pg.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Placement Option */}
                  <div>
                    <label className="block text-[10px] text-slate-400 font-semibold mb-1">
                      Placement:
                    </label>
                    <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                      <button
                        onClick={() => setPlacementMode('center')}
                        className={`py-1 px-2 rounded-md font-medium border text-center transition ${
                          placementMode === 'center'
                            ? 'bg-blue-600/30 text-blue-300 border-blue-500/60 font-semibold'
                            : 'bg-slate-800/60 text-slate-400 border-slate-700/50 hover:text-white'
                        }`}
                      >
                        Center in Screen
                      </button>
                      <button
                        onClick={() => setPlacementMode('top')}
                        className={`py-1 px-2 rounded-md font-medium border text-center transition ${
                          placementMode === 'top'
                            ? 'bg-blue-600/30 text-blue-300 border-blue-500/60 font-semibold'
                            : 'bg-slate-800/60 text-slate-400 border-slate-700/50 hover:text-white'
                        }`}
                      >
                        Top / Header Align
                      </button>
                    </div>
                  </div>

                  {/* Auto-scroll checkbox */}
                  <label className="flex items-center gap-2 pt-1 text-[11px] text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoScroll}
                      onChange={(e) => setAutoScroll(e.target.checked)}
                      className="rounded border-slate-700 text-blue-600 focus:ring-0"
                    />
                    <span>Auto-expand screen scroll height if needed</span>
                  </label>
                </div>
              </div>

              {/* Included Layers List */}
              <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                  <span className="flex items-center gap-1.5">
                    <span>Included Layers</span>
                    <span className="text-[10px] text-slate-400 font-normal font-mono">
                      ({pkg.widgets.length})
                    </span>
                  </span>
                  <span className="text-[9px] text-slate-400 font-normal">
                    Hover to highlight
                  </span>
                </div>

                <div className="max-h-48 overflow-y-auto space-y-1 pr-1 font-mono text-[11px]">
                  {pkg.widgets.map((w, idx) => {
                    const isHovered =
                      hoveredWidget?.subId === w.subId || hoveredWidget?.name === w.name;
                    const isSelected =
                      selectedWidget?.subId === w.subId || selectedWidget?.name === w.name;

                    return (
                      <div
                        key={idx}
                        onMouseEnter={() => setHoveredWidget(w)}
                        onMouseLeave={() => setHoveredWidget(null)}
                        onClick={() => setSelectedWidget(w)}
                        className={`p-1.5 rounded-lg border flex items-center justify-between gap-2 cursor-pointer transition ${
                          isSelected
                            ? 'bg-blue-950/80 border-blue-500 text-blue-200'
                            : isHovered
                            ? 'bg-amber-950/60 border-amber-500/60 text-amber-200'
                            : 'bg-slate-900/60 border-slate-800/80 text-slate-300 hover:bg-slate-850'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 truncate">
                          <span className="text-slate-400 text-[10px]">
                            {w.type === 'button'
                              ? '🔘'
                              : w.type === 'rect'
                              ? '🔲'
                              : w.type === 'text'
                              ? '🔤'
                              : w.type === 'clock'
                              ? '🕒'
                              : w.type === 'slider'
                              ? '🎚️'
                              : w.type === 'switch'
                              ? '⚡'
                              : w.type === 'arc'
                              ? '⭕'
                              : '📦'}
                          </span>
                          <span className="truncate">{w.name}</span>
                        </div>
                        <span className="text-[9px] text-slate-400 shrink-0">
                          {w.width}×{w.height}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Sticky Action Footer */}
            <div className="p-3 bg-slate-950/90 border-t border-slate-800 space-y-2 shrink-0">
              {/* Primary Action Button */}
              <button
                onClick={handleExecuteInsert}
                disabled={insertSuccess}
                className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-lg ${
                  insertSuccess
                    ? 'bg-emerald-600 text-white shadow-emerald-500/30 scale-98'
                    : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/25 active:scale-98'
                }`}
              >
                {insertSuccess ? (
                  <>
                    <span>✓</span>
                    <span>Successfully Inserted into Screen!</span>
                  </>
                ) : (
                  <>
                    <span>📥</span>
                    <span>
                      Insert Bundle into {targetPages.find((p) => p.id === targetPageId)?.name || 'Page'}
                    </span>
                  </>
                )}
              </button>

              {/* Secondary Action: Create as New Screen */}
              {onCreateScreen && (
                <button
                  onClick={handleExecuteCreateScreen}
                  disabled={createScreenSuccess}
                  className={`w-full py-2 px-4 rounded-xl font-semibold text-xs transition-all flex items-center justify-center gap-1.5 border ${
                    createScreenSuccess
                      ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300'
                      : 'bg-slate-800/80 hover:bg-slate-800 text-slate-200 border-slate-700/80 hover:border-slate-600 active:scale-98'
                  }`}
                  title="Creates a brand new screen named after this bundle and adds it immediately"
                >
                  <span>✨</span>
                  <span>
                    {createScreenSuccess ? '✓ New Screen Created!' : 'Create as Brand New Screen'}
                  </span>
                </button>
              )}

              {/* Keep window open toggle */}
              <div className="flex items-center justify-between pt-1 px-1 text-[11px] text-slate-400">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={keepOpen}
                    onChange={(e) => setKeepOpen(e.target.checked)}
                    className="rounded border-slate-700 text-blue-600 focus:ring-0"
                  />
                  <span>Keep window open after insert</span>
                </label>
                <span className="text-[10px] text-slate-400 font-mono">100% Editable</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
