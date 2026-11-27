import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react-native';
import { Pressable, Switch, Text, View } from 'react-native';
import { theme } from '@/shared/theme';
import { HealthGauge } from '@/shared/components/HealthGauge';
import { HealthScoreBadge, getHealthScoreColor } from '@/shared/components/HealthScoreBadge';
import { CustomDateRange, JourneyScanPoint, JourneyTimeRange } from '../../model/history_types';
import { JourneyLinearGraph } from './JourneyLinearGraph';
import { PopUpJourneyRangeModal } from './PopUpJourneyRangeModal';

export interface SkinHealthJourneyCardProps {
  isToggledOn: boolean;
  onToggle: (value: boolean) => void;
  timeRange: JourneyTimeRange;
  onSelectRange: (range: JourneyTimeRange) => void;
  customRange: CustomDateRange;
  onSelectCustomRange: (range: CustomDateRange) => void;
  points: JourneyScanPoint[];
  latestScan: JourneyScanPoint | null;
  selectedPointId: string | null;
  onSelectPoint: (id: string | null) => void;
  isLoading?: boolean;
}

function getRangeLabel(range: JourneyTimeRange, custom: CustomDateRange): string {
  switch (range) {
    case 'week':
      return 'Week';
    case 'month':
      return 'Month';
    case 'year':
      return 'Year';
    case 'custom':
      if (custom.startDate && custom.endDate) {
        return `${custom.startDate.slice(5)} - ${custom.endDate.slice(5)}`;
      }
      return 'Custom';
  }
}

export function SkinHealthJourneyCard({
  isToggledOn,
  onToggle,
  timeRange,
  onSelectRange,
  customRange,
  onSelectCustomRange,
  points,
  latestScan,
  selectedPointId,
  onSelectPoint,
  isLoading = false,
}: SkinHealthJourneyCardProps) {
  const [isRangeModalVisible, setRangeModalVisible] = useState(false);

  const rangeLabel = getRangeLabel(timeRange, customRange);
  // Resolve the scan at the end of the line in the line graph (the most recent scan)
  const endOfLineScan = points.length > 0 ? points[points.length - 1] : latestScan;
  const recentScore = endOfLineScan ? Math.max(0, Math.min(100, Math.round(endOfLineScan.healthScore))) : null;

  // When toggled off, collapse into a compact, clean banner
  if (!isToggledOn) {
    return (
      <View className="mb-3 flex-row items-center justify-between rounded-card border border-border bg-card px-4 py-0">
        <View className="flex-row items-center gap-2">
          <Text className="text-body font-sans-bold text-text">Skin Health Journey</Text>
        </View>
        <Switch
          value={isToggledOn}
          onValueChange={onToggle}
          trackColor={{ false: theme.colors.border, true: theme.colors.secondary }}
          thumbColor={theme.colors.card}
          ios_backgroundColor={theme.colors.border}
          accessibilityRole="switch"
          accessibilityLabel="Toggle Skin Health Journey view"
        />
      </View>
    );
  }

  return (
    <>
      <View className="mb-3 rounded-card border border-border bg-card p-4">
        {/* Header Row: Title & Toggle Switch */}
        <View className="flex-row items-center justify-between -mt-4 -mb-3">
          <Text className="text-body font-sans-bold text-text">Skin Health Journey</Text>
          <Switch
            value={isToggledOn}
            onValueChange={onToggle}
            trackColor={{ false: theme.colors.border, true: theme.colors.secondary }}
            thumbColor={theme.colors.card}
            ios_backgroundColor={theme.colors.border}
            accessibilityRole="switch"
            accessibilityLabel="Toggle Skin Health Journey view"
          />
        </View>

        {/* Controls Row: Time Range Selector Pill on Left, Badges on Right */}
        <View className="mt-3 flex-row items-center justify-between">
          {/* Time Range Selector Button */}
          <Pressable
            onPress={() => setRangeModalVisible(true)}
            accessibilityRole="button"
            accessibilityLabel={`Filter by ${rangeLabel}`}
            className="flex-row items-center gap-1.5 rounded-badge bg-secondary px-3.5 py-1.5"
          >
            <Text className="text-caption font-sans-medium text-neutral-white">
              {rangeLabel}
            </Text>
            <ChevronDown size={14} color={theme.colors.white} />
          </Pressable>

          {/* Latest Status & Score Badges (of the most recent scan at the end of the line) */}
          {recentScore !== null && (
            <View className="flex-row items-center gap-2">
              <HealthScoreBadge score={recentScore} />
              <HealthGauge
                percentage={recentScore}
                size={22}
                strokeWidth={2}
                color={getHealthScoreColor(recentScore)}
                showSublabel={false}
                duration={0}
              />
            </View>
          )}
        </View>

        {/* Linear Graph Canvas */}
        <View className="mt-3">
          <JourneyLinearGraph
            points={points}
            selectedPointId={selectedPointId}
            onSelectPoint={onSelectPoint}
            height={155}
          />
        </View>
      </View>

      {/* Time Range Selection Modal */}
      <PopUpJourneyRangeModal
        visible={isRangeModalVisible}
        selectedRange={timeRange}
        customRange={customRange}
        onClose={() => setRangeModalVisible(false)}
        onApply={(range, custom) => {
          onSelectRange(range);
          onSelectCustomRange(custom);
        }}
      />
    </>
  );
}

export default SkinHealthJourneyCard;

