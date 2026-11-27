import React from 'react';
import { Pressable, StyleProp, ViewStyle } from 'react-native';
import { X } from 'lucide-react-native';
import { theme } from '../theme';

export interface CloseButtonProps {
  onPress: () => void;
  className?: string;
  style?: StyleProp<ViewStyle>;
  iconSize?: number;
  iconColor?: string;
  accessibilityLabel?: string;
  disabled?: boolean;
  variant?: 'translucent' | 'primary';
}

/**
 * Global shared CloseButton component.
 * Renders an accessible floating circular close button for modals, sheets, and pages.
 * - 'translucent' (default): bg-white/20 for placement over primary headers
 * - 'primary': solid theme.colors.primary circle for placement over light backgrounds/photos
 */
export function CloseButton({
  onPress,
  className = '',
  style,
  iconSize = 22,
  iconColor,
  accessibilityLabel = 'Close',
  disabled = false,
  variant = 'translucent',
}: CloseButtonProps) {
  const isPrimary = variant === 'primary';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={10}
      style={[
        isPrimary ? { backgroundColor: theme.colors.primary } : undefined,
        style,
      ]}
      className={`h-10 w-10 items-center justify-center rounded-full ${
        isPrimary ? 'bg-primary' : 'bg-white/20'
      } active:opacity-70 ${disabled ? 'opacity-50' : ''} ${className}`}
    >
      <X size={iconSize} color={iconColor ?? theme.colors.card} />
    </Pressable>
  );
}

export default CloseButton;

