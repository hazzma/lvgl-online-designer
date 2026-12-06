import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Layers, Plus, Search, Sparkles, ArrowRight, Boxes, Cpu, 
  Trash2, Activity, ShieldCheck, Zap, HardDrive, Globe, X, Command
} from 'lucide-react';
import { useProjectStore } from '../../store/useProjectStore.js';
import { useDeviceStore } from '../../store/useDeviceStore.js';
import { useWidgetStore } from '../../store/useWidgetStore.js';
import { useFlowStore } from '../../store/useFlowStore.js';
import { SMARTWATCH_TEMPLATES } from '../../data/smartwatchTemplates.js';

// ── HARDWARE TARGET DEFINITIONS ─────────────────────────────────────────────
const HARDWARE_TARGETS = [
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
    color_depth: 16,
    swap_rgb: true,
    description: '240x240 Round Circular Display',
    badge: 'Popular',
    accent: '#8b5cf6',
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
    color_depth: 16,
    swap_rgb: true,
    description: '240x280 Rounded Rectangular Display',
    badge: 'Standard',
    accent: '#06b6d4',
  },
  {
    id: 'esp32s3-devkit',
    name: 'ESP32-S3 + CO5300',
    chip: 'ESP32-S3',
    display_controller: 'CO5300',
    interface: 'QSPI',
    width: 410,
    height: 502,
    shape: 'rounded_rect',
    cornerRadius: 120,
    color_depth: 16,
    swap_rgb: true,
    description: '410x502 High-Density AMOLED Display',
    badge: 'Ultra',
    accent: '#10b981',
  }
];

// ── QUICK START TEMPLATES ───────────────────────────────────────────────────
const TEMPLATES = SMARTWATCH_TEMPLATES;

// ── MINI WATCH FACE PREVIEW MOCKUP ──────────────────────────────────────────
function WatchFacePreviewMockup({ target, size = 180, widgets = [], bgImage = null }) {
  const resW = target?.width || 240;
  const resH = target?.height || 240;
  const rawShape = target?.shape || (target?.display_controller === 'GC9A01' ? 'circle' : 'rounded_rect');
  const isCircle = (rawShape === 'circle' || rawShape === 'round') && (resW === resH);
  const aspect = resW / resH;

  const width = size;
  const height = Math.round(size / aspect);
  const scale = size / resW;

  const bezel = Math.max(8, Math.round(size * 0.04));
  const bodyWidth = width + bezel * 2;
  const bodyHeight = height + bezel * 2;

  const baseCornerRadius = target?.cornerRadius !== undefined
    ? target.cornerRadius
    : (rawShape === 'rounded_rect' ? 28 : (rawShape === 'rect' ? 0 : 20));

  const bezelRadius = isCircle ? '50%' : `${Math.round(baseCornerRadius * scale + bezel)}px`;
  const screenRadius = isCircle ? '50%' : `${Math.round(baseCornerRadius * scale)}px`;

  return (
    <div 
      className="relative inline-flex items-center justify-center p-3 select-none flex-shrink-0"
      style={{ width: bodyWidth + 24, height: bodyHeight + 24 }}
    >
      {/* Glow shadow */}
      <div 
        className="absolute inset-2 rounded-full blur-xl opacity-30 transition-opacity group-hover:opacity-60"
        style={{ background: `radial-gradient(circle, ${target?.accent || '#3b82f6'}, transparent 70%)` }}
      />
      {/* Outer Watch Bezel */}
      <div 
        className="relative bg-slate-900 border-4 border-slate-800 shadow-2xl flex items-center justify-center overflow-hidden transition-transform group-hover:scale-105"
        style={{
          width: bodyWidth,
          height: bodyHeight,
          borderRadius: bezelRadius,
          boxShadow: '0 20px 40px -15px rgba(0,0,0,0.9), inset 0 1px 1px rgba(255,255,255,0.15)'
        }}
      >
        {/* Screen Background */}
        <div 
          className="absolute overflow-hidden bg-black"
          style={{
            left: bezel,
            top: bezel,
            width: width,
            height: height,
            borderRadius: screenRadius,
            backgroundImage: bgImage ? `url(${bgImage})` : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          {/* Scaled Widget Canvas Container */}
          <div 
            className="absolute origin-top-left pointer-events-none"
            style={{ 
              width: resW, 
              height: resH, 
              transform: `scale(${scale})`,
              left: 0,
              top: 0
            }}
          >
            {widgets.map((w) => {
              if (w.visible === false) return null;
              
              return (
                <div 
                  key={w.id} 
                  className="absolute overflow-hidden flex items-center justify-center"
                  style={{ 
                    left: w.x, 
                    top: w.y, 
                    width: w.width, 
                    height: w.height,
                    color: w.props?.color || '#38bdf8'
                  }}
                >
                  {w.type === 'clock' && (
                    <span className="font-mono font-bold tracking-tight text-white select-none whitespace-nowrap" style={{ fontSize: Math.max(9, (w.props?.fontSize || 32) * 0.9), color: w.props?.hourColor || w.props?.color || '#ffffff' }}>
                      {w.props?.text || '10:42'}
                    </span>
                  )}
                  {(w.type === 'clock_hour' || w.type === 'clock_minute' || w.type === 'clock_separator') && (
                    <span className="font-mono font-bold tracking-tight select-none whitespace-nowrap" style={{ fontSize: Math.max(9, (w.props?.fontSize || 36) * 0.9), color: w.props?.color || '#ffffff' }}>
                      {w.props?.text || (w.type === 'clock_hour' ? '10' : (w.type === 'clock_minute' ? '42' : ':'))}
                    </span>
                  )}
                  {w.type === 'date' && (
                    <span className="font-mono text-slate-400 font-semibold select-none whitespace-nowrap" style={{ fontSize: w.props?.fontSize || 12, color: w.props?.color || '#94a3b8' }}>
                      {w.props?.text || 'MON 22'}
                    </span>
                  )}
                  {w.type === 'arc' && (
                    <div 
                      className="w-full h-full rounded-full border-4 border-t-transparent border-r-transparent animate-spin-slow"
                      style={{ borderColor: w.props?.color || '#8b5cf6', borderBottomColor: 'transparent' }}
                    />
                  )}
                  {w.type === 'bar' && (
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full w-3/4 rounded-full" style={{ backgroundColor: w.props?.color || '#10b981' }} />
                    </div>
                  )}
                  {w.type === 'slider' && (
                    <div className="w-full h-3 bg-slate-800 rounded-full flex items-center p-0.5">
                      <div className="h-full w-2/3 rounded-full" style={{ backgroundColor: w.props?.color || '#06b6d4' }} />
                      <div className="w-2.5 h-2.5 bg-white rounded-full -ml-1 shadow" />
                    </div>
                  )}
                  {w.type === 'button' && (
                    <div 
                      className="w-full h-full flex items-center justify-center text-[10px] font-bold select-none border"
                      style={{ 
                        backgroundColor: w.props?.bgColor || '#2563eb', 
                        borderColor: w.props?.borderColor || 'transparent',
                        color: w.props?.labelColor || '#ffffff',
                        borderRadius: `${w.props?.borderRadius ?? 4}px`
                      }}
                    >
                      {w.props?.label || w.props?.text || 'Btn'}
                    </div>
                  )}
                  {w.type === 'rect' && (
                    <div 
                      style={{ 
                        backgroundColor: w.props?.bgColor || w.props?.fill || '#1e293b', 
                        borderRadius: `${w.props?.borderRadius ?? w.props?.radius ?? 4}px`,
                        border: `${w.props?.borderSize ?? w.props?.borderWidth ?? 1}px solid ${w.props?.borderColor || 'transparent'}` 
                      }} 
                      className="w-full h-full" 
                    />
                  )}
                  {w.type === 'switch' && (
                    <div className="w-8 h-4 bg-slate-800 border border-slate-700 rounded-full p-0.5 flex items-center">
                      <div className="w-2.5 h-2.5 bg-cyan-400 rounded-full translate-x-4 transition-transform" />
                    </div>
                  )}
                  {w.type === 'checkbox' && (
                    <div className="w-4 h-4 border border-slate-700 bg-slate-900 rounded flex items-center justify-center text-[9px] text-cyan-400 font-bold">
                      ✓
                    </div>
                  )}
                  {w.type === 'text' && (
                    <span 
                      className="select-none leading-none whitespace-nowrap" 
                      style={{ 
                        fontSize: w.props?.fontSize || 12, 
                        color: w.props?.color || '#ffffff' 
                      }}
                    >
                      {w.props?.text || 'Text'}
                    </span>
                  )}
                  {w.type === 'image' && (
                    w.props?.src ? (
                      <img src={w.props.src} alt={w.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-slate-800/80 border border-slate-700 rounded flex items-center justify-center text-xs">
                        🖼️
                      </div>
                    )
                  )}
                  {w.type === 'notification_bar' && (
                    <div className="w-full h-full bg-slate-900/80 border-b border-slate-800 flex items-center justify-between px-3 text-[10px] text-slate-300 font-mono" style={{ opacity: w.props?.opacity ?? 1 }}>
                      <span>10:42</span>
                      <div className="flex items-center gap-1">
                        <span>📶</span>
                        <span className="text-emerald-400">🔋</span>
                      </div>
                    </div>
                  )}
                  {w.type === 'textarea' && (
                    <div className="w-full h-full bg-slate-900 border border-slate-700 rounded p-1 text-[10px] text-slate-300 font-mono overflow-hidden" style={{ color: w.props?.color || '#ffffff' }}>
                      {w.props?.placeholder || w.props?.text || 'Type here...'}
                    </div>
                  )}
                  {w.type === 'dropdown' && (
                    <div className="w-full h-full bg-slate-900 border border-slate-700 rounded px-2 flex items-center justify-between text-[10px] text-slate-300 font-mono">
                      <span>{w.props?.options ? w.props.options.split('\n')[0] : 'Option 1'}</span>
                      <span>▾</span>
                    </div>
                  )}
                  {w.type === 'spinner' && (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="w-6 h-6 rounded-full border-2 border-cyan-500 border-t-transparent animate-spin" />
                    </div>
                  )}
                  {w.type === 'keyboard' && (
                    <div className="w-full h-full bg-slate-900 border border-slate-800 rounded p-1 flex flex-col justify-around text-[8px] font-mono text-slate-400 text-center select-none">
                      <div>Q W E R T Y U I O P</div>
                      <div>A S D F G H J K L</div>
                      <div>Z X C V B N M ⌫</div>
                    </div>
                  )}
                  {w.type === 'status_wifi' && <span className="text-xs">📶</span>}
                  {w.type === 'status_battery' && <span className="text-xs text-emerald-400">🔋</span>}
                  {w.type === 'status_clock' && <span className="font-mono text-[10px] text-slate-300">10:09</span>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── MAIN LANDING PAGE / DASHBOARD ───────────────────────────────────────────
export default function LandingPage() {
  const navigate = useNavigate();

  // Load stored projects
  const [projects, setProjects] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('watchforge_projects') || '[]');
    } catch (e) {
      return [];
    }
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCmdOpen, setIsCmdOpen] = useState(false);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);
  const [newProjName, setNewProjName] = useState('My Watch Face');
  const [selectedTargetId, setSelectedTargetId] = useState('round-watch-240');
  const [searchQuery, setSearchQuery] = useState('');
  const fileInputRef = React.useRef(null);

  const TUTORIAL_STEPS = [
    {
      step: '1',
      title: 'Desain Visual & Layar Hardware',
      subtitle: 'Memilih Resolusi & Menaruh Elemen',
      icon: '📐',
      color: 'from-cyan-500 to-blue-600',
      description: 'Pilih hardware target (misal GC9A01 240x240 bulat, ST7789 240x280 kotak, atau AMOLED 410x502). Drag & drop widget atau bundle siap pakai langsung dari sidebar kiri ke dalam layar.',
      tips: [
        'Gunakan tab 📦 Bundles untuk menyisipkan layout smartwatch utuh siap pakai dalam 1 klik.',
        'Gunakan tab ✦ Icons untuk memilih dari 40+ icon vektor SVG beresolusi tinggi.',
      ],
    },
    {
      step: '2',
      title: 'Halaman Panjang & Scroll Layar',
      subtitle: 'Membuat Tampilan Menu ala Smartphone',
      icon: '📜',
      color: 'from-indigo-500 to-purple-600',
      description: 'Aktifkan Scroll Mode (Vertical atau Horizontal) di panel Screen Properties sebelah kanan. Tentukan Content Height (misal 900px) untuk meletakkan banyak widget dalam satu layar panjang.',
      tips: [
        'Navigasi canvas: Scroll mouse tanpa Ctrl untuk menggulir isi layar.',
        'Gunakan Ctrl + Scroll Mouse untuk Zoom In/Out canvas secara presisi.',
      ],
    },
    {
      step: '3',
      title: 'Interaktif: Figma-Style Widget States',
      subtitle: 'Tombol Multi-State (Play ⇄ Pause, On ⇄ Off)',
      icon: '❖',
      color: 'from-emerald-500 to-teal-600',
      description: 'Widget Button dan Icon kini memiliki fitur Variants! Anda bisa membuat beberapa state dalam 1 widget (misal State 1 = Play, State 2 = Pause) tanpa perlu menduplikasi screen.',
      tips: [
        'Buka section "❖ Widget States (Variants)" di panel kanan lalu klik "+ Add State".',
        'Coba klik tombol "▶ Test Tap" atau klik tombol langsung di canvas untuk melihat pergantian state.',
      ],
    },
    {
      step: '4',
      title: 'Diagram Alur & Ekspor Kode LVGL C',
      subtitle: 'Menghubungkan Layar & Siap Flash ke ESP32',
      icon: '⚡',
      color: 'from-amber-500 to-rose-600',
      description: 'Hubungkan tombol ke screen tujuan melalui Flow Diagram dengan animasi slide. Jika desain sudah selesai, buka Export Page untuk mengunduh kode C dan header LVGL yang siap di-compile di PlatformIO / Arduino IDE.',
      tips: [
        'LVGL C Codegen otomatis menyusun event callback untuk tombol navigasi & multi-state.',
        'Validasi memori otomatis mencegah penggunaan SRAM yang berlebihan pada mikrokontroler.',
      ],
    },
  ];

  const handleImportJsonFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result;
        const res = useProjectStore.getState().importProjectJson(text);
        if (res.success) {
          navigate('/editor');
        } else {
          alert('Failed to import project: ' + (res.error || 'Invalid file structure'));
        }
      } catch (err) {
        alert('Failed to read JSON file: ' + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Shortcut key Ctrl+K listener for Command Palette
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setIsCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const totalScreens = projects.reduce((s, p) => s + (p.screens?.length || 1), 0);
  const totalWidgets = projects.reduce((s, p) => {
    const screenWidgets = p.widgets ? Object.values(p.widgets).flat().length : 0;
    return s + screenWidgets;
  }, 0);

  // Launch existing project
  const handleOpenProject = (proj) => {
    useProjectStore.getState().loadProjectData(proj);
    const targetDevice = proj.device || HARDWARE_TARGETS.find((t) => t.id === proj.targetId) || HARDWARE_TARGETS[0];
    useDeviceStore.getState().selectDevice(targetDevice);
    try {
      localStorage.setItem('watchforge_active_device', JSON.stringify(targetDevice));
    } catch(e) {}
    navigate('/editor');
  };

  // Create new custom project
  const handleCreateProject = () => {
    if (!newProjName.trim()) return;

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

    setIsModalOpen(false);
    navigate('/editor');
  };

  // Launch quick start template
  const handleCreateFromTemplate = (tpl) => {
    const targetDevice = tpl.device || HARDWARE_TARGETS.find((t) => t.id === tpl.targetId) || HARDWARE_TARGETS[0];

    if (tpl.screens && tpl.widgets) {
      const projId = `proj-${Date.now()}`;
      const projectData = {
        id: projId,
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
    
    // Inject pre-configured template widgets into widget store
    useWidgetStore.getState().setWidgets({
      [screenId]: tpl.initialWidgets || []
    });

    try {
      localStorage.setItem('watchforge_active_device', JSON.stringify(targetDevice));
    } catch(e) {}
    useProjectStore.getState().pushHistory();
    navigate('/editor');
  };

  // Delete project from list
  const handleDeleteProject = (e, projId) => {
    e.stopPropagation();
    const updated = projects.filter((p) => p.id !== projId);
    setProjects(updated);
    try {
      localStorage.setItem('watchforge_projects', JSON.stringify(updated));
    } catch(e) {}
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-black">
      {/* Background Orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-cyan-500/10 blur-[140px]" />
        <div className="absolute top-1/2 -left-40 w-[500px] h-[500px] rounded-full bg-purple-500/10 blur-[130px]" />
      </div>

      {/* HEADER NAVBAR */}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-slate-950/70 border-b border-slate-800/60">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Layers className="w-5 h-5 text-black stroke-[2.5]" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white flex items-center gap-1.5">
                Watch<span className="text-cyan-400">Forge</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-mono font-normal">v1.2</span>
              </h1>
              <p className="text-[10px] text-slate-400 font-mono tracking-wider uppercase">LVGL Wearable UI Designer</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImportJsonFile}
              accept=".json,.watchforge.json"
              className="hidden"
            />

            <button
              onClick={() => setIsCmdOpen(true)}
              className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-slate-200 bg-slate-900/80 hover:bg-slate-800/80 border border-slate-800 transition"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search templates & targets…</span>
              <kbd className="px-1.5 py-0.5 text-[10px] rounded bg-slate-950 border border-slate-800 font-mono text-slate-400">⌘K</kbd>
            </button>

            <button
              onClick={() => { setIsTutorialOpen(true); setTutorialStep(0); }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-blue-300 hover:text-white transition cursor-pointer shadow-sm"
              title="Panduan singkat cara mendesain dan memakai fitur WatchForge"
            >
              <span>🎓</span>
              <span className="hidden sm:inline">Quick Tutorial</span>
              <span className="sm:hidden">Guide</span>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition cursor-pointer shadow-sm"
              title="Open or Import a .watchforge.json project file"
            >
              <span>📂</span>
              <span>Import JSON</span>
            </button>

            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-black transition shadow-lg shadow-cyan-500/20 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              New Project
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-10 space-y-12 z-10">
        
        {/* HERO BANNER SECTION */}
        <section className="relative overflow-hidden rounded-3xl bg-slate-900/40 border border-slate-800/80 p-8 md:p-12 shadow-2xl backdrop-blur-sm">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 mb-5">
                <Sparkles className="w-3.5 h-3.5" />
                Drag. Drop. Forge.
              </div>
              <h2 className="text-3xl md:text-5xl font-extrabold leading-tight tracking-tight mb-4">
                Build LVGL watch faces <br />
                <span className="bg-gradient-to-r from-cyan-300 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
                  without the C boilerplate.
                </span>
              </h2>
              <p className="text-slate-400 text-sm md:text-base leading-relaxed mb-6">
                Compose interactive smart watch UI, simulate swipe page transitions, validate SRAM memory bounds, and export production-ready C/H code for ESP32-S3, GC9A01, and ST7789 targets.
              </p>
              
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-400 to-cyan-500 hover:from-cyan-300 hover:to-cyan-400 text-black transition shadow-lg shadow-cyan-500/25"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  Start New Project
                </button>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-slate-200 hover:text-white transition"
                  title="Import .watchforge.json project file"
                >
                  <span>📂</span>
                  <span>Import Project (.json)</span>
                </button>

                <button
                  onClick={() => { setIsTutorialOpen(true); setTutorialStep(0); }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-300 hover:text-white transition cursor-pointer shadow-sm"
                >
                  <span>🎓</span>
                  <span>Lihat Panduan Singkat (Tutorial)</span>
                </button>

                {projects.length > 0 && (
                  <button
                    onClick={() => handleOpenProject(projects[0])}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 transition"
                  >
                    Open Last Project
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* HERO WATCHFACE PREVIEW */}
            <div className="relative flex justify-center items-center animate-float">
              <div className="group cursor-pointer" onClick={() => handleCreateFromTemplate(TEMPLATES[0])}>
                <WatchFacePreviewMockup 
                  target={HARDWARE_TARGETS[0]} 
                  size={210} 
                  widgets={TEMPLATES[0].initialWidgets}
                />
              </div>

              {/* Floating badges */}
              <div className="absolute top-4 right-4 hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800 text-[11px] text-cyan-300 backdrop-blur-md shadow-lg">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                Live LVGL 9.1 Simulator
              </div>
              <div className="absolute bottom-4 left-4 hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800 text-[11px] text-slate-300 backdrop-blur-md shadow-lg font-mono">
                <Cpu className="w-3.5 h-3.5 text-purple-400" />
                ESP32-S3 · 240×240 (GC9A01)
              </div>
            </div>
          </div>
        </section>

        {/* STATS SECTION */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Projects</p>
              <p className="text-2xl font-bold text-white mt-1">{projects.length}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center">
              <Boxes className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Screens</p>
              <p className="text-2xl font-bold text-white mt-1">{totalScreens}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Widgets Placed</p>
              <p className="text-2xl font-bold text-white mt-1">{totalWidgets}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Hardware Targets</p>
              <p className="text-2xl font-bold text-white mt-1">{HARDWARE_TARGETS.length}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
          </div>
        </section>

        {/* YOUR PROJECTS SECTION */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-white">Your Projects</h3>
              <p className="text-xs text-slate-400">Continue editing your saved watch faces</p>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition"
            >
              <Plus className="w-3.5 h-3.5" /> Create New
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((proj) => {
              const target = proj.device || HARDWARE_TARGETS.find((t) => t.id === proj.targetId) || HARDWARE_TARGETS[0];
              const screenCount = proj.screens?.length || 1;
              const widgetCount = proj.widgets ? Object.values(proj.widgets).flat().length : 0;
              const sampleWidgets = proj.widgets ? (Object.values(proj.widgets)[0] || []) : [];
              const sampleBgImage = proj.screens?.[0]?.bgImage;

              return (
                <div
                  key={proj.id}
                  onClick={() => handleOpenProject(proj)}
                  className="group bg-slate-900/50 hover:bg-slate-900/80 border border-slate-800 hover:border-cyan-500/40 rounded-2xl p-5 transition-all cursor-pointer flex flex-col justify-between shadow-lg hover:shadow-cyan-500/10 relative overflow-hidden"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h4 className="font-bold text-slate-100 group-hover:text-cyan-400 transition text-sm">
                        {proj.name}
                      </h4>
                      <span className="text-[10px] font-mono text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800 inline-block mt-1">
                        {target.name}
                      </span>
                    </div>

                    <button
                      onClick={(e) => handleDeleteProject(e, proj.id)}
                      className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-500/10 transition"
                      title="Delete Project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Visual Mockup preview inside project card */}
                  <div className="flex justify-center my-3 py-2 bg-slate-950/60 rounded-xl border border-slate-850">
                    <WatchFacePreviewMockup target={target} size={130} widgets={sampleWidgets} bgImage={sampleBgImage} />
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 text-[11px] text-slate-400">
                    <span>{screenCount} {screenCount === 1 ? 'Screen' : 'Screens'} · {widgetCount} Widgets</span>
                    <span className="group-hover:translate-x-0.5 transition text-cyan-400 font-semibold flex items-center gap-1">
                      Edit <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              );
            })}

            {projects.length === 0 && (
              <div
                onClick={() => setIsModalOpen(true)}
                className="col-span-full border-2 border-dashed border-slate-800 hover:border-cyan-500/40 bg-slate-900/20 hover:bg-slate-900/40 rounded-2xl p-10 flex flex-col items-center justify-center text-center cursor-pointer transition"
              >
                <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center mb-3">
                  <Plus className="w-6 h-6 stroke-[2.5]" />
                </div>
                <h4 className="font-bold text-slate-200 text-sm">No saved projects yet</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-sm">Create your first custom watch face design or start with a pre-configured template.</p>
              </div>
            )}
          </div>
        </section>

        {/* QUICK START TEMPLATES SECTION */}
        <section>
          <div className="mb-6">
            <h3 className="text-lg font-bold text-white">Quick Start Templates</h3>
            <p className="text-xs text-slate-400">Pre-built layouts to jumpstart your wearable watch face design</p>
          </div>

          <div className="grid sm:grid-cols-3 gap-6">
            {TEMPLATES.map((tpl) => {
              const target = tpl.device || HARDWARE_TARGETS.find((t) => t.id === tpl.targetId) || HARDWARE_TARGETS[0];
              const sampleWidgets = tpl.initialWidgets || (tpl.widgets ? (tpl.widgets['screen-main'] || Object.values(tpl.widgets)[0] || []) : []);
              return (
                <div
                  key={tpl.id}
                  className="bg-slate-900/40 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 flex flex-col justify-between transition group shadow-lg"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded text-white" style={{ backgroundColor: tpl.accent }}>
                        {tpl.badge || target.shape.toUpperCase()}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">{target.width}x{target.height}</span>
                    </div>

                    <h4 className="font-bold text-slate-100 text-sm group-hover:text-cyan-400 transition">{tpl.name}</h4>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">{tpl.description}</p>
                    
                    <div className="flex justify-center my-4 py-3 bg-slate-950/60 rounded-xl border border-slate-850">
                      <WatchFacePreviewMockup target={target} size={130} widgets={sampleWidgets} />
                    </div>
                  </div>

                  <button
                    onClick={() => handleCreateFromTemplate(tpl)}
                    className="w-full py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-cyan-500 hover:text-black text-slate-200 transition flex items-center justify-center gap-1.5 shadow"
                  >
                    <span>Use Template</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

      </main>

      {/* NEW PROJECT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h3 className="text-lg font-bold text-white">Create New Watch Face</h3>
              <p className="text-xs text-slate-400 mt-0.5">Configure your hardware target and project name</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">Project Name</label>
                <input
                  type="text"
                  value={newProjName}
                  onChange={(e) => setNewProjName(e.target.value)}
                  placeholder="e.g. Tactical Watch Face"
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">Hardware Target Device</label>
                <div className="space-y-2 max-h-48 overflow-auto pr-1">
                  {HARDWARE_TARGETS.map((t) => (
                    <div
                      key={t.id}
                      onClick={() => setSelectedTargetId(t.id)}
                      className={`p-3 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                        selectedTargetId === t.id
                          ? 'border-cyan-500 bg-cyan-500/10 text-white'
                          : 'border-slate-800 bg-slate-950 hover:bg-slate-800/60 text-slate-400'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-bold text-slate-200">{t.name}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{t.description}</p>
                      </div>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-400">
                        {t.width}x{t.height}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-3 border-t border-slate-800">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-950 hover:bg-slate-800 text-slate-400 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateProject}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-black transition shadow-lg shadow-cyan-500/20"
              >
                Create & Launch Editor
              </button>
            </div>
          </div>
        </div>
      )}

      {/* COMMAND PALETTE MODAL (Ctrl+K) */}
      {isCmdOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center pt-24 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl relative">
            <div className="p-4 border-b border-slate-800 flex items-center gap-3">
              <Search className="w-4 h-4 text-cyan-400" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search templates, hardware targets, or recent projects..."
                className="w-full bg-transparent text-xs text-slate-100 focus:outline-none"
              />
              <button onClick={() => setIsCmdOpen(false)} className="text-slate-500 hover:text-slate-300">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-72 overflow-auto p-2 space-y-2 text-xs">
              <div className="px-3 py-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Quick Actions</div>
              <div
                onClick={() => { setIsCmdOpen(false); setIsModalOpen(true); }}
                className="px-3 py-2 rounded-lg hover:bg-slate-800 cursor-pointer flex items-center justify-between text-slate-200"
              >
                <span className="flex items-center gap-2"><Plus className="w-3.5 h-3.5 text-cyan-400" /> Create New Custom Project</span>
                <span className="text-[10px] font-mono text-slate-500">Action</span>
              </div>

              <div className="px-3 py-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-2">Quick Templates</div>
              {TEMPLATES.map((t) => (
                <div
                  key={t.id}
                  onClick={() => { setIsCmdOpen(false); handleCreateFromTemplate(t); }}
                  className="px-3 py-2 rounded-lg hover:bg-slate-800 cursor-pointer flex items-center justify-between text-slate-200"
                >
                  <span className="flex items-center gap-2"><Sparkles className="w-3.5 h-3.5 text-purple-400" /> {t.name}</span>
                  <span className="text-[10px] font-mono text-slate-400">{t.targetId}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* QUICK TUTORIAL INTERACTIVE MODAL */}
      {isTutorialOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 select-none animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl relative flex flex-col">
            {/* Header with gradient badge */}
            <div className="p-6 border-b border-slate-800/80 bg-slate-950/60 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${TUTORIAL_STEPS[tutorialStep].color} flex items-center justify-center text-xl shadow-lg shadow-blue-500/20`}>
                  {TUTORIAL_STEPS[tutorialStep].icon}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded-full border border-cyan-800/40">
                      Langkah {tutorialStep + 1} dari {TUTORIAL_STEPS.length}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">Panduan Pengguna</span>
                  </div>
                  <h3 className="text-base font-bold text-white mt-0.5">
                    {TUTORIAL_STEPS[tutorialStep].title}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setIsTutorialOpen(false)}
                className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center text-xs transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Content Body */}
            <div className="p-6 space-y-5">
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  {TUTORIAL_STEPS[tutorialStep].subtitle}
                </h4>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {TUTORIAL_STEPS[tutorialStep].description}
                </p>
              </div>

              {/* Practical Tips Card */}
              <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/90 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-cyan-400">
                  <span>💡</span> Tips & Shortcut Penting:
                </div>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {TUTORIAL_STEPS[tutorialStep].tips.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-2 leading-relaxed">
                      <span className="text-cyan-500 shrink-0 mt-0.5">•</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Progress Dots */}
              <div className="flex items-center justify-center gap-2 pt-2">
                {TUTORIAL_STEPS.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setTutorialStep(idx)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      tutorialStep === idx
                        ? 'w-8 bg-cyan-400 shadow-md shadow-cyan-400/40'
                        : 'w-2 bg-slate-800 hover:bg-slate-700'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Footer Navigation */}
            <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setTutorialStep((s) => Math.max(0, s - 1))}
                disabled={tutorialStep === 0}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed text-slate-300 transition"
              >
                ← Sebelumnya
              </button>

              <div className="flex items-center gap-2">
                {tutorialStep < TUTORIAL_STEPS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setTutorialStep((s) => Math.min(TUTORIAL_STEPS.length - 1, s + 1))}
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-black transition shadow-lg shadow-cyan-500/20 cursor-pointer flex items-center gap-1.5"
                  >
                    <span>Lanjut</span>
                    <span>→</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setIsTutorialOpen(false);
                      setIsModalOpen(true);
                    }}
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-black transition shadow-lg shadow-cyan-500/30 cursor-pointer flex items-center gap-1.5"
                  >
                    <span>🚀</span>
                    <span>Mulai Bikin Proyek</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
