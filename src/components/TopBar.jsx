import React, { useState, useRef, useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import {
  Undo2, Redo2, Save, Upload, Cpu,
  Layers, Sparkles, Check, Edit2, Zap, ArrowUpRight, FileCode, Eye
} from 'lucide-react';
import { useDeviceStore } from '../store/useDeviceStore.js';
import { useProjectStore } from '../store/useProjectStore.js';

/* ── VOLTA V1 chrome: font + keyframes (idempoten, aman dipasang di mana saja) ── */
function useVoltaChrome() {
  useEffect(() => {
    if (!document.getElementById('volta-fonts')) {
      const l = document.createElement('link');
      l.id = 'volta-fonts';
      l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@300;400;500;600;700&family=Inter:wght@400;500;600&display=swap';
      document.head.appendChild(l);
    }
    if (!document.getElementById('volta-styles')) {
      const st = document.createElement('style');
      st.id = 'volta-styles';
      st.innerHTML = `
        .f-disp{font-family:'Chakra Petch',ui-monospace,SFMono-Regular,monospace}
        .f-body{font-family:'Inter',system-ui,-apple-system,sans-serif}
        @keyframes voltaPulse{0%,100%{opacity:1}50%{opacity:.2}}
        .volta-pulse{animation:voltaPulse 1.8s ease-in-out infinite}
        @keyframes voltaToast{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        .volta-toast{animation:voltaToast .25s cubic-bezier(.25,1,.4,1)}
        ::selection{background:#00F2FE;color:#000}
      `;
      document.head.appendChild(st);
    }
  }, []);
}

function ProjectNameEditor() {
  const { projectName, setProjectName } = useProjectStore();
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(projectName || 'VoltaProject');
  const inputRef = useRef(null);

  useEffect(() => {
    setTempName(projectName || 'VoltaProject');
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
      setTempName(projectName || 'VoltaProject');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleCommit();
    else if (e.key === 'Escape') {
      setTempName(projectName || 'VoltaProject');
      setIsEditing(false);
    }
  };

  if (isEditing) {
    return (
      <input
        ref={inputRef}
        type="text"
        value={tempName}
        onChange={(e) => setTempName(e.target.value)}
        onBlur={handleCommit}
        onKeyDown={handleKeyDown}
        className="px-2.5 py-1 text-xs font-semibold text-white bg-[#101013] border border-[#00F2FE] rounded-lg outline-none w-44"
        maxLength={50}
      />
    );
  }

  return (
    <button
      onClick={() => setIsEditing(true)}
      className="group flex items-center gap-2 px-2.5 py-1 rounded-lg border border-transparent hover:border-[#26262B] hover:bg-[#101013] transition-colors cursor-pointer"
      title="Klik untuk ganti nama proyek"
    >
      <span className="f-disp text-xs font-semibold tracking-wide text-[#E5E5EA] group-hover:text-white max-w-[160px] truncate">
        {projectName || 'VoltaProject'}
      </span>
      <Edit2 size={11} className="text-[#5B5B62] group-hover:text-[#00F2FE] transition-colors" />
    </button>
  );
}

export default function TopBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const path = location.pathname;
  const { selectedDevice } = useDeviceStore();
  const {
    history, historyIndex, undo, redo, exportProjectJson, importProjectJson,
    isLivePreviewOpen, setIsLivePreviewOpen,
  } = useProjectStore();
  const fileInputRef = useRef(null);
  const [toastMsg, setToastMsg] = useState('');

  const canUndo = (historyIndex ?? 0) > 0;
  const canRedo = (history || []).length > 0 && (historyIndex ?? 0) < history.length - 1;

  useVoltaChrome();

  // aksen dinamis — mengikuti target hardware aktif, fallback cyan VOLTA
  const ACC = selectedDevice?.accent || '#00F2FE';

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const handleSaveJson = () => {
    exportProjectJson();
    showToast('Proyek disimpan (.json)');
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
          showToast(`Proyek "${res.projectName}" dimuat`);
          if (path !== '/editor') navigate('/editor');
        } else alert('Import gagal: ' + res.error);
      } catch (err) {
        alert('File read error: ' + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const navItems = [
    { to: '/', label: 'BERANDA', icon: '✦' },
    { to: '/editor', label: 'CANVAS', icon: '❖' },
    { to: '/flow', label: 'DIAGRAM', icon: '↗' },
    { to: '/export', label: 'KODE C', icon: '⚡' },
  ];
  const NAV_ICONS = { '/': Sparkles, '/editor': Layers, '/flow': ArrowUpRight, '/export': FileCode };
  const isActive = (to) => (to === '/' ? path === '/' : path.startsWith(to));

  // data badge hardware
  const devChip = selectedDevice?.chip || 'NO TARGET';
  const devRes  = selectedDevice ? `${selectedDevice.width}×${selectedDevice.height}` : '—';
  const devCtl  = selectedDevice?.display_controller || '';

  return (
    <header className="f-body sticky top-0 z-50 h-14 bg-black/90 backdrop-blur-md border-b border-[#141414]">
      {/* hairline aksen di bawah border — detail khas VOLTA */}
      <div className="absolute bottom-0 inset-x-0 h-px pointer-events-none"
        style={{ background: `linear-gradient(90deg, transparent 5%, ${ACC}26 50%, transparent 95%)` }} />

      <div className="h-full px-3 lg:px-5 flex items-center justify-between gap-3">

        {/* ══ KIRI — brand · versi · nama proyek · target hardware ══ */}
        <div className="flex items-center gap-2.5 shrink-0 min-w-0">
          <Link to="/" title="Volta V1 — beranda"
            className="w-7 h-7 shrink-0 rounded-lg border border-[#2A2A2E] bg-[#121215] flex items-center justify-center f-disp font-bold text-[12px] transition-colors hover:border-[#3E3E44] cursor-pointer"
            style={{ color: ACC }}>W</Link>

          <div className="hidden md:flex items-center gap-2 shrink-0">
            <span className="f-disp font-semibold text-[13px] tracking-[0.12em] text-white">WATCHFORGE</span>
            <span className="f-disp text-[8px] tracking-[0.2em] px-1.5 py-0.5 rounded border border-[#26262B] text-[#6E6E76]">v1.2</span>
            <span className="hidden 2xl:inline-flex items-center gap-1.5 f-disp text-[8px] tracking-[0.22em] px-2 py-0.5 rounded-full border"
              style={{ borderColor: `${ACC}40`, color: ACC }}>
              <span className="w-1 h-1 rounded-full volta-pulse" style={{ background: ACC }} />
              AMOLED
            </span>
          </div>

          <span className="w-px h-5 bg-[#1A1A1A] hidden md:block shrink-0" />
          <ProjectNameEditor />

          {/* hardware target badge (ditempatkan di samping nama proyek agar tidak bentrok) */}
          {selectedDevice && (
            <div className="hidden xl:flex items-center gap-2 h-8 px-3 rounded-full border border-[#1F1F1F] bg-[#0A0A0C] shrink-0"
              title="Target hardware aktif">
              <span className="w-1.5 h-1.5 rounded-full shrink-0 volta-pulse"
                style={{ background: '#34D399' }} />
              <Cpu size={12} style={{ color: ACC }} className="shrink-0" />
              <span className="f-disp text-[9px] tracking-[0.14em] text-[#E5E5EA] whitespace-nowrap">{devChip}</span>
              <span className="text-[#3E3E46]">·</span>
              <span className="f-disp text-[9px] tracking-[0.14em] text-[#8E8E96] whitespace-nowrap">{devRes}{devCtl ? ` ${devCtl}` : ''}</span>
            </div>
          )}
        </div>

        {/* ══ TENGAH — nav pills ══ */}
        <nav className="hidden lg:flex items-center gap-1 p-1 rounded-full border border-[#1F1F1F] bg-[#0A0A0C] shrink-0">
          {navItems.map((item) => {
            const Icon = NAV_ICONS[item.to] || Sparkles;
            const active = isActive(item.to);
            return (
              <Link key={item.to} to={item.to}
                className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-full f-disp text-[9px] tracking-[0.18em] transition-colors cursor-pointer ${
                  active ? '' : 'text-[#6E6E76] hover:text-white hover:bg-[#101013]'
                }`}
                style={active ? { color: ACC, background: `${ACC}14`, boxShadow: `inset 0 0 0 1px ${ACC}30` } : undefined}
                title={item.label}>
                <Icon size={11} strokeWidth={2.2} />
                {item.label}
                {active && <span className="w-1 h-1 rounded-full" style={{ background: ACC }} />}
              </Link>
            );
          })}
        </nav>

        {/* ══ KANAN — undo/redo · save/import · Live Preview · CTA ══ */}
        <div className="flex items-center gap-2 justify-end shrink-0">

          {/* undo / redo */}
          <div className="flex items-center rounded-full border border-[#1F1F1F] divide-x divide-[#1F1F1F] overflow-hidden shrink-0">
            <button onClick={undo} disabled={!canUndo} title="Undo — Ctrl+Z"
              className="h-8 w-8 flex items-center justify-center text-[#B9B9C0] hover:text-white hover:bg-[#101013] transition-colors disabled:text-[#3E3E46] disabled:hover:bg-transparent disabled:cursor-not-allowed cursor-pointer">
              <Undo2 size={13} />
            </button>
            <button onClick={redo} disabled={!canRedo} title="Redo — Ctrl+Y"
              className="h-8 w-8 flex items-center justify-center text-[#B9B9C0] hover:text-white hover:bg-[#101013] transition-colors disabled:text-[#3E3E46] disabled:hover:bg-transparent disabled:cursor-not-allowed cursor-pointer">
              <Redo2 size={13} />
            </button>
          </div>

          {/* save / import json */}
          <button onClick={handleSaveJson} title="Simpan proyek (.json)"
            className="h-8 px-2.5 rounded-full border border-[#1F1F1F] flex items-center gap-1.5 f-disp text-[9px] tracking-[0.16em] text-[#B9B9C0] hover:text-white hover:border-[#3A3A40] transition-colors shrink-0 cursor-pointer">
            <Save size={12} /><span className="hidden 2xl:inline">SIMPAN</span>
          </button>
          <button onClick={() => fileInputRef.current?.click()} title="Import proyek (.json)"
            className="h-8 px-2.5 rounded-full border border-[#1F1F1F] flex items-center gap-1.5 f-disp text-[9px] tracking-[0.16em] text-[#B9B9C0] hover:text-white hover:border-[#3A3A40] transition-colors shrink-0 cursor-pointer">
            <Upload size={12} /><span className="hidden 2xl:inline">IMPORT</span>
          </button>
          <input ref={fileInputRef} type="file" accept="application/json,.json" className="hidden" onChange={handleFileChange} />

          <span className="w-px h-4 bg-[#1A1A1A] hidden sm:block shrink-0" />

          {/* Live Hardware Smartwatch Preview toggle */}
          <button
            onClick={() => setIsLivePreviewOpen(true)}
            title="Buka Simulasi Smartwatch Hardware (Bezel + Crown + AOD)"
            className="h-8 px-3 rounded-full border border-[#1F1F1F] flex items-center gap-1.5 f-disp text-[9.5px] font-bold tracking-[0.16em] transition-all shrink-0 cursor-pointer text-[#E5E5EA] hover:text-white hover:border-[#3A3A40]"
            style={isLivePreviewOpen ? { borderColor: ACC, color: ACC, background: `${ACC}14` } : undefined}
          >
            <Eye size={12} style={{ color: ACC }} />
            <span className="hidden sm:inline">LIVE PREVIEW</span>
          </button>

          {/* CTA utama */}
          <button onClick={() => navigate('/export')} title="Ekspor proyek ke kode C / flash firmware"
            className="h-8 px-3.5 rounded-full f-disp text-[9.5px] font-semibold tracking-[0.16em] text-black flex items-center gap-1.5 transition-transform hover:-translate-y-px active:translate-y-0 shrink-0 cursor-pointer"
            style={{ background: ACC, boxShadow: `0 4px 18px -6px ${ACC}70` }}>
            <Zap size={11} strokeWidth={2.6} />
            <span>EXPORT C</span>
          </button>
        </div>
      </div>

      {/* toast */}
      {toastMsg && (
        <div className="fixed bottom-6 inset-x-0 z-[100] flex justify-center pointer-events-none">
          <div className="volta-toast f-disp text-[9px] tracking-[0.2em] flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#26262B] bg-[#0C0C0E]/95 backdrop-blur shadow-2xl text-[#E5E5EA]">
            <Check size={12} style={{ color: ACC }} />
            {toastMsg}
          </div>
        </div>
      )}
    </header>
  );
}
