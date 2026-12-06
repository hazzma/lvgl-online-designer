import React from 'react';
import { Group, Text } from 'react-konva';

export default function ClockHourWidget({ properties, width, height }) {
  const {
    fontSize = 36,
    color = '#ffffff',
    fontStyle = 'bold',
    fontFamily = 'Inter, sans-serif',
    letterSpacing = 0,
    opacity = 1,
    text = '10',
  } = properties;

  return (
    <Group opacity={opacity}>
      <Text
        text={text}
        fontSize={fontSize}
        fill={color}
        fontStyle={fontStyle}
        fontFamily={fontFamily}
        letterSpacing={letterSpacing}
        width={width}
        height={height}
        align="center"
        verticalAlign="middle"
      />
    </Group>
  );
}

