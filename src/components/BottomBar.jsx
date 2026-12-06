import React, { useState } from 'react';
import { useProjectStore } from '../store/useProjectStore.js';
import { useDeviceStore } from '../store/useDeviceStore.js';

export default function BottomBar() {
  const { screens, activeScreenId, setActiveScreen, addScreen, deleteScreen, reorderScreens } = useProjectStore();
  const { selectedDevice } = useDeviceStore();
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  const handleAddScreen = () => {
    const newId = `screen-${Date.now()}`;
    addScreen({
      id: newId,
      name: `Screen ${screens.length + 1}`,
      isRoot: false,
      type: 'normal',
      bgColor: '#000000',
      scroll: { direction: 'none', snapToPage: false, pageIndicator: 'none' },
      pages: [{ id: 'page-1', name: 'Main Page', widgetIds: [] }],
    });
  };

  const handleDoubleClick = (screen) => {
    setRenamingId(screen.id);
    setRenameValue(screen.name);
  };

  const handleRenameKeyDown = (e, screenId) => {
    if (e.key === 'Enter') commitRename(screenId);
    if (e.key === 'Escape') setRenamingId(null);
  };

  const commitRename = (screenId) => {
    if (renameValue.trim()) {
      useProjectStore.getState().updateScreen(screenId, { name: renameValue.trim() });
    }
    setRenamingId(null);
  };

  const handleDeleteScreen = (e, screenId) => {
    e.stopPropagation();
    if (screens.length <= 1) return; // must keep at least one screen
    deleteScreen(screenId);
  };

  // Drag & Drop handlers for reordering screens
  const handleDragStart = (e, index) => {
    if (renamingId) {
      e.preventDefault();
      return;
    }
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(index));
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDragLeave = (e, index) => {
    if (dragOverIndex === index) {
      setDragOverIndex(null);
    }
  };

  const handleDrop = (e, targetIndex) => {
    e.preventDefault();
    if (draggedIndex !== null && draggedIndex !== targetIndex) {
      reorderScreens(draggedIndex, targetIndex);
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const ACC = selectedDevice?.accent || '#00F2FE';

  return (
    <footer className="h-12 bg-[#050507] border-t border-[#18181C] px-4 flex items-center justify-between text-white z-10 flex-shrink-0 select-none">
      {/* Screen Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto flex-1 min-w-0 py-1 no-sb">
        <span className="text-[9.5px] font-bold text-white uppercase tracking-widest shrink-0 mr-1 flex items-center gap-1 font-mono">
          <span>SCREENS:</span>
          <span className="text-[9px] font-bold text-[#E5E5EA]">({screens.length})</span>
        </span>

        <div className="flex gap-1.5 items-center">
          {screens.map((screen, index) => {
            const isActive = screen.id === activeScreenId;
            const isRenaming = renamingId === screen.id;
            const isBeingDragged = draggedIndex === index;
            const isDragOver = dragOverIndex === index && draggedIndex !== index;
            const isControlCenter = screen.role === 'control_center' || (screen.pages || []).some((p) => p.role === 'control_center');
            const isNotifCenter = screen.role === 'notification_center' || (screen.pages || []).some((p) => p.role === 'notification_center');
            const icon = isControlCenter ? '🎛️' : (isNotifCenter ? '🔔' : (screen.type === 'overlay' ? '🪟' : '📄'));

            return (
              <div
                key={screen.id}
                draggable={!isRenaming}
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnter={(e) => handleDragOver(e, index)}
                onDragLeave={(e) => handleDragLeave(e, index)}
                onDrop={(e) => handleDrop(e, index)}
                onDragEnd={handleDragEnd}
                className={`group relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer select-none border ${
                  isBeingDragged
                    ? 'opacity-40 scale-95 border-dashed border-cyan-400 bg-[#101016]'
                    : isDragOver
                    ? 'ring-2 ring-cyan-400 bg-[#101016] border-cyan-400 text-cyan-200 shadow-lg scale-105 z-20'
                    : isActive
                    ? 'bg-[#101016] text-white shadow-md'
                    : 'bg-[#0A0A0C] text-[#E5E5EA] hover:bg-[#121216] hover:text-white border-[#1F1F24] hover:border-[#2A2A32]'
                }`}
                style={isActive ? { borderColor: ACC, boxShadow: `inset 0 0 0 1px ${ACC}40, 0 0 12px ${ACC}25` } : undefined}
                onClick={() => !isRenaming && setActiveScreen(screen.id)}
                onDoubleClick={() => handleDoubleClick(screen)}
                title="Klik untuk memilih, Double-klik untuk rename, Drag untuk tukar urutan"
              >
                {/* Drag Grip Handle */}
                <span
                  className="text-zinc-500 group-hover:text-white opacity-40 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing text-[11px] leading-none"
                  title="Drag untuk memindahkan urutan screen"
                >
                  ⠿
                </span>

                {/* Index badge */}
                <span
                  className="text-[9px] font-mono font-bold leading-none"
                  style={{ color: isActive ? ACC : '#E5E5EA' }}
                >
                  #{index + 1}
                </span>

                <span className="text-[11px]">{icon}</span>

                {isRenaming ? (
                  <input
                    autoFocus
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    onBlur={() => commitRename(screen.id)}
                    onKeyDown={(e) => handleRenameKeyDown(e, screen.id)}
                    onClick={(e) => e.stopPropagation()}
                    className="bg-transparent border-b border-blue-400 outline-none text-white text-xs w-20 font-medium"
                  />
                ) : (
                  <span className="truncate max-w-[85px] font-semibold">{screen.name}</span>
                )}

                {isControlCenter && !isRenaming && (
                  <span className="text-[8.5px] font-bold px-1 py-0.2 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-mono">
                    CC
                  </span>
                )}
                {isNotifCenter && !isRenaming && (
                  <span className="text-[8.5px] font-bold px-1 py-0.2 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40 font-mono">
                    NC
                  </span>
                )}

                {/* Quick Nudge Buttons (Left/Right Arrows) on Hover */}
                {!isRenaming && screens.length > 1 && (
                  <div className="hidden group-hover:inline-flex items-center gap-0.5 ml-0.5 opacity-60 hover:opacity-100">
                    {index > 0 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          reorderScreens(index, index - 1);
                        }}
                        className={`w-3.5 h-3.5 flex items-center justify-center rounded text-[8px] transition ${
                          isActive ? 'hover:bg-blue-500 text-blue-100' : 'hover:bg-slate-700 text-slate-300 hover:text-cyan-300'
                        }`}
                        title="Geser ke kiri (Move left)"
                      >
                        ◀
                      </button>
                    )}
                    {index < screens.length - 1 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          reorderScreens(index, index + 1);
                        }}
                        className={`w-3.5 h-3.5 flex items-center justify-center rounded text-[8px] transition ${
                          isActive ? 'hover:bg-blue-500 text-blue-100' : 'hover:bg-slate-700 text-slate-300 hover:text-cyan-300'
                        }`}
                        title="Geser ke kanan (Move right)"
                      >
                        ▶
                      </button>
                    )}
                  </div>
                )}

                {/* Delete button — visible if >1 screens */}
                {screens.length > 1 && !isRenaming && (
                  <button
                    onClick={(e) => handleDeleteScreen(e, screen.id)}
                    className={`ml-0.5 w-3.5 h-3.5 flex items-center justify-center rounded-full text-[9px] transition-all opacity-80 hover:opacity-100 ${
                      isActive ? 'hover:bg-blue-500 text-blue-100' : 'hover:bg-slate-700 text-slate-400 hover:text-red-400'
                    }`}
                    title="Hapus screen"
                  >
                    ✕
                  </button>
                )}
              </div>
            );
          })}

          {/* Add Screen Button */}
          <button
            onClick={handleAddScreen}
            className="px-3 py-1.5 bg-[#0A0A0C] hover:bg-[#121216] border border-[#1F1F24] hover:border-[#33333A] text-xs font-semibold rounded-full text-[#E5E5EA] hover:text-white transition-all flex items-center gap-1 shadow-sm cursor-pointer"
            title="Tambah screen baru"
          >
            <span className="text-sm leading-none" style={{ color: ACC }}>+</span>
            <span>New</span>
          </button>
        </div>
      </div>

      {/* Device Info — reads from store */}
      <div className="flex items-center gap-4 text-[10px] text-[#E5E5EA] font-medium shrink-0 ml-4 font-mono">
        <div>
          RES:{' '}
          <span className="text-white font-mono font-bold">
            {selectedDevice.width}×{selectedDevice.height}
          </span>
        </div>
        <div className="w-px h-3 bg-[#1F1F24]" />
        <div>
          TARGET:{' '}
          <span className="text-white font-mono font-bold">
            {selectedDevice.chip} ({selectedDevice.display_controller})
          </span>
        </div>
      </div>
    </footer>
  );
}
