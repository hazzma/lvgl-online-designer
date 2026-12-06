import React from 'react';
import { Group, Rect, Arc, Text, Circle } from 'react-konva';

export default function ArcWidget({ properties, width, height }) {
  const {
    value = 65,
    min = 0,
    max = 100,
    startAngle = 135,
    endAngle = 405,
    arcColor = '#3b82f6',
    bgArcColor = '#1e293b',
    thickness = 8,
    showValue = true,
    valueColor = '#ffffff',
    valueFontSize = 16,
    unit = '%',
    // New premium props
    glowColor,
    glowBlur = 10,
    fontFamily = 'Inter, sans-serif',
    fontStyle = 'bold',
    lineCap = 'butt', // 'butt' | 'round'
  } = properties;

  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(cx, cy) - thickness / 2 - 2;
  const totalAngle = endAngle - startAngle;
  const fraction = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const activeAngle = totalAngle * fraction;

  const bgRotation = startAngle;
  const bgAngle = totalAngle;
  const fgRotation = startAngle;
  const fgAngle = activeAngle;

  // For round linecap simulation: draw small circles at start and end of active arc
  const shouldRoundCap = lineCap === 'round' && fgAngle > 0;
  const startRad = (fgRotation * Math.PI) / 180;
  const endRad = ((fgRotation + fgAngle) * Math.PI) / 180;

  return (
    <Group width={width} height={height}>
      {/* Transparent hit area */}
      <Rect width={width} height={height} fill="rgba(0,0,0,0.001)" />

      {/* Background arc */}
      <Arc
        x={cx} y={cy}
        innerRadius={radius - thickness / 2}
        outerRadius={radius + thickness / 2}
        angle={bgAngle}
        rotation={bgRotation}
        fill={bgArcColor}
      />

      {/* Glow behind active arc */}
      {glowColor && fgAngle > 0 && (
        <Arc
          x={cx} y={cy}
          innerRadius={radius - thickness / 2 - 2}
          outerRadius={radius + thickness / 2 + 2}
          angle={fgAngle}
          rotation={fgRotation}
          fill={glowColor}
          opacity={0.25}
          shadowColor={glowColor}
          shadowBlur={glowBlur}
          shadowOpacity={0.4}
        />
      )}

      {/* Active arc */}
      <Arc
        x={cx} y={cy}
        innerRadius={radius - thickness / 2}
        outerRadius={radius + thickness / 2}
        angle={fgAngle}
        rotation={fgRotation}
        fill={arcColor}
      />

      {/* Round end caps */}
      {shouldRoundCap && (
        <>
          <Circle
            x={cx + radius * Math.cos(startRad)}
            y={cy + radius * Math.sin(startRad)}
            radius={thickness / 2}
            fill={arcColor}
          />
          <Circle
            x={cx + radius * Math.cos(endRad)}
            y={cy + radius * Math.sin(endRad)}
            radius={thickness / 2}
            fill={arcColor}
          />
        </>
      )}

      {/* Value text */}
      {showValue && (
        <Text
          text={`${value}${unit}`}
          fontSize={valueFontSize}
          fill={valueColor}
          fontStyle={fontStyle}
          fontFamily={fontFamily}
          width={width}
          height={height}
          align="center"
          verticalAlign="middle"
        />
      )}
    </Group>
  );
}
