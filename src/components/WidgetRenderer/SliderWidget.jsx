import React from 'react';
import { Group, Rect, Circle } from 'react-konva';

export default function SliderWidget({ properties, width, height }) {
  const {
    value = 50,
    min = 0,
    max = 100,
    trackColor = '#334155',
    activeColor = '#3b82f6',
    knobColor = '#ffffff',
    // New premium props
    trackHeight,         // explicit track height in px
    knobSize,            // explicit knob radius
    fillGradient,        // [color1, color2] gradient for active track
    glowColor,           // glow color around knob
    glowBlur = 8,
  } = properties;

  const fraction = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const trackH = trackHeight || Math.max(6, height * 0.4);
  const trackY = (height - trackH) / 2;
  const knobRadius = knobSize || Math.min(height / 2 - 1, trackH * 0.9);
  const trackPad = knobRadius;
  const trackW = width - trackPad * 2;
  const fillW = Math.max(trackH, trackW * fraction); // min fill = track height for rounded end
  const knobX = trackPad + trackW * fraction;

  // Active track gradient
  const activeGradientProps = fillGradient && fillGradient.length >= 2
    ? {
        fillLinearGradientStartPoint: { x: 0, y: 0 },
        fillLinearGradientEndPoint: { x: fillW, y: 0 },
        fillLinearGradientColorStops: [0, fillGradient[0], 1, fillGradient[1]],
      }
    : {};

  return (
    <Group>
      {/* Background track */}
      <Rect
        x={trackPad} y={trackY}
        width={trackW} height={trackH}
        fill={trackColor}
        cornerRadius={trackH / 2}
      />
      {/* Active track */}
      <Rect
        x={trackPad} y={trackY}
        width={fillW} height={trackH}
        fill={fillGradient ? undefined : activeColor}
        cornerRadius={trackH / 2}
        {...activeGradientProps}
      />
      {/* Knob glow */}
      {glowColor && (
        <Circle
          x={knobX} y={height / 2}
          radius={knobRadius + 4}
          fill={glowColor}
          opacity={0.3}
          shadowColor={glowColor}
          shadowBlur={glowBlur}
          shadowOpacity={0.5}
        />
      )}
      {/* Knob */}
      <Circle
        x={knobX} y={height / 2}
        radius={knobRadius}
        fill={knobColor}
        stroke={activeColor}
        strokeWidth={2}
        shadowColor="black"
        shadowBlur={6}
        shadowOpacity={0.35}
      />
    </Group>
  );
}
