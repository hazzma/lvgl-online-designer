import React, { useEffect, useState } from 'react';
import { Group, Circle, Line, Text, Image as KonvaImage } from 'react-konva';

// ── Digital Mode ──────────────────────────────────────────────────────────────
function DigitalClock({ properties, width, height }) {
  const {
    hourFontSize = 36,
    hourColor = '#ffffff',
    hourFontStyle = 'bold',
    minuteFontSize = 36,
    minuteColor = '#3b82f6',
    minuteFontStyle = 'bold',
    separatorChar = ':',
    separatorColor = '#94a3b8',
    separatorVisible,
    showSeconds = false,
    secFontSize = 20,
    secColor = '#ef4444',
    secFontStyle = 'bold',
    fontFamily = 'Inter, sans-serif',
  } = properties;

  const isSepVisible = separatorVisible !== false;

  const hours = '10';
  const minutes = '09';
  const seconds = '30';

  const hwChar = hourFontSize * 0.62;
  const mwChar = minuteFontSize * 0.62;
  const swChar = (secFontSize || 20) * 0.62;
  const sepWidth = hourFontSize * 0.32; // always allocate; toggle via visible prop

  const totalW =
    hwChar * 2 + sepWidth + mwChar * 2 +
    (showSeconds ? 4 + sepWidth + swChar * 2 : 0);
  const offsetX = Math.max(0, (width - totalW) / 2);

  let cursor = offsetX;
  const hourX = cursor; cursor += hwChar * 2;
  const sepX = cursor;  cursor += sepWidth;
  const minX = cursor;  cursor += mwChar * 2;
  const sep2X = cursor; cursor += showSeconds ? 4 + sepWidth : 0;
  const secX = cursor;

  return (
    <Group width={width} height={height}>
      <Text text={hours} fontSize={hourFontSize} fill={hourColor} x={hourX} y={0}
        width={hwChar * 2} height={height} align="center" verticalAlign="middle"
        fontStyle={hourFontStyle} fontFamily={fontFamily} visible={true} />

      {/* ✅ Always in Konva tree — only visible prop changes */}
      <Text key="sep-hhmm" text={separatorChar} fontSize={hourFontSize} fill={separatorColor}
        x={sepX} y={-2} width={sepWidth} height={height}
        align="center" verticalAlign="middle" fontStyle="bold" fontFamily={fontFamily} visible={isSepVisible} />

      <Text text={minutes} fontSize={minuteFontSize} fill={minuteColor} x={minX} y={0}
        width={mwChar * 2} height={height} align="center" verticalAlign="middle"
        fontStyle={minuteFontStyle} fontFamily={fontFamily} visible={true} />

      {showSeconds && (
        <Group x={sep2X} y={height * 0.15}>
          <Text key="sep-mmss" text={separatorChar} fontSize={secFontSize} fill={separatorColor}
            x={0} y={0} width={sepWidth} height={height * 0.7}
            align="center" verticalAlign="middle" fontFamily={fontFamily} visible={isSepVisible} />
          <Text text={seconds} fontSize={secFontSize} fill={secColor}
            x={isSepVisible ? sepWidth + 4 : 0} y={0} width={swChar * 2} height={height * 0.7}
            align="center" verticalAlign="middle" fontStyle={secFontStyle} fontFamily={fontFamily} />
        </Group>
      )}
    </Group>
  );
}

// ── Analog Mode ───────────────────────────────────────────────────────────────
function AnalogClock({ properties, width, height }) {
  const {
    dialColor = '#1e293b',
    dialBorderColor = '#475569',
    handHourColor = '#ffffff',
    handMinuteColor = '#3b82f6',
    handSecondColor = '#ef4444',
    showTickMarks = true,
    showAnalogSeconds = true,
    // ── NEW: dial numbers ──────────────────────────────────────────────────────
    showDialNumbers = false,
    dialNumberColor = '#94a3b8',
    dialNumberFontSize = 11,
    dialNumberFontFamily = 'Inter, sans-serif',
    // ── NEW: custom dial background image ─────────────────────────────────────
    dialImageUrl = null,
    // ── NEW: custom hands images ──────────────────────────────────────────────
    handHourImageUrl = null,
    handHourWidth = 12,
    handHourHeight = 0, // 0 means auto calculate based on radius
    handHourPivotX = 0.5,
    handHourPivotY = 0.8,
    handMinuteImageUrl = null,
    handMinuteWidth = 8,
    handMinuteHeight = 0,
    handMinutePivotX = 0.5,
    handMinutePivotY = 0.8,
    handSecondImageUrl = null,
    handSecondWidth = 4,
    handSecondHeight = 0,
    handSecondPivotX = 0.5,
    handSecondPivotY = 0.8,
  } = properties;

  // Load the custom background PNG/JPG as an HTMLImageElement for Konva
  const [dialHtmlImage, setDialHtmlImage] = useState(null);
  const [hourHtmlImage, setHourHtmlImage] = useState(null);
  const [minuteHtmlImage, setMinuteHtmlImage] = useState(null);
  const [secondHtmlImage, setSecondHtmlImage] = useState(null);

  useEffect(() => {
    if (!dialImageUrl) {
      setDialHtmlImage(null);
      return;
    }
    const img = new window.Image();
    img.onload = () => setDialHtmlImage(img);
    img.onerror = () => setDialHtmlImage(null);
    img.src = dialImageUrl;
  }, [dialImageUrl]);

  useEffect(() => {
    if (!handHourImageUrl) {
      setHourHtmlImage(null);
      return;
    }
    const img = new window.Image();
    img.onload = () => setHourHtmlImage(img);
    img.onerror = () => setHourHtmlImage(null);
    img.src = handHourImageUrl;
  }, [handHourImageUrl]);

  useEffect(() => {
    if (!handMinuteImageUrl) {
      setMinuteHtmlImage(null);
      return;
    }
    const img = new window.Image();
    img.onload = () => setMinuteHtmlImage(img);
    img.onerror = () => setMinuteHtmlImage(null);
    img.src = handMinuteImageUrl;
  }, [handMinuteImageUrl]);

  useEffect(() => {
    if (!handSecondImageUrl) {
      setSecondHtmlImage(null);
      return;
    }
    const img = new window.Image();
    img.onload = () => setSecondHtmlImage(img);
    img.onerror = () => setSecondHtmlImage(null);
    img.src = handSecondImageUrl;
  }, [handSecondImageUrl]);

  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(cx, cy) - 4;

  // Static preview time: 10:09:30
  const hourAngle = (10 % 12 + 9 / 60) * 30 - 90;
  const minAngle = (9 + 30 / 60) * 6 - 90;
  const secAngle = 30 * 6 - 90;

  const toRad = (deg) => (deg * Math.PI) / 180;

  const getHandEnd = (angleDeg, length) => ({
    x: cx + length * Math.cos(toRad(angleDeg)),
    y: cy + length * Math.sin(toRad(angleDeg)),
  });

  const hourHand = getHandEnd(hourAngle, radius * 0.5);
  const minHand = getHandEnd(minAngle, radius * 0.7);
  const secHand = getHandEnd(secAngle, radius * 0.85);

  // Generate 12 tick marks
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const angle = i * 30 - 90;
    const isMajor = i % 3 === 0;
    const tickLen = isMajor ? 8 : 4;
    const start = getHandEnd(angle, radius - tickLen);
    const end = getHandEnd(angle, radius - 1);
    return { start, end, isMajor };
  });

  // Generate dial numbers 1–12 positioned around the perimeter
  const numFontPx = dialNumberFontSize || 11;
  const numRadius = radius - (showTickMarks ? 15 : 10);
  const dialNumbers = Array.from({ length: 12 }, (_, i) => {
    const num = i + 1;
    const angle = num * 30 - 90;
    const pos = getHandEnd(angle, numRadius);
    return { num, x: pos.x, y: pos.y };
  });

  return (
    <Group width={width} height={height}>
      {/* ── Background dial ─────────────────────────────────────────────── */}
      {dialHtmlImage ? (
        // Custom image clipped to a circle
        <Group
          clipFunc={(ctx) => {
            ctx.beginPath();
            ctx.arc(cx, cy, radius, 0, Math.PI * 2, false);
            ctx.closePath();
          }}
        >
          <KonvaImage
            image={dialHtmlImage}
            x={cx - radius}
            y={cy - radius}
            width={radius * 2}
            height={radius * 2}
          />
        </Group>
      ) : (
        // Default solid color dial
        <Circle
          x={cx} y={cy} radius={radius}
          fill={dialColor} stroke={dialBorderColor} strokeWidth={2}
        />
      )}

      {/* Border ring on top of custom image */}
      {dialHtmlImage && (
        <Circle
          x={cx} y={cy} radius={radius}
          fill="transparent" stroke={dialBorderColor} strokeWidth={2}
        />
      )}

      {/* ── Tick marks ──────────────────────────────────────────────────── */}
      {showTickMarks && ticks.map((t, i) => (
        <Line
          key={`tick-${i}`}
          points={[t.start.x, t.start.y, t.end.x, t.end.y]}
          stroke={dialBorderColor}
          strokeWidth={t.isMajor ? 2 : 1}
          lineCap="round"
        />
      ))}

      {/* ── Dial numbers 1–12 (NEW) ──────────────────────────────────────── */}
      {showDialNumbers && dialNumbers.map(({ num, x, y }) => (
        <Text
          key={`num-${num}`}
          text={String(num)}
          fontSize={numFontPx}
          fill={dialNumberColor}
          fontFamily={dialNumberFontFamily}
          x={x - numFontPx}
          y={y - numFontPx / 2}
          width={numFontPx * 2}
          height={numFontPx}
          align="center"
          verticalAlign="middle"
          fontStyle="bold"
        />
      ))}

      {/* ── Hands ───────────────────────────────────────────────────────── */}
      {hourHtmlImage ? (
        <KonvaImage
          image={hourHtmlImage}
          x={cx}
          y={cy}
          width={handHourWidth}
          height={handHourHeight || Math.round(radius * 0.65)}
          offsetX={handHourWidth * handHourPivotX}
          offsetY={(handHourHeight || Math.round(radius * 0.65)) * handHourPivotY}
          rotation={hourAngle}
        />
      ) : (
        <Line points={[cx, cy, hourHand.x, hourHand.y]} stroke={handHourColor} strokeWidth={4} lineCap="round" />
      )}

      {minuteHtmlImage ? (
        <KonvaImage
          image={minuteHtmlImage}
          x={cx}
          y={cy}
          width={handMinuteWidth}
          height={handMinuteHeight || Math.round(radius * 0.85)}
          offsetX={handMinuteWidth * handMinutePivotX}
          offsetY={(handMinuteHeight || Math.round(radius * 0.85)) * handMinutePivotY}
          rotation={minAngle}
        />
      ) : (
        <Line points={[cx, cy, minHand.x, minHand.y]} stroke={handMinuteColor} strokeWidth={3} lineCap="round" />
      )}

      {showAnalogSeconds && (
        secondHtmlImage ? (
          <KonvaImage
            image={secondHtmlImage}
            x={cx}
            y={cy}
            width={handSecondWidth}
            height={handSecondHeight || Math.round(radius * 0.9)}
            offsetX={handSecondWidth * handSecondPivotX}
            offsetY={(handSecondHeight || Math.round(radius * 0.9)) * handSecondPivotY}
            rotation={secAngle}
          />
        ) : (
          <Line
            points={[cx, cy, secHand.x, secHand.y]}
            stroke={handSecondColor}
            strokeWidth={1.5}
            lineCap="round"
          />
        )
      )}

      {/* ── Center pivot dot ────────────────────────────────────────────── */}
      <Circle x={cx} y={cy} radius={4} fill={handHourColor} />
      <Circle x={cx} y={cy} radius={2} fill={dialHtmlImage ? '#00000088' : dialColor} />
    </Group>
  );
}

// ── Main Export ───────────────────────────────────────────────────────────────
export default function ClockWidget({ properties, width, height }) {
  const mode = properties.clockMode || 'digital';
  if (mode === 'analog') {
    return <AnalogClock properties={properties} width={width} height={height} />;
  }
  return <DigitalClock properties={properties} width={width} height={height} />;
}
