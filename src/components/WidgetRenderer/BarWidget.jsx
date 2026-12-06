import React from 'react';
import { Group, Rect } from 'react-konva';

export default function BarWidget({ properties, width, height }) {
  const {
    value = 60,
    min = 0,
    max = 100,
    barColor = '#3b82f6',
    bgColor = '#1e293b',
    borderRadius = 4,
    // New premium props
    fillGradient,    // [color1, color2] for horizontal gradient on fill
    glowColor,       // glow/shadow on fill bar
    glowBlur = 6,
  } = properties;

  const fraction = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const fillW = Math.max(borderRadius * 2, width * fraction);

  const gradientProps = fillGradient && fillGradient.length >= 2
    ? {
        fillLinearGradientStartPoint: { x: 0, y: 0 },
        fillLinearGradientEndPoint: { x: fillW, y: 0 },
        fillLinearGradientColorStops: [0, fillGradient[0], 1, fillGradient[1]],
      }
    : {};

  return (
    <Group>
      {/* Background */}
      <Rect
        width={width} height={height}
        fill={bgColor}
        cornerRadius={borderRadius}
      />
      {/* Fill */}
      <Rect
        width={fillW} height={height}
        fill={fillGradient ? undefined : barColor}
        cornerRadius={borderRadius}
        {...gradientProps}
        {...(glowColor ? {
          shadowColor: glowColor,
          shadowBlur: glowBlur,
          shadowOpacity: 0.4,
          shadowEnabled: true,
        } : {})}
      />
    </Group>
  );
}
