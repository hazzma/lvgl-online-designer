import React from 'react';
import { Group, Rect } from 'react-konva';

export default function RectWidget({ properties, width, height }) {
  const {
    bgColor = '#1e293b',
    borderColor = '#3b82f6',
    borderSize = 1,
    borderRadius = 0,
    opacity = 1,
    // Gradient: [colorStop1, colorStop2] for vertical linear gradient
    fillGradient,
    // Shadow / glow
    shadowBlur = 0,
    shadowColor = '#000000',
    shadowOpacity = 0,
    shadowOffsetX = 0,
    shadowOffsetY = 0,
  } = properties;

  const numericRadius = Math.max(0, Number(borderRadius) || 0);

  // Build gradient props if provided
  const gradientProps = fillGradient && fillGradient.length >= 2
    ? {
        fillLinearGradientStartPoint: { x: 0, y: 0 },
        fillLinearGradientEndPoint: { x: 0, y: height },
        fillLinearGradientColorStops: [0, fillGradient[0], 1, fillGradient[1]],
      }
    : {};

  const shadowProps = shadowBlur > 0
    ? {
        shadowColor,
        shadowBlur,
        shadowOpacity: shadowOpacity || 0.3,
        shadowOffset: { x: shadowOffsetX, y: shadowOffsetY },
        shadowEnabled: true,
      }
    : {};

  return (
    <Group opacity={opacity !== undefined ? opacity : 1}>
      <Rect
        width={width}
        height={height}
        fill={fillGradient && fillGradient.length >= 2 ? undefined : bgColor}
        stroke={borderSize > 0 ? (borderColor || 'transparent') : undefined}
        strokeWidth={Number(borderSize) || 0}
        cornerRadius={numericRadius}
        {...gradientProps}
        {...shadowProps}
      />
    </Group>
  );
}
