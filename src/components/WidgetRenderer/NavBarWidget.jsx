import React from 'react';
import { Group, Rect } from 'react-konva';

export default function NavBarWidget({ properties = {}, width = 130, height = 5 }) {
  const {
    bgColor = '#71767b',
    borderRadius = 3,
    showBar = true,
    opacity = 1,
  } = properties;

  const numericRadius = Math.max(0, Number(borderRadius) || Math.round(height / 2));

  return (
    <Group opacity={opacity !== undefined ? opacity : 1}>
      {showBar !== false ? (
        <Rect
          width={width}
          height={height}
          fill={bgColor || '#71767b'}
          cornerRadius={numericRadius}
        />
      ) : (
        // Invisible Gesture Area: dashed outline indicator for editor canvas
        <Rect
          width={width}
          height={height}
          fill="rgba(255, 255, 255, 0.05)"
          stroke="#64748b"
          strokeWidth={1}
          dash={[3, 3]}
          cornerRadius={numericRadius}
        />
      )}
    </Group>
  );
}
