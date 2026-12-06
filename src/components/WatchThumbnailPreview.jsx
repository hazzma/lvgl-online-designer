import React, { useMemo, useId } from 'react';

/**
 * WatchThumbnailPreview
 * High-fidelity, ultra-crisp vector smartwatch preview for WatchForge Dashboard.
 * Accurately renders AMOLED screen content (wallpaper image, widgets, status bar)
 * inside a realistic physical smartwatch bezel.
 */
export default function WatchThumbnailPreview({
  project = null,
  template = null,
  device = null,
  accent = '#00F2FE',
  width = 140,
  height = 170,
  className = '',
}) {
  const reactId = useId();
  const safeId = useMemo(() => {
    const raw = project?.id || template?.id || reactId;
    return `thumb-${String(raw).replace(/[^a-zA-Z0-9_-]/g, '_')}`;
  }, [project?.id, template?.id, reactId]);

  // 1. Resolve Device Spec (prioritize project/template device over generic fallback)
  const devSpec = useMemo(() => {
    const rawDev =
      project?.device ||
      template?.device ||
      device ||
      (template?.targetId === 'round-watch-240' || project?.targetId === 'round-watch-240'
        ? { width: 240, height: 240, shape: 'circle', cornerRadius: 120 }
        : template?.targetId === 'square-watch-240' || project?.targetId === 'square-watch-240'
        ? { width: 240, height: 280, shape: 'rounded_rect', cornerRadius: 24 }
        : { width: 410, height: 502, shape: 'rounded_rect', cornerRadius: 80 });

    const w = Number(rawDev?.width) || 410;
    const h = Number(rawDev?.height) || 502;
    const isCircleShape =
      rawDev?.shape === 'circle' ||
      rawDev?.shape === 'round' ||
      (w === h && (rawDev?.cornerRadius >= w / 2 || rawDev?.display_controller === 'GC9A01'));
    const shape = isCircleShape ? 'circle' : 'rounded_rect';
    const cornerRadius =
      rawDev?.cornerRadius !== undefined
        ? Number(rawDev.cornerRadius)
        : shape === 'circle'
        ? w / 2
        : w >= 400
        ? 80
        : 28;

    return { ...rawDev, width: w, height: h, shape, cornerRadius };
  }, [device, project, template]);

  // 2. Extract Root Screen, Background Image, and Widgets
  const { widgetsToRender, screenBg, bgImage, statusBarConfig, hasExplicitStatusBar } = useMemo(() => {
    const source = project || template;
    if (!source) {
      return {
        widgetsToRender: [],
        screenBg: '#000000',
        bgImage: null,
        statusBarConfig: null,
        hasExplicitStatusBar: false,
      };
    }

    // Case A: Initial widgets template
    if (Array.isArray(source.initialWidgets) && source.initialWidgets.length > 0) {
      const explicitStatus = source.initialWidgets.some(
        (w) =>
          w &&
          (w.type === 'notification_bar' ||
            w.type === 'status_clock' ||
            w.type === 'status_battery' ||
            w.isStatusBar)
      );
      return {
        widgetsToRender: source.initialWidgets,
        screenBg: source.bgColor || '#000000',
        bgImage: null,
        statusBarConfig: { enabled: true, showClock: true, showBattery: true, showWifi: true },
        hasExplicitStatusBar: explicitStatus,
      };
    }

    // Case B: Full screen and widget store format
    const screens = source.screens || [];
    const rootScreen =
      screens.find((s) => s.isRoot) ||
      (source.activeScreenId ? screens.find((s) => s.id === source.activeScreenId) : null) ||
      screens[0] ||
      null;

    const bg = rootScreen?.bgColor || source.bgColor || '#000000';
    const wpMode = source.wallpaperMode || rootScreen?.wallpaperMode || 'hybrid';

    // Extract wallpaper / photo background
    let img = null;
    if (wpMode !== 'none') {
      img =
        rootScreen?.bgImage ||
        rootScreen?.wallpapers?.[0]?.croppedSrc ||
        rootScreen?.wallpapers?.[0]?.originalSrc ||
        source.bgImage ||
        null;
    }

    const sbConfig = rootScreen?.statusBarConfig || {
      enabled: true,
      showClock: true,
      showBattery: true,
      showWifi: true,
      showBg: false,
    };

    // Extract widgets from multiple possible store structures
    let collectedWidgets = [];
    const rawWidgets = source.widgets;

    if (Array.isArray(rawWidgets)) {
      collectedWidgets = rawWidgets.filter(Boolean);
    } else if (typeof rawWidgets === 'object' && rawWidgets !== null) {
      // 1. Direct screenId key: { [screenId]: Widget[] }
      if (rootScreen && Array.isArray(rawWidgets[rootScreen.id])) {
        collectedWidgets = [...rawWidgets[rootScreen.id]];
      } else {
        const entries = Object.entries(rawWidgets);
        if (entries.length > 0) {
          const firstVal = entries[0][1];
          if (Array.isArray(firstVal)) {
            // It's a map of screenId -> Widget[]
            const matchingEntry = rootScreen
              ? entries.find(([sId]) => sId === rootScreen.id)
              : null;
            if (matchingEntry && Array.isArray(matchingEntry[1])) {
              collectedWidgets = [...matchingEntry[1]];
            } else {
              // Pick the first non-empty screen array
              const nonEmpty = entries.find(([, arr]) => Array.isArray(arr) && arr.length > 0);
              collectedWidgets = nonEmpty ? [...nonEmpty[1]] : [];
            }
          } else if (typeof firstVal === 'object' && firstVal !== null) {
            // It's a map of widgetId -> Widget
            const allList = Object.values(rawWidgets).filter(Boolean);
            const matching = rootScreen
              ? allList.filter((w) => w.screenId === rootScreen.id)
              : allList;
            collectedWidgets = matching.length > 0 ? matching : allList;
          }
        }
      }
    }

    // Filter widgets for the active/root page or persistent elements
    const activePageId = rootScreen?.pages?.[0]?.id || 'page-1';
    const isStatusWidget = (type, w) =>
      type === 'notification_bar' ||
      type === 'status_clock' ||
      type === 'status_wifi' ||
      type === 'status_battery' ||
      (w && (w.isStatusBar || w.pageId === 'persistent'));

    const filtered = collectedWidgets.filter((w) => {
      if (!w || w.visible === false) return false;
      return (
        !w.pageId ||
        w.pageId === activePageId ||
        w.pageId === 'persistent' ||
        w.persistent ||
        isStatusWidget(w.type, w)
      );
    });

    // Check if there is an explicit status bar
    const explicitStatus = filtered.some((w) => isStatusWidget(w.type, w));

    // Sort by zIndex
    filtered.sort((a, b) => (Number(a.zIndex) || 0) - (Number(b.zIndex) || 0));

    return {
      widgetsToRender: filtered,
      screenBg: bg,
      bgImage: img,
      statusBarConfig: sbConfig,
      hasExplicitStatusBar: explicitStatus,
    };
  }, [project, template]);

  const isCircle = devSpec.shape === 'circle';
  const devW = devSpec.width;
  const devH = devSpec.height;

  // Render individual SVG widget
  const renderSvgWidget = (w, idx) => {
    if (!w) return null;
    const p = w.props || {};
    const wx = Number(w.x) || 0;
    const wy = Number(w.y) || 0;
    const ww = Number(w.width) || 20;
    const wh = Number(w.height) || 20;
    const widgetId = w.id || `w-${idx}`;

    switch (w.type) {
      case 'rect': {
        const fill =
          p.fillGradient && p.fillGradient.length >= 2
            ? `url(#${safeId}-grad-${idx})`
            : p.bgColor || p.fill || '#161b26';
        const rx = Number(p.borderRadius ?? p.radius ?? 0);
        return (
          <g key={widgetId}>
            {p.fillGradient && p.fillGradient.length >= 2 && (
              <defs>
                <linearGradient id={`${safeId}-grad-${idx}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={p.fillGradient[0]} />
                  <stop offset="100%" stopColor={p.fillGradient[1]} />
                </linearGradient>
              </defs>
            )}
            <rect
              x={wx}
              y={wy}
              width={ww}
              height={wh}
              rx={rx}
              fill={fill}
              stroke={p.borderColor || 'none'}
              strokeWidth={p.borderSize ?? p.borderWidth ?? 0}
              opacity={p.opacity !== undefined ? p.opacity : 1}
            />
          </g>
        );
      }

      case 'text':
      case 'label':
      case 'date': {
        const align = p.align || w.align || 'left';
        let tx = wx;
        let anchor = 'start';
        if (align === 'center') {
          tx = wx + ww / 2;
          anchor = 'middle';
        } else if (align === 'right') {
          tx = wx + ww;
          anchor = 'end';
        }
        const ty = wy + wh / 2;
        const fs = Math.max(9, Number(p.fontSize || w.fontSize) || 14);
        const textVal =
          p.text !== undefined
            ? String(p.text)
            : w.text !== undefined
            ? String(w.text)
            : w.type === 'date'
            ? 'MON 22'
            : 'Label';

        // Check multiline text
        if (textVal.includes('\n')) {
          const lines = textVal.split('\n');
          const lineH = fs * 1.2;
          const startY = ty - ((lines.length - 1) * lineH) / 2;
          return (
            <text
              key={widgetId}
              fill={p.color || w.color || '#FFFFFF'}
              fontSize={fs}
              fontFamily={p.fontFamily || 'Inter, sans-serif'}
              fontWeight={p.fontStyle === 'bold' || fs >= 22 ? '700' : '500'}
              textAnchor={anchor}
              opacity={p.opacity !== undefined ? p.opacity : 1}
            >
              {lines.map((line, lIdx) => (
                <tspan key={lIdx} x={tx} y={startY + lIdx * lineH} dominantBaseline="central">
                  {line}
                </tspan>
              ))}
            </text>
          );
        }

        return (
          <text
            key={widgetId}
            x={tx}
            y={ty}
            fill={p.color || w.color || '#FFFFFF'}
            fontSize={fs}
            fontFamily={p.fontFamily || 'Inter, sans-serif'}
            fontWeight={p.fontStyle === 'bold' || fs >= 22 ? '700' : '500'}
            textAnchor={anchor}
            dominantBaseline="central"
            opacity={p.opacity !== undefined ? p.opacity : 1}
          >
            {textVal}
          </text>
        );
      }

      case 'clock': {
        const cx = wx + ww / 2;
        const cy = wy + wh / 2;
        const hourFs = Math.max(16, Number(p.hourFontSize || p.fontSize) || 36);
        const minFs = Math.max(16, Number(p.minuteFontSize || p.fontSize) || 36);
        const hourCol = p.hourColor || p.color || '#FFFFFF';
        const minCol = p.minuteColor || accent || '#00F2FE';
        const sepCol = p.separatorColor || '#94a3b8';
        const sep = p.separatorChar || ':';

        // Check if custom text was set
        if (p.text && p.text !== '10:09') {
          return (
            <text
              key={widgetId}
              x={cx}
              y={cy}
              fill={hourCol}
              fontSize={hourFs}
              fontFamily={p.fontFamily || 'Chakra Petch, Inter, monospace'}
              fontWeight="700"
              textAnchor="middle"
              dominantBaseline="central"
            >
              {p.text}
            </text>
          );
        }

        return (
          <g key={widgetId}>
            <text
              x={cx}
              y={cy}
              fontFamily={p.fontFamily || 'Chakra Petch, Inter, monospace'}
              fontWeight="700"
              textAnchor="middle"
              dominantBaseline="central"
            >
              <tspan fill={hourCol} fontSize={hourFs}>10</tspan>
              <tspan fill={sepCol} fontSize={hourFs}>{sep}</tspan>
              <tspan fill={minCol} fontSize={minFs}>09</tspan>
            </text>
          </g>
        );
      }

      case 'clock_hour': {
        const tx = wx + ww / 2;
        const ty = wy + wh / 2;
        const fs = Math.max(14, Number(p.fontSize) || 36);
        return (
          <text
            key={widgetId}
            x={tx}
            y={ty}
            fill={p.color || '#FFFFFF'}
            fontSize={fs}
            fontFamily={p.fontFamily || 'Chakra Petch, Inter, monospace'}
            fontWeight={p.fontStyle === 'bold' ? '700' : '600'}
            textAnchor="middle"
            dominantBaseline="central"
            opacity={p.opacity !== undefined ? p.opacity : 1}
          >
            {p.text || '10'}
          </text>
        );
      }

      case 'clock_minute': {
        const tx = wx + ww / 2;
        const ty = wy + wh / 2;
        const fs = Math.max(14, Number(p.fontSize) || 36);
        return (
          <text
            key={widgetId}
            x={tx}
            y={ty}
            fill={p.color || accent || '#00F2FE'}
            fontSize={fs}
            fontFamily={p.fontFamily || 'Chakra Petch, Inter, monospace'}
            fontWeight={p.fontStyle === 'bold' ? '700' : '600'}
            textAnchor="middle"
            dominantBaseline="central"
            opacity={p.opacity !== undefined ? p.opacity : 1}
          >
            {p.text || '09'}
          </text>
        );
      }

      case 'clock_separator': {
        const tx = wx + ww / 2;
        const ty = wy + wh / 2;
        const fs = Math.max(14, Number(p.fontSize) || 36);
        return (
          <text
            key={widgetId}
            x={tx}
            y={ty}
            fill={p.color || '#94a3b8'}
            fontSize={fs}
            fontFamily="Inter, sans-serif"
            fontWeight="bold"
            textAnchor="middle"
            dominantBaseline="central"
            opacity={p.opacity !== undefined ? p.opacity : 1}
          >
            {p.text || ':'}
          </text>
        );
      }

      case 'status_clock': {
        const tx = wx + ww / 2;
        const ty = wy + wh / 2;
        const fs = Math.max(10, Number(p.fontSize) || 12);
        return (
          <text
            key={widgetId}
            x={tx}
            y={ty}
            fill={p.color || '#FFFFFF'}
            fontSize={fs}
            fontFamily="Inter, sans-serif"
            fontWeight="bold"
            textAnchor="middle"
            dominantBaseline="central"
          >
            {p.text || '10:09'}
          </text>
        );
      }

      case 'status_battery': {
        const bLevel = p.batteryLevel !== undefined ? Number(p.batteryLevel) : 80;
        const bCol = bLevel <= 20 ? '#ef4444' : bLevel <= 50 ? '#f59e0b' : '#10b981';
        const midY = wy + wh / 2;
        const batW = 20;
        const batH = 11;
        const batX = wx + ww - batW - 2;
        const batY = midY - batH / 2;

        return (
          <g key={widgetId}>
            {p.showPercentage && (
              <text
                x={batX - 4}
                y={midY}
                fill={p.color || '#FFFFFF'}
                fontSize={10}
                fontFamily="Inter, sans-serif"
                fontWeight="bold"
                textAnchor="end"
                dominantBaseline="central"
              >
                {bLevel}%
              </text>
            )}
            {/* Battery Body */}
            <rect
              x={batX}
              y={batY}
              width={batW - 2}
              height={batH}
              rx={2}
              fill="none"
              stroke={p.color || '#FFFFFF'}
              strokeWidth={1}
            />
            {/* Battery Fill */}
            <rect
              x={batX + 2}
              y={batY + 2}
              width={Math.max(2, (batW - 6) * (bLevel / 100))}
              height={batH - 4}
              rx={1}
              fill={bCol}
            />
            {/* Battery Terminal Tip */}
            <rect
              x={batX + batW - 2}
              y={batY + 3}
              width={2}
              height={batH - 6}
              rx={0.8}
              fill={p.color || '#FFFFFF'}
            />
          </g>
        );
      }

      case 'status_wifi': {
        const midY = wy + wh / 2;
        const startX = wx + ww / 2 - 6;
        const col = p.color || '#FFFFFF';
        return (
          <g key={widgetId}>
            <rect x={startX} y={midY + 2} width={2.5} height={3} rx={0.5} fill={col} />
            <rect x={startX + 3.5} y={midY} width={2.5} height={5} rx={0.5} fill={col} />
            <rect x={startX + 7} y={midY - 2} width={2.5} height={7} rx={0.5} fill={col} />
            <rect x={startX + 10.5} y={midY - 4} width={2.5} height={9} rx={0.5} fill={col} />
          </g>
        );
      }

      case 'notification_bar': {
        const bLevel = p.batteryLevel !== undefined ? Number(p.batteryLevel) : 80;
        const bCol = bLevel <= 20 ? '#ef4444' : '#10b981';
        const midY = wy + wh / 2;
        const col = p.color || '#FFFFFF';

        return (
          <g key={widgetId} opacity={p.opacity !== undefined ? p.opacity : 1}>
            {p.showBg !== false && (
              <rect x={wx} y={wy} width={ww} height={wh} fill={p.bgColor || 'rgba(15,23,42,0.6)'} />
            )}
            {/* Clock */}
            <text
              x={wx + 10}
              y={midY}
              fill={col}
              fontSize={11}
              fontFamily="Inter, sans-serif"
              fontWeight="bold"
              dominantBaseline="central"
            >
              10:09
            </text>
            {/* WiFi */}
            {p.showWifi !== false && (
              <g>
                <rect x={wx + ww - 46} y={midY + 1} width={2} height={3} fill={col} />
                <rect x={wx + ww - 43} y={midY - 1} width={2} height={5} fill={col} />
                <rect x={wx + ww - 40} y={midY - 3} width={2} height={7} fill={col} />
              </g>
            )}
            {/* Battery */}
            <g>
              <rect x={wx + ww - 28} y={midY - 5} width={18} height={10} rx={2} fill="none" stroke={col} strokeWidth={1} />
              <rect x={wx + ww - 26} y={midY - 3} width={Math.max(2, 14 * (bLevel / 100))} height={6} rx={1} fill={bCol} />
              <rect x={wx + ww - 10} y={midY - 2} width={1.5} height={4} rx={0.5} fill={col} />
            </g>
          </g>
        );
      }

      case 'navbar': {
        const barW = Math.min(ww, 120);
        const barH = Math.min(wh, 5);
        const rx = barH / 2;
        return (
          <rect
            key={widgetId}
            x={wx + (ww - barW) / 2}
            y={wy + (wh - barH) / 2}
            width={barW}
            height={barH}
            rx={rx}
            fill={p.bgColor || '#71767b'}
            opacity={p.opacity !== undefined ? p.opacity : 0.8}
          />
        );
      }

      case 'image': {
        if (!p.src) {
          return (
            <g key={widgetId}>
              <rect x={wx} y={wy} width={ww} height={wh} rx={p.borderRadius || 4} fill="#1e293b" stroke="#334155" strokeWidth={1} />
              <text x={wx + ww / 2} y={wy + wh / 2} fill="#64748b" fontSize={10} textAnchor="middle" dominantBaseline="central">IMG</text>
            </g>
          );
        }
        return (
          <image
            key={widgetId}
            href={p.src}
            x={wx}
            y={wy}
            width={ww}
            height={wh}
            preserveAspectRatio={p.fit === 'contain' ? 'xMidYMid meet' : 'xMidYMid slice'}
            opacity={p.opacity !== undefined ? p.opacity : 1}
          />
        );
      }

      case 'button': {
        const bg = p.bgColor || '#1e293b';
        const rx = Number(p.borderRadius) || 8;
        const label = p.label || p.text || '';
        const textColor = p.labelColor || p.color || '#FFFFFF';
        const fs = Math.max(9, Number(p.fontSize) || 12);
        return (
          <g key={widgetId}>
            <rect
              x={wx}
              y={wy}
              width={ww}
              height={wh}
              rx={rx}
              fill={bg}
              stroke={p.borderColor || 'none'}
              strokeWidth={p.borderSize || 0}
            />
            {label && (
              <text
                x={wx + ww / 2}
                y={wy + wh / 2}
                fill={textColor}
                fontSize={fs}
                fontFamily="Inter, sans-serif"
                fontWeight="600"
                textAnchor="middle"
                dominantBaseline="central"
              >
                {label}
              </text>
            )}
          </g>
        );
      }

      case 'slider':
      case 'bar': {
        const val = Math.max(0, Math.min(100, Number(p.value || 50)));
        const trackH = Math.max(4, Math.min(wh, 10));
        const trackY = wy + (wh - trackH) / 2;
        const fillW = (ww * val) / 100;
        const r = trackH / 2;
        return (
          <g key={widgetId}>
            <rect x={wx} y={trackY} width={ww} height={trackH} rx={r} fill={p.trackColor || p.bgColor || '#1e293b'} />
            <rect x={wx} y={trackY} width={fillW} height={trackH} rx={r} fill={p.progressColor || p.barColor || accent || '#3b82f6'} />
            {w.type === 'slider' && (
              <circle cx={wx + fillW} cy={trackY + r} r={r + 3} fill={p.knobColor || '#FFFFFF'} />
            )}
          </g>
        );
      }

      case 'arc': {
        const cx = wx + ww / 2;
        const cy = wy + wh / 2;
        const thickness = Number(p.thickness || p.arcWidth) || 8;
        const radius = Math.min(ww, wh) / 2 - thickness / 2 - 2;
        const val = Math.max(0, Math.min(100, Number(p.value || 65)));
        const circ = 2 * Math.PI * radius;
        const strokeDash = (circ * val) / 100;

        return (
          <g key={widgetId}>
            <circle cx={cx} cy={cy} r={radius} fill="none" stroke={p.trackColor || p.bgArcColor || '#1e293b'} strokeWidth={thickness} />
            <circle
              cx={cx}
              cy={cy}
              r={radius}
              fill="none"
              stroke={p.arcColor || accent || '#FF4D00'}
              strokeWidth={thickness}
              strokeDasharray={`${strokeDash} ${circ}`}
              strokeLinecap="round"
              transform={`rotate(-90 ${cx} ${cy})`}
            />
            {p.showValue && (
              <text x={cx} y={cy} fill={p.valueColor || '#FFFFFF'} fontSize={Math.max(10, radius * 0.45)} fontWeight="700" textAnchor="middle" dominantBaseline="central">
                {val}%
              </text>
            )}
          </g>
        );
      }

      case 'activity_rings': {
        const cx = wx + ww / 2;
        const cy = wy + wh / 2;
        const r1 = Math.min(ww, wh) / 2 - 4;
        const r2 = r1 - 7;
        const r3 = r2 - 7;

        return (
          <g key={widgetId}>
            <circle cx={cx} cy={cy} r={r1} fill="none" stroke="#161b26" strokeWidth={5} />
            <circle cx={cx} cy={cy} r={r1} fill="none" stroke={p.ring1Color || '#FF4D00'} strokeWidth={5}
              strokeDasharray={`${(2 * Math.PI * r1 * (p.ring1Value || 80)) / 100} 999`} strokeLinecap="round" transform={`rotate(-90 ${cx} ${cy})`} />
            <circle cx={cx} cy={cy} r={r2} fill="none" stroke="#161b26" strokeWidth={4.5} />
            <circle cx={cx} cy={cy} r={r2} fill="none" stroke={p.ring2Color || '#FFFFFF'} strokeWidth={4.5}
              strokeDasharray={`${(2 * Math.PI * r2 * (p.ring2Value || 60)) / 100} 999`} strokeLinecap="round" transform={`rotate(-90 ${cx} ${cy})`} />
            <circle cx={cx} cy={cy} r={r3} fill="none" stroke="#161b26" strokeWidth={4} />
            <circle cx={cx} cy={cy} r={r3} fill="none" stroke={p.ring3Color || '#94a3b8'} strokeWidth={4}
              strokeDasharray={`${(2 * Math.PI * r3 * (p.ring3Value || 40)) / 100} 999`} strokeLinecap="round" transform={`rotate(-90 ${cx} ${cy})`} />
          </g>
        );
      }

      case 'switch': {
        const isChecked = !!p.checked;
        const trackW = Math.max(26, ww);
        const trackH = Math.max(14, wh);
        const r = trackH / 2;
        return (
          <g key={widgetId}>
            <rect
              x={wx}
              y={wy}
              width={trackW}
              height={trackH}
              rx={r}
              fill={isChecked ? p.activeColor || accent || '#FF4D00' : p.inactiveColor || '#1e293b'}
            />
            <circle
              cx={isChecked ? wx + trackW - r : wx + r}
              cy={wy + r}
              r={r - 2}
              fill={p.knobColor || '#FFFFFF'}
            />
          </g>
        );
      }

      default: {
        // Subtle fallback box for any unhandled widget
        return (
          <rect
            key={widgetId}
            x={wx}
            y={wy}
            width={ww}
            height={wh}
            rx={4}
            fill="#1e293b"
            stroke="#334155"
            strokeWidth={1}
            opacity={0.7}
          />
        );
      }
    }
  };

  const hasContent = Boolean(bgImage || widgetsToRender.length > 0);

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{
        width: typeof width === 'number' ? `${width}px` : width,
        height: typeof height === 'number' ? `${height}px` : height,
      }}
    >
      {/* 1. Physical Outer Watch Case / Bezel */}
      <div
        className={`relative w-full h-full p-2 bg-[#0e0e11] border border-[#27272e] shadow-[0_12px_32px_rgba(0,0,0,0.8)] flex items-center justify-center overflow-hidden transition-transform duration-300 group-hover:scale-[1.03] ${
          isCircle ? 'rounded-full' : 'rounded-[30px]'
        }`}
        style={{
          boxShadow: `0 8px 24px -4px rgba(0,0,0,0.7), inset 0 1px 1px rgba(255,255,255,0.08), 0 0 0 1px #18181c`,
        }}
      >
        {/* Inner Dark Bezel Ring & Display Container */}
        <div
          className={`relative w-full h-full overflow-hidden bg-black flex items-center justify-center border border-[#1b1b22] ${
            isCircle ? 'rounded-full' : 'rounded-[22px]'
          }`}
          style={{ backgroundColor: screenBg }}
        >
          {/* 2. SVG Screen Canvas (strictly clipped to physical display shape) */}
          {hasContent ? (
            <svg
              viewBox={`0 0 ${devW} ${devH}`}
              className="w-full h-full object-contain pointer-events-none"
            >
              <defs>
                {/* Precise Display Boundary Clip */}
                <clipPath id={`${safeId}-screen-clip`}>
                  {isCircle ? (
                    <circle cx={devW / 2} cy={devH / 2} r={devW / 2} />
                  ) : (
                    <rect
                      x="0"
                      y="0"
                      width={devW}
                      height={devH}
                      rx={devSpec.cornerRadius}
                      ry={devSpec.cornerRadius}
                    />
                  )}
                </clipPath>
              </defs>

              {/* All elements rendered inside watch screen clip boundary */}
              <g clipPath={`url(#${safeId}-screen-clip)`}>
                {/* Screen Base Color */}
                <rect x="0" y="0" width={devW} height={devH} fill={screenBg} />

                {/* 🌟 Photo Wallpaper / Background Image */}
                {bgImage && (
                  <image
                    href={bgImage}
                    x="0"
                    y="0"
                    width={devW}
                    height={devH}
                    preserveAspectRatio="xMidYMid slice"
                  />
                )}

                {/* Widgets Layer */}
                {widgetsToRender.map(renderSvgWidget)}

                {/* Synthetic Top Status Bar (when active on screen but no explicit status bar widget exists) */}
                {statusBarConfig?.enabled !== false && !hasExplicitStatusBar && (
                  <g key="synthetic-status-bar" opacity="0.95">
                    {/* Centered or left time */}
                    <text
                      x={devW / 2}
                      y={18}
                      fill="#FFFFFF"
                      fontSize={13}
                      fontFamily="Inter, sans-serif"
                      fontWeight="bold"
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      10:09
                    </text>
                    {/* Battery Indicator on top right */}
                    <g transform={`translate(${devW - 44}, 12)`}>
                      <rect x="0" y="0" width="18" height="10" rx="2" fill="none" stroke="#FFFFFF" strokeWidth="1" />
                      <rect x="2" y="2" width="10" height="6" rx="1" fill="#10b981" />
                      <rect x="18" y="3" width="1.5" height="4" rx="0.5" fill="#FFFFFF" />
                    </g>
                    {/* WiFi Signal on top right next to battery */}
                    <g transform={`translate(${devW - 62}, 12)`}>
                      <rect x="0" y="6" width="2" height="4" fill="#FFFFFF" />
                      <rect x="3" y="4" width="2" height="6" fill="#FFFFFF" />
                      <rect x="6" y="2" width="2" height="8" fill="#FFFFFF" />
                    </g>
                  </g>
                )}
              </g>
            </svg>
          ) : (
            // Clean Fallback Watchface when Project/Template has no widgets or wallpaper yet
            <div className="flex flex-col items-center justify-center text-center p-2 w-full h-full">
              <span className="text-[9px] font-mono tracking-widest text-[#5B5B62] uppercase mb-1">
                {template?.badge || (devSpec?.shape || 'AMOLED').toUpperCase()}
              </span>
              <span
                className="text-[20px] font-bold font-mono tracking-wider"
                style={{ color: accent }}
              >
                10:09
              </span>
              <span className="text-[8px] tracking-widest text-[#8E8E93] mt-0.5 uppercase">
                {template?.name || project?.name || 'WatchForge'}
              </span>
              <div className="mt-2.5 flex items-center gap-1.5 opacity-60">
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accent }} />
                <span className="text-[7px] text-[#A1A1AA] font-mono">
                  {devW}×{devH}
                </span>
              </div>
            </div>
          )}

          {/* 3. Subtle Glass Specular Glare Reflection */}
          <div
            className="absolute inset-0 pointer-events-none opacity-35 mix-blend-screen"
            style={{
              background:
                'linear-gradient(135deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.01) 40%, transparent 60%)',
            }}
          />

          {/* Bezel Inner Shadow */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              boxShadow: 'inset 0 0 10px rgba(0,0,0,0.85)',
              borderRadius: isCircle ? '50%' : '22px',
            }}
          />
        </div>
      </div>
    </div>
  );
}
