import React, { useState, useMemo } from 'react';
import { ICON_CATEGORIES, ICONS_REGISTRY } from '../../data/iconLibrary.js';
import { useWidgetStore } from '../../store/useWidgetStore.js';
import { useProjectStore } from '../../store/useProjectStore.js';
import { useDeviceStore } from '../../store/useDeviceStore.js';

export default function IconGalleryPanel() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [copiedId, setCopiedId] = useState(null);

  const { addWidget, selectWidget, widgets } = useWidgetStore();
  const { activeScreenId, activePageId, pushHistory } = useProjectStore();
  const { selectedDevice } = useDeviceStore();

  const filteredIcons = useMemo(() => {
    return ICONS_REGISTRY.filter((icon) => {
      const matchesCategory =
        selectedCategory === 'all' ||
        icon.category === selectedCategory ||
        (icon.categories && icon.categories.includes(selectedCategory));
      if (!matchesCategory) return false;
      if (!searchQuery.trim()) return true;

      const query = searchQuery.toLowerCase();
      const matchName = icon.name.toLowerCase().includes(query);
      const matchId = icon.id.toLowerCase().includes(query);
      const matchTag = icon.tags?.some((t) => t.toLowerCase().includes(query));
      return matchName || matchId || matchTag;
    });
  }, [searchQuery, selectedCategory]);

  const handleAddIconToCanvas = (iconItem) => {
    if (!activeScreenId) return;
    const activeWidgets = widgets[activeScreenId] || [];
    const iconSize = 36;
    const devW = selectedDevice?.width || 240;
    const devH = selectedDevice?.height || 280;

    const x = Math.max(0, Math.round((devW - iconSize) / 2));
    const y = Math.max(0, Math.round((devH - iconSize) / 2));

    const newWidget = {
      id: `icon-${iconItem.id}-${Date.now().toString(36)}`,
      name: `icon_${iconItem.id}`,
      type: 'image',
      pageId: activePageId || 'page-1',
      x,
      y,
      width: iconSize,
      height: iconSize,
      zIndex: activeWidgets.length + 1,
      visible: true,
      props: {
        src: iconItem.dataUri,
        opacity: 1,
        fit: 'contain',
        assetName: `icon_${iconItem.id}`,
      },
    };

    addWidget(activeScreenId, newWidget);
    selectWidget(newWidget.id);
    pushHistory();

    setCopiedId(iconItem.id);
    setTimeout(() => setCopiedId(null), 1200);
  };

  const handleDragStart = (e, iconItem) => {
    e.dataTransfer.setData('application/reactflow-icon', JSON.stringify(iconItem));
    e.dataTransfer.setData('application/reactflow', 'image');
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-slate-900 text-slate-100 overflow-hidden">
      {/* Header & Search */}
      <div className="p-3 border-b border-slate-800/80 space-y-2.5 bg-slate-950/40 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-blue-400">✦ Icon Asset Library</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-300 font-mono border border-blue-500/20 font-semibold">
              {filteredIcons.length}
            </span>
          </div>
          <span className="text-[10px] text-slate-400 font-medium">Click / Drag to Canvas</span>
        </div>

        {/* Search Input */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search icons (e.g. settings, camera, wifi, bell)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950/80 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition shadow-inner"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1.5 text-xs text-slate-400 hover:text-slate-200"
            >
              ✕
            </button>
          )}
        </div>

        {/* Category Filter Chips */}
        <div className="flex gap-1 overflow-x-auto pb-1 no-scrollbar text-[11px]">
          {ICON_CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-2.5 py-1 rounded-md whitespace-nowrap font-medium transition-all flex items-center gap-1 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/30'
                    : 'bg-slate-950/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid of Icons — with pb-16 so bottom row is never cut off */}
      <div className="flex-1 overflow-y-auto p-3 pb-16 custom-scrollbar min-h-0">
        {filteredIcons.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-center p-4">
            <span className="text-2xl mb-2 text-slate-600">🔍</span>
            <span className="text-xs text-slate-400 font-medium">No icons match &quot;{searchQuery}&quot;</span>
            <button
              onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
              className="mt-2 text-[11px] text-blue-400 hover:underline"
            >
              Reset search & filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {filteredIcons.map((iconItem) => {
              const isJustAdded = copiedId === iconItem.id;
              return (
                <div
                  key={iconItem.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, iconItem)}
                  onClick={() => handleAddIconToCanvas(iconItem)}
                  title={`Click to add ${iconItem.name} or drag to canvas`}
                  className={`group relative flex flex-col items-center justify-between p-2 rounded-lg border transition-all cursor-pointer select-none min-h-[92px] ${
                    isJustAdded
                      ? 'bg-emerald-950/60 border-emerald-500 shadow-md shadow-emerald-500/20 scale-95'
                      : 'bg-slate-950/60 hover:bg-slate-800/80 border-slate-800 hover:border-blue-500/80 hover:shadow-lg hover:shadow-blue-500/10 hover:-translate-y-0.5'
                  }`}
                >
                  {/* Icon Image Preview */}
                  <div className="w-9 h-9 flex items-center justify-center rounded-md bg-slate-900/80 border border-slate-800/80 group-hover:border-blue-500/40 transition mb-1 p-1">
                    <img
                      src={iconItem.dataUri}
                      alt={iconItem.name}
                      className="w-6 h-6 object-contain group-hover:scale-110 transition filter drop-shadow"
                    />
                  </div>

                  {/* Icon Name — NOT KEPOTONG: 2-line wrap instead of truncate */}
                  <span
                    title={iconItem.name}
                    className="text-[9.5px] text-slate-300 group-hover:text-blue-300 text-center font-medium leading-tight line-clamp-2 min-h-[22px] flex items-center justify-center w-full px-0.5 break-words"
                  >
                    {iconItem.name}
                  </span>

                  {/* Tag label */}
                  <span className="text-[8px] text-slate-400 capitalize truncate w-full text-center mt-0.5">
                    {iconItem.category}
                  </span>

                  {/* Added Indicator */}
                  {isJustAdded && (
                    <div className="absolute inset-0 bg-emerald-950/90 rounded-lg flex items-center justify-center border border-emerald-500 animate-in fade-in">
                      <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                        ✓ Added
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

