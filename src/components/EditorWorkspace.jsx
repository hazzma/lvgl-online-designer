import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Layers, Square, Type, MousePointerClick, Image, Clock, Calendar,
  Sliders, ToggleLeft, CircleDot, Activity, BatteryCharging, Compass,
  Eye, Edit3, Play, Sparkles, Cpu, Move, Hand, Grid, Magnet, ZoomIn, ZoomOut,
  ChevronRight, Trash2, Copy, Lock, Unlock, ArrowUp, ArrowDown, X, Check,
  Wifi, BatteryMedium, AlignLeft, AlignCenter, AlignRight, Zap
} from 'lucide-react';
import { useProjectStore } from '../store/useProjectStore.js';
import { useWidgetStore } from '../store/useWidgetStore.js';
import { useDeviceStore } from '../store/useDeviceStore.js';
import { getDefaultProps, getDefaultSize, getDefaultStates } from '../utils/widgetDefaults.js';

// ── TOKEN VISUAL VOLTA V1 (HIGH CONTRAST) ───────────────────────────────────
// Teks label   : #FFFFFF (bold, f-disp)
// Teks nilai   : #E5E5EA / #D4D4D8  — DILARANG abu-abu gelap utk teks
// Surface      : #0A0A0C · Border: #1F1F24 · Hairline: #141418
const SURFACE = '#0A0A0C';

// ── Daftar Widget Palet (KONTRAK — tidak diubah) ────────────────────────────
const WIDGET_TEMPLATES = [
  { type: 'text', label: 'Label / Text', icon: Type, desc: 'Teks & angka kustom' },
  { type: 'rect', label: 'Card Container', icon: Square, desc: 'Wadah background & border' },
  { type: 'button', label: 'Interactive Button', icon: MousePointerClick, desc: 'Tombol sentuh interaktif' },
  { type: 'image', label: 'Static Image', icon: Image, desc: 'Aset gambar grafis LVGL' },
  { type: 'clock', label: 'Realtime Clock', icon: Clock, desc: 'Jam analog / digital' },
  { type: 'date', label: 'Date Stamp', icon: Calendar, desc: 'Hari, tanggal, & bulan' },
  { type: 'slider', label: 'Slider Bar', icon: Sliders, desc: 'Pengatur nilai geser' },
  { type: 'switch', label: 'Toggle Switch', icon: ToggleLeft, desc: 'Saklar status On/Off' },
  { type: 'arc', label: 'Arc Ring Gauge', icon: CircleDot, desc: 'Meteran progres melingkar' },
  { type: 'activity_rings', label: 'Activity Rings', icon: Activity, desc: 'Cincin metrik kesehatan' },
  { type: 'notification_bar', label: 'Status Bar', icon: BatteryCharging, desc: 'Bar baterai & sinyal atas' },
  { type: 'navbar', label: 'Smart Nav Bar', icon: Compass, desc: 'Pill bar gestur bawah' },
];

const LEFT_TABS = [
  { id: 'widgets', label: 'WIDGETS' }, { id: 'bundles', label: 'BUNDLES' }, { id: 'layers', label: 'LAYERS' },
  { id: 'icons', label: 'ICONS' }, { id: 'walls', label: 'WALLS' },
];
const TOOLS = [
  { id: 'select', icon: MousePointerClick, label: 'Select' },
  { id: 'pan', icon: Hand, label: 'Pan' },
  { id: 'rect', icon: Square, label: 'Shape' },
  { id: 'text', icon: Type, label: 'Text' },
  { id: 'button', icon: ToggleLeft, label: 'Button' },
];
const RAIL_TOOLS = [
  { id: 'v', label: 'Garis Vertikal' }, { id: 'h', label: 'Garis Horizontal' },
  { id: 'r', label: 'Rectangle' }, { id: 't', label: 'Text' },
  { id: 'b', label: 'Button' }, { id: 'a', label: 'Arc Gauge' },
];
const WALLPAPERS = [{ id: 'full', label: 'FULL' }, { id: 'hybrid', label: 'HYBRID' }, { id: 'black', label: 'BLACK' }];
const BUNDLES = [
  { id: 'b1', name: 'Sport Deck', desc: 'Cincin aktivitas + gauge + BPM', items: ['activity_rings', 'arc', 'text'] },
  { id: 'b2', name: 'Classic Time', desc: 'Jam analog + tanggal + status bar', items: ['clock', 'date', 'notification_bar'] },
  { id: 'b3', name: 'System UI', desc: 'Status bar + nav gestur + toggle', items: ['notification_bar', 'navbar', 'switch'] },
];

const pad = (n) => String(n).padStart(2, '0');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const keyOf = (obj, keys, fb) => keys.find((k) => obj && obj[k] !== undefined) || fb;
// geometry adaptif: mendukung {x,y,w,h} maupun {left,top,width,height}
const geoOf = (w = {}) => ({
  x: w.x ?? w.left ?? 0, y: w.y ?? w.top ?? 0,
  w: w.width ?? w.w ?? 120, h: w.height ?? w.h ?? 48,
});
const geoPatch = (w, p) => {
  if (!w) return {};
  const out = {};
  const KX = keyOf(w, ['x', 'left'], 'x'), KY = keyOf(w, ['y', 'top'], 'y');
  const KW = keyOf(w, ['width', 'w'], 'width'), KH = keyOf(w, ['height', 'h'], 'height');
  if (p.x != null) out[KX] = Math.round(p.x);
  if (p.y != null) out[KY] = Math.round(p.y);
  if (p.w != null) out[KW] = Math.max(1, Math.round(p.w));
  if (p.h != null) out[KH] = Math.max(1, Math.round(p.h));
  return out;
};

// ── chrome global: font + scrollbar (idempoten) ─────────────────────────────
function useVoltaChrome() {
  useEffect(() => {
    if (!document.getElementById('volta-fonts')) {
      const l = document.createElement('link');
      l.id = 'volta-fonts'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@300;400;500;600;700&family=Inter:wght@400;500;600;700&display=swap';
      document.head.appendChild(l);
    }
    if (!document.getElementById('volta-styles')) {
      const st = document.createElement('style');
      st.id = 'volta-styles';
      st.innerHTML = `
        .f-disp{font-family:'Chakra Petch',ui-monospace,SFMono-Regular,monospace}
        .f-body{font-family:'Inter',system-ui,-apple-system,sans-serif}
        .no-sb::-webkit-scrollbar{display:none}
        .no-sb{scrollbar-width:none}
        @keyframes voltaToast{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        .volta-toast{animation:voltaToast .25s cubic-bezier(.25,1,.4,1)}
        @keyframes voltaPulse{0%,100%{opacity:1}50%{opacity:.25}}
        .volta-pulse{animation:voltaPulse 1.8s ease-in-out infinite}
        ::selection{background:#00F2FE;color:#000}
      `;
      document.head.appendChild(st);
    }
  }, []);
}

// ══ PRIMITIF UI (didefinisikan di luar agar input tidak remount) ════════════
function NumField({ label, value, onInput, onCommit, suffix, accent }) {
  const [local, setLocal] = useState(String(Math.round(value)));
  useEffect(() => setLocal(String(Math.round(value))), [value]);
  return (
    <label className="block">
      <span className="f-disp text-[9px] font-bold tracking-[0.22em] text-white">{label}{suffix ? ` ${suffix}` : ''}</span>
      <input type="text" value={local}
        onChange={(e) => {
          setLocal(e.target.value);
          const n = parseFloat(e.target.value);
          if (!isNaN(n)) onInput(n);
        }}
        onBlur={() => { const n = parseFloat(local); if (isNaN(n)) setLocal(String(Math.round(value))); else onCommit?.(); }}
        onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
        className="mt-1 w-full bg-[#101014] border border-[#1F1F24] focus:border-[#33333A] rounded-lg px-2.5 py-1.5 f-disp text-[13px] font-bold text-white outline-none tabular-nums transition-colors"
        style={{ caretColor: accent }} />
    </label>
  );
}

function ColorField({ label, value, onChange, accent }) {
  return (
    <div className="flex items-center gap-2.5">
      <label className="relative w-8 h-8 rounded-lg border border-[#1F1F24] shrink-0 overflow-hidden cursor-pointer" title={label}>
        <span className="absolute inset-1 rounded-md" style={{ background: value }} />
        <input type="color" value={/^#[0-9A-Fa-f]{6}$/.test(value || '') ? value : '#000000'}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" />
      </label>
      <div className="flex-1 min-w-0">
        <div className="f-disp text-[9px] font-bold tracking-[0.22em] text-white">{label}</div>
        <input type="text" value={String(value || '').toUpperCase()}
          onChange={(e) => onChange(e.target.value)}
          className="mt-0.5 w-full bg-transparent f-disp text-[11px] font-semibold text-[#E5E5EA] outline-none tabular-nums tracking-wider"
          style={{ caretColor: accent }} />
      </div>
    </div>
  );
}

function SegGroup({ value, onChange, options, accent, size = 'sm' }) {
  return (
    <div className={`flex items-center gap-1 p-1 rounded-full border border-[#1F1F24] bg-[#060608] ${size === 'sm' ? '' : ''}`}>
      {options.map((o) => {
        const active = value === o.v;
        return (
          <button key={o.v} onClick={() => onChange(o.v)}
            className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-full f-disp font-bold tracking-[0.14em] transition-all ${
              active ? 'text-black font-extrabold' : 'text-[#E5E5EA] hover:text-white hover:bg-[#101014]'
            }`}
            style={active ? { background: accent, fontSize: 9 } : { fontSize: 9 }}>
            {o.icon && <o.icon size={11} strokeWidth={2.4} />}
            {o.l}
          </button>
        );
      })}
    </div>
  );
}

function ToggleRow({ icon: Ico, label, desc, checked, onToggle, accent }) {
  return (
    <button onClick={onToggle} className="w-full flex items-center gap-3 py-2.5 text-left group">
      <Ico size={14} style={{ color: checked ? accent : '#E5E5EA' }} className="shrink-0 transition-colors" />
      <span className="flex-1 min-w-0">
        <span className="block text-[12px] font-semibold text-white">{label}</span>
        {desc && <span className="block text-[10px] text-[#E5E5EA] leading-snug mt-0.5">{desc}</span>}
      </span>
      <span className="w-8 h-[18px] rounded-full relative shrink-0 transition-colors duration-200"
        style={{ background: checked ? accent : '#202024' }}>
        <span className="absolute top-[2px] w-[14px] h-[14px] rounded-full transition-all duration-200"
          style={{ left: checked ? 16 : 2, background: checked ? '#000' : '#E5E5EA' }} />
      </span>
    </button>
  );
}

// ══ WIDGET RENDERER UNTUK LIVE PREVIEW ══════════════════════════════════════
function DigitalTime({ accent, fontSize = 30, color = '#FFFFFF' }) {
  const [t, setT] = useState(new Date());
  useEffect(() => { const i = setInterval(() => setT(new Date()), 1000); return () => clearInterval(i); }, []);
  return (
    <span className="f-disp font-semibold tabular-nums" style={{ fontSize, color, lineHeight: 1 }}>
      {pad(t.getHours())}<span style={{ color: accent }}>:</span>{pad(t.getMinutes())}
    </span>
  );
}

function AnalogClock({ acc = '#00F2FE' }) {
  const hR = useRef(null), mR = useRef(null), sR = useRef(null);
  useEffect(() => {
    let raf;
    const f = () => {
      const n = new Date();
      const s = n.getSeconds() + n.getMilliseconds() / 1000;
      const m = n.getMinutes() + s / 60;
      const h = (n.getHours() % 12) + m / 60;
      sR.current?.setAttribute('transform', `rotate(${s * 6} 50 50)`);
      mR.current?.setAttribute('transform', `rotate(${m * 6} 50 50)`);
      hR.current?.setAttribute('transform', `rotate(${h * 30} 50 50)`);
      raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        return <line key={i} x1={50 + 41 * Math.sin(a)} y1={50 - 41 * Math.cos(a)}
          x2={50 + 46 * Math.sin(a)} y2={50 - 46 * Math.cos(a)}
          stroke="#3A3A42" strokeWidth="2" strokeLinecap="round" />;
      })}
      <g ref={hR}><line x1="50" y1="55" x2="50" y2="28" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" /></g>
      <g ref={mR}><line x1="50" y1="58" x2="50" y2="18" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" /></g>
      <g ref={sR}>
        <line x1="50" y1="61" x2="50" y2="13" stroke={acc} strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="50" cy="50" r="2.6" fill={acc} /><circle cx="50" cy="50" r="1" fill="#000" />
      </g>
    </svg>
  );
}

function Ring({ p, r, color, sw = 6 }) {
  const C = 2 * Math.PI * r;
  return (
    <circle cx="50" cy="50" r={r} fill="none" stroke="#222228" strokeWidth={sw}
      strokeDasharray={`${(C * p) / 100} ${C}`} strokeLinecap="round" transform="rotate(-90 50 50)" style={{ stroke: color }} />
  );
}

function WidgetBody({ w = {}, ACC, variant = 'default' }) {
  const type = (w.type || '').toLowerCase();
  const p = w.props || {};
  const dim = variant === 'disabled';
  const pressed = variant === 'pressed';
  const checked = variant === 'checked' || p.checked !== undefined ? (variant === 'checked' || !!p.checked) : true;
  const bg = p.bgColor ?? w.bgColor ?? w.bg ?? w.background;
  const textColor = p.color ?? p.textColor ?? w.textColor ?? w.color ?? '#FFFFFF';
  const radius = p.borderRadius ?? p.radius ?? w.radius ?? w.cornerRadius ?? 12;
  const box = { background: bg, border: `1px solid ${p.borderColor ?? w.borderColor ?? '#26262B'}`, borderRadius: radius, opacity: dim ? 0.35 : 1 };

  switch (type) {
    case 'text': case 'label': case 'textarea':
      return (
        <div className="w-full h-full flex" style={{ alignItems: 'flex-start', justifyContent: (p.textAlign || w.textAlign) === 'center' ? 'center' : (p.textAlign || w.textAlign) === 'right' ? 'flex-end' : 'flex-start' }}>
          <span style={{ fontSize: p.fontSize ?? w.fontSize ?? 14, color: textColor, fontWeight: (p.bold || w.bold) ? 700 : 500, lineHeight: 1.3 }}>
            {p.text || w.text || w.content || w.label || 'Label Teks'}
          </span>
        </div>
      );
    case 'rect': case 'card': case 'container':
      return <div className="w-full h-full" style={box} />;
    case 'button':
      return (
        <div className="w-full h-full flex items-center justify-center transition-all"
          style={{ background: bg || ACC, borderRadius: radius ?? 999, opacity: dim ? 0.35 : 1, filter: pressed ? 'brightness(.72)' : 'none',
            transform: pressed ? 'scale(.96)' : 'none', outline: variant === 'checked' ? `2px solid ${textColor}` : 'none' }}>
          <span className="f-disp font-bold tracking-wider" style={{ fontSize: p.fontSize ?? w.fontSize ?? 13, color: textColor }}>
            {p.label || p.text || w.text || w.label || 'TOMBOL'}
          </span>
        </div>
      );
    case 'image':
      return (p.src || w.src) ? <img src={p.src || w.src} alt="" className="w-full h-full object-cover" style={{ borderRadius: radius, opacity: dim ? 0.35 : 1 }} />
        : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-1 border border-dashed" style={{ borderColor: '#2E2E34', borderRadius: radius, background: '#0E0E12' }}>
            <Image size={16} color="#E5E5EA" /><span className="f-disp text-[9px] font-bold tracking-[0.2em] text-[#E5E5EA]">IMAGE</span>
          </div>
        );
    case 'clock': {
      if ((p.clockMode || w.mode || 'analog') === 'digital')
        return <div className="w-full h-full flex items-center justify-center"><DigitalTime accent={ACC} fontSize={p.hourFontSize ?? w.fontSize ?? 28} color={textColor} /></div>;
      return <div className="w-full h-full flex items-center justify-center"><AnalogClock acc={p.dialColor || w.color || ACC} /></div>;
    }
    case 'date': {
      const n = new Date();
      return (
        <div className="w-full h-full flex flex-col items-center justify-center">
          <span className="f-disp font-bold" style={{ fontSize: p.fontSize ?? w.fontSize ?? 13, color: textColor }}>
            {n.toLocaleDateString('id-ID', { weekday: 'long' }).toUpperCase()}
          </span>
          <span className="f-disp font-semibold" style={{ fontSize: (p.fontSize ?? w.fontSize ?? 13) - 3, color: '#E5E5EA' }}>
            {n.getDate()} {n.toLocaleDateString('id-ID', { month: 'long' }).toUpperCase()}
          </span>
        </div>
      );
    }
    case 'slider': {
      const v = variant === 'checked' ? 100 : (p.value ?? w.value ?? 60);
      return (
        <div className="w-full h-full flex flex-col justify-center gap-1" style={{ opacity: dim ? 0.35 : 1 }}>
          <div className="w-full rounded-full relative" style={{ height: 6, background: '#222228' }}>
            <div className="h-full rounded-full" style={{ width: `${v}%`, background: p.activeColor || w.color || ACC }} />
            <span className="absolute rounded-full" style={{ width: 14, height: 14, top: -4, left: `calc(${v}% - 7px)`, background: '#FFFFFF', boxShadow: '0 1px 4px rgba(0,0,0,.6)' }} />
          </div>
        </div>
      );
    }
    case 'switch': case 'checkbox':
      return (
        <div className="w-full h-full flex items-center justify-center" style={{ opacity: dim ? 0.35 : 1 }}>
          <div className="relative h-full flex items-center" style={{ aspectRatio: '2/1' }}>
            <div className="w-full rounded-full transition-colors" style={{ height: '58%', background: checked ? (p.activeColor || w.color || ACC) : '#26262B' }} />
            <span className="absolute rounded-full transition-all" style={{ height: '78%', aspectRatio: '1', left: checked ? '56%' : '8%', background: '#FFFFFF' }} />
          </div>
        </div>
      );
    case 'arc': case 'gauge': {
      const v = p.value ?? w.value ?? 70;
      return (
        <div className="w-full h-full flex items-center justify-center relative">
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <circle cx="50" cy="50" r="40" fill="none" stroke="#222228" strokeWidth="7" />
            <Ring p={v} r={40} color={p.arcColor || w.color || ACC} sw={7} />
          </svg>
          <span className="absolute f-disp font-bold" style={{ fontSize: 14, color: textColor }}>{v}%</span>
        </div>
      );
    }
    case 'activity_rings':
      return (
        <div className="w-full h-full flex items-center justify-center">
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <Ring p={78} r={44} color={w.color || ACC} /><Ring p={52} r={33} color="#FF5964" /><Ring p={64} r={22} color="#34D399" />
          </svg>
        </div>
      );
    case 'notification_bar': {
      const n = new Date();
      return (
        <div className="w-full h-full flex items-center justify-between px-3" style={{ background: bg || 'rgba(10,10,12,.9)', borderRadius: radius }}>
          <span className="f-disp font-bold tabular-nums" style={{ fontSize: 11, color: textColor }}>{pad(n.getHours())}:{pad(n.getMinutes())}</span>
          <span className="flex items-center gap-1.5">
            <Wifi size={12} color={textColor} />
            <BatteryMedium size={14} color={textColor} />
            <span className="f-disp font-bold" style={{ fontSize: 10, color: textColor }}>80</span>
          </span>
        </div>
      );
    }
    case 'navbar':
      return (
        <div className="w-full h-full flex items-end justify-center pb-1.5">
          <span className="rounded-full" style={{ width: '36%', height: 5, background: textColor }} />
        </div>
      );
    default:
      return (
        <div className="w-full h-full flex flex-col items-center justify-center gap-1 border" style={{ ...box, borderStyle: 'dashed', borderColor: '#2E2E34' }}>
          <span className="f-disp text-[9px] font-bold tracking-[0.2em] text-[#E5E5EA]">{String(w.type || '?').toUpperCase()}</span>
        </div>
      );
  }
}

function EmptyWatchface({ ACC }) {
  const [t, setT] = useState(new Date());
  useEffect(() => { const i = setInterval(() => setT(new Date()), 1000); return () => clearInterval(i); }, []);
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5">
      <div className="f-disp text-[11px] font-bold tracking-[0.55em] text-[#E5E5EA]">VOLTA</div>
      <div className="f-disp font-semibold tabular-nums" style={{ fontSize: 66, lineHeight: 1, color: '#FFFFFF' }}>
        {pad(t.getHours())}<span style={{ color: ACC }}>:</span>{pad(t.getMinutes())}
      </div>
      <div className="f-disp font-semibold text-[11px] tracking-[0.28em] text-[#E5E5EA]">
        {t.toLocaleDateString('id-ID', { weekday: 'long' }).toUpperCase()} · {t.getDate()} {t.toLocaleDateString('id-ID', { month: 'short' }).toUpperCase()}
      </div>
      <div className="absolute bottom-5 f-disp text-[9px] font-bold tracking-[0.3em] text-[#D4D4D8]">KANVAS KOSONG · TAMBAH WIDGET</div>
    </div>
  );
}

function PreviewScreen({ widgets, ACC, wallpaperMode = 'full' }) {
  const wm = String(wallpaperMode).toLowerCase();
  return (
    <div className="absolute inset-0" style={{
      background: wm === 'black' ? '#000'
        : wm === 'hybrid' ? 'linear-gradient(180deg,#000 0%,#0B0B10 100%)'
        : `radial-gradient(130% 90% at 50% 0%, ${ACC}16 0%, #000 58%)`,
    }}>
      {(widgets || []).length === 0 && <EmptyWatchface ACC={ACC} />}
      {(widgets || []).map((w) => {
        const g = geoOf(w);
        return (
          <div key={w.id} className="absolute overflow-hidden" style={{ left: g.x, top: g.y, width: g.w, height: g.h }}>
            <WidgetBody w={w} ACC={ACC} />
          </div>
        );
      })}
    </div>
  );
}

// ══ LIVE PREVIEW STAGE — bezel hardware + crown + AOD ═══════════════════════
function PreviewStage({ devW, devH, devShape, devRadius, ACC, widgets, wallpaperMode, zoomLevel, onZoom, onExit }) {
  const [aod, setAod] = useState(false);
  const idleRef = useRef(null);
  const crownRef = useRef(null);
  const [t, setT] = useState(new Date());

  useEffect(() => { const i = setInterval(() => setT(new Date()), 1000); return () => clearInterval(i); }, []);
  const armIdle = useCallback(() => {
    clearTimeout(idleRef.current);
    setAod(false);
    idleRef.current = setTimeout(() => setAod(true), 12000); // DIAM 12 DTK → AOD
  }, []);
  useEffect(() => { armIdle(); return () => clearTimeout(idleRef.current); }, [armIdle]);
  useEffect(() => {
    const el = crownRef.current; if (!el) return;
    const onW = (e) => { e.preventDefault(); onZoom(e.deltaY > 0 ? -10 : 10); };
    el.addEventListener('wheel', onW, { passive: false });
    return () => el.removeEventListener('wheel', onW);
  }, [onZoom]);

  const scale = clamp(540 / devH, 0.4, 1.15) * (zoomLevel / 100);
  const padB = 11;
  const outerW = (devW + padB * 2) * scale;
  const outerH = (devH + padB * 2) * scale;
  const isCircle = devShape === 'circle';
  const outerR = isCircle ? 9999 : Math.round(((devRadius || 80) + padB) * scale);
  const screenR = isCircle ? 9999 : Math.round((devRadius || 80) * scale);
  const crownW = Math.max(9, 16 * scale), crownH = Math.max(26, 56 * scale);

  return (
    <div className="absolute inset-0 overflow-auto no-sb" onPointerDown={armIdle}>
      <div className="min-h-full flex items-center justify-center py-12 relative">
        {/* glow aksen */}
        <div className="absolute w-[380px] h-[460px] rounded-full blur-[110px] pointer-events-none" style={{ background: ACC, opacity: 0.08 }} />

        <div className="relative" style={{ width: outerW, height: outerH }}>
          {/* strap */}
          <div className="absolute left-1/2 -translate-x-1/2 z-0" style={{ top: -58 * scale, width: 150 * scale, height: 72 * scale, borderRadius: 26 * scale, background: 'linear-gradient(180deg,#17171A,#0E0E10)' }} />
          <div className="absolute left-1/2 -translate-x-1/2 z-0" style={{ bottom: -58 * scale, width: 150 * scale, height: 72 * scale, borderRadius: 26 * scale, background: 'linear-gradient(0deg,#17171A,#0E0E10)' }} />

          {/* bezel */}
          <div className="relative z-10" style={{
            width: outerW, height: outerH, padding: padB * scale, borderRadius: outerR,
            background: 'linear-gradient(175deg,#2E2E33 0%,#212125 55%,#19191D 100%)',
            boxShadow: '0 30px 70px -18px rgba(0,0,0,.9), inset 0 1px 1px rgba(255,255,255,.09), inset 0 -3px 6px rgba(0,0,0,.45)',
          }}>
            {/* crown */}
            <button ref={crownRef} onClick={onExit} title="Digital Crown — klik: kembali ke DESIGN · gulir: zoom"
              className="absolute outline-none active:translate-x-[2px] transition-transform"
              style={{ right: -crownW * 0.85, top: outerH * 0.26, width: crownW, height: crownH, borderRadius: crownW * 0.45,
                background: 'repeating-linear-gradient(0deg,#3A3A40 0 2px,#232327 2px 4px)',
                boxShadow: 'inset 0 2px 3px rgba(255,255,255,.14), inset 0 -2px 4px rgba(0,0,0,.5), 2px 3px 8px rgba(0,0,0,.5)' }} />
            {/* side button */}
            <button onClick={() => setAod((v) => !v)} title="Tombol Sisi — toggle Always-On Display"
              className="absolute active:translate-x-px transition-transform"
              style={{ right: -crownW * 0.45, top: outerH * 0.46, width: Math.max(6, 9 * scale), height: crownH * 0.7, borderRadius: 4,
                background: 'linear-gradient(90deg,#2C2C31,#1D1D21)', boxShadow: '1px 2px 6px rgba(0,0,0,.5)' }} />

            {/* layar AMOLED */}
            <div className="relative bg-black overflow-hidden" style={{
              width: devW * scale, height: devH * scale, borderRadius: screenR,
              boxShadow: '0 0 0 8px #050507, inset 0 0 0 1px #141417',
            }}>
              <div className="absolute top-0 left-0" style={{ width: devW, height: devH, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
                <PreviewScreen widgets={widgets} ACC={ACC} wallpaperMode={wallpaperMode} />
              </div>
              {/* refleksi kaca */}
              <div className="absolute inset-0 pointer-events-none" style={{ borderRadius: screenR, background: 'linear-gradient(115deg,rgba(255,255,255,.05) 0%,transparent 38%)' }} />
              {/* AOD */}
              <div className={`absolute inset-0 flex flex-col items-center justify-center bg-black transition-opacity duration-700 ${aod ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                style={{ borderRadius: screenR }}>
                <div className="f-disp font-light tabular-nums" style={{ fontSize: 44 * scale, color: '#E5E5EA', lineHeight: 1 }}>
                  {pad(t.getHours())}<span className="volta-pulse">:</span>{pad(t.getMinutes())}
                </div>
                <div className="f-disp tracking-[0.32em] mt-2 font-semibold" style={{ fontSize: Math.max(6, 8 * scale), color: '#D4D4D8' }}>
                  {t.toLocaleDateString('id-ID', { weekday: 'short' }).toUpperCase()} · {t.getDate()}
                </div>
              </div>
            </div>
          </div>

          <div className="absolute -bottom-7 inset-x-0 text-center f-disp font-bold tracking-[0.3em]" style={{ fontSize: 9, color: '#E5E5EA' }}>
            {devW} × {devH} · SIMULASI LANGSUNG
          </div>
        </div>

        {/* hint bar */}
        <div className="fixed bottom-5 inset-x-0 flex justify-center pointer-events-none z-20">
          <div className="f-disp font-bold tracking-[0.16em] flex items-center gap-2.5 px-4 py-2 rounded-full border border-[#26262B] bg-[#0C0C0E]/95 backdrop-blur shadow-xl"
            style={{ fontSize: 9, color: '#FFFFFF' }}>
            <span style={{ color: ACC }}>CROWN</span> KLIK = DESIGN
            <span className="text-[#52525B]">·</span>
            <span style={{ color: ACC }}>SCROLL</span> = ZOOM
            <span className="text-[#52525B]">·</span>
            <span style={{ color: ACC }}>TOMBOL SISI</span> = AOD
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════ EDITOR WORKSPACE ═══════════════════════════════
export default function EditorWorkspace({ childrenCanvas }) {
  // Store hooks (KONTRAK)
  const {
    screens, activeScreenId, activePageId, pushHistory,
    activeTool, setActiveTool, wallpaperMode, setWallpaperMode,
    gridEnabled, toggleGrid, magnetEnabled, toggleMagnet,
  } = useProjectStore();
  const {
    widgets, selectedWidgetId, selectWidget, removeWidget,
    updateWidgetPosition, updateWidgetProps, duplicateWidget, toggleWidgetLock
  } = useWidgetStore();
  const { selectedDevice } = useDeviceStore();

  // Mode View: 'design' vs 'preview'
  const [workspaceMode, setWorkspaceMode] = useState('design');
  const [activeLeftTab, setActiveLeftTab] = useState('widgets');
  const [leftWidth, setLeftWidth] = useState(280);
  const [rightWidth, setRightWidth] = useState(300);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [stateVariant, setStateVariant] = useState('default');
  const [toastMsg, setToastMsg] = useState('');

  useVoltaChrome();

  // Aksen dinamis
  const ACC = selectedDevice?.accent || '#00F2FE';
  const devW = selectedDevice?.width || 410;
  const devH = selectedDevice?.height || 502;
  const devName = selectedDevice?.name || 'ESP32-S3 AMOLED';

  const activeWidgets = widgets[activeScreenId] || [];
  const selectedWidget = activeWidgets.find((w) => w.id === selectedWidgetId);
  const activeScreen = (screens || []).find((s) => s.id === activeScreenId);
  const activePage = activeScreen?.pages?.find((p) => p.id === activePageId) || activeScreen?.pages?.[0];

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2600);
  }, []);

  // Escape = deselect · Ctrl+D = duplikat
  useEffect(() => {
    const onKey = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'Escape' && selectedWidgetId) selectWidget(null);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && selectedWidgetId) {
        e.preventDefault();
        duplicateWidget(activeScreenId, selectedWidgetId);
        pushHistory?.();
        showToast('Widget diduplikasi');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedWidgetId, selectWidget, duplicateWidget, activeScreenId, pushHistory, showToast]);

  // ── resizer sidebar ──
  const startResize = (side) => (e) => {
    e.preventDefault();
    const startX = e.clientX;
    const l0 = leftWidth, r0 = rightWidth;
    document.body.style.cursor = 'col-resize';
    const move = (ev) => {
      if (side === 'left') setLeftWidth(clamp(l0 + (ev.clientX - startX), 224, 420));
      else setRightWidth(clamp(r0 - (ev.clientX - startX), 264, 440));
    };
    const up = () => {
      document.body.style.cursor = '';
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  // ── tambah widget: adaptif & aman dengan widgetDefaults ──
  const tryAddWidget = (type) => {
    if (!activeScreenId) return;
    const { width, height } = getDefaultSize(type, devW);
    let x = Math.max(0, Math.round((devW - width) / 2));
    let y = Math.max(0, Math.round((devH - height) / 2));
    if (type === 'notification_bar') {
      x = 0; y = 0;
    } else if (type === 'navbar') {
      x = Math.max(0, Math.round((devW - width) / 2));
      y = Math.max(0, devH - height - 8);
    }
    const initialProps = getDefaultProps(type);
    const defaultStates = getDefaultStates(type, initialProps);
    const newWidget = {
      id: `widget-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: `${type}_${activeWidgets.length + 1}`,
      type,
      screenId: activeScreenId,
      pageId: activePageId || 'page-1',
      x, y, width, height,
      zIndex: activeWidgets.length,
      locked: false,
      visible: true,
      persistent: false,
      props: initialProps,
      states: defaultStates || undefined,
      activeStateIndex: defaultStates ? 0 : undefined,
      onTap: defaultStates ? {
        action: 'toggle_state',
        targetScreenId: null,
        targetPageIndex: null,
        overlayScreenId: null,
        customEventName: null,
        animation: 'fade',
        duration: 150,
      } : {
        action: 'none',
        targetScreenId: null,
        targetPageIndex: null,
        overlayScreenId: null,
        customEventName: null,
        animation: 'slide_left',
        duration: 300,
      },
    };
    useWidgetStore.getState().addWidget(newWidget);
    pushHistory?.();
    selectWidget(newWidget.id);
    showToast(`Widget "${type}" ditambahkan`);
  };

  // ── patch helper untuk inspector ──
  const updWidget = (patch) => {
    if (!selectedWidget || !activeScreenId) return;
    const geoKeys = ['x', 'y', 'w', 'h', 'width', 'height'];
    const hasGeo = Object.keys(patch).some((k) => geoKeys.includes(k));
    if (hasGeo) {
      updateWidgetPosition(
        activeScreenId,
        selectedWidget.id,
        patch.x !== undefined ? patch.x : undefined,
        patch.y !== undefined ? patch.y : undefined,
        patch.width !== undefined ? patch.width : patch.w !== undefined ? patch.w : undefined,
        patch.height !== undefined ? patch.height : patch.h !== undefined ? patch.h : undefined
      );
    }
    // Sisanya update props
    const rest = { ...patch };
    geoKeys.forEach((k) => delete rest[k]);
    if (Object.keys(rest).length > 0) {
      updateWidgetProps(activeScreenId, selectedWidget.id, rest);
    }
  };

  const updGeo = (p) => { updWidget(geoPatch(selectedWidget, p)); pushHistory?.(); };
  const updStyle = (keys, fb, val) => updWidget({ [keyOf(selectedWidget?.props || selectedWidget, keys, fb)]: val });
  const g = selectedWidget ? geoOf(selectedWidget) : null;
  const isInteractive = selectedWidget && ['button', 'switch', 'slider', 'checkbox'].includes((selectedWidget.type || '').toLowerCase());
  const hasFont = selectedWidget && ['text', 'label', 'textarea', 'button', 'date', 'slider'].includes((selectedWidget.type || '').toLowerCase());
  const WIcon = selectedWidget
    ? (WIDGET_TEMPLATES.find((t) => t.type === selectedWidget.type)?.icon || Square)
    : null;

  const preview = workspaceMode === 'preview';

  return (
    <div className="f-body flex-1 flex overflow-hidden bg-black text-white relative select-none">

      {/* ══ 1 · LEFT SIDEBAR ══ */}
      <aside style={{ width: leftWidth }}
        className={`h-full flex flex-col shrink-0 bg-[#050506] border-r border-[#141418] transition-opacity duration-300 ${preview ? 'opacity-25 pointer-events-none saturate-50' : ''}`}>
        {/* header */}
        <div className="px-4 pt-4 pb-3 border-b border-[#141418]">
          <div className="flex items-center justify-between">
            <span className="f-disp text-[11px] font-bold tracking-[0.3em] text-white">ELEMENTS</span>
            <span className="f-disp text-[9px] font-bold tracking-[0.14em] px-2 py-0.5 rounded-full border border-[#26262B] text-[#FFFFFF]">
              {activeLeftTab === 'widgets' ? `${WIDGET_TEMPLATES.length} ITEM` : activeLeftTab === 'layers' ? `${activeWidgets.length} LAYER` : activeLeftTab.toUpperCase()}
            </span>
          </div>
          <div className="mt-1 text-[11px] text-[#E5E5EA]">
            {activeLeftTab === 'widgets' ? 'Klik untuk menambah · atau seret ke kanvas' : 'Kelola tampilan & struktur layar'}
          </div>
        </div>

        {/* tab pills */}
        <div className="px-3 pt-3 pb-2 flex gap-1.5 overflow-x-auto no-sb border-b border-[#141418]">
          {LEFT_TABS.map((t) => {
            const active = activeLeftTab === t.id;
            return (
              <button key={t.id} onClick={() => setActiveLeftTab(t.id)}
                className={`shrink-0 px-3 py-1.5 rounded-full f-disp text-[9px] font-bold tracking-[0.16em] border transition-all ${
                  active ? 'text-black font-extrabold border-transparent' : 'text-[#E5E5EA] border-[#1F1F24] hover:text-white hover:border-[#33333A]'
                }`}
                style={active ? { background: ACC } : undefined}>
                {t.label}
              </button>
            );
          })}
        </div>

        {/* konten tab */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-3 no-sb">
          {/* WIDGETS */}
          {activeLeftTab === 'widgets' && (
            <div className="space-y-2">
              {WIDGET_TEMPLATES.map((tpl) => {
                const Ico = tpl.icon;
                return (
                  <div key={tpl.type}
                    onClick={() => tryAddWidget(tpl.type)}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('application/reactflow', tpl.type);
                      e.dataTransfer.setData('application/x-volta-widget', tpl.type);
                      e.dataTransfer.setData('text/plain', tpl.type);
                    }}
                    className="group flex items-center gap-3 p-2.5 rounded-xl border border-[#1F1F24] bg-[#0A0A0C] cursor-grab active:cursor-grabbing transition-all hover:border-[#33333A] hover:bg-[#0E0E12] hover:-translate-y-px"
                    title={`Tambah ${tpl.label}`}>
                    <span className="w-9 h-9 rounded-lg border border-[#26262B] bg-[#101014] flex items-center justify-center shrink-0 transition-colors group-hover:border-[#3A3A40]">
                      <Ico size={15} style={{ color: ACC }} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[12.5px] font-bold text-white truncate">{tpl.label}</span>
                      <span className="block text-[11px] text-[#E5E5EA] truncate">{tpl.desc}</span>
                    </span>
                    <ChevronRight size={13} className="ml-auto shrink-0 text-[#A1A1AA] group-hover:text-white transition-colors" />
                  </div>
                );
              })}
            </div>
          )}

          {/* BUNDLES */}
          {activeLeftTab === 'bundles' && (
            <div className="space-y-2">
              {BUNDLES.map((b) => (
                <button key={b.id} onClick={() => {
                  b.items.forEach((it) => tryAddWidget(it));
                  showToast(`Bundle "${b.name}" diterapkan`);
                }}
                  className="w-full text-left p-3 rounded-xl border border-[#1F1F24] bg-[#0A0A0C] transition-all hover:border-[#33333A] hover:bg-[#0E0E12]">
                  <div className="flex items-center justify-between">
                    <span className="text-[12.5px] font-bold text-white">{b.name}</span>
                    <span className="f-disp text-[8.5px] font-bold tracking-[0.18em] px-1.5 py-0.5 rounded border text-[#FFFFFF]" style={{ borderColor: `${ACC}55`, color: ACC }}>
                      {b.items.length} ITEM
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#E5E5EA]">{b.desc}</div>
                  <div className="mt-2.5 flex gap-1.5">
                    {b.items.map((it) => {
                      const Ico = WIDGET_TEMPLATES.find((t) => t.type === it)?.icon || Square;
                      return <span key={it} className="w-6 h-6 rounded-md border border-[#26262B] bg-[#101014] flex items-center justify-center"><Ico size={11} style={{ color: ACC }} /></span>;
                    })}
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* LAYERS */}
          {activeLeftTab === 'layers' && (
            <div className="space-y-1.5">
              {activeWidgets.length === 0 && (
                <div className="text-center py-8">
                  <Layers size={20} className="mx-auto text-[#71717A]" />
                  <div className="mt-2 text-[11px] font-semibold text-[#FFFFFF]">Belum ada layer di layar ini</div>
                  <div className="text-[10px] text-[#E5E5EA] mt-0.5">Tambahkan widget dari tab WIDGETS</div>
                </div>
              )}
              {[...activeWidgets].reverse().map((w, idx) => {
                const Ico = WIDGET_TEMPLATES.find((t) => t.type === w.type)?.icon || Square;
                const sel = w.id === selectedWidgetId;
                return (
                  <div key={w.id} onClick={() => selectWidget(w.id)}
                    className={`group flex items-center gap-2.5 px-2.5 py-2 rounded-xl border cursor-pointer transition-all ${
                      sel ? 'bg-[#101016]' : 'border-[#1F1F24] bg-[#0A0A0C] hover:bg-[#0E0E12] hover:border-[#2A2A30]'
                    }`}
                    style={sel ? { borderColor: ACC, boxShadow: `inset 0 0 0 1px ${ACC}30` } : undefined}>
                    <span className="f-disp text-[9px] font-bold tabular-nums w-4 text-center text-[#E5E5EA]">{pad(activeWidgets.length - idx)}</span>
                    <Ico size={13} style={{ color: sel ? ACC : '#FFFFFF' }} className="shrink-0" />
                    <span className="flex-1 min-w-0 text-[12px] font-semibold text-white truncate">{w.name || w.label || w.type}</span>
                    <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={(e) => { e.stopPropagation(); toggleWidgetLock?.(activeScreenId, w.id); }}
                        className="p-1 rounded text-[#FFFFFF] hover:text-[#00F2FE]" title={w.locked ? 'Buka' : 'Kunci'}>
                        {w.locked ? <Lock size={11} /> : <Unlock size={11} />}
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); duplicateWidget(activeScreenId, w.id); pushHistory?.(); showToast('Layer diduplikasi'); }}
                        className="p-1 rounded text-[#FFFFFF] hover:text-[#00F2FE]" title="Duplikat"><Copy size={11} /></button>
                      <button onClick={(e) => { e.stopPropagation(); removeWidget(activeScreenId, w.id); pushHistory?.(); showToast('Layer dihapus'); }}
                        className="p-1 rounded text-[#FFFFFF] hover:text-[#FF5964]" title="Hapus"><Trash2 size={11} /></button>
                    </div>
                    {w.locked && <Lock size={10} className="text-[#00F2FE] group-hover:hidden" />}
                  </div>
                );
              })}
            </div>
          )}

          {/* ICONS */}
          {activeLeftTab === 'icons' && (
            <div>
              <div className="text-[11px] text-[#E5E5EA] mb-2.5">Klik ikon untuk menyalin nama ke clipboard.</div>
              <div className="grid grid-cols-5 gap-1.5">
                {[Layers, Square, Type, Clock, Calendar, Sliders, ToggleLeft, CircleDot, Activity, BatteryCharging, Compass, Play, Sparkles, Cpu, Move, Hand, Zap, Eye, Grid, Magnet].map((Ico, i) => (
                  <button key={i} onClick={() => { navigator.clipboard?.writeText(Ico.displayName || 'icon'); showToast('Nama ikon disalin'); }}
                    className="aspect-square rounded-lg border border-[#1F1F24] bg-[#0A0A0C] flex items-center justify-center transition-all hover:border-[#33333A] hover:bg-[#101014]">
                    <Ico size={14} color="#FFFFFF" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* WALLS */}
          {activeLeftTab === 'walls' && (
            <div className="space-y-2">
              <div className="text-[11px] text-[#E5E5EA] mb-1">Mode wallpaper kanvas — juga tersedia di toolbar kanvas.</div>
              {WALLPAPERS.map((wp) => {
                const active = String(wallpaperMode || '').toLowerCase() === wp.id;
                return (
                  <button key={wp.id} onClick={() => setWallpaperMode(wp.id)}
                    className="w-full flex items-center gap-3 p-2.5 rounded-xl border bg-[#0A0A0C] transition-all hover:bg-[#0E0E12]"
                    style={{ borderColor: active ? ACC : '#1F1F24' }}>
                    <span className="w-10 h-10 rounded-lg border border-[#26262B] shrink-0 overflow-hidden" style={{
                      background: wp.id === 'full' ? `radial-gradient(120% 100% at 50% 0%, ${ACC}22 0%, #000 70%)`
                        : wp.id === 'hybrid' ? 'linear-gradient(180deg,#0B0B10 55%,#000 55%)' : '#000',
                    }} />
                    <span className="text-left flex-1">
                      <span className="block f-disp text-[11px] font-bold tracking-[0.2em] text-white">{wp.label}</span>
                      <span className="block text-[10px] text-[#E5E5EA]">
                        {wp.id === 'full' ? 'Wallpaper penuh + tint aksen' : wp.id === 'hybrid' ? 'Gradasi atas gelap' : 'Hitam AMOLED murni'}
                      </span>
                    </span>
                    {active && <span className="w-2 h-2 rounded-full volta-pulse" style={{ background: ACC }} />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* resizer kanan */}
        <div onPointerDown={startResize('left')} onDoubleClick={() => setLeftWidth(280)}
          title="Seret untuk melebarkan · klik ganda untuk reset"
          className="w-[5px] cursor-col-resize shrink-0 relative group">
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-[#1F1F24] group-hover:w-[3px] group-hover:bg-[#3A3A42] transition-all" />
          <div className="absolute inset-y-0 -left-1.5 -right-1.5" />
        </div>
      </aside>

      {/* ══ 2 · CENTER WORKSPACE ══ */}
      <main className="flex-1 flex flex-col min-w-0">
        <div className="flex-1 relative overflow-hidden"
          style={{
            backgroundImage: `radial-gradient(#202026 1px, transparent 1.2px)`,
            backgroundSize: '22px 22px',
          }}>

          {/* garis grid kuat saat gridEnabled */}
          {gridEnabled && workspaceMode === 'design' && (
            <div className="absolute inset-0 pointer-events-none" style={{
              backgroundImage: 'linear-gradient(#141418 1px, transparent 1px), linear-gradient(90deg, #141418 1px, transparent 1px)',
              backgroundSize: '44px 44px',
            }} />
          )}

          {/* ── MODE SWITCHER (floating) ── */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30">
            <div className="flex items-center gap-1 p-1 rounded-full border bg-[#0A0A0C]/95 backdrop-blur"
              style={{ borderColor: preview ? `${ACC}55` : '#1F1F24', boxShadow: preview ? `0 0 24px -6px ${ACC}55` : 'none' }}>
              <button onClick={() => setWorkspaceMode('design')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full f-disp text-[9.5px] font-bold tracking-[0.18em] transition-all ${
                  !preview ? 'text-black font-extrabold' : 'text-[#E5E5EA] hover:text-white'
                }`}
                style={!preview ? { background: ACC } : undefined}>
                <Edit3 size={11} strokeWidth={2.4} /> DESIGN MODE
              </button>
              <button onClick={() => setWorkspaceMode('preview')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full f-disp text-[9.5px] font-bold tracking-[0.18em] transition-all ${
                  preview ? 'text-black font-extrabold' : 'text-[#E5E5EA] hover:text-white'
                }`}
                style={preview ? { background: ACC } : undefined}>
                <Eye size={11} strokeWidth={2.4} /> LIVE PREVIEW
              </button>
            </div>
          </div>

          {/* ── FLOATING CANVAS TOOLBAR (design only) ── */}
          <div className={`absolute top-[54px] left-1/2 -translate-x-1/2 z-20 transition-all duration-300 ${preview ? 'opacity-0 pointer-events-none translate-y-1' : 'opacity-100'}`}>
            <div className="flex items-center gap-1 p-1 rounded-full border border-[#1F1F24] bg-[#0A0A0C]/95 backdrop-blur shadow-xl">
              {TOOLS.map((t) => {
                const active = activeTool === t.id;
                return (
                  <button key={t.id} onClick={() => setActiveTool(t.id)} title={t.label}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                      active ? 'text-black font-bold' : 'text-[#FFFFFF] hover:text-white hover:bg-[#141418]'
                    }`}
                    style={active ? { background: ACC } : undefined}>
                    <t.icon size={14} strokeWidth={2.2} />
                  </button>
                );
              })}

              <span className="w-px h-5 bg-[#1F1F24] mx-0.5" />

              {/* wallpaper pill */}
              <div className="flex items-center gap-0.5 px-1">
                {WALLPAPERS.map((wp) => {
                  const active = String(wallpaperMode || '').toLowerCase() === wp.id;
                  return (
                    <button key={wp.id} onClick={() => setWallpaperMode(wp.id)} title={`Wallpaper ${wp.label}`}
                      className="w-7 h-7 rounded-full flex items-center justify-center transition-all hover:bg-[#141418]">
                      <span className="w-4 h-4 rounded-full border transition-all"
                        style={{
                          background: wp.id === 'full' ? `radial-gradient(circle at 50% 0%, ${ACC}33, #000 75%)`
                            : wp.id === 'hybrid' ? 'linear-gradient(180deg,#202026 50%,#000 50%)' : '#000',
                          borderColor: active ? ACC : '#3A3A42',
                          boxShadow: active ? `0 0 8px ${ACC}66` : 'none',
                        }} />
                    </button>
                  );
                })}
              </div>

              <span className="w-px h-5 bg-[#1F1F24] mx-0.5" />

              <button onClick={toggleGrid} title="Grid — tampilkan/sembunyikan garis bantu"
                className="w-8 h-8 rounded-full flex items-center justify-center transition-all"
                style={{ color: gridEnabled ? ACC : '#FFFFFF', background: gridEnabled ? `${ACC}14` : 'transparent' }}>
                <Grid size={14} />
              </button>
              <button onClick={toggleMagnet} title="Magnet — snapping ke grid & widget lain"
                className="w-8 h-8 rounded-full flex items-center justify-center transition-all"
                style={{ color: magnetEnabled ? ACC : '#FFFFFF', background: magnetEnabled ? `${ACC}14` : 'transparent' }}>
                <Magnet size={14} />
              </button>

              <span className="w-px h-5 bg-[#1F1F24] mx-0.5" />

              <button onClick={() => setZoomLevel((z) => clamp(z - 10, 50, 160))} title="Perkecil"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#FFFFFF] hover:text-white hover:bg-[#141418] transition-all">
                <ZoomOut size={14} />
              </button>
              <button onClick={() => setZoomLevel(100)} title="Reset zoom"
                className="f-disp text-[10px] font-bold tabular-nums w-11 text-center text-white hover:text-[#E5E5EA] transition-colors">
                {zoomLevel}%
              </button>
              <button onClick={() => setZoomLevel((z) => clamp(z + 10, 50, 160))} title="Perbesar"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#FFFFFF] hover:text-white hover:bg-[#141418] transition-all">
                <ZoomIn size={14} />
              </button>
            </div>
          </div>

          {/* ── DRAWING TOOLS RAIL (design only) ── */}
          <div className={`absolute left-3 top-1/2 -translate-y-1/2 z-20 transition-all duration-300 ${preview ? 'opacity-0 pointer-events-none -translate-x-2' : 'opacity-100'}`}>
            <div className="flex flex-col gap-1 p-1.5 rounded-2xl border border-[#1F1F24] bg-[#0A0A0C]/95 backdrop-blur shadow-xl">
              {RAIL_TOOLS.map((t) => {
                const active = activeTool === t.id;
                return (
                  <button key={t.id} onClick={() => setActiveTool(t.id)} title={t.label}
                    className="w-8 h-8 rounded-xl f-disp text-[11px] font-bold transition-all flex items-center justify-center"
                    style={active
                      ? { background: ACC, color: '#000' }
                      : { color: '#FFFFFF', border: '1px solid #1F1F24' }}>
                    {t.id.toUpperCase()}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── ISI VIEWPORT ── */}
          {preview ? (
            <PreviewStage
              devW={devW} devH={devH}
              devShape={selectedDevice?.shape || 'rounded_rect'}
              devRadius={selectedDevice?.cornerRadius || 90}
              ACC={ACC}
              widgets={activeWidgets}
              wallpaperMode={wallpaperMode}
              zoomLevel={zoomLevel}
              onZoom={(d) => setZoomLevel((z) => clamp(z + d, 60, 160))}
              onExit={() => setWorkspaceMode('design')} />
          ) : (
            <div className="absolute inset-0 overflow-auto">
              <div className="min-h-full min-w-full flex items-center justify-center p-10 pt-24 pointer-events-none">
                <div className="pointer-events-auto transition-transform origin-center"
                  style={{ transform: `scale(${zoomLevel / 100})` }}>
                  {childrenCanvas || (
                    <div className="w-[410px] h-[502px] rounded-[80px] border border-dashed border-[#26262B] flex items-center justify-center">
                      <span className="f-disp text-[11px] font-bold tracking-[0.25em] text-[#E5E5EA]">KANVAS TIDAK TERSAMBUNG</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ── selection status chip (design) ── */}
          {!preview && selectedWidget && (
            <div className="absolute bottom-3 left-3 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#26262B] bg-[#0C0C0E]/95 backdrop-blur shadow-lg">
              <span className="w-1.5 h-1.5 rounded-full volta-pulse" style={{ background: ACC }} />
              <span className="f-disp text-[9.5px] font-bold tracking-[0.12em] text-white">
                {(selectedWidget.name || selectedWidget.label || selectedWidget.type || '').toUpperCase()}
              </span>
              <span className="f-disp text-[9.5px] font-semibold tabular-nums text-[#E5E5EA]">
                X{g?.x} Y{g?.y} · {g?.w}×{g?.h}
              </span>
              {magnetEnabled && <span className="f-disp text-[8.5px] font-bold tracking-[0.14em] px-1.5 py-0.5 rounded" style={{ background: `${ACC}18`, color: ACC }}>SNAP</span>}
            </div>
          )}
        </div>

        {/* status strip bawah */}
        <div className="h-8 shrink-0 border-t border-[#141418] bg-[#050506] flex items-center px-4 gap-4 overflow-hidden">
          <span className="f-disp text-[9.5px] font-bold tracking-[0.14em] text-white truncate">
            SCN: {(activeScreen?.name || '—').toUpperCase()}
          </span>
          <span className="f-disp text-[9.5px] font-semibold tracking-[0.14em] text-[#E5E5EA] truncate">
            PG: {(activePage?.name || '—').toUpperCase()}
          </span>
          <span className="flex-1" />
          <span className="hidden md:inline f-disp text-[9.5px] font-semibold tracking-[0.14em] text-[#E5E5EA]">{devName}</span>
          <span className="f-disp text-[9.5px] font-bold tabular-nums px-2 py-0.5 rounded-full border text-white" style={{ borderColor: `${ACC}44`, color: ACC }}>
            {devW}×{devH} · {zoomLevel}%
          </span>
        </div>
      </main>

      {/* ══ 3 · RIGHT INSPECTOR PANEL ══ */}
      <div
        onPointerDown={startResize('right')} onDoubleClick={() => setRightWidth(300)}
        title="Seret untuk melebarkan · klik ganda untuk reset"
        className={`w-[5px] cursor-col-resize shrink-0 relative group transition-opacity duration-300 ${preview ? 'opacity-25 pointer-events-none' : ''}`}>
        <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-[#1F1F24] group-hover:w-[3px] group-hover:bg-[#3A3A42] transition-all" />
        <div className="absolute inset-y-0 -left-1.5 -right-1.5" />
      </div>

      <aside style={{ width: rightWidth }}
        className={`h-full flex flex-col shrink-0 bg-[#050506] border-l border-[#141418] transition-opacity duration-300 ${preview ? 'opacity-25 pointer-events-none saturate-50' : ''}`}>

        {/* header tab properti */}
        <div className="px-4 pt-4 pb-3 border-b border-[#141418]">
          <div className="flex items-center gap-2">
            {selectedWidget ? <WIcon size={13} style={{ color: ACC }} /> : <Sliders size={13} style={{ color: ACC }} />}
            <span className="f-disp text-[11px] font-bold tracking-[0.24em] text-white">
              {selectedWidget ? 'WIDGET PROPERTIES' : 'SCREEN PROPERTIES'}
            </span>
            {selectedWidget && (
              <button onClick={() => selectWidget(null)} title="Batal pilih widget"
                className="ml-auto p-1 rounded-md text-[#FFFFFF] hover:text-white hover:bg-[#141418] transition-colors">
                <X size={13} />
              </button>
            )}
          </div>
          <div className="mt-1 text-[11px] text-[#E5E5EA] truncate">
            {selectedWidget
              ? `Tipe: ${(selectedWidget.type || '?').toUpperCase()} · ID: ${String(selectedWidget.id).slice(0, 14)}`
              : (activeScreen?.name || 'Pilih widget di kanvas untuk edit properti')}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pb-6 no-sb">

          {/* ═══ WIDGET PROPERTIES ═══ */}
          {selectedWidget ? (
            <>
              {/* TRANSFORM */}
              <div className="px-4 pt-4">
                <div className="flex items-center gap-2 mb-2.5">
                  <Move size={12} style={{ color: ACC }} />
                  <span className="f-disp text-[9.5px] font-bold tracking-[0.28em] text-white">TRANSFORM</span>
                  <span className="flex-1 h-px bg-[#16161A]" />
                  {magnetEnabled && <span className="f-disp text-[8.5px] font-bold tracking-[0.14em]" style={{ color: ACC }}>SNAP ON</span>}
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <NumField label="X" suffix="PX" accent={ACC} value={g.x} onInput={(n) => updWidget(geoPatch(selectedWidget, { x: n }))} onCommit={() => pushHistory?.()} />
                  <NumField label="Y" suffix="PX" accent={ACC} value={g.y} onInput={(n) => updWidget(geoPatch(selectedWidget, { y: n }))} onCommit={() => pushHistory?.()} />
                  <NumField label="W" suffix="PX" accent={ACC} value={g.w} onInput={(n) => updWidget(geoPatch(selectedWidget, { w: n }))} onCommit={() => pushHistory?.()} />
                  <NumField label="H" suffix="PX" accent={ACC} value={g.h} onInput={(n) => updWidget(geoPatch(selectedWidget, { h: n }))} onCommit={() => pushHistory?.()} />
                </div>
                <div className="grid grid-cols-2 gap-2 mt-2.5">
                  <button onClick={() => updGeo({ x: Math.round((devW - g.w) / 2) })}
                    className="f-disp text-[9px] font-bold tracking-[0.16em] py-2 rounded-lg border border-[#1F1F24] text-[#E5E5EA] hover:text-white hover:border-[#33333A] transition-colors">
                    CENTER H
                  </button>
                  <button onClick={() => updGeo({ y: Math.round((devH - g.h) / 2) })}
                    className="f-disp text-[9px] font-bold tracking-[0.16em] py-2 rounded-lg border border-[#1F1F24] text-[#E5E5EA] hover:text-white hover:border-[#33333A] transition-colors">
                    CENTER V
                  </button>
                </div>
              </div>

              {/* STYLE */}
              <div className="px-4 pt-5">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles size={12} style={{ color: ACC }} />
                  <span className="f-disp text-[9.5px] font-bold tracking-[0.28em] text-white">STYLE</span>
                  <span className="flex-1 h-px bg-[#16161A]" />
                </div>
                <div className="space-y-3">
                  <ColorField label="BACKGROUND" accent={ACC}
                    value={selectedWidget.props?.bgColor ?? selectedWidget.bgColor ?? '#0A0A0C'}
                    onChange={(v) => updStyle(['bgColor', 'bg', 'background'], 'bgColor', v)} />
                  <ColorField label="BORDER" accent={ACC}
                    value={selectedWidget.props?.borderColor ?? selectedWidget.borderColor ?? '#26262B'}
                    onChange={(v) => updStyle(['borderColor', 'border'], 'borderColor', v)} />
                  {/* radius */}
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="f-disp text-[9px] font-bold tracking-[0.22em] text-white">RADIUS</span>
                      <span className="f-disp text-[11px] font-bold tabular-nums text-[#FFFFFF]">
                        {selectedWidget.props?.borderRadius ?? selectedWidget.radius ?? 12}
                      </span>
                    </div>
                    <input type="range" min={0} max={60} className="w-full mt-1.5"
                      style={{ accentColor: ACC }}
                      value={selectedWidget.props?.borderRadius ?? selectedWidget.radius ?? 12}
                      onChange={(e) => updStyle(['borderRadius', 'radius', 'cornerRadius'], 'borderRadius', +e.target.value)} />
                  </div>
                  {hasFont && (
                    <>
                      {/* font size */}
                      <div className="flex items-center gap-2.5">
                        <div className="flex-1">
                          <span className="f-disp text-[9px] font-bold tracking-[0.22em] text-white">FONT SIZE</span>
                          <div className="mt-1 flex items-center gap-1.5">
                            <button onClick={() => updStyle(['fontSize'], 'fontSize', Math.max(6, (selectedWidget.props?.fontSize ?? selectedWidget.fontSize ?? 14) - 1))}
                              className="w-7 h-7 rounded-lg border border-[#1F1F24] text-[#FFFFFF] hover:text-white hover:border-[#33333A] flex items-center justify-center transition-colors">−</button>
                            <span className="flex-1 text-center f-disp text-[13px] font-bold text-white tabular-nums">
                              {selectedWidget.props?.fontSize ?? selectedWidget.fontSize ?? 14}
                            </span>
                            <button onClick={() => updStyle(['fontSize'], 'fontSize', Math.min(96, (selectedWidget.props?.fontSize ?? selectedWidget.fontSize ?? 14) + 1))}
                              className="w-7 h-7 rounded-lg border border-[#1F1F24] text-[#FFFFFF] hover:text-white hover:border-[#33333A] flex items-center justify-center transition-colors">+</button>
                          </div>
                        </div>
                        {/* alignment */}
                        <div className="flex-1">
                          <span className="f-disp text-[9px] font-bold tracking-[0.22em] text-white">ALIGN</span>
                          <div className="mt-1 flex gap-1">
                            {[{ v: 'left', I: AlignLeft }, { v: 'center', I: AlignCenter }, { v: 'right', I: AlignRight }].map(({ v, I }) => {
                              const cur = selectedWidget.props?.textAlign ?? selectedWidget.textAlign ?? 'left';
                              const active = cur === v;
                              return (
                                <button key={v} onClick={() => updStyle(['textAlign', 'align'], 'textAlign', v)}
                                  className="flex-1 h-7 rounded-lg border flex items-center justify-center transition-all"
                                  style={active
                                    ? { background: `${ACC}18`, borderColor: ACC, color: ACC }
                                    : { borderColor: '#1F1F24', color: '#FFFFFF' }}>
                                  <I size={12} />
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                      <ColorField label="WARNA TEKS" accent={ACC}
                        value={selectedWidget.props?.color ?? selectedWidget.textColor ?? '#FFFFFF'}
                        onChange={(v) => updStyle(['color', 'textColor'], 'color', v)} />
                    </>
                  )}
                </div>
              </div>

              {/* STATE VARIANTS (widget interaktif) */}
              {isInteractive && (
                <div className="px-4 pt-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Play size={12} style={{ color: ACC }} />
                    <span className="f-disp text-[9.5px] font-bold tracking-[0.28em] text-white">STATE VARIANTS</span>
                    <span className="flex-1 h-px bg-[#16161A]" />
                  </div>
                  <SegGroup accent={ACC} value={stateVariant} onChange={setStateVariant}
                    options={[
                      { v: 'default', l: 'DEF' }, { v: 'pressed', l: 'PRESS' },
                      { v: 'checked', l: 'ON' }, { v: 'disabled', l: 'OFF' },
                    ]} />
                  <div className="mt-3 h-16 rounded-xl border border-[#1F1F24] bg-[#060608] flex items-center justify-center overflow-hidden">
                    <div className="w-28 h-9">
                      <WidgetBody w={{ ...selectedWidget, width: 112, height: 36 }} ACC={ACC} variant={stateVariant} />
                    </div>
                  </div>
                </div>
              )}

              {/* AKSI */}
              <div className="px-4 pt-5">
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => { duplicateWidget(activeScreenId, selectedWidget.id); pushHistory?.(); showToast('Widget diduplikasi'); }}
                    className="flex items-center justify-center gap-1.5 f-disp text-[9.5px] font-bold tracking-[0.16em] py-2.5 rounded-xl border border-[#1F1F24] text-[#E5E5EA] hover:text-white hover:border-[#33333A] transition-colors">
                    <Copy size={12} /> DUPLIKAT
                  </button>
                  <button onClick={() => { removeWidget(activeScreenId, selectedWidget.id); pushHistory?.(); showToast('Widget dihapus'); }}
                    className="flex items-center justify-center gap-1.5 f-disp text-[9.5px] font-bold tracking-[0.16em] py-2.5 rounded-xl border transition-colors"
                    style={{ borderColor: '#3A2226', color: '#FF5964' }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = '#1A1114'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}>
                    <Trash2 size={12} /> HAPUS
                  </button>
                </div>
              </div>
            </>
          ) : (
            /* ═══ SCREEN PROPERTIES ═══ */
            <>
              <div className="px-4 pt-4">
                <div className="flex items-center gap-2 mb-3">
                  <Cpu size={12} style={{ color: ACC }} />
                  <span className="f-disp text-[9.5px] font-bold tracking-[0.28em] text-white">LAYAR AKTIF</span>
                  <span className="flex-1 h-px bg-[#16161A]" />
                </div>
                <div className="p-3.5 rounded-xl border border-[#1F1F24] bg-[#0A0A0C]">
                  <div className="text-[14px] font-bold text-white">{activeScreen?.name || 'Main Screen'}</div>
                  <div className="mt-1 text-[11px] text-[#E5E5EA]">
                    {(activeScreen?.pages || []).length} halaman · aktif: {(activePage?.name || '—')}
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {(activeScreen?.pages || []).map((p) => {
                      const isCc = p.role === 'control_center' || (p.gridY !== undefined && p.gridY < 0);
                      const isNc = p.role === 'notification_center';
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setActivePageId(p.id)}
                          className="f-disp text-[9px] font-bold tracking-[0.12em] px-2 py-1 rounded-full border flex items-center gap-1 cursor-pointer transition-colors"
                          style={p.id === activePageId
                            ? { borderColor: ACC, color: ACC, background: `${ACC}12` }
                            : { borderColor: '#26262B', color: '#FFFFFF' }}
                        >
                          {isCc && <span>🎛️</span>}
                          {isNc && <span>🔔</span>}
                          <span>{p.name}</span>
                          {isCc && <span className="text-[7.5px] px-1 rounded bg-cyan-500/20 text-cyan-300 font-mono">CC</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="px-4 pt-5">
                <div className="flex items-center gap-2 mb-2">
                  <Eye size={12} style={{ color: ACC }} />
                  <span className="f-disp text-[9.5px] font-bold tracking-[0.28em] text-white">KANVAS</span>
                  <span className="flex-1 h-px bg-[#16161A]" />
                </div>
                <div className="divide-y divide-[#141418]">
                  <ToggleRow icon={Grid} label="Grid Bantu" desc="Garis grid 44px di atas dot grid"
                    checked={!!gridEnabled} onToggle={toggleGrid} accent={ACC} />
                  <ToggleRow icon={Magnet} label="Magnet / Snapping" desc="Posisi menempel ke grid & widget lain"
                    checked={!!magnetEnabled} onToggle={toggleMagnet} accent={ACC} />
                </div>
                <div className="mt-3">
                  <div className="f-disp text-[9px] font-bold tracking-[0.22em] text-white mb-2">WALLPAPER MODE</div>
                  <SegGroup accent={ACC} value={String(wallpaperMode || 'full').toLowerCase()}
                    onChange={setWallpaperMode}
                    options={WALLPAPERS.map((w) => ({ v: w.id, l: w.label }))} />
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <button onClick={() => setZoomLevel((z) => clamp(z - 10, 50, 160))}
                    className="w-8 h-8 rounded-lg border border-[#1F1F24] text-[#FFFFFF] hover:text-white hover:border-[#33333A] flex items-center justify-center transition-colors"><ZoomOut size={13} /></button>
                  <span className="flex-1 text-center f-disp text-[15px] font-bold text-white tabular-nums">{zoomLevel}%</span>
                  <button onClick={() => setZoomLevel((z) => clamp(z + 10, 50, 160))}
                    className="w-8 h-8 rounded-lg border border-[#1F1F24] text-[#FFFFFF] hover:text-white hover:border-[#33333A] flex items-center justify-center transition-colors"><ZoomIn size={13} /></button>
                </div>
              </div>

              <div className="px-4 pt-5">
                <div className="flex items-center gap-2 mb-3">
                  <Cpu size={12} style={{ color: ACC }} />
                  <span className="f-disp text-[9.5px] font-bold tracking-[0.28em] text-white">TARGET DEVICE</span>
                  <span className="flex-1 h-px bg-[#16161A]" />
                </div>
                <div className="p-3.5 rounded-xl border bg-[#0A0A0C]"
                  style={{ borderColor: `${ACC}33` }}>
                  <div className="flex items-center gap-2.5">
                    <span className={`w-2 h-2 rounded-full volta-pulse shrink-0`} style={{ background: ACC }} />
                    <span className="text-[13px] font-bold text-white truncate">{devName}</span>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {[
                      ['RESOLUSI', `${devW}×${devH}`],
                      ['SHAPE', (selectedDevice?.shape || 'rounded_rect').toUpperCase()],
                      ['CHIP', selectedDevice?.chip || '—'],
                      ['DRIVER', selectedDevice?.display_controller || '—'],
                      ['INTERFACE', selectedDevice?.interface || '—'],
                      ['WIDGET', `${activeWidgets.length} item`],
                    ].map(([k, v]) => (
                      <div key={k} className="rounded-lg border border-[#1F1F24] bg-[#060608] px-2.5 py-1.5">
                        <div className="f-disp text-[8px] font-bold tracking-[0.22em] text-white">{k}</div>
                        <div className="f-disp text-[11px] font-bold text-[#FFFFFF] tabular-nums truncate">{v}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </aside>

      {/* toast */}
      {toastMsg && (
        <div className="fixed bottom-14 inset-x-0 z-[100] flex justify-center pointer-events-none">
          <div className="volta-toast f-disp text-[9.5px] font-bold tracking-[0.18em] flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#26262B] bg-[#0C0C0E]/95 backdrop-blur shadow-2xl text-white">
            <Check size={12} style={{ color: ACC }} />
            {toastMsg}
          </div>
        </div>
      )}
    </div>
  );
}
