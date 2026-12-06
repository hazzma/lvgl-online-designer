import React from 'react';
import { Group, Rect, Arc, Text, Circle } from 'react-konva';

export default function ActivityRingsWidget({ properties, width, height }) {
  const {
    // Ring 1 (Outer - Move / Steps)
    ring1Enabled = true,
    ring1Label = 'Move / Steps',
    ring1Value = 84,
    ring1Max = 100,
    ring1Color = '#10b981',
    ring1BgColor = '#132e22',
    ring1Thickness = 14,
    ring1Glow = true,

    // Ring 2 (Middle - Calories / Exercise)
    ring2Enabled = true,
    ring2Label = 'Calories / Exercise',
    ring2Value = 68,
    ring2Max = 100,
    ring2Color = '#f59e0b',
    ring2BgColor = '#2e230e',
    ring2Thickness = 12,
    ring2Glow = true,

    // Ring 3 (Inner - Stand / Active Time)
    ring3Enabled = true,
    ring3Label = 'Active Time / Stand',
    ring3Value = 75,
    ring3Max = 100,
    ring3Color = '#06b6d4',
    ring3BgColor = '#0d2733',
    ring3Thickness = 10,
    ring3Glow = true,

    // Geometry
    startAngle = 135,
    endAngle = 405,
    ringGap = 4,
    lineCap = 'round', // 'round' | 'butt'
    glowBlur = 8,

    // Center Display (Single unified center text)
    showCenterText = true,
    centerMode = 'primary', // 'primary' | 'custom' | 'average'
    centerCustomText = '84%',
    centerSubText = '', // e.g. 'GOAL' or 'MOVE'
    centerFontSize = 22,
    centerSubFontSize = 10,
    centerColor = '#ffffff',
    centerSubColor = '#94a3b8',
    fontFamily = 'Inter, sans-serif',
    fontStyle = 'bold',
  } = properties;

  const cx = width / 2;
  const cy = height / 2;
  const maxRadius = Math.min(cx, cy) - ring1Thickness / 2 - 2;
  const totalAngle = endAngle - startAngle;

  // Helper to render an individual concentric arc
  const renderSingleRing = (radius, thickness, value, max, color, bgColor, hasGlow, keyPrefix) => {
    const fraction = Math.max(0, Math.min(1, value / (max || 100)));
    const activeAngle = totalAngle * fraction;
    const bgRotation = startAngle;
    const bgAngle = totalAngle;
    const fgRotation = startAngle;
    const fgAngle = activeAngle;

    const shouldRoundCap = lineCap === 'round' && fgAngle > 0;
    const startRad = (fgRotation * Math.PI) / 180;
    const endRad = ((fgRotation + fgAngle) * Math.PI) / 180;

    return (
      <Group key={keyPrefix}>
        {/* Background track */}
        <Arc
          x={cx} y={cy}
          innerRadius={radius - thickness / 2}
          outerRadius={radius + thickness / 2}
          angle={bgAngle}
          rotation={bgRotation}
          fill={bgColor}
        />

        {/* Glow effect behind active arc */}
        {hasGlow && fgAngle > 0 && (
          <Arc
            x={cx} y={cy}
            innerRadius={radius - thickness / 2 - 2}
            outerRadius={radius + thickness / 2 + 2}
            angle={fgAngle}
            rotation={fgRotation}
            fill={color}
            opacity={0.3}
            shadowColor={color}
            shadowBlur={glowBlur}
            shadowOpacity={0.5}
          />
        )}

        {/* Active arc */}
        <Arc
          x={cx} y={cy}
          innerRadius={radius - thickness / 2}
          outerRadius={radius + thickness / 2}
          angle={fgAngle}
          rotation={fgRotation}
          fill={color}
        />

        {/* Round end caps */}
        {shouldRoundCap && (
          <>
            <Circle
              x={cx + radius * Math.cos(startRad)}
              y={cy + radius * Math.sin(startRad)}
              radius={thickness / 2}
              fill={color}
            />
            <Circle
              x={cx + radius * Math.cos(endRad)}
              y={cy + radius * Math.sin(endRad)}
              radius={thickness / 2}
              fill={color}
            />
          </>
        )}
      </Group>
    );
  };

  // Compute radii for concentric rings
  const r1 = maxRadius;
  const r2 = r1 - ring1Thickness / 2 - ringGap - ring2Thickness / 2;
  const r3 = r2 - ring2Thickness / 2 - ringGap - ring3Thickness / 2;

  // Determine single center text
  let primaryText = `${ring1Value}%`;
  if (centerMode === 'custom') {
    primaryText = centerCustomText;
  } else if (centerMode === 'average') {
    const avg = Math.round((ring1Value + ring2Value + ring3Value) / 3);
    primaryText = `${avg}%`;
  }

  const hasSubText = showCenterText && centerSubText && centerSubText.trim().length > 0;
  const mainTextYOffset = hasSubText ? -centerSubFontSize * 0.7 : 0;
  const subTextYOffset = centerFontSize * 0.65;

  return (
    <Group width={width} height={height}>
      {/* Hit area */}
      <Rect width={width} height={height} fill="rgba(0,0,0,0.001)" />

      {/* Ring 1: Outer */}
      {ring1Enabled && renderSingleRing(r1, ring1Thickness, ring1Value, ring1Max, ring1Color, ring1BgColor, ring1Glow, 'ring1')}

      {/* Ring 2: Middle */}
      {ring2Enabled && renderSingleRing(r2, ring2Thickness, ring2Value, ring2Max, ring2Color, ring2BgColor, ring2Glow, 'ring2')}

      {/* Ring 3: Inner */}
      {ring3Enabled && renderSingleRing(r3, ring3Thickness, ring3Value, ring3Max, ring3Color, ring3BgColor, ring3Glow, 'ring3')}

      {/* Single Center Display */}
      {showCenterText && (
        <Group x={0} y={0}>
          <Text
            text={primaryText}
            fontSize={centerFontSize}
            fill={centerColor}
            fontStyle={fontStyle}
            fontFamily={fontFamily}
            width={width}
            height={height}
            align="center"
            verticalAlign="middle"
            offsetY={-mainTextYOffset}
          />
          {hasSubText && (
            <Text
              text={centerSubText}
              fontSize={centerSubFontSize}
              fill={centerSubColor}
              fontStyle="bold"
              fontFamily={fontFamily}
              width={width}
              height={height}
              align="center"
              verticalAlign="middle"
              offsetY={-subTextYOffset}
              letterSpacing={1.5}
            />
          )}
        </Group>
      )}
    </Group>
  );
}
