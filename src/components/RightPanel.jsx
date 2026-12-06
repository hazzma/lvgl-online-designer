import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useProjectStore } from '../store/useProjectStore.js';
import { useWidgetStore } from '../store/useWidgetStore.js';
import { useFlowStore } from '../store/useFlowStore.js';
import { useDeviceStore } from '../store/useDeviceStore.js';
import { validateProject } from '../engine/validator.js';
import IconPickerModal from './IconLibrary/IconPickerModal.jsx';
import { isSmartBakeable } from '../engine/codegen/imageConverter.js';

// ── Reusable primitives (VOLTA V1 AMOLED High Contrast) ────────────────────
const inputCls = 'w-full px-2.5 py-1.5 bg-[#0A0A0C] border border-[#1F1F24] focus:border-[#3E3E48] rounded-lg text-xs text-white focus:outline-none transition-colors font-mono';
const selectCls = 'w-full px-2.5 py-1.5 bg-[#0A0A0C] border border-[#1F1F24] focus:border-[#3E3E48] rounded-lg text-xs text-white focus:outline-none transition-colors cursor-pointer';

function PropLabel({ children }) {
  return <label className="block text-[9.5px] text-[#FFFFFF] mb-1 uppercase font-bold tracking-wider font-mono">{children}</label>;
}

function Section({ title, children }) {
  return (
    <section className="space-y-3.5">
      <h3 className="text-[11px] font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">{title}</h3>
      {children}
    </section>
  );
}

function Divider() {
  return <div className="h-px bg-[#18181C]" />;
}

export const FONT_OPTIONS = [
  { id: 'Inter, sans-serif', label: 'Inter (Modern Sans)' },
  { id: 'Space Grotesk, sans-serif', label: 'Space Grotesk (Tech / Cyber)' },
  { id: 'Outfit, sans-serif', label: 'Outfit (Geometric Clean)' },
  { id: 'Plus Jakarta Sans, sans-serif', label: 'Plus Jakarta Sans (Premium UI)' },
  { id: 'Montserrat, sans-serif', label: 'Montserrat (Sporty / Bold)' },
  { id: 'Orbitron, sans-serif', label: 'Orbitron (Digital / Sci-Fi)' },
  { id: 'Roboto, sans-serif', label: 'Roboto (Android / WearOS)' },
  { id: 'Roboto Mono, monospace', label: 'Roboto Mono (Digital / Code)' },
  { id: 'Space Mono, monospace', label: 'Space Mono (Technical Mono)' },
  { id: 'monospace', label: 'System Monospace' },
];

function FontSelector({ value, onChange, onBlur }) {
  return (
    <div>
      <PropLabel>Font Family</PropLabel>
      <select
        value={value || 'Inter, sans-serif'}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        className={selectCls}
      >
        {FONT_OPTIONS.map((f) => (
          <option key={f.id} value={f.id} style={{ fontFamily: f.id }}>
            {f.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function FontStyleSelector({ value, onChange, onBlur, label = 'Font Weight / Style' }) {
  return (
    <div>
      <PropLabel>{label}</PropLabel>
      <select
        value={value || 'normal'}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        className={selectCls}
      >
        <option value="100">Thin (100)</option>
        <option value="200">Extra Light (200)</option>
        <option value="300">Light (300)</option>
        <option value="normal">Regular (400)</option>
        <option value="500">Medium (500)</option>
        <option value="600">Semi Bold (600)</option>
        <option value="bold">Bold (700)</option>
        <option value="800">Extra Bold (800)</option>
        <option value="italic">Italic</option>
        <option value="bold italic">Bold Italic</option>
      </select>
    </div>
  );
}

// ── Clock sub-element accordion ───────────────────────────────────────────────
function ClockElementRow({ label, color, colorKey, fontSize, fontSizeKey, fontStyle, fontStyleKey, onPropChange, onBlur }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-slate-800 rounded overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-3 py-2 bg-slate-950 hover:bg-slate-900 transition text-left"
      >
        <span className="text-xs font-semibold text-slate-300">{label}</span>
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 rounded border border-slate-700" style={{ backgroundColor: color }} />
          <span className="text-slate-400 text-xs">{open ? '▲' : '▼'}</span>
        </div>
      </button>
      {open && (
        <div className="px-3 pb-3 pt-2 bg-slate-900/50 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <PropLabel>Color</PropLabel>
              <input type="color" value={color} onChange={(e) => onPropChange(colorKey, e.target.value)} onBlur={onBlur} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" />
            </div>
            <div>
              <PropLabel>Font Size</PropLabel>
              <input type="number" value={fontSize} onChange={(e) => onPropChange(fontSizeKey, parseInt(e.target.value, 10))} onBlur={onBlur} className={inputCls} />
            </div>
          </div>
          {fontStyleKey && (
            <div>
              <PropLabel>Font Style</PropLabel>
              <select value={fontStyle || 'bold'} onChange={(e) => onPropChange(fontStyleKey, e.target.value)} onBlur={onBlur} className={selectCls}>
                <option value="bold">Bold</option>
                <option value="normal">Normal</option>
                <option value="italic">Italic</option>
                <option value="bold italic">Bold Italic</option>
              </select>
            </div>
          )}
        </div>
      )}
    </div>
  );
}


// ── Hand setting row ───────────────────────────────────────────────────────────
function HandSettingsRow({
  label,
  color, colorKey,
  imageUrl, imageUrlKey,
  width, widthKey,
  height, heightKey,
  pivotX, pivotXKey,
  pivotY, pivotYKey,
  onPropChange, onBlur, pushHistory, widgetId
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-slate-800 rounded overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-3 py-2 bg-slate-950 hover:bg-slate-900 transition text-left"
      >
        <span className="text-[11px] font-semibold text-slate-300">{label}</span>
        <div className="flex items-center gap-2">
          {imageUrl ? (
            <span className="text-[9px] bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded font-bold font-mono">PNG</span>
          ) : (
            <span className="w-3.5 h-3.5 rounded-full border border-slate-700" style={{ backgroundColor: color }} />
          )}
          <span className="text-slate-400 text-xs">{open ? '▲' : '▼'}</span>
        </div>
      </button>
      {open && (
        <div className="px-3 pb-3 pt-2 bg-slate-900/50 space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <PropLabel>Hand Image (PNG)</PropLabel>
              {imageUrl && (
                <button
                  onClick={() => { onPropChange(imageUrlKey, null); pushHistory(); }}
                  className="text-[9px] text-red-400 hover:text-red-300 transition font-bold"
                >
                  ✕ Remove
                </button>
              )}
            </div>

            {imageUrl ? (
              <div className="relative w-full h-14 rounded overflow-hidden border border-slate-700 bg-slate-950 flex items-center justify-center p-1">
                <img src={imageUrl} alt={label} className="h-full object-contain" />
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 hover:opacity-100 transition">
                  <label htmlFor={`hand-img-${imageUrlKey}`} className="cursor-pointer text-[9px] font-bold text-white bg-blue-600 px-2 py-0.5 rounded">
                    Replace
                  </label>
                </div>
              </div>
            ) : (
              <label
                htmlFor={`hand-img-${imageUrlKey}`}
                className="flex items-center justify-center gap-1.5 w-full h-10 border border-dashed border-slate-700 hover:border-blue-500 rounded cursor-pointer transition bg-slate-950/60 text-[10px] text-slate-400 hover:text-blue-400 hover:bg-blue-600/5"
              >
                <span>➕ Upload Custom Hand Image</span>
              </label>
            )}

            <input
              id={`hand-img-${imageUrlKey}`}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = (ev) => {
                  onPropChange(imageUrlKey, ev.target.result);
                  pushHistory();
                };
                reader.readAsDataURL(file);
                e.target.value = '';
              }}
            />
          </div>

          {!imageUrl && (
            <div>
              <PropLabel>Vector Color</PropLabel>
              <input type="color" value={color} onChange={(e) => onPropChange(colorKey, e.target.value)} onBlur={onBlur} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" />
            </div>
          )}

          {imageUrl && (
            <div className="space-y-3 pt-2 border-t border-slate-800">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <PropLabel>Width (px)</PropLabel>
                  <input type="number" min="1" max="150" value={width || 10} onChange={(e) => onPropChange(widthKey, parseInt(e.target.value, 10))} onBlur={onBlur} className={inputCls} />
                </div>
                <div>
                  <PropLabel>Height (px)</PropLabel>
                  <input type="number" min="0" max="300" value={height || 0} placeholder="Auto" onChange={(e) => onPropChange(heightKey, parseInt(e.target.value, 10))} onBlur={onBlur} className={inputCls} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[9px] text-slate-400 mb-0.5 uppercase font-bold tracking-wider">
                  <span>Pivot X (Axis)</span>
                  <span className="font-mono">{(pivotX * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range" min="0" max="1" step="0.05"
                  value={pivotX ?? 0.5}
                  onChange={(e) => onPropChange(pivotXKey, parseFloat(e.target.value))}
                  onMouseUp={pushHistory}
                  onTouchEnd={pushHistory}
                  className="w-full accent-blue-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-[9px] text-slate-400 mb-0.5 uppercase font-bold tracking-wider">
                  <span>Pivot Y (Axis)</span>
                  <span className="font-mono">{(pivotY * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range" min="0" max="1" step="0.05"
                  value={pivotY ?? 0.8}
                  onChange={(e) => onPropChange(pivotYKey, parseFloat(e.target.value))}
                  onMouseUp={pushHistory}
                  onTouchEnd={pushHistory}
                  className="w-full accent-blue-500 cursor-pointer"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Helper to convert any color string (rgba, 3-char hex, etc) to valid 7-char #RRGGBB ──
export function normalizeToHex(color) {
  if (!color || typeof color !== 'string') return null;
  const c = color.trim();
  
  if (/^#[0-9a-fA-F]{6}$/.test(c)) return c.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(c)) {
    return `#${c[1]}${c[1]}${c[2]}${c[2]}${c[3]}${c[3]}`.toLowerCase();
  }

  const rgb = c.match(/rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgb) {
    const r = Math.min(255, parseInt(rgb[1], 10)).toString(16).padStart(2, '0');
    const g = Math.min(255, parseInt(rgb[2], 10)).toString(16).padStart(2, '0');
    const b = Math.min(255, parseInt(rgb[3], 10)).toString(16).padStart(2, '0');
    return `#${r}${g}${b}`.toLowerCase();
  }
  return null;
}

// ── Helper to extract all unique colors in the project ─────────────────────────
export function getProjectColors(screens = [], widgets = {}) {
  const set = new Set();
  const add = (c) => {
    const hex = normalizeToHex(c);
    if (hex) set.add(hex);
  };

  // Screens
  screens.forEach((s) => add(s.bgColor));

  // Widgets across all screens
  Object.values(widgets).forEach((list) => {
    if (!Array.isArray(list)) return;
    list.forEach((w) => {
      if (w.props) {
        add(w.props.bgColor);
        add(w.props.color);
        add(w.props.labelColor);
        add(w.props.textColor);
        add(w.props.borderColor);
        add(w.props.barColor);
        add(w.props.activeColor);
        add(w.props.inactiveColor);
        add(w.props.knobColor);
        add(w.props.trackColor);
        add(w.props.arcColor);
        add(w.props.bgArcColor);
        add(w.props.baseColor);
        add(w.props.spinnerColor);
        add(w.props.checkColor);
        if (Array.isArray(w.props.fillGradient)) {
          w.props.fillGradient.forEach(add);
        }
      }
      if (Array.isArray(w.states)) {
        w.states.forEach((st) => {
          if (st.props) {
            add(st.props.bgColor);
            add(st.props.color);
            add(st.props.labelColor);
            add(st.props.textColor);
            add(st.props.borderColor);
            if (Array.isArray(st.props.fillGradient)) {
              st.props.fillGradient.forEach(add);
            }
          }
        });
      }
    });
  });

  const defaults = [
    '#3b82f6', '#10b981', '#6366f1', '#f59e0b', '#ef4444', 
    '#06b6d4', '#8b5cf6', '#ec4899', '#ffffff', '#0f172a', 
    '#1e293b', '#334155'
  ];
  defaults.forEach(add);
  return Array.from(set);
}

// ── Reusable Compact Color Input with Popover & Datalist Support ───────────────
function CompactColorInput({ label, value, onChange, onBlur, projectColors = [], className = '' }) {
  const [showSwatches, setShowSwatches] = useState(false);
  const popoverRef = useRef(null);
  const hexValue = normalizeToHex(value) || '#2563eb';

  useEffect(() => {
    if (!showSwatches) return;
    const handleOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setShowSwatches(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [showSwatches]);

  return (
    <div className={`space-y-1 relative ${className}`}>
      {label && <PropLabel>{label}</PropLabel>}
      <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded p-1 hover:border-slate-700 transition">
        <input
          type="color"
          list="project-color-palette"
          value={hexValue}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          className="w-7 h-7 p-0 bg-transparent border-0 rounded cursor-pointer shrink-0"
          title="Buka Selector Warna (Kotak warna project ada di bawahnya)"
        />
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          className="w-full bg-transparent border-0 px-1 text-xs font-mono text-slate-200 focus:outline-none uppercase"
          placeholder="#000000"
        />
        {projectColors && projectColors.length > 0 && (
          <button
            type="button"
            onClick={() => setShowSwatches(!showSwatches)}
            className={`px-1.5 py-1 rounded text-[10px] transition cursor-pointer shrink-0 ${
              showSwatches
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
            title="Klik untuk tampilkan kotak warna project di bawah selector ini"
          >
            🎨
          </button>
        )}
      </div>

      {/* Popover Swatches under selector (Takes ZERO space on panel when closed) */}
      {showSwatches && (
        <div
          ref={popoverRef}
          className="absolute z-50 left-0 right-0 mt-1 p-2.5 bg-slate-900/98 backdrop-blur-md border border-slate-700 rounded-xl shadow-2xl space-y-1.5 animate-in fade-in duration-100"
        >
          <div className="flex items-center justify-between text-[9px] font-bold text-slate-400 uppercase tracking-wider">
            <span>🎨 Warna Project ({projectColors.length})</span>
            <button
              type="button"
              onClick={() => setShowSwatches(false)}
              className="text-slate-500 hover:text-slate-300 text-xs leading-none cursor-pointer"
            >
              ✕
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto custom-scrollbar p-0.5">
            {projectColors.map((c, i) => (
              <button
                key={`${c}-${i}`}
                type="button"
                onClick={() => {
                  onChange(c);
                  setShowSwatches(false);
                  if (onBlur) onBlur();
                }}
                className="w-5 h-5 rounded border border-slate-750 hover:border-white hover:scale-120 transition-transform cursor-pointer shadow-sm"
                style={{ backgroundColor: c }}
                title={`Pilih ${c}`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function RightPanel() {
  const {
    widgets, selectedWidgetId, selectedWidgetIds, updateWidgetPosition, updateWidgetRotation, updateWidgetProps, updateWidgetOnTap,
    toggleWidgetLock, toggleWidgetVisibility, removeWidget, selectWidget, renameWidget,
    addWidgetState, removeWidgetState, setActiveWidgetState, cycleWidgetState, updateWidgetStateName,
    addWidget, lockWidgetsAsStatusBar, syncStatusBarFromScreen,
  } = useWidgetStore();
  const { 
    activeScreenId, activePageId, screens, pushHistory, updateScreen, 
    updateScreenStatusBarConfig, updateScreenScroll, togglePageStatusBar, 
    deletePage, setActivePageId, addScreen, setActiveScreen, setScreenRole,
    bakeMode: projectBakeMode,
    setBakeMode,
    controlCenterConfig,
    setControlCenterConfig,
    setPageRole,
  } = useProjectStore();
  const { syncWidgetNavigationToFlow } = useFlowStore();
  const { selectedDevice } = useDeviceStore();

  const allSelectedIds = useMemo(() => [
    ...new Set([
      ...(selectedWidgetIds || []),
      ...(selectedWidgetId ? [selectedWidgetId] : []),
    ]),
  ], [selectedWidgetIds, selectedWidgetId]);

  const rootScreen = useMemo(() => screens.find((s) => s.isRoot) || screens[0], [screens]);
  const isStatusBarComp = (type, w = null) =>
    type === 'notification_bar' || type === 'status_clock' || type === 'status_wifi' || type === 'status_battery' || (w && (w.isStatusBar || w.pageId === 'persistent'));

  const [clockTab, setClockTab] = useState('digital'); // 'digital' | 'analog'
  const [isDragOverBg, setIsDragOverBg] = useState(false);
  const [isIconPickerOpen, setIsIconPickerOpen] = useState(false);
  const [iconPickerTarget, setIconPickerTarget] = useState(null); // 'image' | 'button'
  const [deleteConfirmPage, setDeleteConfirmPage] = useState(null);
  const [isCreatingSubScreen, setIsCreatingSubScreen] = useState(false);
  const [subScreenInputName, setSubScreenInputName] = useState('');
  const [buttonColorTarget, setButtonColorTarget] = useState('bgColor'); // 'bgColor' | 'labelColor'

  // Extract all active project colors dynamically
  const projectColors = useMemo(() => getProjectColors(screens, widgets), [screens, widgets]);

  const activeWidgets = widgets[activeScreenId] || [];
  const widget = activeWidgets.find((w) => w.id === selectedWidgetId);

  // Board Inspector when nothing selected
  if (!widget) {
    const report = validateProject(screens, widgets, selectedDevice);
    const isOverSram = report.sramUsageKb > 120;
    const isHighSram = report.sramUsageKb > 96;
    const sramColorClass = isOverSram ? 'bg-red-500' : (isHighSram ? 'bg-amber-500' : 'bg-emerald-500');
    const sramTextColorClass = isOverSram ? 'text-red-400' : (isHighSram ? 'text-amber-400' : 'text-emerald-400');

    const currentScreen = screens.find((s) => s.id === activeScreenId);

    return (
      <aside className="w-80 bg-[#050507] border-l border-[#18181C] flex flex-col h-full text-white overflow-y-auto select-none no-sb">
        {/* Native HTML5 Color Palette Datalist for Chrome / Edge */}
        <datalist id="project-color-palette">
          {projectColors.map((hex) => (
            <option key={hex} value={hex} />
          ))}
        </datalist>

        <div className="p-4 border-b border-[#18181C] bg-[#0A0A0C]">
          <h2 className="text-xs font-bold text-white uppercase tracking-widest font-mono">Screen Settings</h2>
          <p className="text-[10.5px] text-[#E5E5EA] mt-1 font-medium">Configure {currentScreen?.name}</p>
        </div>
        <div className="p-6 space-y-6">
          <section className="space-y-4">
            <div className="space-y-3">
              <CompactColorInput
                label="Background Color"
                value={currentScreen?.bgColor || '#000000'}
                onChange={(col) => updateScreen(activeScreenId, { bgColor: col })}
                onBlur={() => pushHistory()}
                projectColors={projectColors}
              />

              <div className="space-y-1.5 p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                <PropLabel>Screen System Role</PropLabel>
                <select
                  value={currentScreen?.role || 'standard'}
                  onChange={(e) => {
                    setScreenRole(activeScreenId, e.target.value);
                  }}
                  className="w-full bg-slate-900 border border-slate-750 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500 font-medium"
                >
                  <option value="standard">📱 Standard Screen</option>
                  <option value="notification_center">🔔 Notification Center (Swipe Down Drawer)</option>
                  <option value="control_center">🎛️ Control Center (Swipe Up / Down Drawer)</option>
                </select>
                <p className="text-[10px] text-slate-400 leading-relaxed">
                  {currentScreen?.role === 'notification_center'
                    ? '✨ Otomatis ditarik turun saat swipe-down dari tepi atas di semua screen.'
                    : currentScreen?.role === 'control_center'
                    ? '✨ Otomatis ditarik saat gesture drawer dari semua screen.'
                    : 'Layar reguler aplikasi. Terhubung via flow navigasi atau tileview.'}
                </p>
              </div>

              {/* ── GLOBAL CONTROL CENTER & DRAWER GESTURES CARD ── */}
              <div className="space-y-3 bg-[#0A0A0C] p-3.5 rounded-xl border border-[#1F1F24]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-base">🎛️</span>
                    <div>
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Control Center Drawer</h3>
                      <p className="text-[10px] text-[#A1A1AA]">Akses panel kontrol dari semua layar</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const cur = controlCenterConfig?.enabled !== false;
                      setControlCenterConfig({ enabled: !cur });
                      pushHistory();
                    }}
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full border transition flex items-center gap-1 ${
                      controlCenterConfig?.enabled !== false
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                        : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
                    }`}
                  >
                    <span>{controlCenterConfig?.enabled !== false ? '● Aktif' : '○ Nonaktif'}</span>
                  </button>
                </div>

                {/* Status banner */}
                {(() => {
                  const screenCc = screens.find((s) => s.role === 'control_center');
                  let pageCc = null;
                  let pageCcScreen = null;
                  for (const s of screens) {
                    const p = (s.pages || []).find((pg) => pg.role === 'control_center' || (pg.gridY !== undefined && pg.gridY < 0));
                    if (p) {
                      pageCc = p;
                      pageCcScreen = s;
                      break;
                    }
                  }
                  const activeCc = screenCc ? { type: 'screen', name: screenCc.name } : (pageCc ? { type: 'page', name: pageCc.name, screenName: pageCcScreen?.name } : null);

                  return (
                    <div className={`p-2.5 rounded-lg border text-xs flex items-center justify-between ${
                      activeCc
                        ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-200'
                        : 'bg-amber-950/30 border-amber-500/30 text-amber-200'
                    }`}>
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${activeCc ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                        <div className="min-w-0">
                          <div className="font-bold truncate text-[11px]">
                            {activeCc
                              ? `Terpasang: ${activeCc.type === 'page' ? `Page "${activeCc.name}"` : `Screen "${activeCc.name}"`}`
                              : 'Belum Ditentukan'}
                          </div>
                          <div className="text-[9.5px] text-slate-400 truncate">
                            {activeCc
                              ? `Gesture: ${controlCenterConfig?.triggerDirection === 'swipe_up' ? 'Swipe Up ⬆️' : 'Swipe Down ⬇️'} di layar manapun`
                              : 'Tetapkan screen atau page di bawah ini'}
                          </div>
                        </div>
                      </div>
                      {activeCc && (
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold shrink-0">
                          READY
                        </span>
                      )}
                    </div>
                  );
                })()}

                {/* Gesture Direction Selector */}
                <div className="space-y-1.5">
                  <PropLabel>Arah Tarik (Trigger Gesture)</PropLabel>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setControlCenterConfig({ triggerDirection: 'swipe_down' });
                        pushHistory();
                      }}
                      className={`p-2 rounded-lg border text-left text-xs transition flex flex-col gap-0.5 ${
                        (controlCenterConfig?.triggerDirection || 'swipe_down') === 'swipe_down'
                          ? 'bg-blue-950/60 border-blue-500 text-white shadow-sm'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold text-[11px]">
                        <span>⬇️ Swipe Down</span>
                        {(controlCenterConfig?.triggerDirection || 'swipe_down') === 'swipe_down' && (
                          <span className="text-[9px] text-blue-400 font-mono">AKTIF</span>
                        )}
                      </div>
                      <span className="text-[9.5px] text-slate-400">Android / WearOS Style</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setControlCenterConfig({ triggerDirection: 'swipe_up' });
                        pushHistory();
                      }}
                      className={`p-2 rounded-lg border text-left text-xs transition flex flex-col gap-0.5 ${
                        controlCenterConfig?.triggerDirection === 'swipe_up'
                          ? 'bg-blue-950/60 border-blue-500 text-white shadow-sm'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold text-[11px]">
                        <span>⬆️ Swipe Up</span>
                        {controlCenterConfig?.triggerDirection === 'swipe_up' && (
                          <span className="text-[9px] text-blue-400 font-mono">AKTIF</span>
                        )}
                      </div>
                      <span className="text-[9.5px] text-slate-400">Apple watchOS Style</span>
                    </button>
                  </div>
                </div>

                {/* Quick 1-Click Assign button */}
                {currentScreen?.pages && currentScreen.pages.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      pushHistory();
                      setPageRole(activeScreenId, activePageId, 'control_center');
                    }}
                    className="w-full py-1.5 px-2 rounded-lg border border-cyan-500/40 bg-cyan-950/40 hover:bg-cyan-900/50 text-cyan-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer"
                  >
                    <span>⚡</span>
                    <span>Jadikan Halaman Ini sbg Control Center</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      pushHistory();
                      setScreenRole(activeScreenId, currentScreen?.role === 'control_center' ? 'standard' : 'control_center');
                    }}
                    className={`w-full py-1.5 px-2 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer ${
                      currentScreen?.role === 'control_center'
                        ? 'border-emerald-500/50 bg-emerald-950/50 text-emerald-200'
                        : 'border-cyan-500/40 bg-cyan-950/40 hover:bg-cyan-900/50 text-cyan-200'
                    }`}
                  >
                    <span>{currentScreen?.role === 'control_center' ? '✓' : '⚡'}</span>
                    <span>{currentScreen?.role === 'control_center' ? `Screen Ini Adalah Control Center` : `Jadikan Screen Ini sbg Control Center`}</span>
                  </button>
                )}
              </div>

              <div className="space-y-2">
                <PropLabel>Background Image (Wallpaper)</PropLabel>

                {currentScreen?.bgImage ? (
                  <div className="relative w-full h-28 rounded-lg overflow-hidden border border-slate-700 bg-slate-950 flex flex-col items-center justify-center p-2 group">
                    <img
                      src={currentScreen.bgImage}
                      alt="Wallpaper Preview"
                      className="max-h-20 max-w-full object-contain rounded"
                    />
                    <div className="flex items-center justify-between w-full mt-2 pt-1 border-t border-slate-800 text-[10px] text-slate-400 font-mono">
                      <span className="truncate">{currentScreen.bgAssetName || 'bg_wallpaper'}</span>
                      <button
                        onClick={() => updateScreen(activeScreenId, { bgImage: null, bgAssetName: null })}
                        className="text-rose-400 hover:text-rose-300 font-semibold"
                      >
                        Clear Wallpaper
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragOverBg(true);
                    }}
                    onDragLeave={() => setIsDragOverBg(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragOverBg(false);
                      const file = e.dataTransfer.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = (evt) => {
                        updateScreen(activeScreenId, {
                          bgImage: evt.target.result,
                          bgAssetName: file.name.split('.')[0]
                        });
                        pushHistory();
                      };
                      reader.readAsDataURL(file);
                    }}
                    className={`relative flex flex-col items-center justify-center gap-2 w-full h-28 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
                      isDragOverBg
                        ? 'border-blue-400 bg-blue-500/10 text-blue-300 scale-[1.02]'
                        : 'border-slate-800 hover:border-slate-700 bg-slate-950/60 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <input
                      type="file"
                      accept="image/png, image/jpeg, image/jpg"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = (evt) => {
                          updateScreen(activeScreenId, {
                            bgImage: evt.target.result,
                            bgAssetName: file.name.split('.')[0]
                          });
                          pushHistory();
                        };
                        reader.readAsDataURL(file);
                      }}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                    <span className="text-xl">🖼️</span>
                    <div className="text-center">
                      <p className="text-xs font-bold text-slate-300">Drag & Drop Wallpaper</p>
                      <p className="text-[10px] text-slate-400">or click to browse PNG/JPG</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* ── STATUS BAR CONFIGURATION ── */}
          <section className="space-y-4 bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                  <span>📶</span>
                  <span>Status Bar</span>
                </h3>
                <p className="text-[10px] text-slate-400">Header indicators on this screen</p>
              </div>
              <button
                onClick={() => {
                  const currentEnabled = currentScreen?.statusBarConfig?.enabled !== false;
                  updateScreenStatusBarConfig(activeScreenId, { enabled: !currentEnabled });
                  pushHistory();
                }}
                className={`text-[10px] font-bold px-2.5 py-1 rounded-full border transition flex items-center gap-1 ${
                  currentScreen?.statusBarConfig?.enabled !== false
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
                }`}
              >
                <span>{currentScreen?.statusBarConfig?.enabled !== false ? '● Active' : '○ Disabled'}</span>
              </button>
            </div>

            {currentScreen?.statusBarConfig?.enabled !== false && (
              <div className="space-y-3 pt-1 border-t border-slate-850">
                <PropLabel>Status Bar Members</PropLabel>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'showClock', label: '🕒 Time Clock', key: 'showClock' },
                    { id: 'showWifi', label: '📶 WiFi / Signal', key: 'showWifi' },
                    { id: 'showBattery', label: '🔋 Battery Pill', key: 'showBattery' },
                    { id: 'showBg', label: '🔲 Header Bar', key: 'showBg' },
                  ].map((item) => {
                    const isChecked = currentScreen?.statusBarConfig?.[item.key] !== false;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          updateScreenStatusBarConfig(activeScreenId, { [item.key]: !isChecked });
                          pushHistory();
                        }}
                        className={`p-2 rounded-lg border text-left transition flex items-center justify-between text-[11px] ${
                          isChecked
                            ? 'bg-blue-950/40 border-blue-500/40 text-blue-200'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-850'
                        }`}
                      >
                        <span className="font-medium truncate">{item.label}</span>
                        <span className={`text-[10px] font-mono font-bold ${isChecked ? 'text-blue-400' : 'text-slate-600'}`}>
                          {isChecked ? 'ON' : 'OFF'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* ── SYNC & LOCK STATUS BAR TOOLS ── */}
                <div className="pt-2 border-t border-slate-850/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Custom Status Bar Sync</span>
                    <span className="text-[9px] text-emerald-400 font-mono">Plek-Ketiplek</span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    {/* 1. Sync from Home Screen */}
                    {rootScreen && rootScreen.id !== activeScreenId && (
                      <button
                        type="button"
                        onClick={() => {
                          pushHistory();
                          syncStatusBarFromScreen(activeScreenId, rootScreen.id);
                        }}
                        className="w-full py-1.5 px-2.5 rounded-lg border border-blue-500/40 bg-blue-950/40 hover:bg-blue-900/50 text-blue-200 text-xs font-medium flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer"
                        title="Salin persis elemen status bar (jam, wifi, baterai, posisi & font) dari Home Screen ke screen ini"
                      >
                        <span>🔄</span>
                        <span>Copy Status Bar dari Home Screen</span>
                      </button>
                    )}

                    {/* 2. Lock Selected as Status Bar (if user has widgets selected) */}
                    {allSelectedIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          pushHistory();
                          const allScreenIds = (screens || []).map((s) => s.id);
                          lockWidgetsAsStatusBar(activeScreenId, allSelectedIds, allScreenIds);
                        }}
                        className="w-full py-1.5 px-2.5 rounded-lg border border-emerald-500/50 bg-emerald-950/50 hover:bg-emerald-900/60 text-emerald-200 text-xs font-medium flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer"
                        title="Kunci widget yang sedang dipilih sebagai status bar dan terapkan ke seluruh screen"
                      >
                        <span>🔒</span>
                        <span>Lock ({allSelectedIds.length}) Widget Terpilih sbg Status Bar</span>
                      </button>
                    )}

                    {/* 3. Apply Current Screen's Status Bar to All Screens */}
                    <button
                      type="button"
                      onClick={() => {
                        pushHistory();
                        const activeList = widgets[activeScreenId] || [];
                        const sbWidgetIds = activeList
                          .filter((w) => w.isStatusBar || w.pageId === 'persistent' || isStatusBarComp(w.type, w))
                          .map((w) => w.id);
                        if (sbWidgetIds.length > 0) {
                          const allScreenIds = (screens || []).map((s) => s.id);
                          lockWidgetsAsStatusBar(activeScreenId, sbWidgetIds, allScreenIds);
                        }
                      }}
                      className="w-full py-1.5 px-2.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-medium flex items-center justify-center gap-1.5 transition cursor-pointer"
                      title="Terapkan status bar di screen ini ke seluruh screen di project"
                    >
                      <span>🌐</span>
                      <span>Terapkan Status Bar ke Semua Screen</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Page-level Overrides for Multi-page screens */}
            {currentScreen?.pages && currentScreen.pages.length > 1 && (
              <div className="space-y-2 pt-2 border-t border-slate-850">
                <div className="flex items-center justify-between">
                  <PropLabel>Page Visibility Overrides</PropLabel>
                  <span className="text-[9px] text-slate-500 font-mono">{currentScreen.pages.length} Pages</span>
                </div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {currentScreen.pages.map((p) => {
                    const isPageVisible = p.showStatusBar !== false;
                    const isCurrent = p.id === activePageId;
                    return (
                      <div
                        key={p.id}
                        className={`flex items-center justify-between p-2 rounded-lg border text-[11px] transition ${
                          isCurrent
                            ? 'bg-slate-900 border-blue-500/50 text-slate-200'
                            : 'bg-slate-950/60 border-slate-850 text-slate-400'
                        }`}
                      >
                        <div
                          onClick={() => setActivePageId(p.id)}
                          className="flex items-center gap-1.5 min-w-0 pr-2 cursor-pointer flex-1"
                          title="Click to view this page"
                        >
                          {isCurrent && <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse flex-shrink-0" />}
                          <span className="truncate font-medium hover:text-white transition">{p.name}</span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {/* Page role indicator / selector */}
                          <select
                            value={p.role || (p.gridY < 0 ? 'control_center' : 'standard')}
                            onChange={(e) => {
                              setPageRole(activeScreenId, p.id, e.target.value);
                              pushHistory();
                            }}
                            className="bg-slate-900 border border-slate-750 text-[10px] rounded px-1.5 py-0.5 text-slate-300 focus:outline-none focus:border-cyan-500 font-medium"
                            title="Tentukan peran sistem halaman ini"
                          >
                            <option value="standard">Standard</option>
                            <option value="control_center">🎛️ CC</option>
                            <option value="notification_center">🔔 NC</option>
                          </select>

                          <button
                            onClick={() => {
                              togglePageStatusBar(activeScreenId, p.id);
                              pushHistory();
                            }}
                            title={isPageVisible ? "Hide Status Bar" : "Show Status Bar"}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold border transition ${
                              isPageVisible
                                ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/60'
                                : 'bg-rose-950/40 border-rose-500/30 text-rose-300 hover:bg-rose-900/50'
                            }`}
                          >
                            {isPageVisible ? '✓ Bar' : '✕ Bar'}
                          </button>
                          {currentScreen.pages.length > 1 && (
                            <button
                              onClick={() => setDeleteConfirmPage(p)}
                              title={`Delete Page "${p.name || p.id}" and all its widgets`}
                              className="px-1.5 py-0.5 rounded text-[10px] font-bold border border-rose-500/30 bg-rose-950/50 hover:bg-rose-900/70 text-rose-300 transition cursor-pointer"
                            >
                              🗑️
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* ── SCROLL MODE CONFIGURATION ── */}
          <section className="space-y-4 bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-base">↕️</span>
              <div>
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Scroll Mode</h3>
                <p className="text-[10px] text-slate-400">Make screen content scrollable like a phone app</p>
              </div>
            </div>

            {/* Direction selector */}
            <div>
              <PropLabel>Scroll Direction</PropLabel>
              <div className="grid grid-cols-3 gap-1.5">
                {[{ val: 'none', label: '⊘ None', desc: 'Static' }, { val: 'vertical', label: '↕ Vertical', desc: 'Up/Down' }, { val: 'horizontal', label: '↔ Horiz.', desc: 'L/R' }].map((opt) => {
                  const active = (currentScreen?.scroll?.direction || 'none') === opt.val;
                  return (
                    <button
                      key={opt.val}
                      onClick={() => {
                        updateScreenScroll(activeScreenId, { direction: opt.val });
                        pushHistory();
                      }}
                      className={`p-2 rounded-lg border text-center text-[10px] font-bold transition ${
                        active
                          ? 'bg-cyan-600/30 border-cyan-500/60 text-cyan-200'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                      }`}
                    >
                      <div>{opt.label}</div>
                      <div className="text-[9px] font-normal opacity-70 mt-0.5">{opt.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Content Height (vertical scroll) */}
            {(currentScreen?.scroll?.direction === 'vertical') && (
              <div>
                <div className="flex justify-between">
                  <PropLabel>Content Height (px)</PropLabel>
                  <span className="text-[9px] font-mono text-cyan-400">
                    {currentScreen?.contentHeight || selectedDevice?.height || 502}px
                  </span>
                </div>
                <input
                  type="number"
                  min={selectedDevice?.height || 502}
                  max={4000}
                  step={50}
                  value={currentScreen?.contentHeight || selectedDevice?.height || 502}
                  onChange={(e) => {
                    const val = Math.max(selectedDevice?.height || 502, parseInt(e.target.value, 10) || selectedDevice?.height || 502);
                    updateScreenScroll(activeScreenId, { contentHeight: val });
                  }}
                  onBlur={() => pushHistory()}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors font-mono mt-1"
                />
                <div className="flex items-center gap-1.5 mt-2">
                  <button
                    type="button"
                    onClick={() => {
                      const screenWidgets = widgets[activeScreenId] || [];
                      const maxBottom = screenWidgets.reduce((max, w) => Math.max(max, (w.y || 0) + (w.height || 0)), 0);
                      const autoH = Math.max(selectedDevice?.height || 502, maxBottom + 40);
                      updateScreenScroll(activeScreenId, { contentHeight: autoH });
                      pushHistory();
                    }}
                    className="px-2 py-1 rounded bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-300 hover:text-white text-[10px] font-semibold transition flex items-center gap-1 cursor-pointer"
                    title="Otomatis batasi tinggi scroll agar pas dengan widget paling bawah + 40px padding"
                  >
                    <span>📐</span> Auto-Fit ke Widget
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const cur = currentScreen?.contentHeight || selectedDevice?.height || 502;
                      updateScreenScroll(activeScreenId, { contentHeight: Math.max(selectedDevice?.height || 502, cur - 100) });
                      pushHistory();
                    }}
                    className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-semibold transition cursor-pointer"
                    title="Kurangi batas scroll 100px"
                  >
                    -100px
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const cur = currentScreen?.contentHeight || selectedDevice?.height || 502;
                      updateScreenScroll(activeScreenId, { contentHeight: Math.min(4000, cur + 100) });
                      pushHistory();
                    }}
                    className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-semibold transition cursor-pointer"
                    title="Tambah batas scroll 100px"
                  >
                    +100px
                  </button>
                </div>
                <p className="text-[9px] text-slate-500 mt-1.5">
                  Scroll range: 0 – {Math.max(0, (currentScreen?.contentHeight || selectedDevice?.height || 502) - (selectedDevice?.height || 502))}px
                  &nbsp;·&nbsp;Mouse wheel to preview
                </p>
              </div>
            )}

            {/* Content Width (horizontal scroll) */}
            {(currentScreen?.scroll?.direction === 'horizontal') && (
              <div>
                <div className="flex justify-between">
                  <PropLabel>Content Width (px)</PropLabel>
                  <span className="text-[9px] font-mono text-cyan-400">
                    {currentScreen?.contentWidth || selectedDevice?.width || 410}px
                  </span>
                </div>
                <input
                  type="number"
                  min={selectedDevice?.width || 410}
                  max={4000}
                  step={50}
                  value={currentScreen?.contentWidth || selectedDevice?.width || 410}
                  onChange={(e) => {
                    const val = Math.max(selectedDevice?.width || 410, parseInt(e.target.value, 10) || selectedDevice?.width || 410);
                    updateScreenScroll(activeScreenId, { contentWidth: val });
                  }}
                  onBlur={() => pushHistory()}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors font-mono mt-1"
                />
                <div className="flex items-center gap-1.5 mt-2">
                  <button
                    type="button"
                    onClick={() => {
                      const screenWidgets = widgets[activeScreenId] || [];
                      const maxRight = screenWidgets.reduce((max, w) => Math.max(max, (w.x || 0) + (w.width || 0)), 0);
                      const autoW = Math.max(selectedDevice?.width || 410, maxRight + 40);
                      updateScreenScroll(activeScreenId, { contentWidth: autoW });
                      pushHistory();
                    }}
                    className="px-2 py-1 rounded bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-300 hover:text-white text-[10px] font-semibold transition flex items-center gap-1 cursor-pointer"
                    title="Otomatis batasi lebar scroll agar pas dengan widget paling kanan + 40px padding"
                  >
                    <span>📐</span> Auto-Fit ke Widget
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const cur = currentScreen?.contentWidth || selectedDevice?.width || 410;
                      updateScreenScroll(activeScreenId, { contentWidth: Math.max(selectedDevice?.width || 410, cur - 100) });
                      pushHistory();
                    }}
                    className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-semibold transition cursor-pointer"
                    title="Kurangi batas scroll 100px"
                  >
                    -100px
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const cur = currentScreen?.contentWidth || selectedDevice?.width || 410;
                      updateScreenScroll(activeScreenId, { contentWidth: Math.min(4000, cur + 100) });
                      pushHistory();
                    }}
                    className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-semibold transition cursor-pointer"
                    title="Tambah batas scroll 100px"
                  >
                    +100px
                  </button>
                </div>
                <p className="text-[9px] text-slate-500 mt-1.5">
                  Scroll range: 0 – {Math.max(0, (currentScreen?.contentWidth || selectedDevice?.width || 410) - (selectedDevice?.width || 410))}px
                  &nbsp;·&nbsp;Mouse wheel to preview
                </p>
              </div>
            )}

            {/* Scroll Elastic Bounce Toggle */}
            {(currentScreen?.scroll?.direction && currentScreen.scroll.direction !== 'none') && (
              <div className="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-semibold text-slate-200 flex items-center gap-1.5">
                    <span>⚡</span> Elastic Bounce (Membal)
                  </div>
                  <div className="text-[9px] text-slate-400 mt-0.5">
                    {currentScreen?.scroll?.elastic !== false ? 'Pantulan pegas aktif saat scroll mentok' : 'Dimatikan (hemat CPU ESP32)'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const currentElastic = currentScreen?.scroll?.elastic !== false;
                    updateScreenScroll(activeScreenId, { elastic: !currentElastic });
                    pushHistory();
                  }}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    currentScreen?.scroll?.elastic !== false ? 'bg-cyan-500' : 'bg-slate-700'
                  }`}
                  title="Toggle efek membal saat scroll mentok (LV_OBJ_FLAG_SCROLL_ELASTIC)"
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      currentScreen?.scroll?.elastic !== false ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            )}

            {(currentScreen?.scroll?.direction && currentScreen.scroll.direction !== 'none') && (
              <div className="p-2.5 rounded-lg bg-cyan-950/30 border border-cyan-500/20 text-[10px] text-cyan-300 space-y-1">
                <p className="font-semibold">💡 How to scroll in canvas:</p>
                <p>• <strong>Mouse wheel</strong> (no Ctrl) = scroll content</p>
                <p>• <strong>Ctrl + wheel</strong> = zoom canvas</p>
                <p>• <strong>Touch swipe</strong> on device frame = scroll</p>
              </div>
            )}
          </section>

          <Divider />

          <div className="flex flex-col gap-1">
            <h2 className="text-xs font-bold text-slate-300 uppercase tracking-widest">Board Inspector</h2>
            <p className="text-[9px] text-slate-400">Select a widget to edit its properties instead.</p>
          </div>
          
          <section className="space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">SRAM Footprint</h3>
              <span className={`text-xs font-mono font-bold ${sramTextColorClass}`}>{report.sramUsageKb} KB</span>
            </div>
            <div className="w-full bg-slate-950 h-2 rounded overflow-hidden border border-slate-850">
              <div className={`h-full transition-all duration-300 ${sramColorClass}`} style={{ width: `${Math.min(100, (report.sramUsageKb / 120) * 100)}%` }} />
            </div>
            <div className="flex justify-between text-[9px] text-slate-400 font-mono">
              <span>0 KB</span><span>Budget Limit: 120 KB</span>
            </div>
          </section>
          <Divider />
          <section className="space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
              <span>System Check</span>
              <span className={`text-[9px] px-2 py-0.5 rounded font-bold uppercase ${report.isValid ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                {report.isValid ? 'Pass' : 'Error'}
              </span>
            </h3>
            {report.errors.map((err, i) => (
              <div key={i} className="p-3 bg-red-500/10 border border-red-500/25 rounded text-xs text-red-400 flex gap-2"><span>⚠️</span><span>{err}</span></div>
            ))}
            {report.warnings.map((w, i) => (
              <div key={i} className="p-3 bg-amber-500/10 border border-amber-500/25 rounded text-xs text-amber-400 flex gap-2"><span>💡</span><span>{w}</span></div>
            ))}
            {report.isValid && report.warnings.length === 0 && (
              <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded text-xs flex flex-col items-center text-center">
                <span className="text-2xl mb-2">🛡️</span>
                <p className="font-semibold text-slate-200 mb-0.5">Hardware Safe</p>
                <p className="text-[10px] text-slate-400">All GPIO ports and memory footprints are within safe bounds.</p>
              </div>
            )}
          </section>
          <Divider />
          <section className="space-y-3">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Project Stats</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-slate-950 border border-slate-850 rounded">
                <span className="block text-[9px] text-slate-400 uppercase font-semibold">Screens</span>
                <span className="text-xl font-bold font-mono text-slate-200">{screens.length}</span>
              </div>
              <div className="p-3 bg-slate-950 border border-slate-850 rounded">
                <span className="block text-[9px] text-slate-400 uppercase font-semibold">Total Widgets</span>
                <span className="text-xl font-bold font-mono text-slate-200">
                  {Object.values(widgets).reduce((sum, list) => sum + list.length, 0)}
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* Delete Page Confirmation Modal */}
        {deleteConfirmPage && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 select-none animate-fade-slide-up">
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-sm w-full space-y-4 shadow-2xl relative text-center">
              <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto text-xl font-bold">
                ⚠️
              </div>
              <div>
                <h3 className="font-bold text-slate-100 text-sm">Delete Page Warning</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Are you sure you want to delete <span className="text-white font-semibold">"{deleteConfirmPage.name || deleteConfirmPage.id}"</span>?
                </p>
                <p className="text-[11px] text-rose-400/90 mt-2 font-medium bg-rose-950/40 p-2.5 rounded-xl border border-rose-900/40 leading-relaxed">
                  All widgets inside this page will be permanently removed.
                </p>
              </div>
              <div className="flex gap-3 justify-center pt-2">
                <button
                  onClick={() => setDeleteConfirmPage(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    deletePage(activeScreenId, deleteConfirmPage.id);
                    setDeleteConfirmPage(null);
                  }}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-rose-600/30 cursor-pointer"
                >
                  Delete Page
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>
    );
  }

  const handleLayoutChange = (field, value) => {
    const numVal = parseInt(value, 10);
    if (isNaN(numVal)) return;
    if (field === 'x' || field === 'y') {
      updateWidgetPosition(activeScreenId, widget.id, field === 'x' ? numVal : undefined, field === 'y' ? numVal : undefined);
    } else {
      updateWidgetPosition(activeScreenId, widget.id, undefined, undefined, field === 'width' ? numVal : undefined, field === 'height' ? numVal : undefined);
    }
  };

  const handlePropChange = (key, value) => updateWidgetProps(activeScreenId, widget.id, { [key]: value });

  const handlePositionModeChange = (mode) => {
    let targetX = widget.x;
    const dw = selectedDevice.width;
    const ww = widget.width;
    if (mode === 'left') {
      targetX = 10;
    } else if (mode === 'center') {
      targetX = Math.round((dw - ww) / 2);
    } else if (mode === 'right') {
      targetX = dw - ww - 10;
    }
    handlePropChange('positionMode', mode);
    updateWidgetPosition(activeScreenId, widget.id, targetX);
    pushHistory();
  };

  const handleOnTapChange = (key, value) => {
    const currentOnTap = widget.onTap || {
      action: 'none',
      targetScreenId: null,
      targetPageIndex: null,
      overlayScreenId: null,
      customEventName: null,
      animation: 'slide_left',
      duration: 300,
    };
    const updatedOnTap = { ...currentOnTap, [key]: value };
    updateWidgetOnTap(activeScreenId, widget.id, { [key]: value });

    // If user chooses toggle_state or cycle_state, automatically ensure 2 states exist!
    if (key === 'action' && (value === 'toggle_state' || value === 'cycle_state')) {
      if (!widget.states || widget.states.length < 2) {
        if (!widget.states || widget.states.length === 0) {
          const rawName = widget.props?.label || widget.name || 'Default';
          addWidgetState(activeScreenId, widget.id, `${rawName} (State 1)`, widget.props);
        }
        addWidgetState(activeScreenId, widget.id, 'Active (State 2)', {
          ...widget.props,
          bgColor: widget.props?.bgColor === '#10b981' ? '#3b82f6' : '#10b981',
          label: widget.props?.label
            ? (widget.props.label.toLowerCase() === 'play'
                ? 'Pause'
                : (widget.props.label.toLowerCase() === 'on'
                    ? 'Off'
                    : `${widget.props.label} (Active)`))
            : undefined,
        });
      }
    }

    if (key === 'action' || key === 'targetScreenId' || key === 'animation' || key === 'duration') {
      syncWidgetNavigationToFlow(widget.id, activeScreenId, key === 'targetScreenId' ? value : currentOnTap.targetScreenId, updatedOnTap);
    }
  };

  const handleRoleChange = (newRole) => {
    const isApp = newRole === 'app';
    const otherScreens = screens.filter((s) => s.id !== activeScreenId);
    const defaultTarget = otherScreens[0]?.id || null;
    const currentOnTap = widget.onTap || {
      action: isApp ? 'navigate_screen' : 'none',
      targetScreenId: isApp ? defaultTarget : null,
      animation: 'slide_left',
      duration: 300,
    };
    const updatedOnTap = {
      ...currentOnTap,
      action: isApp ? 'navigate_screen' : 'none',
      targetScreenId: isApp ? (currentOnTap.targetScreenId || defaultTarget) : null,
    };

    updateWidgetProps(activeScreenId, widget.id, { role: newRole, isApp });
    updateWidgetOnTap(activeScreenId, widget.id, updatedOnTap);
    syncWidgetNavigationToFlow(widget.id, activeScreenId, updatedOnTap.targetScreenId, updatedOnTap);
  };

  const handleDeleteWidget = () => {
    removeWidget(activeScreenId, widget.id);
    selectWidget(null);
    pushHistory();
  };

  // ── 1-Click Auto Create & Link Sub-Screen Handler ──
  const handleCreateAndLinkSubScreen = (customName) => {
    if (!widget) return;
    
    // Derive a clean, human-readable name from label, text, or widget name
    const rawLabel = widget.props?.label || widget.props?.text || '';
    const cleanLabel = rawLabel.replace(/[<>\-_:]+/g, ' ').trim();
    const fallbackName = widget.name
      ? widget.name.replace(/^(btn|icon|lbl|img|row)_/i, '').replace(/[_\-]+/g, ' ')
      : `Screen ${screens.length + 1}`;
    const baseName = (customName && customName.trim()) || cleanLabel || fallbackName || `Screen ${screens.length + 1}`;
    
    // Capitalize words nicely: e.g. "Wi-Fi Settings"
    const screenTitle = baseName
      .split(' ')
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
      
    const newScreenName = screenTitle.toLowerCase().includes('screen') ? screenTitle : `${screenTitle} Screen`;
    const newScreenId = `screen-${Date.now()}`;

    // 1. Create the new sub-screen with phone-style vertical scroll enabled by default
    addScreen({
      id: newScreenId,
      name: newScreenName,
      isRoot: false,
      type: 'normal',
      bgColor: '#000000',
      scroll: { 
        direction: 'vertical', 
        contentHeight: Math.max(selectedDevice?.height || 502, 600), 
        contentWidth: selectedDevice?.width || 410, 
        snapToPage: false, 
        pageIndicator: 'none' 
      },
      pages: [{ id: 'page-1', name: 'Main Page', widgetIds: [] }],
    });

    // 2. Link current source widget to the new screen (Slide Left transition)
    const onTapConfig = {
      action: 'navigate_screen',
      targetScreenId: newScreenId,
      animation: 'slide_left',
      duration: 300,
    };
    updateWidgetOnTap(activeScreenId, widget.id, onTapConfig);
    syncWidgetNavigationToFlow(widget.id, activeScreenId, newScreenId, onTapConfig);

    // 3. Add Back Button (< Back) to the new screen pointing back to current screen (Slide Right)
    const backBtnId = `btn_back_${Date.now()}`;
    const backBtnWidget = {
      id: backBtnId,
      screenId: newScreenId,
      pageId: 'page-1',
      type: 'button',
      name: 'btn_back',
      x: 16,
      y: 16,
      width: 76,
      height: 34,
      rotation: 0,
      locked: false,
      visible: true,
      props: {
        label: '< Back',
        bgColor: '#1e293b',
        textColor: '#38bdf8',
        fontSize: 13,
        radius: 10,
        borderWidth: 1,
        borderColor: '#334155',
      },
      onTap: {
        action: 'navigate_screen',
        targetScreenId: activeScreenId,
        animation: 'slide_right',
        duration: 300,
      },
    };
    addWidget(backBtnWidget);
    syncWidgetNavigationToFlow(backBtnId, newScreenId, activeScreenId, {
      action: 'navigate_screen',
      targetScreenId: activeScreenId,
      animation: 'slide_right',
      duration: 300,
    });

    // 4. Add Screen Title label next to the back button
    const titleWidgetId = `lbl_title_${Date.now()}`;
    addWidget({
      id: titleWidgetId,
      screenId: newScreenId,
      pageId: 'page-1',
      type: 'label',
      name: 'lbl_screen_title',
      x: 104,
      y: 19,
      width: Math.max(160, (selectedDevice?.width || 410) - 130),
      height: 28,
      rotation: 0,
      locked: false,
      visible: true,
      props: {
        text: screenTitle,
        textColor: '#ffffff',
        fontSize: 16,
        bold: true,
      },
    });

    // 5. Automatically switch to the newly created screen for seamless workflow!
    setActiveScreen(newScreenId);
    selectWidget(null);
    setIsCreatingSubScreen(false);
    pushHistory();
  };

  // ── Clock mode sync ──
  const effectiveClockTab = widget.type === 'clock' ? (widget.props.clockMode || 'digital') : clockTab;

  // Get widget type display name
  const getTypeLabel = () => {
    switch (widget.type) {
      case 'clock_hour': return 'Clock Hour';
      case 'clock_minute': return 'Clock Minute';
      case 'clock_separator': return 'Clock Sep';
      case 'notification_bar': return 'Status Bar';
      case 'status_clock': return 'Status Clock';
      case 'status_wifi': return 'Status WiFi';
      case 'status_battery': return 'Status Battery';
      default: return widget.type;
    }
  };

  return (
    <aside className="w-80 bg-[#050507] border-l border-[#18181C] flex flex-col h-full text-white overflow-y-auto select-none no-sb">
      {/* Native HTML5 Color Palette Datalist for Chrome / Edge */}
      <datalist id="project-color-palette">
        {projectColors.map((hex) => (
          <option key={hex} value={hex} />
        ))}
      </datalist>

      {/* Header */}
      <div className="p-4 border-b border-[#18181C] bg-[#0A0A0C] flex items-center justify-between">
        <div>
          <h2 className="text-xs font-bold text-white uppercase tracking-widest font-mono">Properties</h2>
          <span className="text-[10px] text-[#E5E5EA] font-mono mt-0.5 block truncate max-w-[140px]">{widget.id}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs px-2.5 py-0.5 bg-[#1F1F24] text-white rounded-full font-semibold border border-[#33333A] uppercase tracking-wider font-mono">
            {getTypeLabel()}
          </span>
          <button
            onClick={handleDeleteWidget}
            className="w-7 h-7 flex items-center justify-center rounded-lg bg-red-950/30 hover:bg-red-900/50 text-red-400 hover:text-red-300 border border-red-500/30 transition-all cursor-pointer"
            title="Delete widget (Del)"
          >
            🗑
          </button>
        </div>
      </div>

      <div className="p-5 space-y-6">
        {/* ── TOP-LEVEL STATE SWITCHER HERO BANNER (When widget has states or toggle active or switch) ── */}
        {((widget.states && widget.states.length > 1) || widget.type === 'switch' || widget.onTap?.action === 'toggle_state' || widget.onTap?.action === 'cycle_state') && (
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950/40 border-2 border-blue-500/50 shadow-xl shadow-blue-500/10 space-y-3 animate-in fade-in duration-150">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="text-blue-400 text-xs">❖</span>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-200">
                  Pilih State yang Sedang Diedit:
                </span>
              </div>
              <button
                type="button"
                onClick={() => cycleWidgetState(activeScreenId, widget.id)}
                className="px-2.5 py-0.5 rounded-full bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold transition flex items-center gap-1 cursor-pointer"
                title="Klik untuk melihat pergantian tampilan di canvas secara langsung"
              >
                <span>▶</span> Live Test
              </button>
            </div>

            {/* Big Prominent State Selector Buttons */}
            <div className="grid grid-cols-2 gap-2">
              {(widget.states && widget.states.length > 0 ? widget.states : (
                widget.type === 'switch' ? [
                  { id: 'sw-off', name: 'OFF (Kiri)' },
                  { id: 'sw-on', name: 'ON (Kanan)' }
                ] : [
                  { id: 'st-1', name: 'State 1 (Normal)' },
                  { id: 'st-2', name: 'State 2 (Active)' }
                ]
              )).map((st, idx) => {
                const isCur = (widget.activeStateIndex || 0) === idx;
                return (
                  <button
                    key={st.id || idx}
                    type="button"
                    onClick={() => setActiveWidgetState(activeScreenId, widget.id, idx)}
                    className={`py-2 px-2.5 rounded-xl border text-left transition-all relative flex flex-col gap-0.5 cursor-pointer ${
                      isCur
                        ? 'bg-blue-600 border-blue-400 text-white shadow-lg shadow-blue-600/30 ring-2 ring-blue-400/50 scale-[1.02]'
                        : 'bg-slate-950/80 hover:bg-slate-800/80 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className={`text-[9px] font-mono font-bold uppercase ${isCur ? 'text-blue-200' : 'text-slate-500'}`}>
                        State {idx + 1}
                      </span>
                      {isCur && (
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400" title="State aktif yang sedang diedit" />
                      )}
                    </div>
                    <span className="text-xs font-bold truncate">
                      {st.name || `State ${idx + 1}`}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Clear Visual Notice */}
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-blue-950/70 border border-blue-800/60 text-[11px] text-blue-200">
              <span className="text-sm shrink-0">✏️</span>
              <div className="leading-tight">
                <span>Lu sedang mengedit tampilan: </span>
                <span className="font-extrabold text-cyan-300">
                  {widget.states?.[widget.activeStateIndex || 0]?.name || `State ${(widget.activeStateIndex || 0) + 1}`}
                </span>
                <span className="block text-[9.5px] text-slate-400 mt-0.5">
                  Semua pengaturan (teks label, icon, warna) di bawah disimpan untuk state ini saja.
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Name / Variable renaming */}
        <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg space-y-2">
          <PropLabel>Widget Variable Name</PropLabel>
          <input
            type="text"
            value={widget.name || widget.id}
            onChange={(e) => renameWidget(activeScreenId, widget.id, e.target.value)}
            onBlur={() => pushHistory()}
            className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-850 rounded text-xs text-slate-200 focus:outline-none focus:border-blue-500 transition-colors font-mono font-bold"
            placeholder="e.g. btn_start"
          />
          <span className="text-[8px] text-slate-500 block leading-normal">
            Must be alphanumeric C-safe identifier (e.g. letters, numbers, underscores). Unique across this screen.
          </span>
        </div>

        {/* Component Mode / Role */}
        <Section title="Component Mode">
          <div className="space-y-2">
            <PropLabel>Role / Behavior</PropLabel>
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950 rounded-lg border border-slate-800">
              <button
                type="button"
                onClick={() => {
                  handleRoleChange('widget');
                  pushHistory();
                }}
                className={`py-1.5 px-2 rounded text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                  (widget.role || 'widget') === 'widget' && !widget.isApp
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>🔘</span> Widget
              </button>
              <button
                type="button"
                onClick={() => {
                  handleRoleChange('app');
                  pushHistory();
                }}
                className={`py-1.5 px-2 rounded text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                  widget.role === 'app' || widget.isApp
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>📱</span> App Launcher
              </button>
            </div>
            <p className="text-[9px] text-slate-500">
              {(widget.role === 'app' || widget.isApp)
                ? '📱 App Mode: Launches a separate screen application when tapped.'
                : '🔘 Widget Mode: Regular UI display element.'}
            </p>
          </div>

          {(widget.role === 'app' || widget.isApp) && (
            <div className="mt-3 p-3 bg-gradient-to-b from-emerald-950/40 to-slate-950 border border-emerald-500/30 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                  <span>🚀</span> App Target Screen
                </span>
                <span className="text-[9px] bg-emerald-900/60 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-700/50 font-mono font-bold">
                  Flow Map Synced
                </span>
              </div>

              <div>
                <PropLabel>Target Screen</PropLabel>
                <select
                  value={widget.onTap?.targetScreenId || ''}
                  onChange={(e) => {
                    handleOnTapChange('targetScreenId', e.target.value);
                    handleOnTapChange('action', e.target.value ? 'navigate_screen' : 'none');
                  }}
                  onBlur={() => pushHistory()}
                  className={selectCls}
                >
                  <option value="">-- Select Screen to Open --</option>
                  {screens.filter(s => s.id !== activeScreenId).map((scr) => (
                    <option key={scr.id} value={scr.id}>
                      📱 {scr.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <PropLabel>Transition Anim</PropLabel>
                  <select
                    value={widget.onTap?.animation || 'slide_left'}
                    onChange={(e) => handleOnTapChange('animation', e.target.value)}
                    onBlur={() => pushHistory()}
                    className={selectCls}
                  >
                    <option value="slide_left">Slide Left</option>
                    <option value="slide_right">Slide Right</option>
                    <option value="slide_up">Slide Up</option>
                    <option value="slide_down">Slide Down</option>
                    <option value="fade">Fade In</option>
                    <option value="none">Instant</option>
                  </select>
                </div>
                <div>
                  <PropLabel>Duration (ms)</PropLabel>
                  <input
                    type="number"
                    value={widget.onTap?.duration !== undefined ? widget.onTap.duration : 300}
                    onChange={(e) => handleOnTapChange('duration', parseInt(e.target.value, 10) || 300)}
                    onBlur={() => pushHistory()}
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          )}
        </Section>

        {/* Layout */}
        <Section title="Layout">
          <div className="grid grid-cols-2 gap-3">
            {['x', 'y', 'width', 'height'].map((field) => (
              <div key={field}>
                <PropLabel>{field === 'x' ? 'Position X' : field === 'y' ? 'Position Y' : field.charAt(0).toUpperCase() + field.slice(1)}</PropLabel>
                <input type="number" value={widget[field]} onChange={(e) => handleLayoutChange(field, e.target.value)} onBlur={() => pushHistory()} className={inputCls} />
              </div>
            ))}
          </div>
          {/* Position Sliders for fine-tuning */}
          <div className="space-y-3 pt-2">
            <div>
              <div className="flex justify-between text-[9px] text-slate-400 mb-0.5 uppercase font-bold tracking-wider">
                <span>Slider X</span>
                <span className="font-mono">{widget.x} px</span>
              </div>
              <input
                type="range"
                min="0"
                max={selectedDevice.width}
                value={widget.x}
                onChange={(e) => handleLayoutChange('x', e.target.value)}
                onMouseUp={() => pushHistory()}
                className="w-full cursor-pointer accent-blue-500"
              />
            </div>
            <div>
              <div className="flex justify-between text-[9px] text-slate-400 mb-0.5 uppercase font-bold tracking-wider">
                <span>Slider Y</span>
                <span className="font-mono">{widget.y} px</span>
              </div>
              <input
                type="range"
                min="0"
                max={selectedDevice.height}
                value={widget.y}
                onChange={(e) => handleLayoutChange('y', e.target.value)}
                onMouseUp={() => pushHistory()}
                className="w-full cursor-pointer accent-blue-500"
              />
            </div>
          </div>
          {/* Rotation Angle Control */}
          <div className="pt-3 border-t border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <PropLabel>Rotation Angle</PropLabel>
              <span className="text-[10px] font-mono text-blue-400 font-bold">
                {widget.rotation !== undefined ? widget.rotation : (widget.props?.rotation || 0)}°
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min="0"
                max="360"
                step="15"
                value={widget.rotation !== undefined ? widget.rotation : (widget.props?.rotation || 0)}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  updateWidgetRotation(activeScreenId, widget.id, val);
                }}
                onMouseUp={() => pushHistory()}
                onTouchEnd={() => pushHistory()}
                className="flex-1 cursor-pointer accent-blue-500"
              />
              <input
                type="number"
                min="0"
                max="360"
                value={widget.rotation !== undefined ? widget.rotation : (widget.props?.rotation || 0)}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10) || 0;
                  updateWidgetRotation(activeScreenId, widget.id, val);
                }}
                onBlur={() => pushHistory()}
                className="w-16 px-2 py-1 bg-slate-950 border border-slate-800 rounded text-xs text-slate-200 font-mono text-center"
              />
            </div>
            {/* Quick 90 deg preset buttons */}
            <div className="grid grid-cols-4 gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  const cur = widget.rotation !== undefined ? widget.rotation : (widget.props?.rotation || 0);
                  updateWidgetRotation(activeScreenId, widget.id, cur - 90);
                  pushHistory();
                }}
                className="py-1 px-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-[10px] font-mono font-bold flex items-center justify-center gap-1 transition"
                title="Rotate -90° counter-clockwise"
              >
                ⟲ -90°
              </button>
              <button
                type="button"
                onClick={() => {
                  const cur = widget.rotation !== undefined ? widget.rotation : (widget.props?.rotation || 0);
                  updateWidgetRotation(activeScreenId, widget.id, cur + 90);
                  pushHistory();
                }}
                className="py-1 px-1.5 rounded bg-blue-600/30 hover:bg-blue-600 border border-blue-500/40 text-blue-300 hover:text-white text-[10px] font-mono font-bold flex items-center justify-center gap-1 transition"
                title="Rotate +90° clockwise (Shortcut: 'R')"
              >
                ⟳ +90°
              </button>
              <button
                type="button"
                onClick={() => {
                  updateWidgetRotation(activeScreenId, widget.id, 180);
                  pushHistory();
                }}
                className="py-1 px-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-[10px] font-mono font-bold flex items-center justify-center gap-1 transition"
                title="Set rotation to 180°"
              >
                180°
              </button>
              <button
                type="button"
                onClick={() => {
                  updateWidgetRotation(activeScreenId, widget.id, 0);
                  pushHistory();
                }}
                className="py-1 px-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white text-[10px] font-mono font-bold flex items-center justify-center gap-1 transition"
                title="Reset rotation to 0°"
              >
                Reset 0°
              </button>
            </div>
            <p className="text-[9px] text-slate-500 flex items-center gap-1">
              <span>💡</span> Press <kbd className="px-1 py-0.2 bg-slate-800 text-slate-300 rounded border border-slate-700 font-mono font-bold">R</kbd> on canvas to rotate by +90°.
            </p>
          </div>

          <div className="flex gap-4 pt-1">
            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer" title="Prevent widget from being dragged or resized on canvas">
              <input type="checkbox" checked={widget.locked} onChange={() => { toggleWidgetLock(activeScreenId, widget.id); pushHistory(); }} className="rounded bg-slate-950 border-slate-800 text-blue-600 focus:ring-0" />
              <span>Lock Position</span>
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input type="checkbox" checked={widget.visible} onChange={() => { toggleWidgetVisibility(activeScreenId, widget.id); pushHistory(); }} className="rounded bg-slate-950 border-slate-800 text-blue-600 focus:ring-0" />
              <span>Visible</span>
            </label>
          </div>
        </Section>

        <Divider />

        {/* Style — per widget type */}
        <Section title="Style">
          {/* SMART NAV BAR */}
          {widget.type === 'navbar' && (
            <div className="space-y-4">
              <div className="p-3 bg-gradient-to-r from-blue-950/40 to-indigo-950/30 border border-blue-500/30 rounded-xl space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-blue-300">
                  <span>━</span>
                  <span>Smart Gesture Indicator Pill</span>
                </div>
                <p className="text-[10px] text-slate-400 leading-relaxed">
                  Bilah navigasi pintar di bagian bawah layar. Di LVGL firmware, otomatis dilengkapi fungsi:
                </p>
                <ul className="text-[10px] text-slate-300 space-y-1 list-disc pl-4 font-medium">
                  <li><strong>Swipe Up</strong>: Kembali ke Home Screen dari mana pun.</li>
                  <li><strong>Swipe Side / Tap</strong>: Kembali (Back) ke screen sebelumnya.</li>
                </ul>
              </div>

              <div>
                <PropLabel>Pill Bar Color</PropLabel>
                <CompactColorInput
                  label="Bar Color"
                  value={widget.props.bgColor || 'rgba(255, 255, 255, 0.45)'}
                  onChange={(col) => handlePropChange('bgColor', col)}
                  onBlur={() => pushHistory()}
                  projectColors={projectColors}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <PropLabel>Corner Radius</PropLabel>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={widget.props.borderRadius ?? 3}
                    onChange={(e) => handlePropChange('borderRadius', parseInt(e.target.value, 10))}
                    onBlur={() => pushHistory()}
                    className={inputCls}
                  />
                </div>
                <div>
                  <PropLabel>Opacity</PropLabel>
                  <input
                    type="range"
                    min="0.1"
                    max="1"
                    step="0.05"
                    value={widget.props.opacity ?? 1}
                    onChange={(e) => handlePropChange('opacity', parseFloat(e.target.value))}
                    onMouseUp={() => pushHistory()}
                    className="w-full accent-blue-500 cursor-pointer mt-2"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TEXT */}
          {widget.type === 'text' && (
            <div className="space-y-3">
              <div><PropLabel>Text Content</PropLabel><input type="text" value={widget.props.text || ''} onChange={(e) => handlePropChange('text', e.target.value)} onBlur={() => pushHistory()} className={inputCls} /></div>
              <FontSelector value={widget.props.fontFamily} onChange={(val) => handlePropChange('fontFamily', val)} onBlur={() => pushHistory()} />
              <div className="grid grid-cols-2 gap-3">
                <FontStyleSelector value={widget.props.fontStyle} onChange={(val) => handlePropChange('fontStyle', val)} onBlur={() => pushHistory()} />
                <div><PropLabel>Letter Spacing</PropLabel><input type="number" value={widget.props.letterSpacing || 0} onChange={(e) => handlePropChange('letterSpacing', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><PropLabel>Font Size</PropLabel><input type="number" value={widget.props.fontSize || 16} onChange={(e) => handlePropChange('fontSize', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
                <div><PropLabel>Color</PropLabel><input type="color" value={widget.props.color || '#ffffff'} onChange={(e) => handlePropChange('color', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <PropLabel>Align</PropLabel>
                  <select value={widget.props.align || 'center'} onChange={(e) => handlePropChange('align', e.target.value)} onBlur={() => pushHistory()} className={selectCls}>
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                  </select>
                </div>
                <div>
                  <PropLabel>Opacity</PropLabel>
                  <input type="range" min="0" max="1" step="0.05" value={widget.props.opacity ?? 1} onChange={(e) => handlePropChange('opacity', parseFloat(e.target.value))} onMouseUp={() => pushHistory()} className="w-full accent-blue-500 cursor-pointer" />
                </div>
              </div>
            </div>
          )}

          {/* BUTTON */}
          {widget.type === 'button' && (
            <div className="space-y-3">
              {/* Presets */}
              <div>
                <PropLabel>Style Presets</PropLabel>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={() => {
                      handlePropChange('fillGradient', ['#10b981', '#059669']);
                      handlePropChange('borderRadius', 26);
                      handlePropChange('labelColor', '#ffffff');
                      handlePropChange('shadowBlur', 14);
                      handlePropChange('shadowColor', '#10b981');
                      handlePropChange('shadowOpacity', 0.4);
                      pushHistory();
                    }}
                    className="p-1.5 rounded bg-emerald-950/60 border border-emerald-500/40 text-[10px] text-emerald-300 hover:bg-emerald-900/60 transition font-bold"
                  >
                    🚀 Gradient CTA
                  </button>
                  <button
                    onClick={() => {
                      handlePropChange('fillGradient', null);
                      handlePropChange('bgColor', '#0f172a');
                      handlePropChange('borderColor', 'rgba(255, 255, 255, 0.15)');
                      handlePropChange('borderSize', 1);
                      handlePropChange('borderRadius', 16);
                      handlePropChange('opacity', 0.85);
                      handlePropChange('shadowBlur', 0);
                      pushHistory();
                    }}
                    className="p-1.5 rounded bg-slate-900 border border-slate-700 text-[10px] text-slate-200 hover:bg-slate-800 transition font-bold"
                  >
                    🪟 Glass Button
                  </button>
                  <button
                    onClick={() => {
                      handlePropChange('fillGradient', null);
                      handlePropChange('bgColor', '#1e293b');
                      handlePropChange('borderRadius', 18);
                      handlePropChange('labelColor', '#ffffff');
                      handlePropChange('opacity', 1);
                      pushHistory();
                    }}
                    className="p-1.5 rounded bg-slate-800/80 border border-slate-700 text-[10px] text-slate-300 hover:bg-slate-700 transition font-bold"
                  >
                    📱 Control Tile
                  </button>
                  <button
                    onClick={() => {
                      handlePropChange('fillGradient', null);
                      handlePropChange('bgColor', '#2563eb');
                      handlePropChange('borderRadius', 6);
                      handlePropChange('labelColor', '#ffffff');
                      handlePropChange('opacity', 1);
                      pushHistory();
                    }}
                    className="p-1.5 rounded bg-blue-900/60 border border-blue-600/40 text-[10px] text-blue-300 hover:bg-blue-800/60 transition font-bold"
                  >
                    🔵 Solid Action
                  </button>
                </div>
              </div>

              <div><PropLabel>Label</PropLabel><input type="text" value={widget.props.label || ''} onChange={(e) => handlePropChange('label', e.target.value)} onBlur={() => pushHistory()} className={inputCls} /></div>
              
              {/* Icon in Button */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <PropLabel>Button Icon</PropLabel>
                  {widget.props.icon && (
                    <button onClick={() => { handlePropChange('icon', null); pushHistory(); }} className="text-[9px] text-red-400 hover:text-red-300 transition font-bold">✕ Remove Icon</button>
                  )}
                </div>
                {widget.props.icon ? (
                  <div className="flex items-center gap-2 p-2 bg-slate-950 rounded border border-slate-800">
                    <img src={widget.props.icon} alt="Icon" className="w-6 h-6 object-contain" />
                    <span className="text-[11px] text-slate-300 truncate flex-1">Vector SVG Icon</span>
                    <button
                      onClick={() => { setIconPickerTarget('button'); setIsIconPickerOpen(true); }}
                      className="text-[10px] px-2 py-0.5 rounded bg-blue-600 text-white font-bold hover:bg-blue-500 transition"
                    >
                      Change
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => { setIconPickerTarget('button'); setIsIconPickerOpen(true); }}
                    className="w-full py-1.5 px-2.5 rounded bg-slate-950 hover:bg-blue-600/10 border border-dashed border-slate-700 hover:border-blue-500 text-[11px] text-slate-300 hover:text-blue-300 font-medium transition flex items-center justify-center gap-1.5"
                  >
                    <span>✦</span>
                    <span>Choose Vector Icon</span>
                  </button>
                )}
              </div>

              {widget.props.icon && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <PropLabel>Button Layout</PropLabel>
                    <select
                      value={widget.props.layout || ((widget.height || 0) >= 60 ? 'vertical' : 'horizontal')}
                      onChange={(e) => {
                        handlePropChange('layout', e.target.value);
                        pushHistory();
                      }}
                      className={selectCls}
                    >
                      <option value="vertical">Vertical Tile</option>
                      <option value="horizontal">Horizontal</option>
                      <option value="icon_only">Icon Only</option>
                    </select>
                  </div>
                  <div>
                    <PropLabel>Icon Size</PropLabel>
                    <input
                      type="number"
                      value={widget.props.iconSize || 24}
                      onChange={(e) => {
                        handlePropChange('iconSize', parseInt(e.target.value, 10) || 24);
                      }}
                      onBlur={() => pushHistory()}
                      className={inputCls}
                    />
                  </div>
                </div>
              )}

              <FontSelector value={widget.props.fontFamily} onChange={(val) => handlePropChange('fontFamily', val)} onBlur={() => pushHistory()} />
              <div className="grid grid-cols-2 gap-3">
                <FontStyleSelector value={widget.props.fontStyle} onChange={(val) => handlePropChange('fontStyle', val)} onBlur={() => pushHistory()} />
                <div><PropLabel>Font Size</PropLabel><input type="number" value={widget.props.fontSize || 14} onChange={(e) => handlePropChange('fontSize', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
              </div>

              {/* Gradient Banner if gradient is currently active */}
              {widget.props.fillGradient && Array.isArray(widget.props.fillGradient) && widget.props.fillGradient.length >= 2 && (
                <div className="p-2.5 rounded-xl bg-blue-950/60 border border-blue-500/40 space-y-2">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-cyan-300 font-bold flex items-center gap-1">
                      <span>🌈</span> Gradient Fill Aktif
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        updateWidgetProps(activeScreenId, widget.id, {
                          bgColor: widget.props.fillGradient?.[0] || '#2563eb',
                          fillGradient: null,
                        });
                        pushHistory();
                      }}
                      className="text-[9.5px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white transition font-semibold cursor-pointer border border-slate-700"
                      title="Hapus gradient dan gunakan warna solid biasa"
                    >
                      ✕ Ganti ke Solid
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <PropLabel>Gradient Start</PropLabel>
                      <input
                        type="color"
                        value={widget.props.fillGradient[0]}
                        onChange={(e) => {
                          handlePropChange('fillGradient', [e.target.value, widget.props.fillGradient[1]]);
                        }}
                        onBlur={() => pushHistory()}
                        className="w-full h-7 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer"
                      />
                    </div>
                    <div>
                      <PropLabel>Gradient End</PropLabel>
                      <input
                        type="color"
                        value={widget.props.fillGradient[1]}
                        onChange={(e) => {
                          handlePropChange('fillGradient', [widget.props.fillGradient[0], e.target.value]);
                        }}
                        onBlur={() => pushHistory()}
                        className="w-full h-7 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Solid Colors with Compact Color Inputs & Attached Datalist */}
              <div className="grid grid-cols-2 gap-3">
                <CompactColorInput
                  label="Bg Color (Solid)"
                  value={widget.props.bgColor || (widget.props.fillGradient?.[0] || '#2563eb')}
                  onChange={(col) => {
                    updateWidgetProps(activeScreenId, widget.id, {
                      bgColor: col,
                      fillGradient: null, // Clear gradient so solid color takes immediate effect!
                    });
                  }}
                  onBlur={() => pushHistory()}
                  projectColors={projectColors}
                />
                <CompactColorInput
                  label="Label Color"
                  value={widget.props.labelColor || '#ffffff'}
                  onChange={(col) => handlePropChange('labelColor', col)}
                  onBlur={() => pushHistory()}
                  projectColors={projectColors}
                />
              </div>

              {/* Corner Radius & Shape Presets */}
              <div className="space-y-2 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
                <div className="flex justify-between items-center text-[10px] text-slate-200 font-bold uppercase tracking-wider">
                  <span>Pilihan Bentuk Tombol (Shape)</span>
                  <span className="font-mono text-blue-400">{widget.props.borderRadius ?? 4} px</span>
                </div>

                {/* Quick Shape Buttons */}
                <div className="grid grid-cols-4 gap-1">
                  {[
                    { label: 'Kotak', icon: '⬛', r: 0 },
                    { label: 'Smooth', icon: '▢', r: 10 },
                    { label: 'Kapsul', icon: '💊', r: 26 },
                    { label: 'Bulat', icon: '⚪', r: 120 },
                  ].map((shape) => {
                    const isCur = (widget.props.borderRadius ?? 4) === shape.r;
                    return (
                      <button
                        key={shape.label}
                        type="button"
                        onClick={() => {
                          handlePropChange('borderRadius', shape.r);
                          pushHistory();
                        }}
                        className={`py-1.5 px-1 rounded text-[9.5px] font-bold transition flex flex-col items-center gap-0.5 cursor-pointer border ${
                          isCur
                            ? 'bg-blue-600 text-white border-blue-400 shadow-md shadow-blue-500/30 ring-1 ring-blue-400'
                            : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-800'
                        }`}
                      >
                        <span className="text-xs">{shape.icon}</span>
                        <span>{shape.label}</span>
                      </button>
                    );
                  })}
                </div>

                <input
                  type="range"
                  min="0"
                  max="120"
                  value={widget.props.borderRadius ?? 4}
                  onChange={(e) => handlePropChange('borderRadius', parseInt(e.target.value, 10))}
                  onMouseUp={() => pushHistory()}
                  className="w-full accent-blue-500 cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <PropLabel>Opacity</PropLabel>
                  <input type="range" min="0" max="1" step="0.05" value={widget.props.opacity ?? 1} onChange={(e) => handlePropChange('opacity', parseFloat(e.target.value))} onMouseUp={() => pushHistory()} className="w-full accent-blue-500 cursor-pointer" />
                </div>
                <div><PropLabel>Letter Spacing</PropLabel><input type="number" value={widget.props.letterSpacing || 0} onChange={(e) => handlePropChange('letterSpacing', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
              </div>
            </div>
          )}

          {/* RECT / CONTAINER */}
          {widget.type === 'rect' && (
            <div className="space-y-3">
              {/* Presets */}
              <div>
                <PropLabel>Style Presets</PropLabel>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={() => {
                      handlePropChange('bgColor', '#0f172a');
                      handlePropChange('borderColor', 'rgba(255, 255, 255, 0.15)');
                      handlePropChange('borderSize', 1);
                      handlePropChange('borderRadius', 16);
                      handlePropChange('opacity', 0.65);
                      handlePropChange('fillGradient', null);
                      handlePropChange('shadowBlur', 0);
                      pushHistory();
                    }}
                    className="p-1.5 rounded bg-slate-900 border border-slate-700 text-[10px] text-slate-200 hover:bg-slate-800 transition font-bold"
                  >
                    🪟 Frosted Glass
                  </button>
                  <button
                    onClick={() => {
                      handlePropChange('bgColor', '#0f172a');
                      handlePropChange('borderColor', 'rgba(255, 255, 255, 0.10)');
                      handlePropChange('borderSize', 1);
                      handlePropChange('borderRadius', 18);
                      handlePropChange('opacity', 0.85);
                      handlePropChange('fillGradient', null);
                      handlePropChange('shadowBlur', 0);
                      pushHistory();
                    }}
                    className="p-1.5 rounded bg-slate-950 border border-slate-800 text-[10px] text-slate-300 hover:bg-slate-900 transition font-bold"
                  >
                    🌙 Dark Tile
                  </button>
                  <button
                    onClick={() => {
                      handlePropChange('bgColor', '#0c1a24');
                      handlePropChange('borderColor', '#06b6d4');
                      handlePropChange('borderSize', 2);
                      handlePropChange('borderRadius', 16);
                      handlePropChange('shadowBlur', 14);
                      handlePropChange('shadowColor', '#06b6d4');
                      handlePropChange('shadowOpacity', 0.4);
                      handlePropChange('opacity', 1);
                      pushHistory();
                    }}
                    className="p-1.5 rounded bg-cyan-950/40 border border-cyan-500/40 text-[10px] text-cyan-300 hover:bg-cyan-900/60 transition font-bold"
                  >
                    ⚡ Neon Glow
                  </button>
                  <button
                    onClick={() => {
                      handlePropChange('fillGradient', ['#0f2b3e', '#0c1e2e']);
                      handlePropChange('borderColor', 'rgba(255, 255, 255, 0.15)');
                      handlePropChange('borderSize', 1);
                      handlePropChange('borderRadius', 16);
                      handlePropChange('opacity', 1);
                      handlePropChange('shadowBlur', 0);
                      pushHistory();
                    }}
                    className="p-1.5 rounded bg-sky-950/40 border border-sky-600/40 text-[10px] text-sky-300 hover:bg-sky-900/60 transition font-bold"
                  >
                    🌈 Gradient Card
                  </button>
                </div>
              </div>

              {/* Fill & Border Colors */}
              <div className="grid grid-cols-2 gap-3">
                <div><PropLabel>Fill Color</PropLabel><input type="color" value={widget.props.bgColor || '#1e293b'} onChange={(e) => handlePropChange('bgColor', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
                <div><PropLabel>Border Color</PropLabel><input type="color" value={widget.props.borderColor || '#3b82f6'} onChange={(e) => handlePropChange('borderColor', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div><PropLabel>Border Width</PropLabel><input type="number" value={widget.props.borderSize ?? 1} onChange={(e) => handlePropChange('borderSize', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
                <div>
                  <PropLabel>Opacity ({Math.round((widget.props.opacity ?? 1) * 100)}%)</PropLabel>
                  <input type="range" min="0" max="1" step="0.05" value={widget.props.opacity ?? 1} onChange={(e) => handlePropChange('opacity', parseFloat(e.target.value))} onMouseUp={() => pushHistory()} className="w-full accent-blue-500 cursor-pointer" />
                </div>
              </div>

              {/* Corner Radius with Interactive Slider & Quick Pills */}
              <div className="space-y-1.5 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
                <div className="flex justify-between items-center text-[10px] text-slate-200 font-bold uppercase tracking-wider">
                  <span>Corner Radius</span>
                  <span className="font-mono text-blue-400">{widget.props.borderRadius || 0} px</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="120"
                  value={widget.props.borderRadius || 0}
                  onChange={(e) => handlePropChange('borderRadius', parseInt(e.target.value, 10))}
                  onMouseUp={() => pushHistory()}
                  className="w-full accent-blue-500 cursor-pointer"
                />
                <div className="flex gap-1 pt-1">
                  {[0, 8, 16, 26, 120].map((r) => (
                    <button
                      key={r}
                      onClick={() => { handlePropChange('borderRadius', r); pushHistory(); }}
                      className={`flex-1 py-1 text-[9px] rounded font-mono font-bold transition ${
                        (widget.props.borderRadius || 0) === r
                          ? 'bg-blue-600 text-white shadow'
                          : 'bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800'
                      }`}
                    >
                      {r === 120 ? '120px (Bezel)' : `${r}px`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Shadow / Glow Controls */}
              <div className="space-y-2 pt-2 border-t border-slate-800/80">
                <div className="flex items-center justify-between">
                  <PropLabel>Glow / Shadow</PropLabel>
                  <label className="flex items-center gap-1.5 text-[10px] text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={(widget.props.shadowBlur || 0) > 0}
                      onChange={(e) => {
                        handlePropChange('shadowBlur', e.target.checked ? 12 : 0);
                        handlePropChange('shadowOpacity', e.target.checked ? 0.4 : 0);
                        pushHistory();
                      }}
                      className="rounded bg-slate-950 border-slate-800 text-blue-600 focus:ring-0"
                    />
                    <span>Enable Glow</span>
                  </label>
                </div>
                {(widget.props.shadowBlur || 0) > 0 && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <PropLabel>Glow Blur</PropLabel>
                      <input type="number" min="1" max="40" value={widget.props.shadowBlur || 12} onChange={(e) => handlePropChange('shadowBlur', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} />
                    </div>
                    <div>
                      <PropLabel>Glow Color</PropLabel>
                      <input type="color" value={widget.props.shadowColor || '#3b82f6'} onChange={(e) => handlePropChange('shadowColor', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* IMAGE */}
          {widget.type === 'image' && (
            <div className="space-y-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <PropLabel>Image Asset Source</PropLabel>
                  {widget.props.src && (
                    <button onClick={() => { handlePropChange('src', ''); pushHistory(); }} className="text-[9px] text-red-400 hover:text-red-300 transition font-bold">✕ Remove</button>
                  )}
                </div>

                {/* Direct Vector Icon Library Chooser Button */}
                <button
                  onClick={() => { setIconPickerTarget('image'); setIsIconPickerOpen(true); }}
                  className="w-full py-2 px-3 rounded-lg bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/40 text-xs text-blue-300 font-bold transition flex items-center justify-center gap-2 shadow-sm"
                >
                  <span className="text-sm">✦</span>
                  <span>Choose from Vector Icon Library</span>
                </button>

                {widget.props.src ? (
                  <div className="relative w-full h-24 rounded-lg overflow-hidden border border-slate-700 bg-slate-950 flex items-center justify-center p-2">
                    <img src={widget.props.src} alt="Widget img" className="w-full h-full object-contain" />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 hover:opacity-100 transition gap-2">
                      <button
                        onClick={() => { setIconPickerTarget('image'); setIsIconPickerOpen(true); }}
                        className="cursor-pointer text-[10px] font-bold text-white bg-blue-600 hover:bg-blue-500 px-2.5 py-1 rounded transition"
                      >
                        Icon Library
                      </button>
                      <label htmlFor={`img-src-${widget.id}`} className="cursor-pointer text-[10px] font-bold text-slate-200 bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded transition">
                        Upload
                      </label>
                    </div>
                  </div>
                ) : (
                  <label htmlFor={`img-src-${widget.id}`} className="flex flex-col items-center justify-center gap-1.5 w-full h-16 border border-dashed border-slate-700 hover:border-blue-500 rounded cursor-pointer transition group bg-slate-950/60 hover:bg-blue-600/5">
                    <span className="text-xl group-hover:scale-110 transition">🖼</span>
                    <span className="text-[10px] text-slate-400 group-hover:text-blue-400 transition font-medium">Or Upload Custom PNG / JPG / WebP</span>
                  </label>
                )}
                <input id={`img-src-${widget.id}`} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = (ev) => { handlePropChange('src', ev.target.result); pushHistory(); };
                  reader.readAsDataURL(file);
                  e.target.value = '';
                }} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <PropLabel>Opacity</PropLabel>
                  <input type="range" min="0" max="1" step="0.05" value={widget.props.opacity ?? 1} onChange={(e) => handlePropChange('opacity', parseFloat(e.target.value))} onMouseUp={() => pushHistory()} className="w-full accent-blue-500 cursor-pointer" />
                </div>
                <div>
                  <PropLabel>Border Radius</PropLabel>
                  <input type="number" value={widget.props.borderRadius || 0} onChange={(e) => handlePropChange('borderRadius', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} />
                </div>
              </div>
            </div>
          )}

          {/* CLOCK HOUR / MINUTE / SEPARATOR (split clock sub-widgets) */}
          {(widget.type === 'clock_hour' || widget.type === 'clock_minute' || widget.type === 'clock_separator') && (
            <div className="space-y-3">
              <div><PropLabel>Display Text</PropLabel><input type="text" value={widget.props.text || ''} onChange={(e) => handlePropChange('text', e.target.value)} onBlur={() => pushHistory()} className={inputCls} /></div>
              <FontSelector value={widget.props.fontFamily} onChange={(val) => handlePropChange('fontFamily', val)} onBlur={() => pushHistory()} />
              <div className="grid grid-cols-2 gap-3">
                <FontStyleSelector value={widget.props.fontStyle} onChange={(val) => handlePropChange('fontStyle', val)} onBlur={() => pushHistory()} />
                <div><PropLabel>Letter Spacing</PropLabel><input type="number" value={widget.props.letterSpacing || 0} onChange={(e) => handlePropChange('letterSpacing', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><PropLabel>Font Size</PropLabel><input type="number" value={widget.props.fontSize || 36} onChange={(e) => handlePropChange('fontSize', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
                <div><PropLabel>Color</PropLabel><input type="color" value={widget.props.color || '#ffffff'} onChange={(e) => handlePropChange('color', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
              </div>
            </div>
          )}

          {/* CLOCK — Digital / Analog tabs */}
          {widget.type === 'clock' && (
            <div className="space-y-4">
              {/* Mode Tabs */}
              <div className="flex gap-1 p-1 bg-slate-950 rounded border border-slate-800">
                {['digital', 'analog'].map((mode) => (
                  <button
                    key={mode}
                    onClick={() => { handlePropChange('clockMode', mode); pushHistory(); }}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded transition-all capitalize ${effectiveClockTab === mode ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    {mode === 'digital' ? '⊡ Digital' : '⊙ Analog'}
                  </button>
                ))}
              </div>

              {/* Digital Controls */}
              {effectiveClockTab === 'digital' && (
                <div className="space-y-2">
                  <FontSelector value={widget.props.fontFamily} onChange={(val) => handlePropChange('fontFamily', val)} onBlur={() => pushHistory()} />
                  <ClockElementRow label="Hours (HH)" color={widget.props.hourColor || '#ffffff'} colorKey="hourColor" fontSize={widget.props.hourFontSize || 36} fontSizeKey="hourFontSize" fontStyle={widget.props.hourFontStyle || 'bold'} fontStyleKey="hourFontStyle" onPropChange={handlePropChange} onBlur={() => pushHistory()} />
                  {/* Separator */}
                  <div className="border border-slate-800 rounded overflow-hidden">
                    <div className="px-3 py-2 bg-slate-950 flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-300">Separator</span>
                      <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer">
                        <input type="checkbox" checked={widget.props.separatorVisible !== false} onChange={(e) => { handlePropChange('separatorVisible', e.target.checked); pushHistory(); }} className="rounded bg-slate-800 border-slate-700 text-blue-600 focus:ring-0" />
                        <span>Show</span>
                      </label>
                    </div>
                    {widget.props.separatorVisible !== false && (
                      <div className="px-3 pb-3 pt-2 bg-slate-900/50 space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <PropLabel>Character</PropLabel>
                            <select value={widget.props.separatorChar || ':'} onChange={(e) => handlePropChange('separatorChar', e.target.value)} onBlur={() => pushHistory()} className={selectCls}>
                              <option value=":">: (Colon)</option>
                              <option value=".">. (Dot)</option>
                              <option value="-">- (Dash)</option>
                              <option value=" ">  (Space)</option>
                            </select>
                          </div>
                          <div>
                            <PropLabel>Color</PropLabel>
                            <input type="color" value={widget.props.separatorColor || '#94a3b8'} onChange={(e) => handlePropChange('separatorColor', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <ClockElementRow label="Minutes (MM)" color={widget.props.minuteColor || '#3b82f6'} colorKey="minuteColor" fontSize={widget.props.minuteFontSize || 36} fontSizeKey="minuteFontSize" fontStyle={widget.props.minuteFontStyle || 'bold'} fontStyleKey="minuteFontStyle" onPropChange={handlePropChange} onBlur={() => pushHistory()} />
                  {/* Seconds toggle */}
                  <div className="border border-slate-800 rounded overflow-hidden">
                    <div className="px-3 py-2 bg-slate-950 flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-300">Seconds (SS)</span>
                      <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer">
                        <input type="checkbox" checked={widget.props.showSeconds || false} onChange={(e) => { handlePropChange('showSeconds', e.target.checked); pushHistory(); }} className="rounded bg-slate-800 border-slate-700 text-blue-600 focus:ring-0" />
                        <span>Show</span>
                      </label>
                    </div>
                    {widget.props.showSeconds && (
                      <div className="px-3 pb-3 pt-2 bg-slate-900/50">
                        <ClockElementRow label="Seconds" color={widget.props.secColor || '#ef4444'} colorKey="secColor" fontSize={widget.props.secFontSize || 20} fontSizeKey="secFontSize" fontStyle={widget.props.secFontStyle || 'bold'} fontStyleKey="secFontStyle" onPropChange={handlePropChange} onBlur={() => pushHistory()} />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Analog Controls */}
              {effectiveClockTab === 'analog' && (
                <div className="space-y-4">
                  {/* Dial background */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <PropLabel>Dial Background (PNG)</PropLabel>
                      {widget.props.dialImageUrl && (
                        <button onClick={() => { handlePropChange('dialImageUrl', null); pushHistory(); }} className="text-[9px] text-red-400 hover:text-red-300 transition font-bold">✕ Remove</button>
                      )}
                    </div>
                    {widget.props.dialImageUrl ? (
                      <div className="relative w-full h-16 rounded overflow-hidden border border-slate-700 bg-slate-950 flex items-center justify-center p-1">
                        <img src={widget.props.dialImageUrl} alt="Dial" className="h-full object-contain" />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 hover:opacity-100 transition">
                          <label htmlFor={`dial-img-${widget.id}`} className="cursor-pointer text-[9px] font-bold text-white bg-blue-600 px-2 py-0.5 rounded">Replace</label>
                        </div>
                      </div>
                    ) : (
                      <label htmlFor={`dial-img-${widget.id}`} className="flex items-center justify-center gap-1.5 w-full h-10 border border-dashed border-slate-700 hover:border-blue-500 rounded cursor-pointer transition bg-slate-950/60 text-[10px] text-slate-400 hover:text-blue-400 hover:bg-blue-600/5">
                        <span>➕ Upload Dial Image (PNG)</span>
                      </label>
                    )}
                    <input id={`dial-img-${widget.id}`} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = (ev) => { handlePropChange('dialImageUrl', ev.target.result); pushHistory(); }; reader.readAsDataURL(file); e.target.value = ''; }} />
                    {!widget.props.dialImageUrl && (
                      <div className="grid grid-cols-2 gap-3">
                        <div><PropLabel>Fill Color</PropLabel><input type="color" value={widget.props.dialColor || '#1e293b'} onChange={(e) => handlePropChange('dialColor', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
                        <div><PropLabel>Border Color</PropLabel><input type="color" value={widget.props.dialBorderColor || '#475569'} onChange={(e) => handlePropChange('dialBorderColor', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
                      </div>
                    )}
                    {widget.props.dialImageUrl && (
                      <div><PropLabel>Border Color (ring)</PropLabel><input type="color" value={widget.props.dialBorderColor || '#475569'} onChange={(e) => handlePropChange('dialBorderColor', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
                    )}
                  </div>

                  {/* Dial Numbers */}
                  <div className="border border-slate-800 rounded overflow-hidden">
                    <div className="px-3 py-2 bg-slate-950 flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-300">Dial Numbers (1–12)</span>
                      <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer">
                        <input type="checkbox" checked={widget.props.showDialNumbers === true} onChange={(e) => { handlePropChange('showDialNumbers', e.target.checked); pushHistory(); }} className="rounded bg-slate-800 border-slate-700 text-blue-600 focus:ring-0" />
                        <span>Show</span>
                      </label>
                    </div>
                    {widget.props.showDialNumbers && (
                      <div className="px-3 pb-3 pt-2 bg-slate-900/50 space-y-3">
                        <FontSelector value={widget.props.dialNumberFontFamily} onChange={(val) => handlePropChange('dialNumberFontFamily', val)} onBlur={() => pushHistory()} />
                        <div className="grid grid-cols-2 gap-3">
                          <div><PropLabel>Color</PropLabel><input type="color" value={widget.props.dialNumberColor || '#94a3b8'} onChange={(e) => handlePropChange('dialNumberColor', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
                          <div><PropLabel>Size (px)</PropLabel><input type="number" min="6" max="24" value={widget.props.dialNumberFontSize || 11} onChange={(e) => handlePropChange('dialNumberFontSize', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Hands */}
                  <div className="space-y-2">
                    <PropLabel>Custom Hands</PropLabel>
                    <HandSettingsRow label="Hour Hand" color={widget.props.handHourColor || '#ffffff'} colorKey="handHourColor" imageUrl={widget.props.handHourImageUrl} imageUrlKey="handHourImageUrl" width={widget.props.handHourWidth} widthKey="handHourWidth" height={widget.props.handHourHeight} heightKey="handHourHeight" pivotX={widget.props.handHourPivotX} pivotXKey="handHourPivotX" pivotY={widget.props.handHourPivotY} pivotYKey="handHourPivotY" onPropChange={handlePropChange} onBlur={() => pushHistory()} pushHistory={pushHistory} widgetId={widget.id} />
                    <HandSettingsRow label="Minute Hand" color={widget.props.handMinuteColor || '#3b82f6'} colorKey="handMinuteColor" imageUrl={widget.props.handMinuteImageUrl} imageUrlKey="handMinuteImageUrl" width={widget.props.handMinuteWidth} widthKey="handMinuteWidth" height={widget.props.handMinuteHeight} heightKey="handMinuteHeight" pivotX={widget.props.handMinutePivotX} pivotXKey="handMinutePivotX" pivotY={widget.props.handMinutePivotY} pivotYKey="handMinutePivotY" onPropChange={handlePropChange} onBlur={() => pushHistory()} pushHistory={pushHistory} widgetId={widget.id} />
                    {widget.props.showAnalogSeconds !== false && (
                      <HandSettingsRow label="Second Hand" color={widget.props.handSecondColor || '#ef4444'} colorKey="handSecondColor" imageUrl={widget.props.handSecondImageUrl} imageUrlKey="handSecondImageUrl" width={widget.props.handSecondWidth} widthKey="handSecondWidth" height={widget.props.handSecondHeight} heightKey="handSecondHeight" pivotX={widget.props.handSecondPivotX} pivotXKey="handSecondPivotX" pivotY={widget.props.handSecondPivotY} pivotYKey="handSecondPivotY" onPropChange={handlePropChange} onBlur={() => pushHistory()} pushHistory={pushHistory} widgetId={widget.id} />
                    )}
                  </div>

                  {/* Toggles */}
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                      <input type="checkbox" checked={widget.props.showTickMarks !== false} onChange={(e) => { handlePropChange('showTickMarks', e.target.checked); pushHistory(); }} className="rounded bg-slate-950 border-slate-800 text-blue-600 focus:ring-0" />
                      <span>Tick Marks</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                      <input type="checkbox" checked={widget.props.showAnalogSeconds !== false} onChange={(e) => { handlePropChange('showAnalogSeconds', e.target.checked); pushHistory(); }} className="rounded bg-slate-950 border-slate-800 text-blue-600 focus:ring-0" />
                      <span>Second Hand</span>
                    </label>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* DATE */}
          {widget.type === 'date' && (
            <div className="space-y-3">
              <div><PropLabel>Date Format</PropLabel>
                <select value={widget.props.dateFormat || 'Day, DD Mon'} onChange={(e) => handlePropChange('dateFormat', e.target.value)} onBlur={() => pushHistory()} className={selectCls}>
                  <option value="Day, DD Mon">Wednesday, 15 Jul</option>
                  <option value="YYYY-MM-DD">2026-07-15</option>
                  <option value="DD/MM/YYYY">15/07/2026</option>
                  <option value="Mon DD">Jul 15</option>
                </select>
              </div>
              <FontSelector value={widget.props.fontFamily} onChange={(val) => handlePropChange('fontFamily', val)} onBlur={() => pushHistory()} />
              <div className="grid grid-cols-2 gap-3">
                <FontStyleSelector value={widget.props.fontStyle} onChange={(val) => handlePropChange('fontStyle', val)} onBlur={() => pushHistory()} />
                <div><PropLabel>Letter Spacing</PropLabel><input type="number" value={widget.props.letterSpacing || 0} onChange={(e) => handlePropChange('letterSpacing', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><PropLabel>Font Size</PropLabel><input type="number" value={widget.props.fontSize || 14} onChange={(e) => handlePropChange('fontSize', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
                <div><PropLabel>Color</PropLabel><input type="color" value={widget.props.color || '#94a3b8'} onChange={(e) => handlePropChange('color', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
              </div>
            </div>
          )}

          {/* NOTIFICATION BAR */}
          {widget.type === 'notification_bar' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <PropLabel>Style Preset</PropLabel>
                  <select value={widget.props.barStyle || (widget.props.transparentBg ? 'transparent' : 'classic')} onChange={(e) => {
                    const val = e.target.value;
                    handlePropChange('barStyle', val);
                    handlePropChange('transparentBg', val === 'transparent');
                  }} onBlur={() => pushHistory()} className={selectCls}>
                    <option value="transparent">Transparent (Clean / No Pill)</option>
                    <option value="classic">Classic Solid</option>
                    <option value="glassmorphism">Glassmorphism</option>
                    <option value="neumorphism">Neumorphism</option>
                    <option value="neo-brutalism">Neo-Brutalism</option>
                  </select>
                </div>
                <div>
                  <PropLabel>Opacity</PropLabel>
                  <input type="range" min="0" max="1" step="0.1" value={widget.props.opacity !== undefined ? widget.props.opacity : 1} onChange={(e) => handlePropChange('opacity', parseFloat(e.target.value))} onMouseUp={() => pushHistory()} className="w-full cursor-pointer accent-blue-500" />
                </div>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-slate-950/60 border border-slate-800">
                <span className="text-xs text-slate-300 font-medium">Transparent Background</span>
                <input
                  type="checkbox"
                  checked={widget.props.transparentBg === true || widget.props.barStyle === 'transparent'}
                  onChange={(e) => {
                    const isTrans = e.target.checked;
                    handlePropChange('transparentBg', isTrans);
                    handlePropChange('barStyle', isTrans ? 'transparent' : 'classic');
                    pushHistory();
                  }}
                  className="rounded bg-slate-950 border-slate-800 text-blue-600 focus:ring-0 cursor-pointer"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><PropLabel>Icon Color</PropLabel><input type="color" value={widget.props.color || '#ffffff'} onChange={(e) => handlePropChange('color', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
                <div>
                  <PropLabel>Bar Bg</PropLabel>
                  <input
                    type="color"
                    disabled={widget.props.transparentBg === true || widget.props.barStyle === 'transparent'}
                    value={widget.props.bgColor || '#0f172a'}
                    onChange={(e) => handlePropChange('bgColor', e.target.value)}
                    onBlur={() => pushHistory()}
                    className={`w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer ${widget.props.transparentBg || widget.props.barStyle === 'transparent' ? 'opacity-40 cursor-not-allowed' : ''}`}
                  />
                </div>
              </div>
              <div>
                <PropLabel>Battery ({widget.props.batteryLevel ?? 80}%)</PropLabel>
                <input type="range" min="0" max="100" value={widget.props.batteryLevel ?? 80} onChange={(e) => handlePropChange('batteryLevel', parseInt(e.target.value, 10))} className="w-full cursor-pointer accent-blue-500" />
              </div>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer"><input type="checkbox" checked={widget.props.isCharging || false} onChange={(e) => { handlePropChange('isCharging', e.target.checked); pushHistory(); }} className="rounded bg-slate-950 border-slate-800 text-blue-600 focus:ring-0" /><span>Charging</span></label>
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer"><input type="checkbox" checked={widget.props.showWifi !== false} onChange={(e) => { handlePropChange('showWifi', e.target.checked); pushHistory(); }} className="rounded bg-slate-950 border-slate-800 text-blue-600 focus:ring-0" /><span>WiFi</span></label>
              </div>
            </div>
          )}

          {/* STATUS BAR MEMBER BANNER */}
          {(widget.type === 'status_clock' || widget.type === 'status_wifi' || widget.type === 'status_battery') && (
            <div className="p-2.5 rounded-xl bg-cyan-950/40 border border-cyan-500/30 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs text-cyan-200 font-bold">
                <span>📶</span>
                <span>Status Bar Member</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const sbar = (widgets[activeScreenId] || []).find((w) => w.type === 'notification_bar');
                  if (sbar) {
                    selectWidget(sbar.id);
                  } else {
                    selectWidget(null);
                  }
                }}
                className="text-[10px] px-2 py-1 rounded bg-cyan-600/30 hover:bg-cyan-600/50 text-cyan-200 border border-cyan-500/40 font-bold transition cursor-pointer"
                title="Buka pengaturan master status bar (warna, transparansi, baterai, wifi)"
              >
                Master Settings →
              </button>
            </div>
          )}

          {/* STATUS CLOCK */}
          {widget.type === 'status_clock' && (
            <div className="space-y-3">
              <div>
                <PropLabel>Alignment Position</PropLabel>
                <select value={widget.props.positionMode || 'left'} onChange={(e) => handlePositionModeChange(e.target.value)} className={selectCls}>
                  <option value="left">Left Align</option>
                  <option value="center">Center Align</option>
                  <option value="right">Right Align</option>
                  <option value="custom">Custom X Offset</option>
                </select>
              </div>
              {widget.props.positionMode === 'custom' && (
                <div>
                  <div className="flex justify-between text-[9px] text-slate-400 mb-0.5 uppercase font-bold tracking-wider">
                    <span>X Coordinates</span>
                    <span className="font-mono">{widget.x} px</span>
                  </div>
                  <input type="range" min="0" max={selectedDevice.width - widget.width} value={widget.x} onChange={(e) => { updateWidgetPosition(activeScreenId, widget.id, parseInt(e.target.value, 10)); }} onMouseUp={() => pushHistory()} className="w-full cursor-pointer accent-blue-500" />
                </div>
              )}
              <div><PropLabel>Clock Text</PropLabel><input type="text" value={widget.props.text || '10:09'} onChange={(e) => handlePropChange('text', e.target.value)} onBlur={() => pushHistory()} className={inputCls} /></div>
              <FontSelector value={widget.props.fontFamily} onChange={(val) => handlePropChange('fontFamily', val)} onBlur={() => pushHistory()} />
              <div className="grid grid-cols-2 gap-3">
                <div><PropLabel>Font Size</PropLabel><input type="number" value={widget.props.fontSize || 11} onChange={(e) => handlePropChange('fontSize', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
                <div><PropLabel>Color</PropLabel><input type="color" value={widget.props.color || '#ffffff'} onChange={(e) => handlePropChange('color', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
              </div>
              <FontStyleSelector value={widget.props.fontStyle} onChange={(val) => handlePropChange('fontStyle', val)} onBlur={() => pushHistory()} />
            </div>
          )}

          {/* STATUS WIFI */}
          {widget.type === 'status_wifi' && (
            <div className="space-y-3">
              <div>
                <PropLabel>Alignment Position</PropLabel>
                <select value={widget.props.positionMode || 'right'} onChange={(e) => handlePositionModeChange(e.target.value)} className={selectCls}>
                  <option value="left">Left Align</option>
                  <option value="center">Center Align</option>
                  <option value="right">Right Align</option>
                  <option value="custom">Custom X Offset</option>
                </select>
              </div>
              {widget.props.positionMode === 'custom' && (
                <div>
                  <div className="flex justify-between text-[9px] text-slate-400 mb-0.5 uppercase font-bold tracking-wider">
                    <span>X Coordinates</span>
                    <span className="font-mono">{widget.x} px</span>
                  </div>
                  <input type="range" min="0" max={selectedDevice.width - widget.width} value={widget.x} onChange={(e) => { updateWidgetPosition(activeScreenId, widget.id, parseInt(e.target.value, 10)); }} onMouseUp={() => pushHistory()} className="w-full cursor-pointer accent-blue-500" />
                </div>
              )}
              <div>
                <PropLabel>WiFi Style</PropLabel>
                <select value={widget.props.wifiStyle || 'classic'} onChange={(e) => handlePropChange('wifiStyle', e.target.value)} onBlur={() => pushHistory()} className={selectCls}>
                  <option value="classic">Classic (Bars)</option>
                  <option value="modern">Modern (Layered Umbrella)</option>
                </select>
              </div>
              <div><PropLabel>WiFi Color</PropLabel><input type="color" value={widget.props.color || '#ffffff'} onChange={(e) => handlePropChange('color', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
            </div>
          )}

          {/* STATUS BATTERY */}
          {widget.type === 'status_battery' && (
            <div className="space-y-3">
              <div>
                <PropLabel>Alignment Position</PropLabel>
                <select value={widget.props.positionMode || 'right'} onChange={(e) => handlePositionModeChange(e.target.value)} className={selectCls}>
                  <option value="left">Left Align</option>
                  <option value="center">Center Align</option>
                  <option value="right">Right Align</option>
                  <option value="custom">Custom X Offset</option>
                </select>
              </div>
              {widget.props.positionMode === 'custom' && (
                <div>
                  <div className="flex justify-between text-[9px] text-slate-400 mb-0.5 uppercase font-bold tracking-wider">
                    <span>X Coordinates</span>
                    <span className="font-mono">{widget.x} px</span>
                  </div>
                  <input type="range" min="0" max={selectedDevice.width - widget.width} value={widget.x} onChange={(e) => { updateWidgetPosition(activeScreenId, widget.id, parseInt(e.target.value, 10)); }} onMouseUp={() => pushHistory()} className="w-full cursor-pointer accent-blue-500" />
                </div>
              )}
              <div>
                <PropLabel>Battery Level Test ({widget.props.batteryLevel ?? 80}%)</PropLabel>
                <input type="range" min="0" max="100" value={widget.props.batteryLevel ?? 80} onChange={(e) => handlePropChange('batteryLevel', parseInt(e.target.value, 10))} className="w-full cursor-pointer accent-blue-500" />
              </div>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer"><input type="checkbox" checked={widget.props.showPercentage || false} onChange={(e) => { handlePropChange('showPercentage', e.target.checked); pushHistory(); }} className="rounded bg-slate-950 border-slate-800 text-blue-600 focus:ring-0" /><span>Show Percentage</span></label>
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer"><input type="checkbox" checked={widget.props.isCharging || false} onChange={(e) => { handlePropChange('isCharging', e.target.checked); pushHistory(); }} className="rounded bg-slate-950 border-slate-800 text-blue-600 focus:ring-0" /><span>Is Charging</span></label>
              </div>
              <div className="grid grid-cols-2 gap-3 border-t border-slate-800 pt-3">
                <div><PropLabel>Battery Color</PropLabel><input type="color" value={widget.props.baseColor || '#10b981'} onChange={(e) => handlePropChange('baseColor', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
                <div><PropLabel>Outline Color</PropLabel><input type="color" value={widget.props.color || '#ffffff'} onChange={(e) => handlePropChange('color', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><PropLabel>Low Bat threshold</PropLabel><input type="number" min="5" max="50" value={widget.props.lowBatteryThreshold ?? 20} onChange={(e) => handlePropChange('lowBatteryThreshold', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
                <div><PropLabel>Low Bat color</PropLabel><input type="color" value={widget.props.lowBatteryColor || '#ef4444'} onChange={(e) => handlePropChange('lowBatteryColor', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
              </div>
              <div><PropLabel>Charging Color</PropLabel><input type="color" value={widget.props.chargingColor || '#10b981'} onChange={(e) => handlePropChange('chargingColor', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
            </div>
          )}

          {/* TEXTAREA */}
          {widget.type === 'textarea' && (
            <div className="space-y-3">
              <div><PropLabel>Value Text</PropLabel><input type="text" value={widget.props.text || ''} onChange={(e) => handlePropChange('text', e.target.value)} onBlur={() => pushHistory()} className={inputCls} /></div>
              <div><PropLabel>Placeholder</PropLabel><input type="text" value={widget.props.placeholder || ''} onChange={(e) => handlePropChange('placeholder', e.target.value)} onBlur={() => pushHistory()} className={inputCls} /></div>
              <FontSelector value={widget.props.fontFamily} onChange={(val) => handlePropChange('fontFamily', val)} onBlur={() => pushHistory()} />
              <div className="grid grid-cols-2 gap-3">
                <FontStyleSelector value={widget.props.fontStyle} onChange={(val) => handlePropChange('fontStyle', val)} onBlur={() => pushHistory()} />
                <div><PropLabel>Font Size</PropLabel><input type="number" value={widget.props.fontSize || 14} onChange={(e) => handlePropChange('fontSize', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><PropLabel>Color</PropLabel><input type="color" value={widget.props.color || '#ffffff'} onChange={(e) => handlePropChange('color', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
                <div><PropLabel>Bg Color</PropLabel><input type="color" value={widget.props.bgColor || '#0f172a'} onChange={(e) => handlePropChange('bgColor', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
              </div>
              <div><PropLabel>Corner Radius</PropLabel><input type="number" value={widget.props.borderRadius ?? 6} onChange={(e) => handlePropChange('borderRadius', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
            </div>
          )}

          {/* KEYBOARD */}
          {widget.type === 'keyboard' && (
            <div>
              <PropLabel>Layout</PropLabel>
              <select value={widget.props.layout || 'QWERTY'} onChange={(e) => handlePropChange('layout', e.target.value)} onBlur={() => pushHistory()} className={selectCls}>
                <option value="QWERTY">QWERTY Layout</option>
                <option value="PIN">Numeric PIN Layout</option>
              </select>
            </div>
          )}

          {/* SLIDER */}
          {widget.type === 'slider' && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div><PropLabel>Min</PropLabel><input type="number" value={widget.props.min ?? 0} onChange={(e) => handlePropChange('min', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
                <div><PropLabel>Max</PropLabel><input type="number" value={widget.props.max ?? 100} onChange={(e) => handlePropChange('max', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
                <div><PropLabel>Value</PropLabel><input type="number" value={widget.props.value ?? 50} onChange={(e) => handlePropChange('value', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div><PropLabel>Track</PropLabel><input type="color" value={widget.props.trackColor || '#334155'} onChange={(e) => handlePropChange('trackColor', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
                <div><PropLabel>Active</PropLabel><input type="color" value={widget.props.activeColor || '#3b82f6'} onChange={(e) => handlePropChange('activeColor', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
                <div><PropLabel>Knob</PropLabel><input type="color" value={widget.props.knobColor || '#ffffff'} onChange={(e) => handlePropChange('knobColor', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
              </div>
            </div>
          )}

          {/* SWITCH */}
          {widget.type === 'switch' && (
            <div className="space-y-4">
              {/* 2-State Status & Setup Banner */}
              {(!widget.states || widget.states.length < 2) ? (
                <div className="p-2.5 rounded-xl bg-blue-950/40 border border-blue-500/40 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold text-blue-300">
                    <span>⚡ Mode 2-State (OFF ⇄ ON)</span>
                    <span className="text-[10px] text-blue-400 font-normal">Belum Aktif</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    Ubah switch ini menjadi 2-state otomatis sehingga bisa di-toggle antara posisi OFF dan ON secara interaktif.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const curActiveColor = widget.props.activeColor || '#3b82f6';
                      const curInactiveColor = widget.props.inactiveColor || '#334155';
                      const curKnobColor = widget.props.knobColor || '#ffffff';
                      updateWidgetProps(activeScreenId, widget.id, {
                        checked: false,
                        activeColor: curActiveColor,
                        inactiveColor: curInactiveColor,
                        knobColor: curKnobColor,
                      });
                      useWidgetStore.setState((state) => {
                        const list = state.widgets[activeScreenId] || [];
                        const target = list.find((w) => w.id === widget.id);
                        if (target) {
                          target.states = [
                            {
                              id: 'state-off',
                              name: 'OFF',
                              props: { ...target.props, checked: false, activeColor: curActiveColor, inactiveColor: curInactiveColor, knobColor: curKnobColor },
                            },
                            {
                              id: 'state-on',
                              name: 'ON',
                              props: { ...target.props, checked: true, activeColor: curActiveColor, inactiveColor: curInactiveColor, knobColor: curKnobColor },
                            },
                          ];
                          target.activeStateIndex = 0;
                          target.onTap = {
                            action: 'toggle_state',
                            targetScreenId: null,
                            targetPageIndex: null,
                            overlayScreenId: null,
                            customEventName: null,
                            animation: 'fade',
                            duration: 150,
                          };
                        }
                      });
                      pushHistory();
                    }}
                    className="w-full py-1.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <span>⚡ Aktifkan Template 2-State (OFF ⇄ ON)</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-950 border border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="text-xs">◑</span>
                    <span className="text-xs font-semibold text-slate-300">Status Switch:</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      widget.props.checked
                        ? 'bg-blue-600/30 text-blue-300 border border-blue-500/40'
                        : 'bg-slate-800 text-slate-300 border border-slate-700'
                    }`}>
                      {widget.props.checked ? '● ON (Active)' : '○ OFF (Inactive)'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => cycleWidgetState(activeScreenId, widget.id)}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-bold transition cursor-pointer border border-slate-700"
                    title="Test pergantian posisi switch di canvas"
                  >
                    🔄 Test Toggle
                  </button>
                </div>
              )}

              {/* Quick Proportion Presets */}
              <div className="space-y-1.5 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
                <div className="flex justify-between items-center text-[10px] text-slate-200 font-bold uppercase tracking-wider">
                  <span>Ukuran / Proporsi Switch</span>
                  <span className="font-mono text-blue-400">{widget.width}×{widget.height} px</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { label: '📱 Normal', w: 44, h: 26 },
                    { label: '🤏 Slim', w: 40, h: 24 },
                    { label: '⌚ Lebar', w: 52, h: 28 },
                  ].map((preset) => {
                    const isCurrent = widget.width === preset.w && widget.height === preset.h;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          updateWidgetPosition(activeScreenId, widget.id, { width: preset.w, height: preset.h });
                          pushHistory();
                        }}
                        className={`py-1.5 px-2 rounded-md text-[10px] font-semibold transition-all cursor-pointer text-center ${
                          isCurrent
                            ? 'bg-blue-600 text-white shadow-md'
                            : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800'
                        }`}
                      >
                        {preset.label}
                        <div className="text-[8.5px] opacity-75 font-mono">{preset.w}×{preset.h}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Colors */}
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <CompactColorInput
                    label="Active Track (ON)"
                    value={widget.props.activeColor || '#3b82f6'}
                    onChange={(col) => handlePropChange('activeColor', col)}
                    onBlur={() => pushHistory()}
                    projectColors={projectColors}
                  />
                  <CompactColorInput
                    label="Inactive Track (OFF)"
                    value={widget.props.inactiveColor || '#334155'}
                    onChange={(col) => handlePropChange('inactiveColor', col)}
                    onBlur={() => pushHistory()}
                    projectColors={projectColors}
                  />
                </div>
                <CompactColorInput
                  label="Knob Color"
                  value={widget.props.knobColor || '#ffffff'}
                  onChange={(col) => handlePropChange('knobColor', col)}
                  onBlur={() => pushHistory()}
                  projectColors={projectColors}
                />
              </div>

              {/* Manual Checked Override */}
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={widget.props.checked || false}
                  onChange={(e) => {
                    handlePropChange('checked', e.target.checked);
                    pushHistory();
                  }}
                  className="rounded bg-slate-950 border-slate-800 text-blue-600 focus:ring-0"
                />
                <span>Set State Manual: {widget.props.checked ? 'Checked (ON)' : 'Unchecked (OFF)'}</span>
              </label>
            </div>
          )}

          {/* ARC */}
          {widget.type === 'arc' && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div><PropLabel>Min</PropLabel><input type="number" value={widget.props.min ?? 0} onChange={(e) => handlePropChange('min', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
                <div><PropLabel>Max</PropLabel><input type="number" value={widget.props.max ?? 100} onChange={(e) => handlePropChange('max', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
                <div><PropLabel>Value</PropLabel><input type="number" value={widget.props.value ?? 65} onChange={(e) => handlePropChange('value', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><PropLabel>Arc Color</PropLabel><input type="color" value={widget.props.arcColor || '#3b82f6'} onChange={(e) => handlePropChange('arcColor', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
                <div><PropLabel>Bg Arc</PropLabel><input type="color" value={widget.props.bgArcColor || '#1e293b'} onChange={(e) => handlePropChange('bgArcColor', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><PropLabel>Thickness</PropLabel><input type="number" value={widget.props.thickness ?? 8} min="2" max="30" onChange={(e) => handlePropChange('thickness', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
                <div><PropLabel>Unit</PropLabel><input type="text" value={widget.props.unit || '%'} onChange={(e) => handlePropChange('unit', e.target.value)} onBlur={() => pushHistory()} className={inputCls} /></div>
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input type="checkbox" checked={widget.props.showValue !== false} onChange={(e) => { handlePropChange('showValue', e.target.checked); pushHistory(); }} className="rounded bg-slate-950 border-slate-800 text-blue-600 focus:ring-0" />
                <span>Show Value Text</span>
              </label>
              {widget.props.showValue !== false && (
                <div className="space-y-3 pt-1 border-t border-slate-800/80">
                  <FontSelector value={widget.props.fontFamily} onChange={(val) => handlePropChange('fontFamily', val)} onBlur={() => pushHistory()} />
                  <div className="grid grid-cols-2 gap-3">
                    <div><PropLabel>Text Size</PropLabel><input type="number" value={widget.props.valueFontSize || 16} onChange={(e) => handlePropChange('valueFontSize', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
                    <div><PropLabel>Text Color</PropLabel><input type="color" value={widget.props.valueColor || '#ffffff'} onChange={(e) => handlePropChange('valueColor', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
                  </div>
                  <FontStyleSelector value={widget.props.fontStyle} onChange={(val) => handlePropChange('fontStyle', val)} onBlur={() => pushHistory()} />
                </div>
              )}
            </div>
          )}

          {/* ACTIVITY RINGS (Concentric Fitness Rings) */}
          {widget.type === 'activity_rings' && (
            <div className="space-y-4">
              {/* Ring Geometry preset */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <PropLabel>Gauge Style</PropLabel>
                  <select
                    value={widget.props.startAngle === 0 && widget.props.endAngle === 360 ? 'circle' : 'arch'}
                    onChange={(e) => {
                      if (e.target.value === 'circle') {
                        handlePropChange('startAngle', 0);
                        handlePropChange('endAngle', 360);
                      } else {
                        handlePropChange('startAngle', 135);
                        handlePropChange('endAngle', 405);
                      }
                      pushHistory();
                    }}
                    className={selectCls}
                  >
                    <option value="arch">Smartwatch Arch (270°)</option>
                    <option value="circle">Full Circle (360°)</option>
                  </select>
                </div>
                <div>
                  <PropLabel>Line Cap</PropLabel>
                  <select
                    value={widget.props.lineCap || 'round'}
                    onChange={(e) => { handlePropChange('lineCap', e.target.value); pushHistory(); }}
                    className={selectCls}
                  >
                    <option value="round">Round Caps</option>
                    <option value="butt">Flat Caps</option>
                  </select>
                </div>
              </div>

              {/* 🟢 Ring 1 (Outer - Move / Steps) */}
              <div className="border border-emerald-900/50 bg-emerald-950/20 rounded-lg p-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50 inline-block"></span>
                    Ring 1: Outer ({widget.props.ring1Label || 'Move / Steps'})
                  </span>
                  <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={widget.props.ring1Enabled !== false}
                      onChange={(e) => { handlePropChange('ring1Enabled', e.target.checked); pushHistory(); }}
                      className="rounded bg-slate-950 border-slate-800 text-emerald-500 focus:ring-0"
                    />
                    <span>Active</span>
                  </label>
                </div>
                <div>
                  <PropLabel>Ring Purpose / Label</PropLabel>
                  <input
                    type="text"
                    value={widget.props.ring1Label || 'Move / Steps'}
                    onChange={(e) => handlePropChange('ring1Label', e.target.value)}
                    onBlur={() => pushHistory()}
                    className={inputCls}
                    placeholder="e.g. Steps / Move"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <PropLabel>Value ({widget.props.ring1Value ?? 84}%)</PropLabel>
                    <input
                      type="number"
                      min="0"
                      max={widget.props.ring1Max || 100}
                      value={widget.props.ring1Value ?? 84}
                      onChange={(e) => handlePropChange('ring1Value', parseInt(e.target.value, 10))}
                      onBlur={() => pushHistory()}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <PropLabel>Target / Max</PropLabel>
                    <input
                      type="number"
                      min="1"
                      value={widget.props.ring1Max || 100}
                      onChange={(e) => handlePropChange('ring1Max', parseInt(e.target.value, 10))}
                      onBlur={() => pushHistory()}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <PropLabel>Thickness</PropLabel>
                    <input
                      type="number"
                      min="2"
                      max="30"
                      value={widget.props.ring1Thickness ?? 14}
                      onChange={(e) => handlePropChange('ring1Thickness', parseInt(e.target.value, 10))}
                      onBlur={() => pushHistory()}
                      className={inputCls}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <PropLabel>Ring Color</PropLabel>
                    <input
                      type="color"
                      value={widget.props.ring1Color || '#10b981'}
                      onChange={(e) => handlePropChange('ring1Color', e.target.value)}
                      onBlur={() => pushHistory()}
                      className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer"
                    />
                  </div>
                  <div>
                    <PropLabel>Track Color</PropLabel>
                    <input
                      type="color"
                      value={widget.props.ring1BgColor || '#132e22'}
                      onChange={(e) => handlePropChange('ring1BgColor', e.target.value)}
                      onBlur={() => pushHistory()}
                      className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* 🟠 Ring 2 (Middle - Calories / Exercise) */}
              <div className="border border-amber-900/50 bg-amber-950/20 rounded-lg p-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-sm shadow-amber-500/50 inline-block"></span>
                    Ring 2: Middle ({widget.props.ring2Label || 'Calories / Exercise'})
                  </span>
                  <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={widget.props.ring2Enabled !== false}
                      onChange={(e) => { handlePropChange('ring2Enabled', e.target.checked); pushHistory(); }}
                      className="rounded bg-slate-950 border-slate-800 text-amber-500 focus:ring-0"
                    />
                    <span>Active</span>
                  </label>
                </div>
                <div>
                  <PropLabel>Ring Purpose / Label</PropLabel>
                  <input
                    type="text"
                    value={widget.props.ring2Label || 'Calories / Exercise'}
                    onChange={(e) => handlePropChange('ring2Label', e.target.value)}
                    onBlur={() => pushHistory()}
                    className={inputCls}
                    placeholder="e.g. Calories / Exercise"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <PropLabel>Value ({widget.props.ring2Value ?? 68}%)</PropLabel>
                    <input
                      type="number"
                      min="0"
                      max={widget.props.ring2Max || 100}
                      value={widget.props.ring2Value ?? 68}
                      onChange={(e) => handlePropChange('ring2Value', parseInt(e.target.value, 10))}
                      onBlur={() => pushHistory()}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <PropLabel>Target / Max</PropLabel>
                    <input
                      type="number"
                      min="1"
                      value={widget.props.ring2Max || 100}
                      onChange={(e) => handlePropChange('ring2Max', parseInt(e.target.value, 10))}
                      onBlur={() => pushHistory()}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <PropLabel>Thickness</PropLabel>
                    <input
                      type="number"
                      min="2"
                      max="30"
                      value={widget.props.ring2Thickness ?? 12}
                      onChange={(e) => handlePropChange('ring2Thickness', parseInt(e.target.value, 10))}
                      onBlur={() => pushHistory()}
                      className={inputCls}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <PropLabel>Ring Color</PropLabel>
                    <input
                      type="color"
                      value={widget.props.ring2Color || '#f59e0b'}
                      onChange={(e) => handlePropChange('ring2Color', e.target.value)}
                      onBlur={() => pushHistory()}
                      className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer"
                    />
                  </div>
                  <div>
                    <PropLabel>Track Color</PropLabel>
                    <input
                      type="color"
                      value={widget.props.ring2BgColor || '#2e230e'}
                      onChange={(e) => handlePropChange('ring2BgColor', e.target.value)}
                      onBlur={() => pushHistory()}
                      className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* 🔵 Ring 3 (Inner - Stand / Active Time) */}
              <div className="border border-cyan-900/50 bg-cyan-950/20 rounded-lg p-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-cyan-400 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 shadow-sm shadow-cyan-500/50 inline-block"></span>
                    Ring 3: Inner ({widget.props.ring3Label || 'Active Time / Stand'})
                  </span>
                  <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={widget.props.ring3Enabled !== false}
                      onChange={(e) => { handlePropChange('ring3Enabled', e.target.checked); pushHistory(); }}
                      className="rounded bg-slate-950 border-slate-800 text-cyan-500 focus:ring-0"
                    />
                    <span>Active</span>
                  </label>
                </div>
                <div>
                  <PropLabel>Ring Purpose / Label</PropLabel>
                  <input
                    type="text"
                    value={widget.props.ring3Label || 'Active Time / Stand'}
                    onChange={(e) => handlePropChange('ring3Label', e.target.value)}
                    onBlur={() => pushHistory()}
                    className={inputCls}
                    placeholder="e.g. Active Time / Stand"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <PropLabel>Value ({widget.props.ring3Value ?? 75}%)</PropLabel>
                    <input
                      type="number"
                      min="0"
                      max={widget.props.ring3Max || 100}
                      value={widget.props.ring3Value ?? 75}
                      onChange={(e) => handlePropChange('ring3Value', parseInt(e.target.value, 10))}
                      onBlur={() => pushHistory()}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <PropLabel>Target / Max</PropLabel>
                    <input
                      type="number"
                      min="1"
                      value={widget.props.ring3Max || 100}
                      onChange={(e) => handlePropChange('ring3Max', parseInt(e.target.value, 10))}
                      onBlur={() => pushHistory()}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <PropLabel>Thickness</PropLabel>
                    <input
                      type="number"
                      min="2"
                      max="30"
                      value={widget.props.ring3Thickness ?? 10}
                      onChange={(e) => handlePropChange('ring3Thickness', parseInt(e.target.value, 10))}
                      onBlur={() => pushHistory()}
                      className={inputCls}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <PropLabel>Ring Color</PropLabel>
                    <input
                      type="color"
                      value={widget.props.ring3Color || '#06b6d4'}
                      onChange={(e) => handlePropChange('ring3Color', e.target.value)}
                      onBlur={() => pushHistory()}
                      className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer"
                    />
                  </div>
                  <div>
                    <PropLabel>Track Color</PropLabel>
                    <input
                      type="color"
                      value={widget.props.ring3BgColor || '#0d2733'}
                      onChange={(e) => handlePropChange('ring3BgColor', e.target.value)}
                      onBlur={() => pushHistory()}
                      className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* 🎯 Single Center Display Section */}
              <div className="border border-slate-800 bg-slate-950/40 rounded-lg p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">Center Text Display</span>
                  <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={widget.props.showCenterText !== false}
                      onChange={(e) => { handlePropChange('showCenterText', e.target.checked); pushHistory(); }}
                      className="rounded bg-slate-950 border-slate-800 text-blue-500 focus:ring-0"
                    />
                    <span>Show Center Text</span>
                  </label>
                </div>

                {widget.props.showCenterText !== false && (
                  <div className="space-y-3 pt-1 border-t border-slate-800/80">
                    <div>
                      <PropLabel>Center Display Mode</PropLabel>
                      <select
                        value={widget.props.centerMode || 'primary'}
                        onChange={(e) => { handlePropChange('centerMode', e.target.value); pushHistory(); }}
                        className={selectCls}
                      >
                        <option value="primary">Primary Ring % (Ring 1 Move)</option>
                        <option value="average">Average % of Active Rings</option>
                        <option value="custom">Custom Text String</option>
                      </select>
                    </div>

                    {widget.props.centerMode === 'custom' && (
                      <div>
                        <PropLabel>Custom Center Text</PropLabel>
                        <input
                          type="text"
                          value={widget.props.centerCustomText || '84%'}
                          onChange={(e) => handlePropChange('centerCustomText', e.target.value)}
                          onBlur={() => pushHistory()}
                          className={inputCls}
                          placeholder="e.g. 84%, 8.4K, 750 kcal"
                        />
                      </div>
                    )}

                    <div>
                      <PropLabel>Sub-label (Optional)</PropLabel>
                      <input
                        type="text"
                        value={widget.props.centerSubText || ''}
                        onChange={(e) => handlePropChange('centerSubText', e.target.value)}
                        onBlur={() => pushHistory()}
                        className={inputCls}
                        placeholder="e.g. GOAL, MOVE, TODAY (leave empty to hide)"
                      />
                    </div>

                    <FontSelector
                      value={widget.props.fontFamily}
                      onChange={(val) => handlePropChange('fontFamily', val)}
                      onBlur={() => pushHistory()}
                    />

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <PropLabel>Font Size</PropLabel>
                        <input
                          type="number"
                          value={widget.props.centerFontSize || 22}
                          onChange={(e) => handlePropChange('centerFontSize', parseInt(e.target.value, 10))}
                          onBlur={() => pushHistory()}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <PropLabel>Text Color</PropLabel>
                        <input
                          type="color"
                          value={widget.props.centerColor || '#ffffff'}
                          onChange={(e) => handlePropChange('centerColor', e.target.value)}
                          onBlur={() => pushHistory()}
                          className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer"
                        />
                      </div>
                    </div>

                    <FontStyleSelector
                      value={widget.props.fontStyle}
                      onChange={(val) => handlePropChange('fontStyle', val)}
                      onBlur={() => pushHistory()}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* BAR */}
          {widget.type === 'bar' && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div><PropLabel>Min</PropLabel><input type="number" value={widget.props.min ?? 0} onChange={(e) => handlePropChange('min', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
                <div><PropLabel>Max</PropLabel><input type="number" value={widget.props.max ?? 100} onChange={(e) => handlePropChange('max', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
                <div><PropLabel>Value</PropLabel><input type="number" value={widget.props.value ?? 60} onChange={(e) => handlePropChange('value', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><PropLabel>Bar Color</PropLabel><input type="color" value={widget.props.barColor || '#3b82f6'} onChange={(e) => handlePropChange('barColor', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
                <div><PropLabel>Bg Color</PropLabel><input type="color" value={widget.props.bgColor || '#1e293b'} onChange={(e) => handlePropChange('bgColor', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
              </div>
              <div><PropLabel>Corner Radius</PropLabel><input type="number" value={widget.props.borderRadius ?? 4} onChange={(e) => handlePropChange('borderRadius', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
            </div>
          )}

          {/* CHECKBOX */}
          {widget.type === 'checkbox' && (
            <div className="space-y-3">
              <div><PropLabel>Label</PropLabel><input type="text" value={widget.props.label || 'Option'} onChange={(e) => handlePropChange('label', e.target.value)} onBlur={() => pushHistory()} className={inputCls} /></div>
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input type="checkbox" checked={widget.props.checked || false} onChange={(e) => { handlePropChange('checked', e.target.checked); pushHistory(); }} className="rounded bg-slate-950 border-slate-800 text-blue-600 focus:ring-0" />
                <span>Checked</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <div><PropLabel>Check Color</PropLabel><input type="color" value={widget.props.checkColor || '#3b82f6'} onChange={(e) => handlePropChange('checkColor', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
                <div><PropLabel>Label Color</PropLabel><input type="color" value={widget.props.labelColor || '#ffffff'} onChange={(e) => handlePropChange('labelColor', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
              </div>
            </div>
          )}

          {/* DROPDOWN */}
          {widget.type === 'dropdown' && (
            <div className="space-y-3">
              <div><PropLabel>Options (one per line)</PropLabel>
                <textarea value={(widget.props.options || []).join('\n')} onChange={(e) => handlePropChange('options', e.target.value.split('\n'))} onBlur={() => pushHistory()} className={`${inputCls} h-20 resize-none`} />
              </div>
              <div><PropLabel>Selected Index</PropLabel><input type="number" min="0" value={widget.props.selectedIndex ?? 0} onChange={(e) => handlePropChange('selectedIndex', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><PropLabel>Bg Color</PropLabel><input type="color" value={widget.props.bgColor || '#1e293b'} onChange={(e) => handlePropChange('bgColor', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
                <div><PropLabel>Text Color</PropLabel><input type="color" value={widget.props.textColor || '#e2e8f0'} onChange={(e) => handlePropChange('textColor', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
              </div>
            </div>
          )}

          {/* SPINNER */}
          {widget.type === 'spinner' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><PropLabel>Spinner Color</PropLabel><input type="color" value={widget.props.spinnerColor || '#3b82f6'} onChange={(e) => handlePropChange('spinnerColor', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
                <div><PropLabel>Bg Color</PropLabel><input type="color" value={widget.props.bgColor || '#1e293b'} onChange={(e) => handlePropChange('bgColor', e.target.value)} onBlur={() => pushHistory()} className="w-full h-8 p-0.5 bg-slate-950 border border-slate-800 rounded cursor-pointer" /></div>
              </div>
              <div><PropLabel>Thickness</PropLabel><input type="number" min="1" max="20" value={widget.props.thickness ?? 4} onChange={(e) => handlePropChange('thickness', parseInt(e.target.value, 10))} onBlur={() => pushHistory()} className={inputCls} /></div>
            </div>
          )}

          {/* IMAGE WIDGET */}
          {widget.type === 'image' && (
            <div className="space-y-3">
              <div>
                <PropLabel>Upload Image (PNG/JPG)</PropLabel>
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/jpg"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = (evt) => {
                      const base64 = evt.target.result;
                      handlePropChange('src', base64);
                      handlePropChange('assetName', file.name.split('.')[0]);
                      pushHistory();
                    };
                    reader.readAsDataURL(file);
                  }}
                  className="w-full text-xs text-slate-400 file:mr-2 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-500 cursor-pointer"
                />
              </div>

              {widget.props.src && (
                <div className="p-2 bg-slate-950 border border-slate-800 rounded flex flex-col items-center gap-2">
                  <img
                    src={widget.props.src}
                    alt="Preview"
                    className="max-h-24 max-w-full object-contain rounded border border-slate-800"
                  />
                  <div className="flex items-center justify-between w-full text-[10px] text-slate-400 font-mono">
                    <span className="truncate">{widget.props.assetName || 'image_asset'}</span>
                    <button
                      onClick={() => {
                        handlePropChange('src', '');
                        pushHistory();
                      }}
                      className="text-rose-400 hover:text-rose-300 font-semibold"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              )}

              <div>
                <PropLabel>Image URL / Base64</PropLabel>
                <input
                  type="text"
                  value={widget.props.src || ''}
                  onChange={(e) => handlePropChange('src', e.target.value)}
                  onBlur={() => pushHistory()}
                  placeholder="https://... or data:image/..."
                  className={inputCls}
                />
              </div>

              <div>
                <PropLabel>C Asset Name</PropLabel>
                <input
                  type="text"
                  value={widget.props.assetName || `img_${widget.id.replace(/-/g, '_')}`}
                  onChange={(e) => handlePropChange('assetName', e.target.value)}
                  onBlur={() => pushHistory()}
                  placeholder="ui_img_logo"
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <PropLabel>Fit Mode</PropLabel>
                  <select
                    value={widget.props.fit || 'contain'}
                    onChange={(e) => handlePropChange('fit', e.target.value)}
                    onBlur={() => pushHistory()}
                    className={selectCls}
                  >
                    <option value="contain">Contain</option>
                    <option value="cover">Cover</option>
                    <option value="fill">Fill</option>
                  </select>
                </div>
                <div>
                  <PropLabel>Opacity</PropLabel>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={widget.props.opacity !== undefined ? widget.props.opacity : 1}
                    onChange={(e) => handlePropChange('opacity', parseFloat(e.target.value))}
                    onMouseUp={() => pushHistory()}
                    className="w-full cursor-pointer accent-blue-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* SMART NAV BAR */}
          {widget.type === 'navbar' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-200 block">Tampilan Bilah Navigasi</span>
                    <span className="text-[10px] text-slate-400">Pilih kelihatan atau invisible gesture zone</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const current = widget.props.showBar !== false;
                      handlePropChange('showBar', !current);
                      pushHistory();
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border transition flex items-center gap-1.5 cursor-pointer ${
                      widget.props.showBar !== false
                        ? 'bg-blue-600 text-white border-blue-400 shadow-sm'
                        : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <span>{widget.props.showBar !== false ? '👁️ Terlihat' : '🕶️ Tidak Kelihatan (Invisible)'}</span>
                  </button>
                </div>

                {widget.props.showBar === false && (
                  <div className="text-[10px] text-amber-300 bg-amber-950/40 p-2.5 rounded-lg border border-amber-800/50 leading-relaxed">
                    💡 <strong>Mode Invisible:</strong> Bilah fisik tidak akan digambar di layar smartwatch, namun area sentuhan & gestur (Swipe Up $\rightarrow$ Home, Swipe Samping $\rightarrow$ Back, Ketuk $\rightarrow$ Back) <strong>tetap 100% aktif berfungsi</strong> di tepi bawah layar!
                  </div>
                )}

                {widget.props.showBar !== false && (
                  <div className="space-y-3 pt-2 border-t border-slate-800/80">
                    <CompactColorInput
                      label="Warna Bilah (Solid Pale / Frosted)"
                      value={widget.props.bgColor || '#71767b'}
                      onChange={(col) => handlePropChange('bgColor', col)}
                      onBlur={() => pushHistory()}
                      projectColors={projectColors}
                    />
                    <div>
                      <PropLabel>Pilihan Warna Solid Cepat (0% Alpha Lag)</PropLabel>
                      <div className="grid grid-cols-2 gap-1.5 pt-1">
                        {[
                          { label: 'Pale Gray (Default)', col: '#71767b' },
                          { label: 'Soft White', col: '#cbd5e1' },
                          { label: 'Muted Dark', col: '#475569' },
                          { label: 'Pure White', col: '#ffffff' },
                        ].map((preset) => (
                          <button
                            key={preset.col}
                            type="button"
                            onClick={() => {
                              handlePropChange('bgColor', preset.col);
                              pushHistory();
                            }}
                            className={`py-1.5 px-2 text-[10px] rounded font-bold border transition truncate text-left flex items-center gap-1.5 ${
                              (widget.props.bgColor || '#71767b').toLowerCase() === preset.col.toLowerCase()
                                ? 'bg-blue-600/30 text-blue-200 border-blue-400'
                                : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200'
                            }`}
                          >
                            <span className="w-2 h-2 rounded-full inline-block shrink-0" style={{ backgroundColor: preset.col }} />
                            <span className="truncate">{preset.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <PropLabel>Corner Radius (px)</PropLabel>
                      <input
                        type="number"
                        min="0"
                        max="20"
                        value={widget.props.borderRadius ?? 3}
                        onChange={(e) => handlePropChange('borderRadius', parseInt(e.target.value, 10) || 0)}
                        onBlur={() => pushHistory()}
                        className={inputCls}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/80 text-[10px] text-slate-400 space-y-1">
                <span className="font-bold text-slate-300 block">⚡ Smart Gesture Actions:</span>
                <div>• <strong>Swipe Up</strong> $\rightarrow$ Kembali ke Home Screen</div>
                <div>• <strong>Swipe Kiri / Kanan</strong> $\rightarrow$ Kembali ke Screen Sebelumnya</div>
                <div>• <strong>Ketuk / Click</strong> $\rightarrow$ Tombol Back</div>
              </div>
            </div>
          )}
        </Section>

        <Divider />

        {/* ── Figma-Style Widget States (Variants) ── */}
        <Section title="❖ Widget States (Variants)">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400">
                {widget.states && widget.states.length > 1
                  ? `${widget.states.length} states defined`
                  : 'Single state (default)'}
              </span>
              <button
                type="button"
                onClick={() => {
                  addWidgetState(activeScreenId, widget.id);
                  pushHistory();
                }}
                className="px-2.5 py-1 rounded bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 hover:text-blue-300 border border-blue-500/30 text-[10px] font-bold transition flex items-center gap-1 cursor-pointer"
                title="Add a new state variant (e.g. Pause, Active, On)"
              >
                <span>+</span> Add State
              </button>
            </div>

            {widget.states && widget.states.length > 1 && (
              <div className="space-y-2.5">
                {/* State Chips */}
                <div className="flex gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
                  {widget.states.map((st, idx) => {
                    const isActive = (widget.activeStateIndex || 0) === idx;
                    return (
                      <div
                        key={st.id || idx}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs transition select-none cursor-pointer ${
                          isActive
                            ? 'bg-blue-600 text-white border-blue-400 shadow-md shadow-blue-500/20 font-bold'
                            : 'bg-slate-950/80 hover:bg-slate-800 text-slate-300 border-slate-800'
                        }`}
                        onClick={() => {
                          setActiveWidgetState(activeScreenId, widget.id, idx);
                        }}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
                        <span>{st.name || `State ${idx + 1}`}</span>
                        {widget.states.length > 1 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeWidgetState(activeScreenId, widget.id, idx);
                              pushHistory();
                            }}
                            className="text-slate-400 hover:text-rose-400 ml-1 text-[11px] font-bold"
                            title="Delete this state"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* State Name Input & Live Test Button */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div>
                    <PropLabel>Current State Name</PropLabel>
                    <input
                      type="text"
                      value={widget.states[widget.activeStateIndex || 0]?.name || ''}
                      onChange={(e) => {
                        updateWidgetStateName(activeScreenId, widget.id, widget.activeStateIndex || 0, e.target.value);
                      }}
                      onBlur={() => pushHistory()}
                      className={inputCls}
                      placeholder="e.g. Playing, Paused"
                    />
                  </div>
                  <div>
                    <PropLabel>Live Interactive Test</PropLabel>
                    <button
                      type="button"
                      onClick={() => {
                        cycleWidgetState(activeScreenId, widget.id);
                      }}
                      className="w-full py-1.5 px-2 rounded bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold transition shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                      title="Test click to cycle through states live on canvas!"
                    >
                      <span>▶</span>
                      <span>Test Tap (Cycle)</span>
                    </button>
                  </div>
                </div>

                <div className="p-2 rounded bg-blue-950/30 border border-blue-800/40 text-[10px] text-blue-300/90 leading-tight">
                  💡 <strong>Editing Active State:</strong> Properties changed in the sections below (icon, label, color, background) are saved to <strong>{widget.states[widget.activeStateIndex || 0]?.name}</strong>.
                </div>
              </div>
            )}
          </div>
        </Section>

        <Divider />

        {/* On Tap */}
        <Section title="On Tap Trigger (Interactions & Flow)">
          {/* Quick jump to linked target screen if already connected */}
          {widget.onTap?.action === 'navigate_screen' && widget.onTap?.targetScreenId && (
            (() => {
              const targetScreen = screens.find((s) => s.id === widget.onTap.targetScreenId);
              if (!targetScreen) return null;
              return (
                <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2 mb-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 text-[11px]">Tersambung ke:</span>
                    <span className="font-bold text-cyan-400 truncate max-w-[140px] flex items-center gap-1">
                      <span>📄</span>
                      <span>{targetScreen.name}</span>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveScreen(targetScreen.id);
                      selectWidget(null);
                    }}
                    className="w-full py-1.5 px-3 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-300 hover:text-white text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                    title="Langsung buka dan edit screen tujuan ini"
                  >
                    <span>↗</span>
                    <span>Buka Layar Tujuan ({targetScreen.name})</span>
                  </button>
                </div>
              );
            })()
          )}

          {/* 1-Click Auto Create Sub-Screen Banner (when not connected or user wants to create one) */}
          {(!widget.onTap || widget.onTap.action === 'none' || !widget.onTap.targetScreenId) && (
            <div className="mb-3">
              {!isCreatingSubScreen ? (
                <div className="p-3 rounded-xl bg-gradient-to-br from-blue-950/50 via-slate-900 to-indigo-950/40 border border-blue-500/30 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-blue-300">
                    <span>⚡</span>
                    <span>1-Click Auto Sub-Screen</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Buat screen baru otomatis, sambungkan alur bolak-balik, dan pasang tombol &lt; Back siap pakai.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const rawLabel = widget.props?.label || widget.props?.text || '';
                      const cleanLabel = rawLabel.replace(/[<>\-_:]+/g, ' ').trim();
                      const fallbackName = widget.name ? widget.name.replace(/^(btn|icon|lbl|img|row)_/i, '').replace(/[_\-]+/g, ' ') : `Screen ${screens.length + 1}`;
                      setSubScreenInputName(cleanLabel || fallbackName || `Screen ${screens.length + 1}`);
                      setIsCreatingSubScreen(true);
                    }}
                    className="w-full py-2 px-3 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>⚡</span>
                    <span>+ Buat & Sambungkan Sub-Screen</span>
                  </button>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-slate-950 border border-blue-500/50 space-y-2.5 animate-in fade-in duration-150">
                  <div className="text-xs font-bold text-cyan-400 flex items-center justify-between">
                    <span>Nama Sub-Screen Baru:</span>
                    <button
                      type="button"
                      onClick={() => setIsCreatingSubScreen(false)}
                      className="text-[10px] text-slate-400 hover:text-white"
                    >
                      ✕ Batal
                    </button>
                  </div>
                  <input
                    type="text"
                    autoFocus
                    value={subScreenInputName}
                    onChange={(e) => setSubScreenInputName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleCreateAndLinkSubScreen(subScreenInputName);
                      if (e.key === 'Escape') setIsCreatingSubScreen(false);
                    }}
                    placeholder="e.g. Wi-Fi Settings"
                    className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-cyan-400 font-medium"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleCreateAndLinkSubScreen(subScreenInputName)}
                      className="flex-1 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition shadow-sm cursor-pointer"
                    >
                      ✓ Buat & Buka Layar
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsCreatingSubScreen(false)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <div>
            <PropLabel>Action</PropLabel>
            <select value={widget.onTap?.action || 'none'} onChange={(e) => handleOnTapChange('action', e.target.value)} onBlur={() => pushHistory()} className={selectCls}>
              <option value="none">None</option>
              <option value="cycle_state">Cycle Next State (Interactive)</option>
              <option value="toggle_state">Toggle State 1 ⇄ 2</option>
              <option value="navigate_screen">Navigate to Screen</option>
            </select>
          </div>

          {/* Dedicated State Switcher Card inside On Tap Trigger */}
          {(widget.onTap?.action === 'toggle_state' || widget.onTap?.action === 'cycle_state') && (
            <div className="p-3 rounded-xl bg-slate-950 border border-emerald-500/40 space-y-2.5 mt-2 animate-in fade-in duration-150">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-emerald-400 flex items-center gap-1.5">
                  <span>🔄</span> Toggle Interaktif Aktif
                </span>
                <button
                  type="button"
                  onClick={() => cycleWidgetState(activeScreenId, widget.id)}
                  className="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold transition flex items-center gap-1 cursor-pointer shadow-sm"
                  title="Klik untuk test pergantian state langsung di canvas"
                >
                  <span>▶</span> Test Toggle
                </button>
              </div>

              <div className="text-[11px] text-slate-300">
                Pilih state yang ingin lu atur tampilannya sekarang:
              </div>

              {/* State Buttons with Active Dot */}
              <div className="grid grid-cols-2 gap-2">
                {(widget.states && widget.states.length > 0 ? widget.states : [
                  { id: 'st-1', name: 'State 1 (Normal)' },
                  { id: 'st-2', name: 'State 2 (Active)' }
                ]).map((st, idx) => {
                  const isCur = (widget.activeStateIndex || 0) === idx;
                  return (
                    <button
                      key={st.id || idx}
                      type="button"
                      onClick={() => setActiveWidgetState(activeScreenId, widget.id, idx)}
                      className={`p-2.5 rounded-lg border text-left transition cursor-pointer flex flex-col gap-1 relative ${
                        isCur
                          ? 'bg-blue-600 text-white border-blue-400 font-bold shadow-lg shadow-blue-500/30 ring-2 ring-blue-400/50'
                          : 'bg-slate-900/90 text-slate-300 hover:bg-slate-800 border-slate-750'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`text-[9px] font-mono uppercase font-bold ${isCur ? 'text-blue-200' : 'text-slate-400'}`}>
                          {isCur ? '● Sedang Diedit' : `○ State ${idx + 1}`}
                        </span>
                        {isCur && <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />}
                      </div>
                      <span className="text-xs truncate font-bold">{st.name || `State ${idx + 1}`}</span>
                    </button>
                  );
                })}
              </div>

              <div className="p-2 rounded bg-blue-950/50 border border-blue-800/40 text-[10px] text-blue-200 leading-snug">
                💡 <strong>Lu sedang mengedit:</strong> <span className="text-cyan-300 font-extrabold">{widget.states?.[widget.activeStateIndex || 0]?.name || `State ${(widget.activeStateIndex || 0) + 1}`}</span>. Semua properti (label, warna, icon) di panel atas akan disimpan ke state ini.
              </div>
            </div>
          )}
          {widget.onTap?.action === 'navigate_screen' && (
            <div className="space-y-3 mt-2">
              <div>
                <PropLabel>Target Screen</PropLabel>
                <select value={widget.onTap?.targetScreenId || ''} onChange={(e) => handleOnTapChange('targetScreenId', e.target.value)} onBlur={() => pushHistory()} className={selectCls}>
                  <option value="">-- Select Screen --</option>
                  {screens.map((scr) => <option key={scr.id} value={scr.id}>{scr.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <PropLabel>Animation</PropLabel>
                  <select value={widget.onTap?.animation || 'slide_left'} onChange={(e) => handleOnTapChange('animation', e.target.value)} onBlur={() => pushHistory()} className={selectCls}>
                    <option value="slide_left">Slide Left</option>
                    <option value="slide_right">Slide Right</option>
                    <option value="slide_up">Slide Up</option>
                    <option value="slide_down">Slide Down</option>
                    <option value="fade">Fade</option>
                    <option value="none">None</option>
                  </select>
                </div>
                <div>
                  <PropLabel>Duration (ms)</PropLabel>
                  <input type="number" value={widget.onTap?.duration !== undefined ? widget.onTap.duration : 300} onChange={(e) => handleOnTapChange('duration', parseInt(e.target.value, 10) || 300)} onBlur={() => pushHistory()} className={inputCls} />
                </div>
              </div>
            </div>
          )}
        </Section>

        <Divider />

        {/* ── FIRMWARE RENDER MODE (LVGL OUTPUT) ── */}
        <Section title="Firmware Render Mode (LVGL Output)">
          <div className="space-y-3 p-3 rounded-xl bg-slate-950/80 border border-slate-800 shadow-inner">
            {/* Header & Status */}
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
                <span>⚙️</span>
                <span>Rendering Target</span>
              </span>
              <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                projectBakeMode === 'hybrid'
                  ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                  : 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30'
              }`}>
                {projectBakeMode === 'hybrid' ? '⚡ Hybrid Mode' : '✨ Auto Mode'}
              </span>
            </div>

            {/* Segmented Pill Selector (Auto | Native | Picture) */}
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-slate-900 border border-slate-800">
              {/* Option 1: Auto */}
              <button
                type="button"
                onClick={() => {
                  handlePropChange('bakeMode', 'auto');
                  pushHistory();
                }}
                className={`py-2 px-1.5 rounded-md text-center transition flex flex-col items-center gap-0.5 cursor-pointer ${
                  (!widget.props?.bakeMode || widget.props?.bakeMode === 'auto')
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/50 shadow-sm shadow-cyan-500/10 font-bold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
                }`}
                title="Biarkan engine WatchForge memilih yang terbaik secara otomatis"
              >
                <span className="text-xs">✨ Auto</span>
                <span className="text-[8px] font-mono opacity-80 uppercase tracking-tighter">Heuristic</span>
              </button>

              {/* Option 2: Native (Sinus / Vector C Code) */}
              <button
                type="button"
                onClick={() => {
                  handlePropChange('bakeMode', 'native');
                  if (projectBakeMode !== 'hybrid') setBakeMode('hybrid');
                  pushHistory();
                }}
                className={`py-2 px-1.5 rounded-md text-center transition flex flex-col items-center gap-0.5 cursor-pointer ${
                  widget.props?.bakeMode === 'native'
                    ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/50 shadow-sm shadow-emerald-500/10 font-bold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
                }`}
                title="Paksa render native C code (lv_obj_create). 0 KB Flash, DMA hardware acceleration"
              >
                <span className="text-xs">🛠️ Native</span>
                <span className="text-[8px] font-mono opacity-80 uppercase tracking-tighter">lv_obj (0 KB)</span>
              </button>

              {/* Option 3: Picture (Baked Bitmap lv_img) */}
              <button
                type="button"
                onClick={() => {
                  const isDynamic = widget.props?.isTelemetry || (widget.states && widget.states.length > 1);
                  if (isDynamic) {
                    const confirmForce = window.confirm(
                      "⚠️ PERINGATAN: Widget ini terhubung ke data live (telemetry/multi-state).\n\n" +
                      "Memaksa jadi gambar (Picture / lv_img) akan membuat nilainya statis (BEKU) di firmware device. Tetap lanjutkan?"
                    );
                    if (!confirmForce) return;
                  }
                  handlePropChange('bakeMode', 'image');
                  if (projectBakeMode !== 'hybrid') setBakeMode('hybrid');
                  pushHistory();
                }}
                className={`py-2 px-1.5 rounded-md text-center transition flex flex-col items-center gap-0.5 cursor-pointer ${
                  widget.props?.bakeMode === 'image'
                    ? 'bg-amber-500/20 text-amber-200 border border-amber-400/50 shadow-sm shadow-amber-500/10 font-bold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
                }`}
                title="Paksa pre-render ke bitmap image terkompilasi (lv_img_create)"
              >
                <span className="text-xs">🖼️ Picture</span>
                <span className="text-[8px] font-mono opacity-80 uppercase tracking-tighter">lv_img (Bake)</span>
              </button>
            </div>

            {/* Smart Heuristic Advisor Banner (Computed in Realtime) */}
            {(() => {
              const currentBakeMode = widget.props?.bakeMode || 'auto';
              if (currentBakeMode === 'native') {
                return (
                  <div className="p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-[10px] text-emerald-200 space-y-1">
                    <div className="flex items-center gap-1 font-bold text-emerald-300">
                      <span>🛠️</span>
                      <span>Dipaksa Native Vector (lv_obj_create)</span>
                    </div>
                    <p className="text-slate-300 text-[9px] leading-relaxed">
                      Render menggunakan vector drawing runtime LVGL. <strong>0 KB Flash</strong> footprint, fast-path hardware DMA blit pada solid color.
                    </p>
                  </div>
                );
              }

              if (currentBakeMode === 'image') {
                const area = (widget.width || 0) * (widget.height || 0);
                const estKb = ((area * 3) / 1024).toFixed(1);
                return (
                  <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-500/30 text-[10px] text-amber-200 space-y-1">
                    <div className="flex items-center justify-between font-bold text-amber-300">
                      <span className="flex items-center gap-1">
                        <span>🖼️</span>
                        <span>Dipaksa Picture Bake (lv_img_create)</span>
                      </span>
                      <span className="font-mono text-[9px] text-amber-400">~{estKb} KB Flash</span>
                    </div>
                    <p className="text-slate-300 text-[9px] leading-relaxed">
                      Di-export sebagai bitmap terkompilasi pixel-perfect. Bebas kalkulasi gradasi/radius saat runtime MCU.
                    </p>
                  </div>
                );
              }

              // Auto Mode: Show What the Compiler Will Do
              const willBake = isSmartBakeable(widget, { projectBakeMode: 'auto' });
              const area = (widget.width || 0) * (widget.height || 0);

              return (
                <div className="p-2.5 rounded-lg bg-cyan-950/30 border border-cyan-500/30 text-[10px] space-y-1.5">
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-cyan-300 flex items-center gap-1">
                      <span>🧠</span>
                      <span>Keputusan Otomatis Compiler:</span>
                    </span>
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${
                      willBake ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    }`}>
                      {willBake ? '🖼️ Picture (Bake)' : '🛠️ Native (Vector)'}
                    </span>
                  </div>
                  <p className="text-slate-300 text-[9px] leading-relaxed">
                    {willBake
                      ? `Widget memiliki gradasi kompleks atau corner radius khusus (${area.toLocaleString()} px). Compiler memilih Bake ke bitmap untuk efisiensi CPU 60 FPS.`
                      : widget.type === 'rect'
                        ? `Solid flat card (${area.toLocaleString()} px). Compiler memilih Native + LV_OPA_COVER yang 5x lebih cepat dari alpha blending gambar.`
                        : `Widget bertipe "${widget.type}" selalu dirender native oleh engine LVGL.`}
                  </p>
                </div>
              );
            })()}

            {/* Warning if Dynamic Widget is forced to Image */}
            {widget.props?.bakeMode === 'image' && (widget.props?.isTelemetry || (widget.states && widget.states.length > 1)) && (
              <div className="p-2 rounded bg-red-950/50 border border-red-500/40 text-[9px] text-red-200 leading-snug flex items-start gap-1.5">
                <span className="text-red-400 font-bold">⚠️</span>
                <span>
                  <strong>Peringatan Telemetri:</strong> Nilai dinamis widget ini akan beku (tidak berubah) di layar firmware karena dirender sebagai gambar statis!
                </span>
              </div>
            )}
          </div>
        </Section>
      </div>

      <IconPickerModal
        isOpen={isIconPickerOpen}
        onClose={() => setIsIconPickerOpen(false)}
        title={iconPickerTarget === 'button' ? 'Choose Button Icon' : 'Choose Image Icon'}
        onSelectIcon={(dataUri) => {
          if (iconPickerTarget === 'button') {
            handlePropChange('icon', dataUri);
          } else {
            handlePropChange('src', dataUri);
          }
          pushHistory();
        }}
      />
    </aside>
  );
}
