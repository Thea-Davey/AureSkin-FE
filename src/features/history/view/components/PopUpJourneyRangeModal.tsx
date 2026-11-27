import React, { useEffect, useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { CalendarDays, Check, X } from 'lucide-react-native';
import { theme } from '@/shared/theme';
import { Button } from '@/shared/components/Button';
import { CalendarPickerModal } from '@/shared/components/CalendarPickerModal';
import { CustomDateRange, JourneyTimeRange } from '../../model/history_types';

export interface PopUpJourneyRangeModalProps {
  visible: boolean;
  selectedRange: JourneyTimeRange;
  customRange: CustomDateRange;
  onClose: () => void;
  onApply: (range: JourneyTimeRange, custom: CustomDateRange) => void;
}

interface RangeOption {
  key: JourneyTimeRange;
  label: string;
  sublabel: string;
}

const RANGE_OPTIONS: RangeOption[] = [
  { key: 'week', label: 'Week', sublabel: 'Past 7 days' },
  { key: 'month', label: 'Month', sublabel: 'Past 30 days' },
  { key: 'year', label: 'Year', sublabel: 'Past 365 days' },
  { key: 'custom', label: 'Specific Range', sublabel: 'Select custom start & end date' },
];

export function PopUpJourneyRangeModal({
  visible,
  selectedRange,
  customRange,
  onClose,
  onApply,
}: PopUpJourneyRangeModalProps) {
  const [draftRange, setDraftRange] = useState<JourneyTimeRange>(selectedRange);
  const [draftCustom, setDraftCustom] = useState<CustomDateRange>(customRange);
  const [activePickerTarget, setActivePickerTarget] = useState<'from' | 'to' | null>(null);

  useEffect(() => {
    if (visible) {
      setDraftRange(selectedRange);
      setDraftCustom(customRange);
    }
  }, [visible, selectedRange, customRange]);

  const handleSelectDate = (date: string) => {
    if (activePickerTarget === 'from') {
      setDraftCustom((curr) => ({ ...curr, startDate: date || null }));
    } else if (activePickerTarget === 'to') {
      setDraftCustom((curr) => ({ ...curr, endDate: date || null }));
    }
    setActivePickerTarget(null);
  };

  const handleApply = () => {
    onApply(draftRange, draftCustom);
    onClose();
  };

  return (
    <>
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={onClose}
      >
        <Pressable
          onPress={onClose}
          className="flex-1 bg-text/50 justify-end"
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            className="rounded-t-card bg-card border-t border-border px-5 pt-4 pb-8"
          >
            {/* Header */}
            <View className="flex-row items-center justify-between pb-3 border-b border-border/60">
              <Text className="text-h3 font-sans-bold text-text">Select Time Range</Text>
              <Pressable
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel="Close time range modal"
                className="h-8 w-8 items-center justify-center rounded-full bg-border/40"
              >
                <X size={18} color={theme.colors.text} />
              </Pressable>
            </View>

            {/* Options List */}
            <View className="mt-3 gap-2.5">
              {RANGE_OPTIONS.map((opt) => {
                const isSelected = draftRange === opt.key;
                return (
                  <Pressable
                    key={opt.key}
                    onPress={() => setDraftRange(opt.key)}
                    accessibilityRole="button"
                    accessibilityLabel={opt.label}
                    className={`flex-row items-center justify-between p-3.5 rounded-card border ${
                      isSelected
                        ? 'border-primary bg-primary/10'
                        : 'border-border/70 bg-card'
                    }`}
                  >
                    <View className="flex-1 pr-2">
                      <Text
                        className={`text-body-sm ${
                          isSelected ? 'font-sans-bold text-primary' : 'font-sans-medium text-text'
                        }`}
                      >
                        {opt.label}
                      </Text>
                      <Text className="text-caption font-sans text-muted mt-0.5">
                        {opt.sublabel}
                      </Text>
                    </View>
                    {isSelected && (
                      <View className="h-6 w-6 rounded-full bg-primary items-center justify-center">
                        <Check size={14} color={theme.colors.card} />
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>

            {/* Custom Date Pickers */}
            {draftRange === 'custom' && (
              <View className="mt-4 p-3.5 rounded-card bg-background border border-border/80">
                <Text className="text-caption font-sans-semibold text-text mb-2.5">
                  Custom Date Range
                </Text>
                <View className="flex-row gap-3">
                  {/* Start Date */}
                  <View className="flex-1">
                    <Text className="text-caption font-sans text-muted mb-1">From</Text>
                    <Pressable
                      onPress={() => setActivePickerTarget('from')}
                      accessibilityRole="button"
                      accessibilityLabel="Select start date"
                      className="flex-row items-center justify-between px-3 py-2 rounded-input bg-card border border-border"
                    >
                      <Text
                        numberOfLines={1}
                        className={`text-caption ${
                          draftCustom.startDate ? 'font-sans-medium text-text' : 'font-sans text-muted'
                        }`}
                      >
                        {draftCustom.startDate || 'YYYY-MM-DD'}
                      </Text>
                      <CalendarDays size={14} color={theme.colors.primary} />
                    </Pressable>
                  </View>

                  {/* End Date */}
                  <View className="flex-1">
                    <Text className="text-caption font-sans text-muted mb-1">To</Text>
                    <Pressable
                      onPress={() => setActivePickerTarget('to')}
                      accessibilityRole="button"
                      accessibilityLabel="Select end date"
                      className="flex-row items-center justify-between px-3 py-2 rounded-input bg-card border border-border"
                    >
                      <Text
                        numberOfLines={1}
                        className={`text-caption ${
                          draftCustom.endDate ? 'font-sans-medium text-text' : 'font-sans text-muted'
                        }`}
                      >
                        {draftCustom.endDate || 'YYYY-MM-DD'}
                      </Text>
                      <CalendarDays size={14} color={theme.colors.primary} />
                    </Pressable>
                  </View>
                </View>
              </View>
            )}

            {/* Action Buttons */}
            <View className="mt-5 flex-row gap-3">
              <Button
                variant="outline"
                size="md"
                title="Cancel"
                onPress={onClose}
                className="flex-1"
                textClassName="text-label font-sans-medium"
              />
              <Button
                variant="primary"
                size="md"
                title="Apply Filter"
                onPress={handleApply}
                className="flex-1"
                textClassName="text-label font-sans-bold"
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Calendar Picker Modal */}
      <CalendarPickerModal
        visible={activePickerTarget !== null}
        selectedDate={activePickerTarget === 'from' ? draftCustom.startDate : draftCustom.endDate}
        onSelectDate={handleSelectDate}
        onClose={() => setActivePickerTarget(null)}
        title={activePickerTarget === 'from' ? 'Select Start Date' : 'Select End Date'}
      />
    </>
  );
}

export default PopUpJourneyRangeModal;

