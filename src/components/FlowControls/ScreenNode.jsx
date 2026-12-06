import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { useProjectStore } from '../../store/useProjectStore.js';
import { useWidgetStore } from '../../store/useWidgetStore.js';

export default function ScreenNode({ id, data }) {
  const { name, isRoot, bgColor, pagesCount, navigate } = data || {};
  const screenId = id || data?.id;
  const { setActiveScreen, screens } = useProjectStore();

  const allWidgets = useWidgetStore((state) => state.widgets[screenId] || []);
  const appWidgets = allWidgets.filter((w) => w.role === 'app' || w.isApp || w.onTap?.action === 'navigate_screen');

  const handleEditClick = () => {
    if (screenId) setActiveScreen(screenId);
    if (navigate) navigate('/editor');
  };

  return (
    <div className="w-56 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl hover:border-blue-500/60 transition-all flex flex-col text-slate-100 relative group">
      {/* Top Handle — swipe_down trigger */}
      <Handle
        type="source"
        position={Position.Top}
        id="top"
        className="w-3 h-3 bg-purple-500 border-2 border-slate-950 rounded-full cursor-crosshair"
        style={{ top: -6 }}
      />
      {/* Bottom Handle — swipe_up trigger */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="bottom"
        className="w-3 h-3 bg-purple-500 border-2 border-slate-950 rounded-full cursor-crosshair"
        style={{ bottom: -6 }}
      />
      {/* Left Handle — incoming target */}
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        className="w-3 h-3 bg-blue-500 border-2 border-slate-950 rounded-full cursor-crosshair"
        style={{ left: -6 }}
      />
      {/* Right Handle — outgoing source */}
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        className="w-3 h-3 bg-indigo-500 border-2 border-slate-950 rounded-full cursor-crosshair"
        style={{ right: -6 }}
      />

      {/* Header */}
      <div className="px-3 py-2.5 border-b border-slate-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-sm">{isRoot ? '🏠' : '📱'}</span>
          <span className="text-xs font-bold truncate text-slate-100">{name}</span>
        </div>
        {isRoot && (
          <span className="text-[9px] bg-blue-500/20 text-blue-400 font-bold px-1.5 py-0.5 rounded border border-blue-500/30 uppercase tracking-wider shrink-0">
            Root
          </span>
        )}
      </div>

      {/* Mini preview */}
      <div className="px-3 py-2.5 flex flex-col items-center bg-slate-950/40 h-24 justify-center">
        <div
          className="w-12 h-16 rounded-lg border border-slate-700 shadow-inner flex flex-col justify-between p-1 overflow-hidden"
          style={{ backgroundColor: bgColor || '#000000' }}
        >
          <div className="h-1 w-full bg-white/10 rounded-sm" />
          <div className="flex flex-col gap-0.5">
            <div className="h-0.5 w-6 bg-white/20 rounded-sm" />
            <div className="h-0.5 w-4 bg-white/20 rounded-sm" />
          </div>
          <div className="h-1 w-full bg-blue-500/30 rounded-sm border border-blue-500/20" />
        </div>
        <div className="text-[9px] text-slate-500 mt-1.5">
          {pagesCount} page{pagesCount !== 1 ? 's' : ''} • {allWidgets.length} layer{allWidgets.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* App Launchers & Navigation Triggers */}
      {appWidgets.length > 0 && (
        <div className="px-2.5 py-2 bg-slate-950/60 border-t border-slate-800/80 space-y-1">
          <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>🚀 Apps / Triggers</span>
            <span className="text-cyan-400 font-mono text-[9px] font-bold">{appWidgets.length}</span>
          </div>
          <div className="space-y-1 max-h-32 overflow-y-auto pr-0.5">
            {appWidgets.map((app) => {
              const targetScr = screens.find((s) => s.id === app.onTap?.targetScreenId);
              return (
                <div
                  key={app.id}
                  className="flex items-center justify-between text-[10px] bg-slate-900/90 px-1.5 py-1 rounded border border-slate-800 hover:border-blue-500/50 transition gap-1"
                >
                  <span className="truncate text-slate-200 font-medium flex items-center gap-1">
                    <span>{app.role === 'app' || app.isApp ? '📱' : '🔘'}</span>
                    <span className="truncate">{app.name || app.props?.label?.replace(/\n/g, ' ') || app.id}</span>
                  </span>
                  {targetScr ? (
                    <span className="text-[8px] text-emerald-400 font-mono bg-emerald-950/80 px-1 py-0.2 rounded border border-emerald-800/50 shrink-0">
                      → {targetScr.name.replace(/Remote|GPS|Inbox|Alarm & |System /g, '')}
                    </span>
                  ) : (
                    <span className="text-[8px] text-slate-500 shrink-0">none</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Footer — Edit button */}
      <div className="px-3 py-1.5 border-t border-slate-800 bg-slate-900/50">
        <button
          onClick={handleEditClick}
          className="w-full py-1 text-[10px] font-semibold text-slate-400 hover:text-blue-400 hover:bg-blue-600/10 rounded transition-all flex items-center justify-center gap-1"
        >
          Edit Screen →
        </button>
      </div>
    </div>
  );
}
