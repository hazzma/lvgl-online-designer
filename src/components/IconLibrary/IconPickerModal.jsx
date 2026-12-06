import React, { useState, useMemo } from 'react';
import { ICON_CATEGORIES, ICONS_REGISTRY } from '../../data/iconLibrary.js';

export default function IconPickerModal({ isOpen, onClose, onSelectIcon, title = 'Choose Vector Icon' }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-xl bg-slate-900 border border-slate-700/80 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold">
              ✦
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100">{title}</h3>
              <p className="text-[11px] text-slate-400">Select a crisp vector SVG icon from the built-in library</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center text-xs transition"
          >
            ✕
          </button>
        </div>

        {/* Search & Category Filter */}
        <div className="p-3 border-b border-slate-800/80 bg-slate-950/30 space-y-2.5">
          <div className="relative">
            <input
              type="text"
              autoFocus
              placeholder="Search icons (e.g. camera, play, wifi, heart)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950/90 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition shadow-inner"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2 text-xs text-slate-400 hover:text-slate-200"
              >
                ✕
              </button>
            )}
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
            {ICON_CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1 rounded-md whitespace-nowrap font-medium transition-all flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/30'
                      : 'bg-slate-950/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Icons Grid */}
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          {filteredIcons.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <span className="text-3xl mb-2 text-slate-600">🔍</span>
              <span className="text-xs text-slate-400 font-medium">No icons match &quot;{searchQuery}&quot;</span>
              <button
                onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
                className="mt-2 text-xs text-blue-400 hover:underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
              {filteredIcons.map((iconItem) => (
                <button
                  key={iconItem.id}
                  onClick={() => {
                    onSelectIcon(iconItem.dataUri, iconItem);
                    onClose();
                  }}
                  className="group flex flex-col items-center justify-center p-3 rounded-lg bg-slate-950/60 hover:bg-blue-600/10 border border-slate-800 hover:border-blue-500 transition-all text-center hover:scale-105 shadow-sm"
                >
                  <div className="w-10 h-10 flex items-center justify-center rounded-md bg-slate-900 border border-slate-800/80 group-hover:border-blue-500/40 transition mb-1.5 p-1">
                    <img
                      src={iconItem.dataUri}
                      alt={iconItem.name}
                      className="w-7 h-7 object-contain group-hover:scale-110 transition filter drop-shadow"
                    />
                  </div>
                  <span
                    title={iconItem.name}
                    className="text-[10px] text-slate-300 group-hover:text-blue-300 font-medium leading-tight line-clamp-2 min-h-[22px] flex items-center justify-center w-full px-0.5 break-words"
                  >
                    {iconItem.name}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between text-xs text-slate-400">
          <span>{filteredIcons.length} icons available</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium transition"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
