import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Layers, Plus, Search, Sparkles, ArrowRight, Cpu,
  Trash2, Zap, Clock, ShieldCheck, HardDrive, Play, Eye,
  Upload, Watch, Activity, Gauge, X, ChevronRight, LayoutGrid, List
} from 'lucide-react';
import { useProjectStore } from '../../store/useProjectStore.js';
import { useDeviceStore } from '../../store/useDeviceStore.js';
import { useWidgetStore } from '../../store/useWidgetStore.js';
import { useFlowStore } from '../../store/useFlowStore.js';
import { SMARTWATCH_TEMPLATES } from '../../data/smartwatchTemplates.js';
import WatchThumbnailPreview from '../../components/WatchThumbnailPreview.jsx';

// ── TARGET HARDWARE ─────────────────────────────────────────────────────────
const HARDWARE_TARGETS = [
  {
    id: 'esp32s3-devkit',
    name: 'ESP32-S3 + CO5300 AMOLED',
    chip: 'ESP32-S3',
    display_controller: 'CO5300',
    interface: 'QSPI',
    width: 410,
    height: 502,
    shape: 'rounded_rect',
    cornerRadius: 120,
    description: '2.06" High-Density AMOLED (410×502)',
    badge: 'Flagship',
    accent: '#00F2FE',
  },
  {
    id: 'round-watch-240',
    name: 'ESP32-S3 + GC9A01',
    chip: 'ESP32-S3',
    display_controller: 'GC9A01',
    interface: 'SPI',
    width: 240,
    height: 240,
    shape: 'circle',
    cornerRadius: 120,
    description: '1.28" Round Circular Display',
    badge: 'Round',
    accent: '#8B5CF6',
  },
  {
    id: 'square-watch-240',
    name: 'ESP32 + ST7789',
    chip: 'ESP32',
    display_controller: 'ST7789',
    interface: 'SPI',
    width: 240,
    height: 280,
    shape: 'rounded_rect',
    cornerRadius: 24,
    description: '1.69" Standard Square Display',
    badge: 'Classic',
    accent: '#10B981',
  }
];

// ── VOLTA V1 DESIGN TOKENS ──────────────────────────────────────────────────
const ACCENTS = [
  { name: 'CYAN',    c: '#00F2FE' },
  { name: 'CORAL',   c: '#FF5964' },
  { name: 'EMERALD', c: '#34D399' },
  { name: 'AMBER',   c: '#FFB13B' },
  { name: 'VIOLET',  c: '#8B5CF6' },
];
const T_ICONS   = [Watch, Activity, Zap, Gauge, Layers, Sparkles];
const T_ACCENTS = ['#00F2FE', '#FF5964', '#34D399', '#FFB13B', '#8B5CF6'];
const pad = (n) => String(n).padStart(2, '0');

export default function LandingPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // Stored projects
  const [projects, setProjects] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('watchforge_projects') || '[]');
    } catch (e) {
      return [];
    }
  });

  // UI Interactive States
  const [accentColor, setAccentColor] = useState('#00F2FE'); // Cyan default
  const [isAodActive, setIsAodActive] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedTargetId, setSelectedTargetId] = useState('esp32s3-devkit');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProjName, setNewProjName] = useState('Volta OS');
  const [projectLayoutMode, setProjectLayoutMode] = useState(() => {
    try {
      return localStorage.getItem('watchforge_project_view_mode') || 'grid';
    } catch (e) {
      return 'grid';
    }
  });

  const setViewModeAndSave = (mode) => {
    setProjectLayoutMode(mode);
    try {
      localStorage.setItem('watchforge_project_view_mode', mode);
    } catch (e) {}
  };

  const getProjectStats = (p) => {
    const screens = p.screens || [];
    const screenCount = screens.length || 1;
    let widgetCount = 0;
    if (p.widgets) {
      if (Array.isArray(p.widgets)) {
        widgetCount = p.widgets.length;
      } else if (typeof p.widgets === 'object' && p.widgets !== null) {
        const vals = Object.values(p.widgets);
        if (vals.length > 0 && Array.isArray(vals[0])) {
          widgetCount = vals.reduce((acc, list) => acc + (Array.isArray(list) ? list.length : 0), 0);
        } else {
          widgetCount = vals.length;
        }
      }
    } else if (p.initialWidgets) {
      widgetCount = p.initialWidgets.length;
    }
    return { screenCount, widgetCount };
  };

  const getTemplateStats = (tpl) => {
    const screens = tpl.screens || [];
    const screenCount = screens.length || (tpl.initialWidgets ? 1 : 1);
    let widgetCount = 0;
    if (tpl.widgets) {
      widgetCount = Object.keys(tpl.widgets).length;
    } else if (tpl.initialWidgets) {
      widgetCount = tpl.initialWidgets.length;
    }
    return { screenCount, widgetCount };
  };

  // Realtime clock ticker
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // ── VOLTA: inject font & keyframes (tanpa library CSS eksternal) ──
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
        @keyframes voltaBlink{0%,54%{opacity:1}55%,100%{opacity:.18}}
        .volta-colon{animation:voltaBlink 1s steps(1) infinite}
        ::selection{background:#00F2FE;color:#000}
        *::-webkit-scrollbar{width:10px;height:10px}
        *::-webkit-scrollbar-thumb{background:#1C1C20;border:3px solid #000;border-radius:8px}
        *::-webkit-scrollbar-track{background:#000}
      `;
      document.head.appendChild(st);
    }
  }, []);

  // ── VOLTA: jarum analog smooth via rAF (tanpa re-render) ──
  const hRef = useRef(null), mRef = useRef(null), sRef = useRef(null);
  useEffect(() => {
    let raf;
    const tick = () => {
      const n = new Date();
      const s = n.getSeconds() + n.getMilliseconds() / 1000;
      const m = n.getMinutes() + s / 60;
      const h = (n.getHours() % 12) + m / 60;
      if (sRef.current) sRef.current.setAttribute('transform', `rotate(${s * 6} 144 168)`);
      if (mRef.current) mRef.current.setAttribute('transform', `rotate(${m * 6} 144 168)`);
      if (hRef.current) hRef.current.setAttribute('transform', `rotate(${h * 30} 144 168)`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // ── VOLTA: crown interaktif ──
  const crownRef = useRef(null);
  const crownRot = useRef(0);
  const wheelLock = useRef(0);
  const onCrownWheel = (e) => {
    const now = Date.now();
    if (now - wheelLock.current < 180) return;
    wheelLock.current = now;
    crownRot.current += e.deltaY * 0.4;
    if (crownRef.current) crownRef.current.style.transform = `rotateX(${crownRot.current}deg)`;
    const i = ACCENTS.findIndex((a) => a.c === accentColor);
    const next = ACCENTS[(i + (e.deltaY > 0 ? 1 : -1) + ACCENTS.length) % ACCENTS.length];
    setAccentColor(next.c);
  };
  const onCrownClick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const onSideButton = () => document.getElementById('templates')?.scrollIntoView({ behavior: 'smooth' });

  // ── VOLTA: Esc untuk menutup modal ──
  useEffect(() => {
    if (!isModalOpen) return;
    const onKey = (e) => { if (e.key === 'Escape') setIsModalOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isModalOpen]);

  // ── VOLTA: derived data ──
  const selectedTarget = HARDWARE_TARGETS.find((t) => t.id === selectedTargetId) || HARDWARE_TARGETS[0];
  const templates = SMARTWATCH_TEMPLATES || [];
  const tz = useMemo(() => {
    try {
      const off = -new Date().getTimezoneOffset() / 60;
      return {
        city: (Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Jakarta').split('/').pop().replace(/_/g, ' ').toUpperCase(),
        offStr: `GMT${off >= 0 ? '+' : ''}${Number.isInteger(off) ? off : off.toFixed(1)}`,
      };
    } catch (e) { return { city: 'JAKARTA', offStr: 'GMT+7' }; }
  }, []);
  const dateShort = `${currentTime.toLocaleDateString('id-ID', { weekday: 'short' }).toUpperCase()} ${currentTime.getDate()} ${currentTime.toLocaleDateString('id-ID', { month: 'short' }).toUpperCase()}`;

  // HANDLER: Buka project yang sudah ada
  const handleOpenProject = (proj) => {
    useProjectStore.getState().loadProjectData(proj);
    const targetDevice = proj.device || (proj.targetId ? HARDWARE_TARGETS.find((t) => t.id === proj.targetId) : null) || HARDWARE_TARGETS[0];
    useDeviceStore.getState().selectDevice(targetDevice);
    try {
      localStorage.setItem('watchforge_active_device', JSON.stringify(targetDevice));
    } catch(e) {}
    navigate('/editor');
  };

  // HANDLER: Buat project baru kosong
  const handleCreateProject = () => {
    if (!newProjName.trim()) return;
    setIsModalOpen(false);
    const targetDevice = HARDWARE_TARGETS.find((t) => t.id === selectedTargetId) || HARDWARE_TARGETS[0];
    const initialScreen = {
      id: `screen-${Date.now()}`,
      name: 'Main Screen',
      isRoot: true,
      type: 'normal',
      bgColor: '#000000',
      scroll: { direction: 'none', snapToPage: false, pageIndicator: 'none' },
      pages: [{ id: 'page-1', name: 'Main Page', widgetIds: [] }],
    };

    useProjectStore.getState().initProject(newProjName.trim(), initialScreen);
    useDeviceStore.getState().selectDevice(targetDevice);
    try {
      localStorage.setItem('watchforge_active_device', JSON.stringify(targetDevice));
    } catch(e) {}
    useProjectStore.getState().pushHistory();
    navigate('/editor');
  };

  // HANDLER: Buka dari template (mendukung multi-screen maupun single-screen initialWidgets)
  const handleCreateFromTemplate = (tpl) => {
    const targetDevice = tpl.device || HARDWARE_TARGETS.find((t) => t.id === tpl.targetId) || HARDWARE_TARGETS[0];
    if (tpl.screens && tpl.widgets) {
      const projectData = {
        id: `proj-${Date.now()}`,
        name: tpl.name,
        screens: JSON.parse(JSON.stringify(tpl.screens)),
        activeScreenId: tpl.activeScreenId || tpl.screens[0].id,
        activePageId: tpl.activePageId || (tpl.screens[0].pages?.[0]?.id || 'page-1'),
        widgets: JSON.parse(JSON.stringify(tpl.widgets)),
        device: targetDevice,
        edges: JSON.parse(JSON.stringify(tpl.edges || []))
      };
      useProjectStore.getState().loadProjectData(projectData);
      useWidgetStore.getState().setWidgets(projectData.widgets);
      useFlowStore.getState().setEdges(projectData.edges);
      useDeviceStore.getState().selectDevice(targetDevice);
      try {
        localStorage.setItem('watchforge_active_device', JSON.stringify(targetDevice));
      } catch(e) {}
      useProjectStore.getState().pushHistory();
      navigate('/editor');
      return;
    }

    if (tpl.initialWidgets) {
      const screenId = `screen-${Date.now()}`;
      const initialScreen = {
        id: screenId,
        name: tpl.screenName || 'Main Screen',
        isRoot: true,
        type: 'normal',
        bgColor: '#000000',
        scroll: { direction: 'none', snapToPage: false, pageIndicator: 'none' },
        pages: [{ id: 'page-1', name: 'Main Page', widgetIds: (tpl.initialWidgets || []).map(w => w.id) }],
      };

      useProjectStore.getState().initProject(tpl.name, initialScreen);
      useDeviceStore.getState().selectDevice(targetDevice);
      useWidgetStore.getState().setWidgets({
        [screenId]: tpl.initialWidgets || []
      });
      try {
        localStorage.setItem('watchforge_active_device', JSON.stringify(targetDevice));
      } catch(e) {}
      useProjectStore.getState().pushHistory();
      navigate('/editor');
      return;
    }

    alert('Template tidak memiliki data layar yang valid.');
  };

  // HANDLER: Import JSON
  const handleImportJsonFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result;
        const res = useProjectStore.getState().importProjectJson(text);
        if (res.success) navigate('/editor');
        else alert('Import failed: ' + res.error);
      } catch (err) {
        alert('File read error: ' + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // HANDLER: Hapus project
  const handleDeleteProject = (e, projId) => {
    e.stopPropagation();
    const updated = projects.filter((p) => p.id !== projId);
    setProjects(updated);
    localStorage.setItem('watchforge_projects', JSON.stringify(updated));
  };

  // ── VOLTA: sub-render kecil (dipanggil sebagai fungsi, bukan komponen) ──
  const SectionHead = (icon, title, right) => (
    <div className="flex items-center gap-3 mb-5">
      {icon}
      <h2 className="f-disp text-[11px] font-semibold tracking-[0.35em] text-[#C9C9D0]">{title}</h2>
      <div className="flex-1 h-px bg-[#161616]" />
      <span className="f-disp text-[9px] tracking-[0.25em] text-[#4A4A52]">{right}</span>
    </div>
  );

  return (
    <div className="f-body min-h-screen bg-black text-white antialiased overflow-x-hidden">
      {/* ambient light — super halus, khas true-black */}
      <div className="fixed inset-0 pointer-events-none" style={{ background: 'radial-gradient(900px 620px at 68% 8%, #101014 0%, transparent 55%)' }} />

      <input ref={fileInputRef} type="file" accept="application/json,.json" className="hidden" onChange={handleImportJsonFile} />

      {/* ══ TOP BAR ══ */}
      <header className="sticky top-0 z-40 border-b border-[#141414] bg-black/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-7 h-7 rounded-lg border border-[#2A2A2E] bg-[#121215] flex items-center justify-center f-disp font-bold text-[12px]" style={{ color: accentColor }}>W</span>
            <span className="f-disp font-semibold text-[13px] tracking-[0.12em]">WATCHFORGE</span>
            <span className="f-disp text-[8px] tracking-[0.2em] px-1.5 py-0.5 rounded border border-[#26262B] text-[#6E6E76]">v1.2</span>
            <span className="hidden sm:inline f-disp text-[8px] tracking-[0.28em] text-[#3E3E46]">LVGL BUILDER STUDIO</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => fileInputRef.current?.click()} className="f-disp text-[9px] tracking-[0.18em] flex items-center gap-2 px-3.5 py-2 rounded-full border border-[#26262B] hover:border-[#3A3A40] transition-colors cursor-pointer">
              <Upload size={12} /> IMPORT
            </button>
            <button onClick={() => navigate('/editor')} className="f-disp text-[9px] tracking-[0.18em] font-semibold flex items-center gap-2 px-3.5 py-2 rounded-full text-black transition-transform hover:-translate-y-px cursor-pointer" style={{ backgroundColor: accentColor }}>
              <Zap size={12} /> BUKA EDITOR
            </button>
          </div>
        </div>
      </header>

      <main className="relative">
        {/* ══ HERO — VOLTA V1 AMOLED PREVIEW ══ */}
        <section className="max-w-7xl mx-auto px-6 pt-14 pb-24 grid lg:grid-cols-[1fr_auto] gap-16 items-center">
          {/* ---- kolom kiri ---- */}
          <div className="max-w-xl">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="f-disp font-bold text-[42px] leading-none tracking-tight">VOLTA</h1>
              <span className="f-disp font-bold text-[42px] leading-none" style={{ color: accentColor }}>V1</span>
              <span className="f-disp text-[8px] tracking-[0.25em] px-2.5 py-1 rounded-full border" style={{ borderColor: accentColor + '44', color: accentColor }}>AMOLED EDITION</span>
            </div>
            <p className="mt-4 text-[13px] leading-relaxed text-[#87878D] max-w-md">
              Builder antarmuka smartwatch dengan kanvas <span className="text-white">AMOLED true-black 410×502</span> —
              pratinjau hardware realtime di browser, lalu ekspor langsung ke proyek LVGL C.
            </p>

            {/* stats strip */}
            <div className="mt-6 flex items-center flex-wrap gap-x-5 gap-y-2 f-disp text-[9px] tracking-[0.2em] text-[#5B5B62]">
              <span className="flex items-center gap-2"><Cpu size={12} className="text-[#3E3E46]" />{HARDWARE_TARGETS.length} HARDWARE TARGET</span>
              <span className="flex items-center gap-2"><Layers size={12} className="text-[#3E3E46]" />{templates.length} TEMPLATE</span>
              <span className="flex items-center gap-2"><HardDrive size={12} className="text-[#3E3E46]" />{projects.length} PROYEK TERSIMPAN</span>
            </div>

            {/* tabel interaksi hardware */}
            <div className="mt-8">
              <h3 className="f-disp text-[9px] font-semibold tracking-[0.34em] text-[#5B5B62] mb-1">INTERAKSI HARDWARE</h3>
              <div className="divide-y divide-[#1A1A1A] border-y border-[#1A1A1A]">
                {[
                  ['CROWN', 'Klik = kembali ke beranda · gulir di crown = ganti warna aksen'],
                  ['TOMBOL SISI', 'Pintasan aplikasi — melompat ke galeri template'],
                  ['LAYAR', 'Jam analog live realtime · geser untuk ganti watchface'],
                  ['DIAM 15 DTK', 'Always-On Display menyala, sentuh untuk membangunkan'],
                ].map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[92px_1fr] gap-3 py-2.5 items-baseline">
                    <b className="f-disp text-[9px] tracking-[0.18em] text-white">{k}</b>
                    <span className="text-[11px] leading-relaxed text-[#87878D]">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* kontrol interaktif */}
            <div className="mt-7 flex flex-wrap gap-x-10 gap-y-6">
              <div>
                <h3 className="f-disp text-[9px] font-semibold tracking-[0.34em] text-[#5B5B62] mb-2.5">WARNA AKSEN</h3>
                <div className="flex items-center gap-2.5">
                  {ACCENTS.map((a) => {
                    const active = accentColor === a.c;
                    return (
                      <button key={a.name} onClick={() => setAccentColor(a.c)} title={a.name}
                        className="w-6 h-6 rounded-full transition-transform hover:scale-110 cursor-pointer"
                        style={{
                          backgroundColor: a.c,
                          border: active ? '2px solid #F2F2F4' : '2px solid transparent',
                          boxShadow: active ? `0 0 14px ${a.c}66` : 'none',
                        }} />
                    );
                  })}
                </div>
              </div>
              <div>
                <h3 className="f-disp text-[9px] font-semibold tracking-[0.34em] text-[#5B5B62] mb-2.5 flex items-center gap-2">
                  <Eye size={11} className="text-[#5B5B62]" /> ALWAYS-ON DISPLAY
                </h3>
                <button onClick={() => setIsAodActive((v) => !v)}
                  className="w-9 h-5 rounded-full relative transition-colors duration-300 cursor-pointer"
                  style={{ backgroundColor: isAodActive ? accentColor : '#202024' }}>
                  <span className={`absolute top-0.5 w-3.5 h-3.5 rounded-full transition-all duration-300 ${isAodActive ? 'left-[18px] bg-black' : 'left-0.5 bg-[#6E6E76]'}`} />
                </button>
              </div>
              <div>
                <h3 className="f-disp text-[9px] font-semibold tracking-[0.34em] text-[#5B5B62] mb-2.5">WAKTU LOKAL</h3>
                <div className="f-disp text-[15px] tracking-[0.22em] tabular-nums">
                  {pad(currentTime.getHours())}<span className="volta-colon text-[#4A4A52]">:</span>{pad(currentTime.getMinutes())}<span className="volta-colon text-[#4A4A52]">:</span><span style={{ color: accentColor }}>{pad(currentTime.getSeconds())}</span>
                </div>
                <div className="f-disp text-[8px] tracking-[0.28em] text-[#5B5B62] mt-1">{tz.city} · {tz.offStr}</div>
              </div>
            </div>

            {/* CTA */}
            <div className="mt-9 flex flex-wrap gap-3">
              <button onClick={() => setIsModalOpen(true)}
                className="f-disp text-[11px] tracking-[0.2em] font-semibold flex items-center gap-2 px-5 py-3 rounded-full text-black transition-transform hover:-translate-y-0.5 cursor-pointer"
                style={{ backgroundColor: accentColor, boxShadow: `0 8px 28px -6px ${accentColor}55` }}>
                <Plus size={14} strokeWidth={2.5} /> MULAI PROYEK BARU
              </button>
              <button onClick={() => navigate('/editor')}
                className="f-disp text-[11px] tracking-[0.2em] flex items-center gap-2 px-5 py-3 rounded-full border border-[#2A2A2E] text-white hover:border-[#3E3E44] transition-colors cursor-pointer">
                <Zap size={14} style={{ color: accentColor }} /> BUKA DI EDITOR
              </button>
              <button onClick={() => fileInputRef.current?.click()}
                className="f-disp text-[11px] tracking-[0.2em] flex items-center gap-2 px-5 py-3 rounded-full border border-[#2A2A2E] text-[#B9B9C0] hover:border-[#3E3E44] hover:text-white transition-colors cursor-pointer">
                <Upload size={14} /> IMPORT JSON
              </button>
            </div>

            {/* system strip */}
            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-2 text-[10px] text-[#6E6E76]">
              <span className="flex items-center gap-2"><ShieldCheck size={12} style={{ color: accentColor }} /> Local-first · tanpa cloud</span>
              <span className="flex items-center gap-2"><Cpu size={12} className="text-[#3E3E46]" /> Ekspor LVGL C siap flash</span>
            </div>
          </div>

          {/* ---- kolom kanan: hardware watch ---- */}
          <div className="relative flex justify-center lg:justify-end py-16 lg:pr-10">
            {/* tipografi vertikal */}
            <div className="hidden xl:block absolute -right-4 top-1/2 -translate-y-1/2 f-disp text-[9px] tracking-[0.5em] text-[#45454D] select-none" style={{ writingMode: 'vertical-rl' }}>
              AMOLED — TRUE BLACK · 2000 NIT · LTPO 1–120 HZ
            </div>

            {/* glow ambient mengikuti aksen */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-[340px] h-[430px] rounded-full blur-[100px] opacity-[0.07] transition-colors duration-500" style={{ backgroundColor: accentColor }} />
            </div>

            <div className="relative" style={{ width: 308, height: 373 }}>
              {/* strap */}
              <div className="absolute left-1/2 -translate-x-1/2 -top-[60px] w-[148px] h-[80px] rounded-[26px_26px_14px_14px] z-0" style={{ background: 'linear-gradient(180deg,#19191C,#101013)' }} />
              <div className="absolute left-1/2 -translate-x-1/2 -bottom-[60px] w-[148px] h-[80px] rounded-[14px_14px_26px_26px] z-0" style={{ background: 'linear-gradient(0deg,#19191C,#101013)' }}>
                <span className="absolute left-1/2 -translate-x-1/2 top-4 w-[5px] h-[5px] rounded-full bg-black" />
                <span className="absolute left-1/2 -translate-x-1/2 top-9 w-[5px] h-[5px] rounded-full bg-black" />
                <span className="absolute left-1/2 -translate-x-1/2 top-14 w-[5px] h-[5px] rounded-full bg-black" />
              </div>

              {/* body bezel */}
              <div className="relative z-10 w-full h-full rounded-[94px] p-[10px]"
                style={{
                  background: 'linear-gradient(175deg,#2E2E33 0%,#212125 55%,#19191D 100%)',
                  boxShadow: '0 34px 80px -18px rgba(0,0,0,.9), 0 6px 22px rgba(0,0,0,.5), inset 0 1px 1px rgba(255,255,255,.09), inset 0 -3px 6px rgba(0,0,0,.45)',
                }}>
                {/* digital crown — klik: beranda, scroll: ganti aksen */}
                <button ref={crownRef} onClick={onCrownClick} onWheel={onCrownWheel}
                  title="Digital Crown — klik: beranda · gulir: ganti aksen"
                  className="absolute -right-[14px] top-[84px] w-[16px] h-[54px] rounded-[7px] outline-none active:translate-x-[2px] transition-transform duration-150 cursor-pointer"
                  style={{
                    background: 'repeating-linear-gradient(0deg,#3A3A40 0 2px,#232327 2px 4px)',
                    boxShadow: 'inset 0 2px 3px rgba(255,255,255,.14), inset 0 -2px 4px rgba(0,0,0,.5), 2px 3px 8px rgba(0,0,0,.5)',
                  }} />
                {/* side button */}
                <button onClick={onSideButton} title="Tombol Sisi — pintasan ke galeri template"
                  className="absolute -right-[8px] top-[150px] w-[9px] h-[40px] rounded-[4px] active:translate-x-px transition-transform duration-150 cursor-pointer"
                  style={{ background: 'linear-gradient(90deg,#2C2C31,#1D1D21)', boxShadow: '1px 2px 6px rgba(0,0,0,.5)' }} />

                {/* layar AMOLED */}
                <div className="w-full h-full rounded-[84px] bg-black overflow-hidden relative"
                  style={{ boxShadow: '0 0 0 9px #050507, inset 0 0 0 1px #111114' }}>

                  {/* face analog live */}
                  <div className={`absolute inset-0 transition-opacity duration-700 ${isAodActive ? 'opacity-0' : 'opacity-100'}`}>
                    <svg viewBox="0 0 288 353" className="absolute inset-0 w-full h-full">
                      {Array.from({ length: 60 }).map((_, i) => {
                        const major = i % 5 === 0;
                        const a = (i * 6 * Math.PI) / 180;
                        const r1 = major ? 105 : 111;
                        const r2 = 118;
                        return (
                          <line key={i}
                            x1={144 + r1 * Math.sin(a)} y1={168 - r1 * Math.cos(a)}
                            x2={144 + r2 * Math.sin(a)} y2={168 - r2 * Math.cos(a)}
                            stroke={major ? '#3A3A41' : '#232327'} strokeWidth={major ? 2 : 1} />
                        );
                      })}
                      <text x="144" y="120" textAnchor="middle" className="f-disp" fill="#4E4E56" fontSize="10" letterSpacing="5">VOLTA</text>
                      <text x="144" y="226" textAnchor="middle" className="f-disp" fill="#6E6E76" fontSize="8.5" letterSpacing="3">{dateShort}</text>
                      <g ref={hRef} transform={`rotate(${(currentTime.getHours() % 12) * 30} 144 168)`}>
                        <line x1="144" y1="184" x2="144" y2="110" stroke="#E9E9EE" strokeWidth="5" strokeLinecap="round" />
                      </g>
                      <g ref={mRef} transform={`rotate(${currentTime.getMinutes() * 6} 144 168)`}>
                        <line x1="144" y1="188" x2="144" y2="80" stroke="#E9E9EE" strokeWidth="3.4" strokeLinecap="round" />
                      </g>
                      <g ref={sRef}>
                        <line x1="144" y1="192" x2="144" y2="68" stroke={accentColor} strokeWidth="1.6" strokeLinecap="round" />
                        <circle cx="144" cy="168" r="4" fill={accentColor} />
                        <circle cx="144" cy="168" r="1.8" fill="#000" />
                      </g>
                    </svg>
                  </div>

                  {/* AOD — dim digital, piksel minimum */}
                  <div className={`absolute inset-0 flex flex-col items-center justify-center transition-opacity duration-700 ${isAodActive ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                    <div className="absolute inset-6 rounded-[70px] border border-[#141417]" />
                    <div className="f-disp font-light text-[42px] leading-none text-[#585862] tabular-nums">
                      {pad(currentTime.getHours())}<span className="volta-colon">:</span>{pad(currentTime.getMinutes())}
                    </div>
                    <div className="mt-3 f-disp text-[8px] tracking-[0.35em] text-[#3C3C44]">{dateShort}</div>
                  </div>

                  {/* refleksi kaca */}
                  <div className="absolute inset-0 rounded-[84px] pointer-events-none" style={{ background: 'linear-gradient(115deg,rgba(255,255,255,0.055) 0%,transparent 38%)' }} />

                  {/* indikator halaman */}
                  <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full transition-colors duration-500" style={{ backgroundColor: accentColor }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2C2C31]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2C2C31]" />
                  </div>
                </div>
              </div>

              <div className="absolute -bottom-8 w-full text-center f-disp text-[8px] tracking-[0.32em] text-[#3E3E46]">
                410 × 502 · 2.06" · PRATINJAU LANGSUNG
              </div>
            </div>
          </div>
        </section>

        {/* ══ 01 · TARGET HARDWARE ══ */}
        <section id="hardware" className="max-w-7xl mx-auto px-6 pt-6">
          {SectionHead(<Cpu size={13} style={{ color: accentColor }} />, 'TARGET HARDWARE', `01 · ${pad(HARDWARE_TARGETS.length)}`)}
          <div className="grid md:grid-cols-3 gap-3">
            {HARDWARE_TARGETS.map((t) => {
              const selected = t.id === selectedTargetId;
              const radius = t.shape === 'circle' ? '9999px' : `${Math.round(t.cornerRadius / 6)}px`;
              return (
                <button key={t.id} onClick={() => setSelectedTargetId(t.id)}
                  className="group relative text-left p-4 rounded-2xl border bg-[#0D0D0D] transition-all duration-200 hover:bg-[#101013] cursor-pointer"
                  style={{ borderColor: selected ? accentColor + '66' : '#1F1F1F', boxShadow: selected ? `0 0 0 1px ${accentColor}22, 0 10px 30px -12px ${accentColor}22` : 'none' }}>
                  <div className="flex items-start justify-between">
                    <span className="relative block w-11 h-11 border shrink-0" style={{ borderRadius: radius, borderColor: selected ? accentColor : '#26262B', background: '#0A0A0C' }}>
                      <span className="absolute inset-[3px] border" style={{ borderRadius: radius, borderColor: '#1C1C20' }} />
                    </span>
                    {selected && <span className="w-1.5 h-1.5 rounded-full mt-1" style={{ backgroundColor: accentColor }} />}
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <div className="text-[13px] font-semibold">{t.name}</div>
                    <span className="f-disp text-[8px] tracking-[0.18em] px-1.5 py-0.5 rounded border border-[#26262B] text-[#87878D]">{String(t?.badge || 'DEVICE').toUpperCase()}</span>
                  </div>
                  <div className="mt-1 text-[11px] text-[#87878D]">{t.description}</div>
                  <div className="mt-3 pt-3 border-t border-[#1A1A1A] flex flex-wrap gap-x-3 gap-y-1 f-disp text-[9px] tracking-[0.14em] text-[#5B5B62]">
                    <span>{t.chip}</span><span>·</span>
                    <span>{t.display_controller}</span><span>·</span>
                    <span>{t.interface}</span><span>·</span>
                    <span>{t.width}×{t.height}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* ══ 02 · TEMPLATE GALERI ══ */}
        <section id="templates" className="max-w-7xl mx-auto px-6 pt-14">
          {SectionHead(<Sparkles size={13} style={{ color: accentColor }} />, 'TEMPLATE GALERI', `02 · ${pad(templates.length)}`)}
          {templates.length === 0 ? (
            <div className="border border-dashed border-[#222226] rounded-2xl p-10 text-center text-[12px] text-[#87878D]">
              Template galeri kosong — tambahkan data di <span className="f-disp text-[#B9B9C0]">smartwatchTemplates.js</span>.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {templates.map((tpl, i) => {
                const Ico = T_ICONS[i % T_ICONS.length];
                const tAcc = tpl.accent || T_ACCENTS[i % T_ACCENTS.length];
                const stats = getTemplateStats(tpl);
                const devTarget = HARDWARE_TARGETS.find((x) => x.id === tpl.targetId) || HARDWARE_TARGETS[0];
                return (
                  <div key={tpl.id || i}
                    onClick={() => handleCreateFromTemplate(tpl)}
                    className="group relative flex flex-col justify-between p-4 rounded-2xl border border-[#1F1F24] bg-[#0B0B0E] hover:bg-[#111116] hover:border-[#2F2F38] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(0,0,0,0.8)] cursor-pointer overflow-hidden">
                    
                    {/* Top Metadata Header */}
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-1.5">
                          <span className="w-6 h-6 rounded-lg border border-[#232328] bg-[#141418] flex items-center justify-center shrink-0">
                            <Ico size={13} style={{ color: tAcc }} />
                          </span>
                          <span className="f-disp text-[8px] tracking-[0.18em] px-2 py-0.5 rounded-full border border-[#232328] text-[#A1A1AA] bg-[#121215]">
                            {tpl.badge || 'SMARTWATCH'}
                          </span>
                        </div>
                        <span className="f-disp text-[8px] tracking-[0.2em] px-2 py-0.5 rounded-full font-mono text-[#71717A] bg-[#16161B]">
                          {stats.screenCount} LAYAR
                        </span>
                      </div>

                      {/* Visual Watch Mockup Preview */}
                      <div className="py-3 flex justify-center items-center my-1">
                        <WatchThumbnailPreview
                          template={tpl}
                          device={devTarget}
                          width={130}
                          height={160}
                          accent={tAcc}
                        />
                      </div>

                      {/* Info & Typography */}
                      <div className="mt-2">
                        <h3 className="text-[13px] font-semibold text-white group-hover:text-white transition-colors truncate">
                          {tpl.name}
                        </h3>
                        <p className="mt-1 text-[11px] text-[#87878D] leading-relaxed line-clamp-2 min-h-[32px]">
                          {tpl.description || tpl.desc || 'Template smartwatch siap pakai untuk LVGL.'}
                        </p>
                      </div>
                    </div>

                    {/* Bottom Action Footer */}
                    <div className="mt-4 pt-3 border-t border-[#18181D] flex items-center justify-between">
                      <span className="f-disp text-[8px] tracking-[0.16em] text-[#63636E]">
                        {(devTarget.chip || 'ESP32-S3')} · {devTarget.width}×{devTarget.height}
                      </span>
                      <span className="f-disp text-[9px] tracking-[0.18em] font-semibold flex items-center gap-1 px-2.5 py-1 rounded-full transition-all group-hover:px-3"
                        style={{ color: tAcc, backgroundColor: `${tAcc}15` }}>
                        PAKAI <ArrowRight size={11} className="group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* ══ 03 · PROYEK TERBARU ══ */}
        <section className="max-w-7xl mx-auto px-6 pt-14">
          <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <Search size={13} className="text-[#5B5B62]" />
              <h2 className="f-disp text-[11px] font-semibold tracking-[0.35em] text-[#C9C9D0]">PROYEK TERBARU</h2>
              <span className="f-disp text-[9px] tracking-[0.25em] text-[#4A4A52]">03 · {pad(projects.length)}</span>
            </div>
            
            {/* View Mode Switcher (Grid vs List) */}
            {projects.length > 0 && (
              <div className="flex items-center gap-1 p-1 bg-[#121215] border border-[#232328] rounded-lg">
                <button
                  onClick={() => setViewModeAndSave('grid')}
                  title="Tampilan Grid dengan Pratinjau Visual"
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md f-disp text-[9px] tracking-[0.16em] transition-colors cursor-pointer ${
                    projectLayoutMode === 'grid'
                      ? 'bg-[#23232A] text-white font-medium'
                      : 'text-[#6E6E76] hover:text-[#B9B9C0]'
                  }`}
                >
                  <LayoutGrid size={11} /> GRID PREVIEW
                </button>
                <button
                  onClick={() => setViewModeAndSave('list')}
                  title="Tampilan Daftar Ringkas"
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md f-disp text-[9px] tracking-[0.16em] transition-colors cursor-pointer ${
                    projectLayoutMode === 'list'
                      ? 'bg-[#23232A] text-white font-medium'
                      : 'text-[#6E6E76] hover:text-[#B9B9C0]'
                  }`}
                >
                  <List size={11} /> LIST
                </button>
              </div>
            )}
          </div>

          {projects.length === 0 ? (
            <div className="border border-dashed border-[#222226] rounded-2xl p-10 flex flex-col items-center text-center gap-3">
              <Clock size={20} className="text-[#3E3E46]" />
              <div className="text-[12px] text-[#87878D]">Belum ada proyek tersimpan di perangkat ini.</div>
              <button onClick={() => setIsModalOpen(true)}
                className="f-disp text-[10px] tracking-[0.2em] mt-1 px-4 py-2 rounded-full border border-[#2A2A2E] hover:border-[#3E3E44] flex items-center gap-2 transition-colors cursor-pointer">
                <Plus size={12} style={{ color: accentColor }} /> BUAT PROYEK PERTAMA
              </button>
            </div>
          ) : projectLayoutMode === 'grid' ? (
            /* ── GRID MODE WITH VISUAL PREVIEW CARDS ── */
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {/* + Create New Project Tile */}
              <button
                onClick={() => setIsModalOpen(true)}
                className="group flex flex-col items-center justify-center p-6 rounded-2xl border border-dashed border-[#26262D] hover:border-[#3E3E4A] bg-[#09090C] hover:bg-[#0E0E12] transition-all duration-200 cursor-pointer min-h-[280px]"
              >
                <div
                  className="w-12 h-12 rounded-2xl border border-[#282830] flex items-center justify-center transition-transform group-hover:scale-110 mb-3"
                  style={{ backgroundColor: `${accentColor}10` }}
                >
                  <Plus size={20} style={{ color: accentColor }} />
                </div>
                <div className="text-[13px] font-semibold text-[#D4D4D8] group-hover:text-white transition-colors">
                  Buat Proyek Baru
                </div>
                <div className="text-[11px] text-[#71717A] mt-1 text-center max-w-[160px]">
                  Mulai dari kanvas kosong dan tambahkan widget modular
                </div>
              </button>

              {/* Saved Projects Cards */}
              {projects.map((p) => {
                const t = p.device || (p.targetId ? HARDWARE_TARGETS.find((x) => x.id === p.targetId) : null) || HARDWARE_TARGETS[0];
                const stats = getProjectStats(p);
                const ts = p.savedAt || p.updatedAt || p.lastUpdated || p.createdAt;
                const d = ts ? new Date(ts) : null;
                const dateStr = d && !isNaN(d) ? d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase() : 'TERSIMPAN';

                return (
                  <div
                    key={p.id}
                    onClick={() => handleOpenProject(p)}
                    className="group relative flex flex-col justify-between p-4 rounded-2xl border border-[#1F1F24] bg-[#0B0B0E] hover:bg-[#111116] hover:border-[#2F2F38] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(0,0,0,0.8)] cursor-pointer overflow-hidden"
                  >
                    <div>
                      {/* Card Header with Badges & Delete */}
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="f-disp text-[8px] tracking-[0.18em] px-2 py-0.5 rounded-full border border-[#26262E] text-[#90909A] bg-[#121216]">
                          {dateStr}
                        </span>
                        <div className="flex items-center gap-1">
                          <span className="f-disp text-[8px] tracking-[0.16em] px-1.5 py-0.5 rounded font-mono text-[#6E6E78] bg-[#16161B]">
                            {stats.screenCount}L · {stats.widgetCount}W
                          </span>
                          <button
                            onClick={(e) => handleDeleteProject(e, p.id)}
                            title="Hapus proyek"
                            className="p-1.5 rounded-md text-[#52525B] hover:text-[#FF5964] hover:bg-[#1F1215] transition-colors cursor-pointer"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>

                      {/* Visual Watch Screen Preview Thumbnail */}
                      <div className="py-2 flex justify-center items-center my-1">
                        <WatchThumbnailPreview
                          project={p}
                          device={t}
                          width={125}
                          height={155}
                          accent={accentColor}
                        />
                      </div>

                      {/* Project Title & Target Device */}
                      <div className="mt-2">
                        <h3 className="text-[13px] font-semibold text-white group-hover:text-white transition-colors truncate">
                          {p.name || 'Untitled Project'}
                        </h3>
                        <p className="mt-0.5 text-[11px] text-[#71717A] truncate">
                          {String(t?.name || p?.device?.name || 'ESP32-S3 AMOLED').toUpperCase()}
                        </p>
                      </div>
                    </div>

                    {/* Footer Action */}
                    <div className="mt-4 pt-3 border-t border-[#18181D] flex items-center justify-between">
                      <span className="f-disp text-[8px] tracking-[0.14em] text-[#52525B]">
                        {t?.width || 410}×{t?.height || 502}
                      </span>
                      <span
                        className="f-disp text-[9px] tracking-[0.18em] font-semibold flex items-center gap-1.5 px-3 py-1 rounded-full transition-all text-black group-hover:scale-[1.03]"
                        style={{ backgroundColor: accentColor }}
                      >
                        <Play size={10} fill="#000000" /> BUKA
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* ── COMPACT LIST MODE WITH MINI THUMBNAIL ── */
            <div className="border border-[#1F1F24] rounded-2xl divide-y divide-[#151518] overflow-hidden bg-[#0B0B0E]">
              {projects.map((p) => {
                const t = p.device || (p.targetId ? HARDWARE_TARGETS.find((x) => x.id === p.targetId) : null) || HARDWARE_TARGETS[0];
                const stats = getProjectStats(p);
                const ts = p.savedAt || p.updatedAt || p.lastUpdated || p.createdAt;
                const d = ts ? new Date(ts) : null;
                const dateStr = d && !isNaN(d) ? d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase() : '—';
                return (
                  <div key={p.id} onClick={() => handleOpenProject(p)}
                    className="group flex items-center gap-3.5 px-4 py-3 hover:bg-[#111116] cursor-pointer transition-colors">
                    
                    {/* Mini Watch Bezel Thumbnail */}
                    <div className="shrink-0 flex items-center justify-center">
                      <WatchThumbnailPreview
                        project={p}
                        device={t}
                        width={46}
                        height={56}
                        accent={accentColor}
                      />
                    </div>

                    {/* Project Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <div className="text-[13px] font-semibold text-white truncate">{p.name || 'Untitled Project'}</div>
                        <span className="f-disp text-[8px] tracking-[0.16em] px-1.5 py-0.5 rounded border border-[#232328] text-[#71717A] bg-[#141418]">
                          {stats.screenCount} LAYAR
                        </span>
                      </div>
                      <div className="f-disp text-[9px] tracking-[0.14em] text-[#6E6E76] mt-0.5 flex items-center gap-2">
                        <span>{String(t?.name || p?.device?.name || 'ESP32-S3').toUpperCase()}</span>
                        <span>·</span>
                        <span>{dateStr}</span>
                        <span>·</span>
                        <span>{stats.widgetCount} WIDGETS</span>
                      </div>
                    </div>

                    <button
                      onClick={(e) => { e.stopPropagation(); handleOpenProject(p); }}
                      className="f-disp text-[9px] tracking-[0.2em] font-medium px-3 py-1.5 rounded-full border border-[#2A2A32] text-white hover:border-[#3E3E4A] group-hover:bg-[#18181E] transition-colors hidden sm:flex items-center gap-1.5"
                    >
                      <Play size={10} style={{ color: accentColor }} /> BUKA
                    </button>
                    <button onClick={(e) => handleDeleteProject(e, p.id)} title="Hapus proyek"
                      className="p-2 rounded-lg text-[#5A5A62] hover:text-[#FF5964] hover:bg-[#1A1114] transition-colors cursor-pointer">
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* ══ FOOTER ══ */}
      <footer className="relative border-t border-[#141414] mt-16">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-6 h-6 rounded-md border border-[#26262B] flex items-center justify-center f-disp text-[10px] font-bold" style={{ color: accentColor }}>W</span>
            <span className="f-disp text-[9px] tracking-[0.3em] text-[#5B5B62]">VOLTA V1 · WATCHFORGE STUDIO</span>
          </div>
          <span className="f-disp text-[9px] tracking-[0.25em] text-[#3E3E46]">LVGL 9 · LOCAL-FIRST · ESP32 READY</span>
        </div>
      </footer>

      {/* ══ MODAL — PROYEK BARU ══ */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div className="relative w-full max-w-md rounded-2xl border border-[#26262B] bg-[#0C0C0E] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="f-disp text-[12px] font-semibold tracking-[0.3em] text-white">PROYEK BARU</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1.5 rounded-lg text-[#5A5A62] hover:text-white hover:bg-[#16161A] transition-colors cursor-pointer">
                <X size={15} />
              </button>
            </div>

            <label className="block mt-6 f-disp text-[9px] tracking-[0.28em] text-[#5B5B62]">NAMA PROYEK</label>
            <input autoFocus value={newProjName} onChange={(e) => setNewProjName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleCreateProject(); }}
              className="mt-2 w-full bg-[#101013] border rounded-xl px-4 py-3 text-[13px] text-white outline-none transition-colors"
              style={{ borderColor: '#26262B' }}
              onFocus={(e) => (e.target.style.borderColor = accentColor)}
              onBlur={(e) => (e.target.style.borderColor = '#26262B')}
              placeholder="Volta OS" />

            <label className="block mt-5 f-disp text-[9px] tracking-[0.28em] text-[#5B5B62]">TARGET HARDWARE</label>
            <div className="mt-2 flex items-center gap-3 rounded-xl border border-[#26262B] bg-[#101013] px-4 py-3">
              <Cpu size={15} style={{ color: accentColor }} />
              <div className="flex-1 min-w-0">
                <div className="text-[12px] font-medium truncate">{selectedTarget.name}</div>
                <div className="f-disp text-[9px] tracking-[0.14em] text-[#5B5B62] mt-0.5">{selectedTarget.width}×{selectedTarget.height} · {selectedTarget.interface}</div>
              </div>
              <span className="f-disp text-[8px] tracking-[0.18em] text-[#5B5B62] hidden sm:block">UBAH DI SEKSI 01</span>
            </div>

            <div className="mt-7 flex gap-3">
              <button onClick={() => setIsModalOpen(false)}
                className="flex-1 f-disp text-[10px] tracking-[0.22em] py-3 rounded-full border border-[#2A2A2E] text-[#B9B9C0] hover:border-[#3E3E44] hover:text-white transition-colors cursor-pointer">
                BATAL
              </button>
              <button onClick={handleCreateProject}
                className="flex-1 f-disp text-[10px] tracking-[0.22em] font-semibold py-3 rounded-full text-black flex items-center justify-center gap-2 transition-transform hover:-translate-y-0.5 cursor-pointer"
                style={{ backgroundColor: accentColor }}>
                <Plus size={13} strokeWidth={2.5} /> BUAT PROYEK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
