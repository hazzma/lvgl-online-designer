import React, { useState, useRef, useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { useDeviceStore } from '../store/useDeviceStore.js';
import { useProjectStore } from '../store/useProjectStore.js';

function ProjectNameEditor() {
  const { projectName, setProjectName } = useProjectStore();
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(projectName || 'WatchForgeProject');
  const inputRef = useRef(null);

  useEffect(() => {
    setTempName(projectName || 'WatchForgeProject');
  }, [projectName]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleCommit = () => {
    setIsEditing(false);
    if (tempName.trim() && tempName.trim() !== projectName) {
      setProjectName(tempName.trim());
    } else {
      setTempName(projectName || 'WatchForgeProject');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleCommit();
    } else if (e.key === 'Escape') {
      setTempName(projectName || 'WatchForgeProject');
      setIsEditing(false);
    }
  };

  if (isEditing) {
    return (
      <div className="flex items-center gap-1">
        <input
          ref={inputRef}
          type="text"
          value={tempName}
          onChange={(e) => setTempName(e.target.value)}
          onBlur={handleCommit}
          onKeyDown={handleKeyDown}
          className="px-2 py-0.5 text-xs font-bold text-white bg-slate-900 border border-blue-500 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-400 w-36 sm:w-48 transition shadow-inner"
          maxLength={50}
          placeholder="Project name..."
        />
      </div>
    );
  }

  return (
    <div
      onClick={() => setIsEditing(true)}
      className="group flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/80 hover:bg-slate-800/90 border border-slate-800 hover:border-slate-700 cursor-pointer transition shadow-sm"
      title="Click to rename project"
    >
      <span className="text-xs font-bold text-slate-200 group-hover:text-white max-w-[120px] sm:max-w-[160px] md:max-w-[200px] truncate">
        {projectName || 'WatchForgeProject'}
      </span>
      <span className="text-[10px] text-slate-500 group-hover:text-blue-400 transition-colors">
        ✏️
      </span>
    </div>
  );
}

export default function TopBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const path = location.pathname;
  const { selectedDevice } = useDeviceStore();
  const { canUndo, canRedo, undo, redo, exportProjectJson, importProjectJson } = useProjectStore();
  const fileInputRef = useRef(null);
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const handleSaveJson = () => {
    exportProjectJson();
    showToast('💾 Project saved as JSON!');
  };

  const handleImportClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result;
        const res = importProjectJson(text);
        if (res.success) {
          showToast(`📂 Project "${res.projectName}" imported!`);
          if (path !== '/editor') {
            navigate('/editor');
          }
        } else {
          alert('Failed to import project: ' + (res.error || 'Invalid file structure'));
        }
      } catch (err) {
        alert('Failed to read file: ' + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const getPageTitle = () => {
    switch (path) {
      case '/': return 'Dashboard';
      case '/editor': return 'Design Workspace';
      case '/flow': return 'Navigation Flow';
      case '/export': return 'Export Code';
      case '/settings': return 'Hardware Settings';
      default: return 'WatchForge';
    }
  };

  const navItems = [
    { to: '/', label: 'Dashboard', icon: '📊' },
    { to: '/editor', label: 'Canvas', icon: '🎨' },
    { to: '/flow', label: 'Flow Map', icon: '🗺️' },
    { to: '/export', label: 'Export', icon: '⚡' },
    { to: '/settings', label: 'Settings', icon: '⚙️' },
  ];

  return (
    <header className="flex items-center justify-between px-4 sm:px-5 py-2 bg-slate-950/90 backdrop-blur-xl border-b border-slate-800/80 text-slate-100 z-50 shadow-md">
      {/* Hidden file input for project JSON import */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".json,.watchforge.json"
        className="hidden"
      />

      {/* Brand & Project Rename Editor */}
      <div className="flex items-center gap-3">
        <Link to="/" className="flex items-center gap-2 cursor-pointer group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-500 flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/25 group-hover:scale-105 transition-transform border border-white/10 shrink-0">
            W
          </div>
          <div className="hidden sm:flex flex-col">
            <div className="flex items-center gap-1.5 leading-none">
              <span className="font-extrabold tracking-tight text-sm text-white">
                Watch<span className="text-blue-400">Forge</span>
              </span>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-300 font-mono border border-blue-500/20 font-bold">
                v1.2
              </span>
            </div>
          </div>
        </Link>

        {/* Divider */}
        <div className="h-4 w-px bg-slate-800 hidden sm:block"></div>

        {/* Editable Project Name */}
        <ProjectNameEditor />

        {/* Device Badge */}
        {selectedDevice && (
          <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-slate-800/80">
            <span className="text-[11px] px-2.5 py-1 rounded-md bg-slate-900/90 text-slate-300 font-mono border border-slate-800 flex items-center gap-1.5 shadow-inner">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400/50"></span>
              <span className="font-bold text-slate-200">{selectedDevice.name}</span>
              <span className="text-slate-500 font-sans">|</span>
              <span className="text-blue-400">{selectedDevice.width}×{selectedDevice.height}</span>
            </span>
          </div>
        )}
      </div>

      {/* Nav Tabs & Quick Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Navigation Pills */}
        <nav className="flex items-center p-1 rounded-xl bg-slate-900/90 border border-slate-800/90 shadow-inner">
          {navItems.map((item) => {
            const isActive = path === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`px-2.5 sm:px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <span className="text-xs">{item.icon}</span>
                <span className="hidden md:inline">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Project JSON Save & Import Quick Buttons */}
        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-900/90 border border-slate-800">
          <button
            onClick={handleSaveJson}
            title="Save Project As JSON (.watchforge.json)"
            className="px-2 py-1 flex items-center gap-1 rounded text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition"
          >
            <span>💾</span>
            <span className="hidden xl:inline text-[11px]">Save</span>
          </button>
          <button
            onClick={handleImportClick}
            title="Open / Import Project from JSON"
            className="px-2 py-1 flex items-center gap-1 rounded text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition"
          >
            <span>📂</span>
            <span className="hidden xl:inline text-[11px]">Import</span>
          </button>
        </div>

        {/* Undo/Redo quick actions on Editor */}
        {path === '/editor' && (
          <div className="hidden sm:flex items-center gap-1 p-1 rounded-lg bg-slate-900 border border-slate-800">
            <button
              onClick={undo}
              disabled={!canUndo?.()}
              title="Undo (Ctrl+Z)"
              className="w-7 h-7 flex items-center justify-center rounded text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent transition"
            >
              ↶
            </button>
            <button
              onClick={redo}
              disabled={!canRedo?.()}
              title="Redo (Ctrl+Y)"
              className="w-7 h-7 flex items-center justify-center rounded text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent transition"
            >
              ↷
            </button>
          </div>
        )}

        <div className="h-4 w-px bg-slate-800 hidden sm:block"></div>

        <span className="hidden md:inline text-xs font-semibold text-slate-300 font-mono bg-slate-900/90 px-2.5 py-1 rounded-lg border border-slate-800 shadow-inner">
          {getPageTitle()}
        </span>
      </div>

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-14 right-6 bg-slate-900/95 border border-blue-500/50 text-blue-300 px-4 py-2 rounded-xl shadow-2xl z-50 text-xs font-bold flex items-center gap-2 backdrop-blur-xl animate-fade-slide-up">
          <span>{toastMsg}</span>
        </div>
      )}
    </header>
  );
}
