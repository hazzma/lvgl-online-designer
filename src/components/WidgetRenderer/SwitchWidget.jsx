import React from 'react';
import { Group, Rect, Circle } from 'react-konva';

export default function SwitchWidget({ properties = {}, width = 44, height = 26 }) {
  const {
    checked = false,
    activeColor = '#3b82f6',
    inactiveColor = '#334155',
    knobColor = '#ffffff',
  } = properties;

  const isChecked = checked === true || checked === 'true' || checked === 1 || checked === '1';

  // Maintain modern aesthetic proportion (aspect ratio ~1.68:1)
  const trackH = Math.max(16, Math.min(height, Math.round(width * 0.62)));
  const trackW = Math.max(26, Math.min(width, Math.round(trackH * 1.72)));
  const trackX = Math.round((width - trackW) / 2);
  const trackY = Math.round((height - trackH) / 2);
  const trackR = trackH / 2;

  // Knob geometry with 2px balanced padding
  const knobPad = Math.max(2, Math.round(trackH * 0.08));
  const knobR = trackR - knobPad;
  const knobX = isChecked ? (trackX + trackW - trackR) : (trackX + trackR);
  const knobY = trackY + trackR;

  return (
    <Group>
      {/* Switch Track Capsule */}
      <Rect
        x={trackX}
        y={trackY}
        width={trackW}
        height={trackH}
        fill={isChecked ? activeColor : inactiveColor}
        cornerRadius={trackR}
        stroke={isChecked ? undefined : 'rgba(255, 255, 255, 0.12)'}
        strokeWidth={isChecked ? 0 : 1}
      />
      {/* Plump Modern Knob with Soft Elevation Shadow */}
      <Circle
        x={knobX}
        y={knobY}
        radius={knobR}
        fill={knobColor}
        shadowColor="black"
        shadowBlur={4}
        shadowOpacity={0.35}
        shadowOffset={{ x: 0, y: 1.5 }}
      />
    </Group>
  );
}
