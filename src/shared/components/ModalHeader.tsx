import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { theme } from '../theme';
import { CloseButton } from './CloseButton';
import { FixedBackgroundPattern } from './FixedBackgroundPattern';

interface ModalHeaderProps {
  title: string;
  onClose?: () => void;
  showPattern?: boolean;
  onTitlePress?: () => void;
}

export function ModalHeader({ title, onClose, showPattern = true, onTitlePress }: ModalHeaderProps) {
  const router = useRouter();

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={{
        backgroundColor: theme.colors.primary,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {showPattern && <FixedBackgroundPattern />}
      <View className="flex-row items-center justify-between px-5 py-5 bg-transparent z-10">
        {onTitlePress ? (
          <Pressable
            onPress={onTitlePress}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            className="flex-1 mr-3"
          >
            <Text className="text-h2 font-sans-bold text-neutral-white" numberOfLines={1}>
              {title}
            </Text>
          </Pressable>
        ) : (
          <Text className="text-h2 font-sans-bold text-neutral-white flex-1 mr-3" numberOfLines={1}>
            {title}
          </Text>
        )}
        <CloseButton
          onPress={handleClose}
          iconSize={24}
          accessibilityLabel="Close screen"
        />
      </View>
    </SafeAreaView>
  );
}

export default ModalHeader;
