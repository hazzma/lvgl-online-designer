import React from 'react';
import { Group, Text } from 'react-konva';

export default function TextWidget({ properties, width, height }) {
  const {
    text = 'Text Label',
    fontSize = 16,
    color = '#ffffff',
    align = 'center',
    verticalAlign = 'middle',
    fontFamily = 'Inter, sans-serif',
    fontStyle = 'normal',
    letterSpacing = 0,
    lineHeight,
    opacity = 1,
    textDecoration,
  } = properties;

  return (
    <Group opacity={opacity}>
      <Text
        text={text}
        fontSize={fontSize}
        fill={color}
        fontFamily={fontFamily}
        fontStyle={fontStyle}
        letterSpacing={letterSpacing}
        lineHeight={lineHeight}
        textDecoration={textDecoration}
        width={width}
        height={height}
        align={align}
        verticalAlign={verticalAlign}
      />
    </Group>
  );
}
