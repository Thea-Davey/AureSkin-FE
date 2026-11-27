import React from 'react';
import { View, useWindowDimensions } from 'react-native';
import Svg, { Circle, G, Line, Polyline, Rect, Text as SvgText } from 'react-native-svg';
import { theme } from '@/shared/theme';
import { JourneyScanPoint } from '../../model/history_types';

export interface JourneyLinearGraphProps {
  points: JourneyScanPoint[];
  selectedPointId: string | null;
  onSelectPoint: (id: string | null) => void;
  height?: number;
  width?: number;
}

function parseDateParts(dateStr: string) {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) {
    return { day: dateStr, month: '', monthKey: dateStr };
  }
  const day = String(d.getDate());
  const month = d.toLocaleDateString('en-US', { month: 'short' });
  const monthKey = `${d.getFullYear()}-${d.getMonth()}`;
  return { day, month, monthKey };
}

export function JourneyLinearGraph({
  points,
  selectedPointId,
  onSelectPoint,
  height = 155,
  width,
}: JourneyLinearGraphProps) {
  const { width: screenWidth } = useWindowDimensions();
  // FlatList px-4 (32) + Card p-4 (32) + Card borders (2) = 66px horizontal offset
  // Calculated synchronously from screen dimensions to guarantee zero layout shift / warping on mount
  const chartWidth = width ?? Math.max(260, Math.round(screenWidth - 66));

  const padLeft = 34;
  const padRight = 12;
  const padTop = 24;
  const padBottom = 42;
  const plotWidth = Math.max(10, chartWidth - padLeft - padRight);
  const plotHeight = Math.max(10, height - padTop - padBottom);

  const getY = (score: number) => {
    const clamped = Math.max(0, Math.min(100, score));
    return padTop + plotHeight - (clamped / 100) * plotHeight;
  };

  const getX = (index: number) => {
    if (points.length <= 1) {
      return padLeft + plotWidth / 2;
    }
    return padLeft + (index / (points.length - 1)) * plotWidth;
  };

  const polylineCoords = points
    .map((p, idx) => `${getX(idx)},${getY(p.healthScore)}`)
    .join(' ');

  const selectedPointIndex = points.findIndex((p) => p.id === selectedPointId);
  const selectedPoint = selectedPointIndex !== -1 ? points[selectedPointIndex] : null;

  return (
    <View className="w-full items-center justify-center">
      <Svg width={chartWidth} height={height}>
        {/* Y-Axis Line */}
        <Line
          x1={padLeft}
          y1={padTop - 4}
          x2={padLeft}
          y2={height - padBottom}
          stroke={theme.colors.muted}
          strokeWidth={1.2}
        />

        {/* X-Axis Line */}
        <Line
          x1={padLeft}
          y1={height - padBottom}
          x2={chartWidth - padRight}
          y2={height - padBottom}
          stroke={theme.colors.muted}
          strokeWidth={1.2}
        />

        {/* Y-Axis Label: "Health Score" rotated 90 degrees */}
        <G rotation="-90" origin={`${padLeft - 22}, ${padTop + plotHeight / 2}`}>
          <SvgText
            x={padLeft - 22}
            y={padTop + plotHeight / 2 - 3}
            textAnchor="middle"
            fill={theme.colors.muted}
            fontSize={8}
            fontFamily="Inter_500Medium"
          >
            Health Score
          </SvgText>
        </G>

        {/* Y-Axis Percentage Ticks */}
        <SvgText
          x={padLeft - 4}
          y={getY(100) + 3}
          textAnchor="end"
          fill={theme.colors.muted}
          fontSize={7.5}
          fontFamily="Inter_400Regular"
        >
          100%
        </SvgText>
        <SvgText
          x={padLeft - 4}
          y={getY(50) + 3}
          textAnchor="end"
          fill={theme.colors.muted}
          fontSize={7.5}
          fontFamily="Inter_400Regular"
        >
          50%
        </SvgText>
        <SvgText
          x={padLeft - 4}
          y={getY(0) + 3}
          textAnchor="end"
          fill={theme.colors.muted}
          fontSize={7.5}
          fontFamily="Inter_400Regular"
        >
          0%
        </SvgText>

        {/* Horizontal Guide Lines */}
        <Line
          x1={padLeft}
          y1={getY(50)}
          x2={chartWidth - padRight}
          y2={getY(50)}
          stroke={theme.colors.border}
          strokeWidth={0.75}
          strokeDasharray="3,3"
        />

        {/* Empty State when 0 points */}
        {points.length === 0 && (
          <SvgText
            x={padLeft + plotWidth / 2}
            y={padTop + plotHeight / 2}
            textAnchor="middle"
            fill={theme.colors.muted}
            fontSize={11}
            fontFamily="Inter_400Regular"
          >
            No scans recorded in this period
          </SvgText>
        )}

        {/* Trajectory Polyline */}
        {points.length > 1 && (
          <Polyline
            points={polylineCoords}
            fill="none"
            stroke={theme.colors.secondary}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Data Point Dots & Date Labels (Row 1: Day, Row 2: Month) */}
        {points.map((point, idx) => {
          const cx = getX(idx);
          const cy = getY(point.healthScore);
          const isSelected = selectedPointId === point.id;

          const { day, month, monthKey } = parseDateParts(point.date);
          const prevPoint = idx > 0 ? points[idx - 1] : null;
          const prevMonthKey = prevPoint ? parseDateParts(prevPoint.date).monthKey : null;
          const isFirstOfMonth = idx === 0 || monthKey !== prevMonthKey;

          return (
            <G key={point.id}>
              {/* Row 1: Day along X-axis */}
              <SvgText
                x={cx}
                y={height - padBottom + 12}
                textAnchor="middle"
                fill={isSelected ? theme.colors.primary : theme.colors.text}
                fontSize={9}
                fontFamily={isSelected ? 'Inter_700Bold' : 'Inter_500Medium'}
              >
                {day}
              </SvgText>

              {/* Row 2: Month along X-axis (only shown on month start, not repeated per item) */}
              {isFirstOfMonth && (
                <SvgText
                  x={cx}
                  y={height - padBottom + 23}
                  textAnchor="middle"
                  fill={theme.colors.muted}
                  fontSize={8}
                  fontFamily="Inter_500Medium"
                >
                  {month}
                </SvgText>
              )}

              {/* Point indicator circle */}
              {isSelected && (
                <Circle
                  cx={cx}
                  cy={cy}
                  r={7}
                  fill={theme.colors.primaryLight}
                  opacity={0.3}
                />
              )}
              <Circle
                cx={cx}
                cy={cy}
                r={isSelected ? 5 : 4}
                fill={theme.colors.primary}
                stroke={theme.colors.card}
                strokeWidth={1.8}
              />

              {/* Invisible touch area for responsive tapping */}
              <Circle
                cx={cx}
                cy={cy}
                r={16}
                fill="transparent"
                onPress={() => onSelectPoint(isSelected ? null : point.id)}
              />
            </G>
          );
        })}

        {/* Interactive Tooltip Callout */}
        {selectedPoint && selectedPointIndex !== -1 && (
          <G>
            {(() => {
              const cx = getX(selectedPointIndex);
              const cy = getY(selectedPoint.healthScore);
              const tooltipWidth = 64;
              const tooltipHeight = 20;
              const tooltipX = Math.max(
                padLeft,
                Math.min(chartWidth - padRight - tooltipWidth, cx - tooltipWidth / 2)
              );
              const tooltipY = Math.max(2, cy - tooltipHeight - 6);

              return (
                <>
                  <Rect
                    x={tooltipX}
                    y={tooltipY}
                    width={tooltipWidth}
                    height={tooltipHeight}
                    rx={6}
                    fill={theme.colors.text}
                  />
                  <SvgText
                    x={tooltipX + tooltipWidth / 2}
                    y={tooltipY + 13}
                    textAnchor="middle"
                    fill={theme.colors.white}
                    fontSize={8.5}
                    fontFamily="Inter_600SemiBold"
                  >
                    {`${selectedPoint.healthScore}% • ${selectedPoint.formattedDate}`}
                  </SvgText>
                </>
              );
            })()}
          </G>
        )}

        {/* X-Axis Label: "Dates" */}
        <SvgText
          x={padLeft + plotWidth / 2}
          y={height - 4}
          textAnchor="middle"
          fill={theme.colors.text}
          fontSize={9}
          fontFamily="Inter_600SemiBold"
        >
          Dates
        </SvgText>
      </Svg>
    </View>
  );
}

export default JourneyLinearGraph;

