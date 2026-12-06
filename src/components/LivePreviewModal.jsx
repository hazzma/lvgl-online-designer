import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Eye, Edit3, X, ZoomIn, ZoomOut, Wifi, BatteryMedium, Sparkles } from 'lucide-react';
import { useProjectStore } from '../store/useProjectStore.js';
import { useWidgetStore } from '../store/useWidgetStore.js';
import { useDeviceStore } from '../store/useDeviceStore.js';

const pad = (n) => String(n).padStart(2, '0');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function DigitalTime({ accent, fontSize = 30, color = '#FFFFFF' }) {
  const [t, setT] = useState(new Date());
  useEffect(() => {
    const i = setInterval(() => setT(new Date()), 1000);
    return () => clearInterval(i);
  }, []);
  return (
    <span className="font-mono font-semibold tabular-nums" style={{ fontSize, color, lineHeight: 1 }}>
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
        return (
          <line
            key={i}
            x1={50 + 41 * Math.sin(a)}
            y1={50 - 41 * Math.cos(a)}
            x2={50 + 46 * Math.sin(a)}
            y2={50 - 46 * Math.cos(a)}
            stroke="#3A3A42"
            strokeWidth="2"
            strokeLinecap="round"
          />
        );
      })}
      <g ref={hR}>
        <line x1="50" y1="55" x2="50" y2="28" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" />
      </g>
      <g ref={mR}>
        <line x1="50" y1="58" x2="50" y2="18" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
      </g>
      <g ref={sR}>
        <line x1="50" y1="61" x2="50" y2="13" stroke={acc} strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="50" cy="50" r="2.6" fill={acc} />
        <circle cx="50" cy="50" r="1" fill="#000" />
      </g>
    </svg>
  );
}

function Ring({ p, r, color, sw = 6 }) {
  const C = 2 * Math.PI * r;
  return (
    <circle
      cx="50"
      cy="50"
      r={r}
      fill="none"
      stroke="#222228"
      strokeWidth={sw}
      strokeDasharray={`${(C * p) / 100} ${C}`}
      strokeLinecap="round"
      transform="rotate(-90 50 50)"
      style={{ stroke: color }}
    />
  );
}

function WidgetBody({ w = {}, ACC }) {
  const type = (w.type || '').toLowerCase();
  const p = w.props || {};
  const bg = p.bgColor ?? w.bgColor ?? w.bg;
  const textColor = p.color ?? p.textColor ?? w.color ?? '#FFFFFF';
  const radius = p.borderRadius ?? p.radius ?? w.radius ?? 12;
  const box = { background: bg, border: `1px solid ${p.borderColor ?? '#26262B'}`, borderRadius: radius };

  switch (type) {
    case 'text':
    case 'label':
    case 'textarea':
      return (
        <div
          className="w-full h-full flex"
          style={{
            alignItems: 'flex-start',
            justifyContent: p.textAlign === 'center' ? 'center' : p.textAlign === 'right' ? 'flex-end' : 'flex-start',
          }}
        >
          <span style={{ fontSize: p.fontSize ?? 14, color: textColor, fontWeight: p.bold ? 700 : 500, lineHeight: 1.3 }}>
            {p.text || w.label || 'Label Teks'}
          </span>
        </div>
      );
    case 'rect':
    case 'card':
    case 'container':
      return <div className="w-full h-full" style={box} />;
    case 'button':
      return (
        <div
          className="w-full h-full flex items-center justify-center transition-all"
          style={{ background: bg || ACC, borderRadius: radius ?? 999 }}
        >
          <span className="font-bold tracking-wider" style={{ fontSize: p.fontSize ?? 13, color: textColor }}>
            {p.label || p.text || 'TOMBOL'}
          </span>
        </div>
      );
    case 'image':
      return p.src || w.src ? (
        <img src={p.src || w.src} alt="" className="w-full h-full object-cover" style={{ borderRadius: radius }} />
      ) : (
        <div
          className="w-full h-full flex flex-col items-center justify-center gap-1 border border-dashed"
          style={{ borderColor: '#2E2E34', borderRadius: radius, background: '#0E0E12' }}
        >
          <span className="text-[9px] font-bold text-[#E5E5EA]">IMAGE</span>
        </div>
      );
    case 'clock': {
      if (p.clockMode === 'digital')
        return (
          <div className="w-full h-full flex items-center justify-center">
            <DigitalTime accent={ACC} fontSize={p.hourFontSize ?? 28} color={textColor} />
          </div>
        );
      return (
        <div className="w-full h-full flex items-center justify-center">
          <AnalogClock acc={p.dialColor || ACC} />
        </div>
      );
    }
    case 'date': {
      const n = new Date();
      return (
        <div className="w-full h-full flex flex-col items-center justify-center">
          <span className="font-bold" style={{ fontSize: p.fontSize ?? 13, color: textColor }}>
            {n.toLocaleDateString('id-ID', { weekday: 'long' }).toUpperCase()}
          </span>
          <span className="font-semibold" style={{ fontSize: (p.fontSize ?? 13) - 3, color: '#E5E5EA' }}>
            {n.getDate()} {n.toLocaleDateString('id-ID', { month: 'long' }).toUpperCase()}
          </span>
        </div>
      );
    }
    case 'slider': {
      const v = p.value ?? 60;
      return (
        <div className="w-full h-full flex flex-col justify-center gap-1">
          <div className="w-full rounded-full relative" style={{ height: 6, background: '#222228' }}>
            <div className="h-full rounded-full" style={{ width: `${v}%`, background: p.activeColor || ACC }} />
            <span
              className="absolute rounded-full"
              style={{
                width: 14,
                height: 14,
                top: -4,
                left: `calc(${v}% - 7px)`,
                background: '#FFFFFF',
                boxShadow: '0 1px 4px rgba(0,0,0,.6)',
              }}
            />
          </div>
        </div>
      );
    }
    case 'switch':
    case 'checkbox': {
      const checked = p.checked !== undefined ? !!p.checked : true;
      return (
        <div className="w-full h-full flex items-center justify-center">
          <div className="relative h-full flex items-center" style={{ aspectRatio: '2/1' }}>
            <div className="w-full rounded-full transition-colors" style={{ height: '58%', background: checked ? (p.activeColor || ACC) : '#26262B' }} />
            <span className="absolute rounded-full transition-all" style={{ height: '78%', aspectRatio: '1', left: checked ? '56%' : '8%', background: '#FFFFFF' }} />
          </div>
        </div>
      );
    }
    case 'arc':
    case 'gauge': {
      const v = p.value ?? 70;
      return (
        <div className="w-full h-full flex items-center justify-center relative">
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <circle cx="50" cy="50" r="40" fill="none" stroke="#222228" strokeWidth="7" />
            <Ring p={v} r={40} color={p.arcColor || ACC} sw={7} />
          </svg>
          <span className="absolute font-bold" style={{ fontSize: 14, color: textColor }}>
            {v}%
          </span>
        </div>
      );
    }
    case 'activity_rings':
      return (
        <div className="w-full h-full flex items-center justify-center">
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <Ring p={78} r={44} color={ACC} />
            <Ring p={52} r={33} color="#FF5964" />
            <Ring p={64} r={22} color="#34D399" />
          </svg>
        </div>
      );
    case 'notification_bar': {
      const n = new Date();
      return (
        <div className="w-full h-full flex items-center justify-between px-3" style={{ background: bg || 'rgba(10,10,12,.9)', borderRadius: radius }}>
          <span className="font-bold tabular-nums" style={{ fontSize: 11, color: textColor }}>
            {pad(n.getHours())}:{pad(n.getMinutes())}
          </span>
          <span className="flex items-center gap-1.5">
            <Wifi size={12} color={textColor} />
            <BatteryMedium size={14} color={textColor} />
            <span className="font-bold" style={{ fontSize: 10, color: textColor }}>
              80
            </span>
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
        <div className="w-full h-full flex flex-col items-center justify-center gap-1 border border-dashed border-[#2E2E34] rounded-lg">
          <span className="text-[9px] font-bold tracking-wider text-[#E5E5EA]">{String(w.type || '?').toUpperCase()}</span>
        </div>
      );
  }
}

export default function LivePreviewModal({ onClose }) {
  const { screens, activeScreenId, activePageId, wallpaperMode } = useProjectStore();
  const { widgets } = useWidgetStore();
  const { selectedDevice } = useDeviceStore();

  const [aod, setAod] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [t, setT] = useState(new Date());
  const idleRef = useRef(null);
  const crownRef = useRef(null);

  const ACC = selectedDevice?.accent || '#00F2FE';
  const devW = selectedDevice?.width || 410;
  const devH = selectedDevice?.height || 502;
  const devShape = selectedDevice?.shape || 'rounded_rect';
  const devRadius = selectedDevice?.cornerRadius || 90;

  const activeWidgets = widgets[activeScreenId] || [];
  // Filter for active page so other pages don't stack up
  const pageWidgets = activeWidgets.filter(
    (w) => w.visible && (w.pageId === activePageId || w.type === 'notification_bar' || w.persistent || !w.pageId)
  );

  useEffect(() => {
    const i = setInterval(() => setT(new Date()), 1000);
    return () => clearInterval(i);
  }, []);

  const armIdle = useCallback(() => {
    clearTimeout(idleRef.current);
    setAod(false);
    idleRef.current = setTimeout(() => setAod(true), 15000); // 15 detik diam -> AOD
  }, []);

  useEffect(() => {
    armIdle();
    return () => clearTimeout(idleRef.current);
  }, [armIdle]);

  // Crown scroll zoom
  useEffect(() => {
    const el = crownRef.current;
    if (!el) return;
    const onW = (e) => {
      e.preventDefault();
      setZoomLevel((z) => clamp(z + (e.deltaY > 0 ? -10 : 10), 50, 160));
    };
    el.addEventListener('wheel', onW, { passive: false });
    return () => el.removeEventListener('wheel', onW);
  }, []);

  const scale = clamp(540 / devH, 0.4, 1.15) * (zoomLevel / 100);
  const padB = 11;
  const outerW = (devW + padB * 2) * scale;
  const outerH = (devH + padB * 2) * scale;
  const isCircle = devShape === 'circle';
  const outerR = isCircle ? 9999 : Math.round(((devRadius || 80) + padB) * scale);
  const screenR = isCircle ? 9999 : Math.round((devRadius || 80) * scale);
  const crownW = Math.max(9, 16 * scale), crownH = Math.max(26, 56 * scale);

  const wm = String(wallpaperMode || 'full').toLowerCase();
  const screenBg =
    wm === 'black'
      ? '#000000'
      : wm === 'hybrid'
      ? 'linear-gradient(180deg,#000000 0%,#0B0B10 100%)'
      : `radial-gradient(130% 90% at 50% 0%, ${ACC}16 0%, #000000 58%)`;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-black/90 backdrop-blur-xl select-none"
      onPointerDown={armIdle}
    >
      {/* Top Bar Floating Control */}
      <div className="h-14 border-b border-[#18181C] bg-[#050507]/95 px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <span className="w-2.5 h-2.5 rounded-full animate-pulse" style={{ background: ACC }} />
          <span className="text-xs font-bold tracking-widest text-white uppercase font-mono">
            VOLTA LIVE PREVIEW · {selectedDevice?.name || 'ESP32-S3 AMOLED'}
          </span>
          <span className="text-[11px] text-[#E5E5EA] font-mono">({devW}×{devH})</span>
        </div>

        <div className="flex items-center gap-3">
          {/* Zoom controls */}
          <div className="flex items-center gap-1 bg-[#101014] border border-[#1F1F24] rounded-full px-2 py-1">
            <button
              onClick={() => setZoomLevel((z) => clamp(z - 10, 50, 160))}
              className="p-1 hover:text-white text-[#E5E5EA] transition"
            >
              <ZoomOut size={13} />
            </button>
            <span className="font-mono text-xs font-bold text-white px-1.5">{zoomLevel}%</span>
            <button
              onClick={() => setZoomLevel((z) => clamp(z + 10, 50, 160))}
              className="p-1 hover:text-white text-[#E5E5EA] transition"
            >
              <ZoomIn size={13} />
            </button>
          </div>

          {/* Toggle AOD */}
          <button
            onClick={() => setAod((v) => !v)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#1F1F24] bg-[#101014] text-xs font-bold text-[#E5E5EA] hover:text-white hover:border-[#33333A] transition"
          >
            <Sparkles size={13} style={{ color: aod ? ACC : undefined }} />
            {aod ? 'AOD ON' : 'AOD OFF'}
          </button>

          {/* Return to design */}
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-full font-bold text-xs transition-all text-black hover:opacity-95 shadow-lg"
            style={{ background: ACC }}
          >
            <Edit3 size={13} strokeWidth={2.4} />
            KEMBALI KE DESIGN
          </button>
        </div>
      </div>

      {/* Center Viewport Stage */}
      <div className="flex-1 overflow-auto flex items-center justify-center p-8 relative">
        {/* Glow ambient */}
        <div
          className="absolute w-[440px] h-[520px] rounded-full blur-[120px] pointer-events-none"
          style={{ background: ACC, opacity: 0.08 }}
        />

        <div className="relative" style={{ width: outerW, height: outerH }}>
          {/* Top Strap */}
          <div
            className="absolute left-1/2 -translate-x-1/2 z-0 shadow-lg"
            style={{
              top: -58 * scale,
              width: 150 * scale,
              height: 72 * scale,
              borderRadius: 26 * scale,
              background: 'linear-gradient(180deg,#1C1C20,#0E0E10)',
            }}
          />
          {/* Bottom Strap */}
          <div
            className="absolute left-1/2 -translate-x-1/2 z-0 shadow-lg"
            style={{
              bottom: -58 * scale,
              width: 150 * scale,
              height: 72 * scale,
              borderRadius: 26 * scale,
              background: 'linear-gradient(0deg,#1C1C20,#0E0E10)',
            }}
          />

          {/* Watch Hardware Bezel */}
          <div
            className="relative z-10"
            style={{
              width: outerW,
              height: outerH,
              padding: padB * scale,
              borderRadius: outerR,
              background: 'linear-gradient(175deg,#2E2E33 0%,#212125 55%,#19191D 100%)',
              boxShadow:
                '0 30px 70px -18px rgba(0,0,0,.9), inset 0 1px 1px rgba(255,255,255,.09), inset 0 -3px 6px rgba(0,0,0,.45)',
            }}
          >
            {/* Digital Crown */}
            <button
              ref={crownRef}
              onClick={onClose}
              title="Digital Crown — klik: kembali ke DESIGN · scroll: zoom"
              className="absolute outline-none active:translate-x-[2px] transition-transform cursor-pointer"
              style={{
                right: -crownW * 0.85,
                top: outerH * 0.26,
                width: crownW,
                height: crownH,
                borderRadius: crownW * 0.45,
                background: 'repeating-linear-gradient(0deg,#3A3A40 0 2px,#232327 2px 4px)',
                boxShadow:
                  'inset 0 2px 3px rgba(255,255,255,.14), inset 0 -2px 4px rgba(0,0,0,.5), 2px 3px 8px rgba(0,0,0,.5)',
              }}
            />
            {/* Side Button */}
            <button
              onClick={() => setAod((v) => !v)}
              title="Tombol Samping — Toggle AOD"
              className="absolute active:translate-x-px transition-transform cursor-pointer"
              style={{
                right: -crownW * 0.45,
                top: outerH * 0.46,
                width: Math.max(6, 9 * scale),
                height: crownH * 0.7,
                borderRadius: 4,
                background: 'linear-gradient(90deg,#2C2C31,#1D1D21)',
                boxShadow: '1px 2px 6px rgba(0,0,0,.5)',
              }}
            />

            {/* AMOLED Screen */}
            <div
              className="relative bg-black overflow-hidden"
              style={{
                width: devW * scale,
                height: devH * scale,
                borderRadius: screenR,
                boxShadow: '0 0 0 8px #050507, inset 0 0 0 1px #141417',
              }}
            >
              <div
                className="absolute top-0 left-0"
                style={{
                  width: devW,
                  height: devH,
                  transform: `scale(${scale})`,
                  transformOrigin: 'top left',
                  background: screenBg,
                }}
              >
                {pageWidgets.map((w) => (
                  <div
                    key={w.id}
                    className="absolute overflow-hidden"
                    style={{ left: w.x, top: w.y, width: w.width, height: w.height }}
                  >
                    <WidgetBody w={w} ACC={ACC} />
                  </div>
                ))}
              </div>

              {/* Glass subtle shine */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  borderRadius: screenR,
                  background: 'linear-gradient(115deg,rgba(255,255,255,.06) 0%,transparent 38%)',
                }}
              />

              {/* AOD Screen Overlay */}
              <div
                className={`absolute inset-0 flex flex-col items-center justify-center bg-black transition-opacity duration-700 ${
                  aod ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
                style={{ borderRadius: screenR }}
              >
                <div
                  className="font-mono font-light tabular-nums"
                  style={{ fontSize: 44 * scale, color: '#FFFFFF', lineHeight: 1 }}
                >
                  {pad(t.getHours())}
                  <span className="animate-pulse" style={{ color: ACC }}>
                    :
                  </span>
                  {pad(t.getMinutes())}
                </div>
                <div
                  className="font-mono tracking-widest mt-2 font-bold"
                  style={{ fontSize: Math.max(8, 9 * scale), color: '#E5E5EA' }}
                >
                  {t.toLocaleDateString('id-ID', { weekday: 'short' }).toUpperCase()} · {t.getDate()}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom instruction tooltip */}
        <div className="fixed bottom-5 inset-x-0 flex justify-center pointer-events-none z-20">
          <div className="font-mono text-xs font-bold tracking-wider flex items-center gap-3 px-5 py-2.5 rounded-full border border-[#26262B] bg-[#0C0C0E]/95 backdrop-blur shadow-2xl text-white">
            <span style={{ color: ACC }}>CROWN</span> KLIK = DESIGN
            <span className="text-zinc-600">·</span>
            <span style={{ color: ACC }}>SCROLL</span> = ZOOM
            <span className="text-zinc-600">·</span>
            <span style={{ color: ACC }}>TOMBOL SISI</span> = TOGGLE AOD
          </div>
        </div>
      </div>
    </div>
  );
}
