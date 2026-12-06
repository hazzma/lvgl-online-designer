import React, { useState } from 'react';
import TopBar from '../../components/TopBar';
import { useExport } from '../../hooks/useExport.js';
import { useDeviceStore } from '../../store/useDeviceStore.js';
import { useProjectStore } from '../../store/useProjectStore.js';
import { useWidgetStore } from '../../store/useWidgetStore.js';
import { useFlowStore } from '../../store/useFlowStore.js';
import { generateProject } from '../../engine/codegen/index.js';
// NOTE: generateProject may not exist yet as index.js — handle gracefully

export default function ExportPage() {
  const { exportProject, isExporting, exportProgress } = useExport();
  const { selectedDevice, targetFramework, setTargetFramework, displayDriverId, touchDriverId, exportType, setExportType } = useDeviceStore();
  
  const { screens, bakeMode, setBakeMode, flashBudgetLimitKB, setFlashBudgetLimitKB } = useProjectStore();
  const { widgets } = useWidgetStore();
  const { edges } = useFlowStore();

  // Generate files context for instant previewing
  const clonedScreens = JSON.parse(JSON.stringify(screens || []));
  const result = generateProject('WatchForgeProject', clonedScreens, widgets, edges, selectedDevice, [], targetFramework, exportType);
  const filesList = Object.keys(result.files);

  const [activeFile, setActiveFile] = useState(filesList[0] || 'platformio.ini');

  // Reset active file if current selection is not in the filtered filesList
  React.useEffect(() => {
    if (!filesList.includes(activeFile)) {
      setActiveFile(filesList[0] || 'README_UI_LIBRARY.md');
    }
  }, [exportType, filesList, activeFile]);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-950 text-slate-100 relative">
      {/* Loading Modal overlay during export */}
      {isExporting && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-md w-full text-center space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-full border-4 border-cyan-500 border-t-transparent animate-spin mx-auto" />
            <h3 className="text-lg font-bold text-white">Converting & Exporting Firmware</h3>
            <p className="text-xs text-cyan-400 font-mono animate-pulse">{exportProgress}</p>
          </div>
        </div>
      )}

      {/* Header */}
      <TopBar />

      {/* Main Workspace */}
      <div className="flex-1 flex p-8 gap-8 overflow-hidden bg-slate-950 relative">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:24px_24px] opacity-[0.15]"></div>
        
        {/* Left Export & Configurations Panel */}
        <div className="w-80 bg-slate-900 border border-slate-800 rounded-lg p-6 flex flex-col justify-between z-10 shadow-xl">
          <div className="space-y-6">
            <div>
              <h2 className="text-md font-bold mb-1">Export Board Package</h2>
              <p className="text-xs text-slate-500">Review targets and download compile-ready project archives.</p>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Export Format</label>
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950 rounded-xl border border-slate-800">
                  <button
                    onClick={() => setExportType('project')}
                    className={`py-2 text-xs font-bold rounded-lg transition-all ${
                      exportType === 'project'
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    🚀 Full Project
                  </button>
                  <button
                    onClick={() => setExportType('library')}
                    className={`py-2 text-xs font-bold rounded-lg transition-all ${
                      exportType === 'library'
                        ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    📦 UI Library
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Firmware Bake Mode</label>
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950 rounded-xl border border-slate-800">
                  <button
                    onClick={() => setBakeMode('auto')}
                    className={`py-2 text-xs font-bold rounded-lg transition-all ${
                      bakeMode === 'auto'
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Auto (Heuristic)
                  </button>
                  <button
                    onClick={() => setBakeMode('hybrid')}
                    className={`py-2 text-xs font-bold rounded-lg transition-all ${
                      bakeMode === 'hybrid'
                        ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Hybrid (Overrides)
                  </button>
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  {bakeMode === 'auto'
                    ? '100% otomatis dianalisis oleh classifier & occlusion check.'
                    : 'Heuristic default + opsi override per-widget di Right Panel.'}
                </p>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Flash Budget Limit (KB)</label>
                <input
                  type="number"
                  min="512"
                  max="32768"
                  step="256"
                  value={flashBudgetLimitKB || 8000}
                  onChange={(e) => setFlashBudgetLimitKB(parseInt(e.target.value, 10) || 8000)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-300 focus:outline-none focus:border-blue-500"
                />
              </div>

              {exportType === 'project' && (
                <>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Target Board</label>
                    <div className="p-3 bg-slate-950 rounded border border-slate-800 text-sm font-mono text-slate-300">
                      ESP32-S3-DevKitC-1
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Target Framework</label>
                    <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950 rounded-xl border border-slate-800">
                      <button
                        onClick={() => setTargetFramework('arduino')}
                        className={`py-2 text-xs font-bold rounded-lg transition-all ${
                          targetFramework === 'arduino'
                            ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Arduino
                      </button>
                      <button
                        onClick={() => setTargetFramework('espidf')}
                        className={`py-2 text-xs font-bold rounded-lg transition-all ${
                          targetFramework === 'espidf'
                            ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        ESP-IDF (CMake)
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">AMOLED controller</label>
                    <div className="p-3 bg-slate-950 rounded border border-slate-800 text-sm font-mono text-slate-300">
                      {selectedDevice.display_controller} ({selectedDevice.interface})
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Touch Controller</label>
                    <div className="p-3 bg-slate-950 rounded border border-slate-800 text-sm font-mono text-slate-300">
                      {touchDriverId || 'CST9217'} (I2C)
                    </div>
                  </div>
                </>
              )}

              {exportType === 'library' && (
                <div className="p-3 bg-purple-950/20 border border-purple-500/30 rounded-lg space-y-2">
                  <div className="text-xs font-bold text-purple-300">Standalone UI Library</div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Exports portable <code className="text-purple-300">ui/</code> source files (<code className="text-slate-300">ui.h</code>, <code className="text-slate-300">ui.c</code>, screens, images & fonts) without overwriting your main application or custom drivers.
                  </p>
                </div>
              )}
            </div>
          </div>

          <button 
            onClick={exportProject}
            className={`w-full py-3 transition rounded font-medium shadow-lg text-sm active:scale-[0.98] transform ${
              exportType === 'library'
                ? 'bg-purple-600 hover:bg-purple-700 shadow-purple-500/20 text-white'
                : 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/20 text-white'
            }`}
          >
            {exportType === 'library' ? 'Export Standalone ZIP Library' : 'Export ZIP Project'}
          </button>
        </div>

        {/* Right Code Preview Workspace */}
        <div className="flex-1 bg-slate-900 border border-slate-800 rounded-lg flex overflow-hidden z-10 shadow-xl">
          {/* File Tab Selector */}
          <div className="w-60 border-r border-slate-800 bg-slate-950/40 overflow-y-auto p-4 space-y-1">
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2 mb-3">
              Generated Files
            </h3>
            {filesList.map((file) => (
              <button
                key={file}
                onClick={() => setActiveFile(file)}
                className={`w-full text-left px-3 py-2 rounded text-xs font-mono transition-colors truncate block ${
                  activeFile === file 
                    ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20 font-semibold' 
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 border border-transparent'
                }`}
              >
                📄 {file}
              </button>
            ))}
          </div>

          {/* Actual Code Viewer Screen */}
          <div className="flex-1 flex flex-col overflow-hidden bg-slate-950">
            <div className="p-3 border-b border-slate-900 bg-slate-900/30 flex justify-between items-center px-6">
              <span className="text-xs font-mono text-slate-400">{activeFile}</span>
              <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-500 uppercase tracking-widest font-mono">
                {activeFile.endsWith('.ini') ? 'ini' : (activeFile.endsWith('.h') ? 'h' : 'c')}
              </span>
            </div>
            <pre className="flex-1 p-6 overflow-auto font-mono text-xs text-slate-300 leading-relaxed bg-slate-950/80">
              <code>{result.files[activeFile] || '// No preview available'}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
