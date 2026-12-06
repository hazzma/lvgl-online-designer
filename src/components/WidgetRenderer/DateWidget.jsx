import React from 'react';
import { Group, Text } from 'react-konva';

export default function DateWidget({ properties, width, height }) {
  const {
    dateFormat = 'Day, DD Mon',
    fontSize = 14,
    color = '#94a3b8',
    fontFamily = 'Inter, sans-serif',
    fontStyle = 'normal',
    letterSpacing = 0,
    opacity = 1,
  } = properties;
  
  const getMockDate = (format) => {
    switch (format) {
      case 'YYYY-MM-DD': return '2026-07-15';
      case 'DD/MM/YYYY': return '15/07/2026';
      case 'Day, DD Mon': return 'Wednesday, 15 Jul';
      case 'Mon DD': return 'Jul 15';
      default: return 'Wednesday, 15 Jul';
    }
  };

  return (
    <Group opacity={opacity}>
      <Text
        text={getMockDate(dateFormat)}
        fontSize={fontSize}
        fill={color}
        fontFamily={fontFamily}
        fontStyle={fontStyle}
        letterSpacing={letterSpacing}
        width={width}
        height={height}
        align="center"
        verticalAlign="middle"
      />
    </Group>
  );
}

