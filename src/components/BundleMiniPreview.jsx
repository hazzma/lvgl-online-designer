import React from 'react';

/**
 * High-performance SVG renderer for Smartwatch Widget Bundles.
 * Renders an accurate, razor-sharp vector preview of any package's widgets.
 */
export default function BundleMiniPreview({
  pkg,
  interactive = false,
  hoveredWidgetId = null,
  selectedWidgetId = null,
  onHoverWidget = null,
  onClickWidget = null,
  className = '',
  bgColor = 'transparent',
}) {
  if (!pkg || !pkg.widgets) return null;

  const pkgW = Math.max(1, pkg.width || 330);
  const pkgH = Math.max(1, pkg.height || 200);

  // Render individual widget to SVG element
  const renderWidgetSvg = (w, index) => {
    const isHovered = hoveredWidgetId === w.subId || hoveredWidgetId === w.name;
    const isSelected = selectedWidgetId === w.subId || selectedWidgetId === w.name;
    const props = w.props || {};

    const baseEventHandlers = interactive
      ? {
          onMouseEnter: () => onHoverWidget && onHoverWidget(w),
          onMouseLeave: () => onHoverWidget && onHoverWidget(null),
          onClick: (e) => {
            e.stopPropagation();
            if (onClickWidget) onClickWidget(w);
          },
          style: { cursor: 'pointer' },
        }
      : {};

    // Common selection/hover highlight overlay
    const renderHighlightRing = () => {
      if (!isHovered && !isSelected) return null;
      return (
        <rect
          x={w.x - 2}
          y={w.y - 2}
          width={w.width + 4}
          height={w.height + 4}
          rx={Math.max(4, (props.borderRadius || 0) + 2)}
          fill="none"
          stroke={isSelected ? '#38bdf8' : '#f59e0b'}
          strokeWidth={2}
          strokeDasharray={isSelected ? 'none' : '4 2'}
          className="pointer-events-none transition-all"
        />
      );
    };

    switch (w.type) {
      case 'rect': {
        const fill =
          props.fillGradient && props.fillGradient.length >= 2
            ? `url(#grad-${pkg.id}-${index})`
            : props.bgColor || '#1e293b';
        return (
          <g key={index} {...baseEventHandlers}>
            {props.fillGradient && props.fillGradient.length >= 2 && (
              <defs>
                <linearGradient id={`grad-${pkg.id}-${index}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={props.fillGradient[0]} />
                  <stop offset="100%" stopColor={props.fillGradient[1]} />
                </linearGradient>
              </defs>
            )}
            <rect
              x={w.x}
              y={w.y}
              width={w.width}
              height={w.height}
              rx={props.borderRadius || 0}
              fill={fill}
              stroke={props.borderColor || 'transparent'}
              strokeWidth={props.borderSize || 0}
              opacity={props.opacity !== undefined ? props.opacity : 1}
            />
            {renderHighlightRing()}
          </g>
        );
      }

      case 'button': {
        const fill =
          props.fillGradient && props.fillGradient.length >= 2
            ? `url(#grad-btn-${pkg.id}-${index})`
            : props.bgColor || '#2563eb';
        const label = props.label !== undefined ? String(props.label) : 'Button';
        const fontSize = Math.max(9, Math.min(props.fontSize || 13, w.height * 0.45));
        const textAnchor = 'middle';
        const textX = w.x + w.width / 2;
        const textY = w.y + w.height / 2 + (props.icon ? 8 : 0);

        return (
          <g key={index} {...baseEventHandlers}>
            {props.fillGradient && props.fillGradient.length >= 2 && (
              <defs>
                <linearGradient id={`grad-btn-${pkg.id}-${index}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={props.fillGradient[0]} />
                  <stop offset="100%" stopColor={props.fillGradient[1]} />
                </linearGradient>
              </defs>
            )}
            <rect
              x={w.x}
              y={w.y}
              width={w.width}
              height={w.height}
              rx={props.borderRadius !== undefined ? props.borderRadius : 8}
              fill={fill}
              stroke={props.borderColor || 'transparent'}
              strokeWidth={props.borderSize || 0}
              opacity={props.opacity !== undefined ? props.opacity : 1}
            />
            {/* If has icon */}
            {props.icon && (
              <image
                href={props.icon}
                x={w.x + (w.width - (props.iconSize || 20)) / 2}
                y={label ? w.y + 6 : w.y + (w.height - (props.iconSize || 20)) / 2}
                width={props.iconSize || 20}
                height={props.iconSize || 20}
              />
            )}
            {label && (
              <text
                x={textX}
                y={textY}
                fill={props.labelColor || '#ffffff'}
                fontSize={fontSize}
                fontFamily={props.fontFamily || 'Inter, sans-serif'}
                fontWeight={props.fontStyle === 'bold' ? 'bold' : '600'}
                textAnchor={textAnchor}
                dominantBaseline="central"
              >
                {label}
              </text>
            )}
            {renderHighlightRing()}
          </g>
        );
      }

      case 'text':
      case 'date':
      case 'clock':
      case 'clock_hour':
      case 'clock_minute':
      case 'status_clock': {
        const textVal =
          w.type === 'clock'
            ? props.text || '10:09'
            : w.type === 'date'
            ? props.text || 'Mon, 15 Sep'
            : props.text !== undefined
            ? String(props.text)
            : 'Label';

        const align = props.align || 'left';
        let textX = w.x;
        if (align === 'center') textX = w.x + w.width / 2;
        else if (align === 'right') textX = w.x + w.width;

        const textAnchor = align === 'center' ? 'middle' : align === 'right' ? 'end' : 'start';
        const fontSize = Math.max(8, Math.min(props.fontSize || 14, w.height * 0.9));

        return (
          <g key={index} {...baseEventHandlers}>
            <text
              x={textX}
              y={w.y + w.height / 2}
              fill={props.color || '#ffffff'}
              fontSize={fontSize}
              fontFamily={props.fontFamily || 'Inter, sans-serif'}
              fontWeight={props.fontStyle === 'bold' || props.fontSize > 22 ? '700' : '500'}
              textAnchor={textAnchor}
              dominantBaseline="central"
              letterSpacing={props.letterSpacing || 0}
              opacity={props.opacity !== undefined ? props.opacity : 1}
            >
              {textVal}
            </text>
            {renderHighlightRing()}
          </g>
        );
      }

      case 'slider':
      case 'bar': {
        const val = Math.max(0, Math.min(100, Number(props.value || 50)));
        const trackH = Math.max(4, Math.min(w.height, 12));
        const trackY = w.y + (w.height - trackH) / 2;
        const fillW = Math.max(0, (w.width * val) / 100);
        const radius = trackH / 2;

        return (
          <g key={index} {...baseEventHandlers}>
            {/* Background Track */}
            <rect
              x={w.x}
              y={trackY}
              width={w.width}
              height={trackH}
              rx={radius}
              fill={props.trackColor || '#1e293b'}
            />
            {/* Active Fill */}
            <rect
              x={w.x}
              y={trackY}
              width={fillW}
              height={trackH}
              rx={radius}
              fill={props.fillColor || props.indicatorColor || '#3b82f6'}
            />
            {/* Knob for slider */}
            {w.type === 'slider' && (
              <circle
                cx={w.x + fillW}
                cy={trackY + radius}
                r={Math.max(5, trackH * 0.9)}
                fill={props.knobColor || '#ffffff'}
                stroke={props.fillColor || '#3b82f6'}
                strokeWidth={1.5}
              />
            )}
            {renderHighlightRing()}
          </g>
        );
      }

      case 'switch': {
        const active = !!props.active;
        const trackW = Math.max(28, w.width);
        const trackH = Math.max(16, w.height);
        const r = trackH / 2;
        const thumbR = r - 2;
        const thumbX = active ? w.x + trackW - r : w.x + r;

        return (
          <g key={index} {...baseEventHandlers}>
            <rect
              x={w.x}
              y={w.y}
              width={trackW}
              height={trackH}
              rx={r}
              fill={active ? props.activeColor || '#10b981' : props.inactiveColor || '#334155'}
            />
            <circle
              cx={thumbX}
              cy={w.y + r}
              r={thumbR}
              fill={props.knobColor || '#ffffff'}
            />
            {renderHighlightRing()}
          </g>
        );
      }

      case 'arc':
      case 'activity_rings': {
        const cx = w.x + w.width / 2;
        const cy = w.y + w.height / 2;
        const radius = Math.max(6, Math.min(w.width, w.height) / 2 - 6);
        const strokeW = Math.max(3, Math.min(10, (props.arcWidth || 8)));
        const strokeColor = props.arcColor || props.ringColor || '#06b6d4';
        const trackColor = props.trackColor || '#1e293b';

        return (
          <g key={index} {...baseEventHandlers}>
            {/* Track Circle */}
            <circle
              cx={cx}
              cy={cy}
              r={radius}
              fill="none"
              stroke={trackColor}
              strokeWidth={strokeW}
            />
            {/* Progress Arc */}
            <circle
              cx={cx}
              cy={cy}
              r={radius}
              fill="none"
              stroke={strokeColor}
              strokeWidth={strokeW}
              strokeDasharray={`${radius * 4} ${radius * 2}`}
              strokeLinecap="round"
              transform={`rotate(-90 ${cx} ${cy})`}
            />
            {renderHighlightRing()}
          </g>
        );
      }

      case 'image': {
        const src = props.src;
        return (
          <g key={index} {...baseEventHandlers}>
            {src && src.startsWith('data:image') ? (
              <image
                href={src}
                x={w.x}
                y={w.y}
                width={w.width}
                height={w.height}
                preserveAspectRatio="xMidYMid meet"
              />
            ) : (
              <rect
                x={w.x}
                y={w.y}
                width={w.width}
                height={w.height}
                rx={props.borderRadius || 4}
                fill={props.bgColor || '#1e293b'}
                stroke={props.borderColor || '#334155'}
                strokeWidth={1}
              />
            )}
            {renderHighlightRing()}
          </g>
        );
      }

      default: {
        // Fallback generic widget rectangle
        return (
          <g key={index} {...baseEventHandlers}>
            <rect
              x={w.x}
              y={w.y}
              width={w.width}
              height={w.height}
              rx={4}
              fill={props.bgColor || '#1f2937'}
              stroke="#374151"
              strokeWidth={1}
            />
            {renderHighlightRing()}
          </g>
        );
      }
    }
  };

  return (
    <svg
      viewBox={`0 0 ${pkgW} ${pkgH}`}
      className={`select-none ${className}`}
      style={{
        backgroundColor: bgColor,
        width: '100%',
        height: '100%',
        display: 'block',
      }}
    >
      {pkg.widgets.map((w, index) => renderWidgetSvg(w, index))}
    </svg>
  );
}
