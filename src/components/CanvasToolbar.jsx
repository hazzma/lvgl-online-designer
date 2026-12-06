import React from 'react';
import { useProjectStore } from '../store/useProjectStore.js';
import { useDeviceStore } from '../store/useDeviceStore.js';

export default function CanvasToolbar({
  zoomLevel = 1,
  onZoomIn,
  onZoomOut,
  onZoomReset,
}) {
  const {
    activeTool,
    setActiveTool,
    wallpaperMode,
    setWallpaperMode,
    gridEnabled,
    toggleGrid,
    magnetEnabled,
    toggleMagnet,
  } = useProjectStore();
  const { selectedDevice } = useDeviceStore();
  const ACC = selectedDevice?.accent || '#00F2FE';

  const currentTool = activeTool || 'select';
  const currentWpMode = wallpaperMode || 'hybrid';

  const tools = [
    {
      id: 'select',
      label: 'Select & Move',
      hotkey: 'V',
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 3l7 18 3-7 7-3L3 3z" />
        </svg>
      ),
    },
    {
      id: 'hand',
      label: 'Hand (Pan Canvas)',
      hotkey: 'H',
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 11V6a2 2 0 00-4 0v5M14 10V4a2 2 0 00-4 0v7M10 10.5V6a2 2 0 00-4 0v8a7 7 0 0014 0v-3a2 2 0 00-4 0" />
        </svg>
      ),
    },
    {
      id: 'rect',
      label: 'Draw Container / Card',
      hotkey: 'R',
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="4" />
        </svg>
      ),
    },
    {
      id: 'text',
      label: 'Typography / Text',
      hotkey: 'T',
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="4 7 4 4 20 4 20 7" />
          <line x1="9" y1="20" x2="15" y2="20" />
          <line x1="12" y1="4" x2="12" y2="20" />
        </svg>
      ),
    },
    {
      id: 'button',
      label: 'Interactive Button',
      hotkey: 'B',
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="6" width="20" height="12" rx="6" />
          <circle cx="8" cy="12" r="2" fill="currentColor" />
        </svg>
      ),
    },
    {
      id: 'arc',
      label: 'Arc / Circular Gauge',
      hotkey: 'A',
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12a9 9 0 11-9-9" />
          <circle cx="12" cy="12" r="2" fill="currentColor" />
        </svg>
      ),
    },
  ];

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0A0A0C]/95 backdrop-blur-xl border border-[#1F1F24] shadow-2xl shadow-black select-none pointer-events-auto">
      {/* ── 1. Drawing Tools Group ── */}
      <div className="flex items-center gap-1 bg-[#050507] p-1 rounded-full border border-[#18181C]">
        {tools.map((t) => {
          const isActive = currentTool === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTool(t.id)}
              className={`relative group flex items-center justify-center w-8 h-8 rounded-full transition-all ${
                isActive
                  ? 'text-black font-extrabold shadow-md scale-[1.02]'
                  : 'text-[#E5E5EA] hover:text-white hover:bg-[#121216]'
              }`}
              style={isActive ? { background: ACC } : undefined}
              title={`${t.label} (${t.hotkey})`}
            >
              {t.icon}
              {/* Tooltip */}
              <span className="pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md bg-[#050507] text-[#FFFFFF] text-[10px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-50 border border-[#1F1F24] shadow-xl flex items-center gap-1">
                <span>{t.label}</span>
                <span className="font-mono font-bold px-1 rounded" style={{ color: ACC, background: `${ACC}15` }}>
                  {t.hotkey}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="w-px h-5 bg-[#1F1F24] shrink-0" />

      {/* ── 2. Wallpaper Strategy Segmented Pill ── */}
      <div className="flex items-center gap-1 bg-[#050507] p-1 rounded-full border border-[#18181C]">
        <span className="text-[9.5px] uppercase font-bold text-[#E5E5EA] px-1.5 tracking-wider hidden sm:inline font-mono">
          WALL:
        </span>

        {/* Option 1: Full Wallpaper */}
        <button
          type="button"
          onClick={() => setWallpaperMode('full')}
          className={`relative group flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-all ${
            currentWpMode === 'full'
              ? 'text-black font-extrabold shadow-sm'
              : 'text-[#E5E5EA] hover:text-white hover:bg-[#121216]'
          }`}
          style={currentWpMode === 'full' ? { background: ACC } : undefined}
          title="Full Wallpaper across all pages"
        >
          <span>🖼️</span>
          <span className="text-[11px]">Full</span>
          <span className="pointer-events-none absolute -bottom-9 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-md bg-[#050507] text-white text-[10px] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-50 border border-[#1F1F24] shadow-xl">
            Semua page memakai background wallpaper
          </span>
        </button>

        {/* Option 2: Hybrid (Recommended) */}
        <button
          type="button"
          onClick={() => setWallpaperMode('hybrid')}
          className={`relative group flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-all ${
            currentWpMode === 'hybrid'
              ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-black shadow-sm font-extrabold'
              : 'text-[#E5E5EA] hover:text-white hover:bg-[#121216]'
          }`}
          title="Hybrid Mode: Watchface has wallpaper, sub-pages are True Black for 60 FPS"
        >
          <span>⚡</span>
          <span className="text-[11px]">Hybrid</span>
          <span className="text-[8.5px] px-1 py-0.2 rounded bg-emerald-950/60 text-emerald-300 font-mono font-bold">
            60FPS
          </span>
          <span className="pointer-events-none absolute -bottom-10 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-md bg-[#050507] text-white text-[10px] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-50 border border-emerald-500/30 shadow-xl text-center">
            <span className="text-emerald-400 font-bold block">Hybrid AMOLED (Rekomendasi ESP32-S3):</span>
            Wallpaper di Watchface, True Black #000000 di sub-page
          </span>
        </button>

        {/* Option 3: True Black (No Wallpaper) */}
        <button
          type="button"
          onClick={() => setWallpaperMode('none')}
          className={`relative group flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-all ${
            currentWpMode === 'none'
              ? 'bg-[#222228] text-white border border-[#33333A] shadow-sm font-bold'
              : 'text-[#E5E5EA] hover:text-white hover:bg-[#121216]'
          }`}
          title="True Black: Pure AMOLED power-saving, no wallpaper"
        >
          <span>⬛</span>
          <span className="text-[11px]">Black</span>
          <span className="pointer-events-none absolute -bottom-9 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-md bg-[#050507] text-white text-[10px] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-50 border border-[#1F1F24] shadow-xl">
            Pure AMOLED True Black #000000 di semua page
          </span>
        </button>
      </div>

      <div className="w-px h-5 bg-[#1F1F24] shrink-0" />

      {/* ── 3. Helpers (Magnet & Grid) ── */}
      <div className="flex items-center gap-1 bg-[#050507] p-1 rounded-full border border-[#18181C]">
        <button
          type="button"
          onClick={toggleMagnet}
          className={`w-7 h-7 flex items-center justify-center rounded-full text-xs transition-all ${
            magnetEnabled
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold'
              : 'text-[#E5E5EA] hover:text-white hover:bg-[#121216]'
          }`}
          title={magnetEnabled ? 'Magnetic Snapping Active' : 'Enable Magnetic Snapping'}
        >
          🧲
        </button>
        <button
          type="button"
          onClick={toggleGrid}
          className={`w-7 h-7 flex items-center justify-center rounded-full text-xs transition-all ${
            gridEnabled
              ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40 font-bold'
              : 'text-[#E5E5EA] hover:text-white hover:bg-[#121216]'
          }`}
          title={gridEnabled ? '8px Grid Active' : 'Enable 8px Layout Grid'}
        >
          ⊞
        </button>
      </div>

      <div className="w-px h-5 bg-[#1F1F24] shrink-0" />

      {/* ── 4. Zoom Controls ── */}
      <div className="flex items-center gap-1 bg-[#050507] p-1 rounded-full border border-[#18181C] text-xs">
        <button
          type="button"
          onClick={onZoomOut}
          className="w-6 h-6 flex items-center justify-center rounded-full text-[#E5E5EA] hover:text-white hover:bg-[#121216] transition"
          title="Zoom Out"
        >
          −
        </button>
        <button
          type="button"
          onClick={onZoomReset}
          className="px-1.5 h-6 flex items-center justify-center text-[10px] font-mono font-bold text-white hover:text-[#E5E5EA] transition"
          title="Reset Zoom to 100%"
        >
          {Math.round(zoomLevel * 100)}%
        </button>
        <button
          type="button"
          onClick={onZoomIn}
          className="w-6 h-6 flex items-center justify-center rounded-full text-[#E5E5EA] hover:text-white hover:bg-[#121216] transition"
          title="Zoom In"
        >
          +
        </button>
      </div>
    </div>
  );
}
