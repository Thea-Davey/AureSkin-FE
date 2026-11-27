import React from 'react';
import { ActivityIndicator, Modal, Text, View } from 'react-native';
import { FlaskConical, Sparkles } from 'lucide-react-native';
import { theme } from '@/shared/theme';

export interface PopUpRoutineGenerationLoadingProps {
  visible: boolean;
}

/**
 * PopUpRoutineGenerationLoading
 * Modal overlay displayed while generating a personalized skincare routine.
 * Features a beaker icon, circular spinner, and clear dermatological messaging.
 */
export function PopUpRoutineGenerationLoading({
  visible,
}: PopUpRoutineGenerationLoadingProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View className="flex-1 items-center justify-center px-6 bg-black/60">
        <View className="relative w-full max-w-[320px] items-center rounded-card border border-border bg-card p-6 shadow-2xl">
          {/* Animated / Icon Container */}
          <View className="relative mb-4 h-20 w-20 items-center justify-center rounded-full bg-secondary/15">
            <FlaskConical size={36} color={theme.colors.secondary} />
            <View className="absolute -top-1 -right-1 h-7 w-7 items-center justify-center rounded-full border border-border/40 bg-card shadow-xs">
              <Sparkles size={14} color={theme.colors.secondary} />
            </View>
          </View>

          {/* Heading */}
          <Text className="text-center text-h3 font-sans-bold text-text">
            Formulating Your Routine
          </Text>

          {/* Subtitle / Explanatory Copy */}
          <Text className="mt-2 text-center text-body-sm font-sans text-muted leading-5">
            Analyzing your skin profile, active ingredients, and compatibility to build your balanced AM & PM regimens...
          </Text>

          {/* Spinner */}
          <View className="mt-5 flex-row items-center gap-2.5">
            <ActivityIndicator size="small" color={theme.colors.secondary} />
            <Text className="text-caption font-sans-medium text-secondary">
              Generating recommendations...
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default PopUpRoutineGenerationLoading;

