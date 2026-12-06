import React, { useState, useMemo, useEffect } from 'react';
import { useWidgetStore } from '../store/useWidgetStore.js';
import { useProjectStore } from '../store/useProjectStore.js';
import { useDeviceStore } from '../store/useDeviceStore.js';
import { WIDGET_PACKAGES, PACKAGE_CATEGORIES } from '../data/widgetPackages.js';
import BundleMiniPreview from './BundleMiniPreview.jsx';
import BundlePreviewModal from './BundlePreviewModal.jsx';

export default function PackageWidgetsPanel() {
  const { addPackageWidgets } = useWidgetStore();
  const { activeScreenId, activePageId, pushHistory, screens, addScreen, setActiveScreen } = useProjectStore();
  const { selectedDevice } = useDeviceStore();

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [insertedPkgId, setInsertedPkgId] = useState(null);
  const [previewPackageId, setPreviewPackageId] = useState(null);
  const [viewMode, setViewMode] = useState('visual'); // 'visual' | 'compact'

  // Expose global setter for modal prev/next navigation
  useEffect(() => {
    window.__watchforgeSetPreviewId = (id) => setPreviewPackageId(id);
    return () => {
      delete window.__watchforgeSetPreviewId;
    };
  }, []);

  const currentScreen = screens.find((s) => s.id === activeScreenId);
  const currentPages = currentScreen?.pages || [];
  const targetPageId = activePageId || currentPages[0]?.id || 'page-1';
  const activePageObj = currentPages.find((p) => p.id === targetPageId);

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts = { all: WIDGET_PACKAGES.length };
    WIDGET_PACKAGES.forEach((pkg) => {
      counts[pkg.category] = (counts[pkg.category] || 0) + 1;
      if (pkg.series === 'volta' || pkg.id?.startsWith('pkg-volta')) {
        counts['volta'] = (counts['volta'] || 0) + 1;
      }
    });
    return counts;
  }, []);

  const filteredPackages = useMemo(() => {
    return WIDGET_PACKAGES.filter((pkg) => {
      const matchCat =
        selectedCategory === 'all' ||
        pkg.category === selectedCategory ||
        (selectedCategory === 'volta' && (pkg.series === 'volta' || pkg.id?.startsWith('pkg-volta')));
      const matchSearch =
        searchQuery.trim() === '' ||
        pkg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pkg.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pkg.badge.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [selectedCategory, searchQuery]);

  const handleDragStart = (e, pkg) => {
    e.dataTransfer.setData('application/watchforge-package', pkg.id);
    e.dataTransfer.effectAllowed = 'copy';
  };

  // Insert package into target screen & page
  const handleInsertPackage = (pkg, customScreenId = null, customPageId = null, options = {}) => {
    const sId = customScreenId || activeScreenId;
    const pId = customPageId || targetPageId;
    if (!sId) return;

    const canvasW = selectedDevice?.width || 410;
    const canvasH = selectedDevice?.height || 502;

    // Auto-enable vertical scroll if package is taller than canvas
    if ((options.autoScroll ?? true) && pkg.height && pkg.height > canvasH) {
      const curScr = screens.find((s) => s.id === sId);
      const neededH = Math.max(pkg.height + 40, curScr?.contentHeight || canvasH);
      useProjectStore.getState().updateScreenScroll(sId, {
        direction: 'vertical',
        contentHeight: neededH,
      });
    }

    let dropPos = null;
    if (options.placementMode === 'top') {
      dropPos = {
        x: Math.round(canvasW / 2),
        y: Math.round((pkg.height || 200) / 2 + 20),
      };
    }

    addPackageWidgets(sId, pId, pkg, canvasW, canvasH, dropPos);
    pushHistory();

    setInsertedPkgId(pkg.id);
    setTimeout(() => setInsertedPkgId(null), 1800);
  };

  // Create a brand new screen and populate with this bundle
  const handleCreateScreenWithPackage = (pkg) => {
    const newScreenId = `screen-${Date.now()}`;
    const newScreenName = pkg.name;
    const canvasW = selectedDevice?.width || 410;
    const canvasH = selectedDevice?.height || 502;
    const neededH = pkg.height && pkg.height > canvasH ? pkg.height + 40 : canvasH;

    addScreen({
      id: newScreenId,
      name: newScreenName,
      isRoot: false,
      type: 'normal',
      bgColor: '#000000',
      scroll:
        pkg.height && pkg.height > canvasH
          ? { direction: 'vertical', snapToPage: false, pageIndicator: 'none', contentHeight: neededH }
          : { direction: 'none', snapToPage: false, pageIndicator: 'none' },
      contentHeight: neededH,
      pages: [{ id: 'page-1', name: 'Main Page', widgetIds: [] }],
    });

    useProjectStore.getState().setActivePageId('page-1');
    addPackageWidgets(newScreenId, 'page-1', pkg, canvasW, canvasH);
    pushHistory();
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-slate-900 text-slate-100 overflow-hidden">
      {/* ── Search & Filter Header ────────────────────────────────────── */}
      <div className="p-3 border-b border-slate-800 space-y-2.5 shrink-0 bg-slate-950/40">
        {/* Search input & View Mode Toggle */}
        <div className="flex items-center gap-1.5">
          <div className="relative flex-1">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">🔍</span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search 49 Smartwatch Bundles..."
              className="w-full pl-8 pr-7 py-1.5 bg-slate-800/80 border border-slate-700/70 rounded-lg text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 text-xs"
              >
                ✕
              </button>
            )}
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-800/80 rounded-lg p-0.5 border border-slate-700/60 shrink-0">
            <button
              onClick={() => setViewMode('visual')}
              className={`p-1 rounded text-xs transition ${
                viewMode === 'visual'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Visual Cards with Live Thumbnail Previews"
            >
              ⊞
            </button>
            <button
              onClick={() => setViewMode('compact')}
              className={`p-1 rounded text-xs transition ${
                viewMode === 'compact'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Compact Scannable List"
            >
              ☰
            </button>
          </div>
        </div>

        {/* Category Horizontal Pills */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 no-scrollbar text-[10px]">
          {PACKAGE_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            const count = categoryCounts[cat.id] || 0;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-2.5 py-1 rounded-md font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                    : 'bg-slate-800/60 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/50'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.name}</span>
                <span
                  className={`text-[9px] px-1 py-0.2 rounded-full font-mono ${
                    isSelected ? 'bg-blue-700/80 text-blue-100' : 'bg-slate-700/60 text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Target Destination & Hint Banner */}
      <div className="px-3 py-1.5 bg-blue-950/30 border-b border-blue-900/30 flex items-center justify-between shrink-0">
        <span className="text-[10px] text-blue-300 font-medium truncate">
          Target: <strong className="text-white">{activePageObj?.name || 'Active Page'}</strong>
        </span>
        <span className="text-[9px] text-blue-400/80 font-mono">
          Click card to Preview
        </span>
      </div>

      {/* Packages List / Grid */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {filteredPackages.length === 0 ? (
          <div className="p-8 text-center text-slate-400 space-y-2">
            <span className="text-3xl opacity-40">📦</span>
            <p className="text-xs font-semibold">No packages found</p>
            <p className="text-[11px] text-slate-500">
              Try adjusting your search query or switching categories.
            </p>
          </div>
        ) : (
          filteredPackages.map((pkg) => {
            const isInserted = insertedPkgId === pkg.id;

            return (
              <div
                key={pkg.id}
                draggable
                onDragStart={(e) => handleDragStart(e, pkg)}
                onClick={() => setPreviewPackageId(pkg.id)}
                className="group relative bg-slate-950/70 hover:bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-xl p-3 space-y-2.5 transition-all duration-200 shadow-sm hover:shadow-lg cursor-pointer hover:ring-1 hover:ring-blue-500/30"
              >
                {/* Header Row */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-base shrink-0 border transition-transform group-hover:scale-105"
                      style={{
                        backgroundColor: `${pkg.accentColor}18`,
                        borderColor: `${pkg.accentColor}40`,
                      }}
                    >
                      {pkg.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-100 group-hover:text-white truncate">
                        {pkg.name}
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span
                          className="px-1.5 py-0.2 rounded text-[8px] font-bold uppercase tracking-wider border"
                          style={{
                            backgroundColor: `${pkg.accentColor}15`,
                            color: pkg.accentColor,
                            borderColor: `${pkg.accentColor}30`,
                          }}
                        >
                          {pkg.badge}
                        </span>
                        <span className="text-[9px] text-slate-400 font-mono">
                          {pkg.widgets.length} widgets
                        </span>
                      </div>
                    </div>
                  </div>

                  <span className="text-[9px] text-slate-400 font-mono shrink-0 bg-slate-850 px-1.5 py-0.5 rounded border border-slate-750">
                    {pkg.width}×{pkg.height}
                  </span>
                </div>

                {/* ── Visual Thumbnail Preview (If Visual Mode Active) ── */}
                {viewMode === 'visual' && (
                  <div className="relative rounded-lg bg-slate-900/90 border border-slate-800/80 p-2 overflow-hidden flex items-center justify-center group/thumb">
                    <div className="w-full h-24 max-h-28 flex items-center justify-center pointer-events-none transition-transform duration-200 group-hover/thumb:scale-105">
                      <BundleMiniPreview pkg={pkg} />
                    </div>

                    {/* Hover Overlay Hint */}
                    <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 text-xs font-semibold text-blue-300 backdrop-blur-[2px]">
                      <span>👁️</span>
                      <span>Click to Preview & Inspect</span>
                    </div>
                  </div>
                )}

                {/* Description */}
                <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">
                  {pkg.description}
                </p>

                {/* Action Footer */}
                <div
                  className="pt-2 border-t border-slate-850 flex items-center justify-between gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => setPreviewPackageId(pkg.id)}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-medium text-slate-300 hover:text-white bg-slate-850 hover:bg-slate-800 border border-slate-750 transition flex items-center gap-1"
                    title="Open full interactive preview window"
                  >
                    <span>👁️</span>
                    <span>Preview</span>
                  </button>

                  <button
                    onClick={() => handleInsertPackage(pkg)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 shadow-sm ${
                      isInserted
                        ? 'bg-emerald-600 text-white shadow-emerald-500/30 scale-95'
                        : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/20 active:scale-95'
                    }`}
                  >
                    <span>{isInserted ? '✓ Added!' : '+ Quick Add'}</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ── Desktop-Grade Window Popup Modal for Bundle Preview ──────── */}
      {previewPackageId && (
        <BundlePreviewModal
          packageId={previewPackageId}
          onClose={() => setPreviewPackageId(null)}
          onInsert={handleInsertPackage}
          onCreateScreen={handleCreateScreenWithPackage}
        />
      )}
    </div>
  );
}
