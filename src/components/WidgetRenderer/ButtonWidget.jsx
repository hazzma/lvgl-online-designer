import React, { useEffect, useState } from 'react';
import { Group, Rect, Text, Image as KonvaImage } from 'react-konva';

export default function ButtonWidget({ properties, width, height }) {
  const {
    bgColor = '#2563eb',
    labelColor = '#ffffff',
    fontSize = 14,
    fontFamily = 'Inter, sans-serif',
    fontStyle = 'normal',
    letterSpacing = 0,
    borderRadius = 4,
    opacity = 1,
    // Icon
    icon = null, // SVG data-uri or image url
    iconSize = 20,
    // Gradient
    fillGradient,
    // Border
    borderColor,
    borderSize = 0,
    // Shadow
    shadowBlur = 0,
    shadowColor = '#000000',
    shadowOpacity = 0,
    shadowOffsetX = 0,
    shadowOffsetY = 2,
  } = properties;

  const [iconImg, setIconImg] = useState(null);

  useEffect(() => {
    if (!icon || !icon.startsWith('data:image')) {
      setIconImg(null);
      return;
    }
    const img = new window.Image();
    img.onload = () => setIconImg(img);
    img.onerror = () => setIconImg(null);
    img.src = icon;
  }, [icon]);

  const numericRadius = Math.max(0, Number(borderRadius) || 0);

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

  const rawLabel = properties.label;
  const hasLabel = rawLabel !== undefined && rawLabel !== '' && rawLabel !== null && properties.showLabel !== false;
  const label = hasLabel ? rawLabel : '';

  // Determine layout: vertical tile (if height >= 60 or explicitly vertical) vs horizontal
  const isVerticalLayout = properties.layout === 'vertical' || (!properties.layout && height >= 60);
  const effectiveIconSize = properties.iconSize || (Math.min(width, height) >= 70 ? 28 : (Math.min(width, height) >= 50 ? 24 : 18));

  return (
    <Group opacity={opacity !== undefined ? opacity : 1}>
      <Rect
        width={width}
        height={height}
        fill={fillGradient && fillGradient.length >= 2 ? undefined : bgColor}
        cornerRadius={numericRadius}
        stroke={borderSize > 0 ? (borderColor || 'transparent') : undefined}
        strokeWidth={Number(borderSize) || 0}
        {...gradientProps}
        {...shadowProps}
      />

      {/* Render optional SVG icon + text */}
      {iconImg ? (
        <Group>
          {hasLabel ? (
            isVerticalLayout ? (
              // Vertical Tile Layout (Control Center style: Icon on top, Label on bottom)
              <>
                <KonvaImage
                  image={iconImg}
                  x={(width - effectiveIconSize) / 2}
                  y={Math.max(6, Math.round((height - effectiveIconSize - fontSize - 6) / 2))}
                  width={effectiveIconSize}
                  height={effectiveIconSize}
                />
                <Text
                  text={label}
                  fontSize={fontSize}
                  fill={labelColor}
                  fontFamily={fontFamily}
                  fontStyle={fontStyle}
                  letterSpacing={letterSpacing}
                  x={4}
                  y={Math.round((height - effectiveIconSize - fontSize - 6) / 2) + effectiveIconSize + 6}
                  width={Math.max(10, width - 8)}
                  height={fontSize + 6}
                  align="center"
                  verticalAlign="middle"
                  wrap="none"
                />
              </>
            ) : (
              // Horizontal Layout (Icon on left, Label on right)
              <>
                <KonvaImage
                  image={iconImg}
                  x={12}
                  y={(height - effectiveIconSize) / 2}
                  width={effectiveIconSize}
                  height={effectiveIconSize}
                />
                <Text
                  text={label}
                  fontSize={fontSize}
                  fill={labelColor}
                  fontFamily={fontFamily}
                  fontStyle={fontStyle}
                  letterSpacing={letterSpacing}
                  x={16 + effectiveIconSize}
                  y={0}
                  width={Math.max(10, width - 24 - effectiveIconSize)}
                  height={height}
                  align="center"
                  verticalAlign="middle"
                  wrap="none"
                />
              </>
            )
          ) : (
            // Icon Only: Centered precisely in button
            <KonvaImage
              image={iconImg}
              x={(width - effectiveIconSize) / 2}
              y={(height - effectiveIconSize) / 2}
              width={effectiveIconSize}
              height={effectiveIconSize}
            />
          )}
        </Group>
      ) : (
        hasLabel && (
          <Text
            text={label}
            fontSize={fontSize}
            fill={labelColor}
            fontFamily={fontFamily}
            fontStyle={fontStyle}
            letterSpacing={letterSpacing}
            width={width}
            height={height}
            align="center"
            verticalAlign="middle"
          />
        )
      )}
    </Group>
  );
}
