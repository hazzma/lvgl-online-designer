import React from 'react';
import { Group, Rect, Text, Path } from 'react-konva';

export default function StatusBatteryWidget({ properties, width, height }) {
  const {
    color = '#ffffff',
    batteryLevel = 80,
    isCharging = false,
    showPercentage = false,
    baseColor = '#10b981',
    lowBatteryThreshold = 20,
    lowBatteryColor = '#ef4444',
    chargingColor = '#10b981',
    fontFamily = 'Inter, sans-serif',
    fontSize = 11,
  } = properties;

  const midY = height / 2;

  // Determine active fill color
  const getFillColor = () => {
    if (isCharging) return chargingColor;
    if (batteryLevel <= lowBatteryThreshold) return lowBatteryColor;
    return baseColor;
  };

  const activeColor = getFillColor();
  const batteryWidth = 20;
  const batteryHeight = 12;
  const tipWidth = 2;
  const tipHeight = 4;
  const totalBatteryWidth = batteryWidth + tipWidth; // 22px
  const batteryX = width - totalBatteryWidth - 2;
  const batteryY = midY - batteryHeight / 2;

  return (
    <Group width={width} height={height}>
      {/* Transparent hit area to capture clicks across empty spaces */}
      <Rect width={width} height={height} fill="rgba(0,0,0,0.001)" />

      {/* 1. Percentage Text (Single line, never wraps/stacks) */}
      {showPercentage && (
        <Text
          text={`${batteryLevel}%`}
          fontSize={fontSize}
          fill={color}
          fontFamily={fontFamily}
          fontStyle="bold"
          x={0}
          y={0}
          width={Math.max(0, batteryX - 4)}
          height={height}
          align="right"
          verticalAlign="middle"
          wrap="none"
        />
      )}

      {/* 2. Battery Icon Group */}
      <Group x={batteryX} y={batteryY}>
        {/* Outline */}
        <Rect
          width={batteryWidth}
          height={batteryHeight}
          stroke={color}
          strokeWidth={1}
          cornerRadius={2.5}
        />
        {/* Fill */}
        <Rect
          x={2}
          y={2}
          width={Math.max(0, Math.min(batteryWidth - 4, (batteryWidth - 4) * (batteryLevel / 100)))}
          height={batteryHeight - 4}
          fill={activeColor}
          cornerRadius={1}
        />
        {/* Tip / Terminal */}
        <Rect
          x={batteryWidth}
          y={(batteryHeight - tipHeight) / 2}
          width={tipWidth}
          height={tipHeight}
          fill={color}
          cornerRadius={1}
        />

        {/* 3. Charging Lightning Bolt Vector Indicator */}
        {isCharging && (
          <Path
            data="M 10.8 1.5 L 7.2 6.2 L 9.6 6.2 L 8.4 10.5 L 12.8 5.5 L 10.2 5.5 Z"
            fill="#facc15"
            stroke="#05070f"
            strokeWidth={0.6}
            shadowColor="#f59e0b"
            shadowBlur={3}
            shadowOpacity={0.6}
          />
        )}
      </Group>
    </Group>
  );
}

