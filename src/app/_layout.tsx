import { Stack, useRouter, useSegments, useRootNavigationState } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect } from 'react';
import { LogBox, Text, View } from 'react-native';
import { useFonts } from 'expo-font';
import Toast from 'react-native-toast-message';
import '../global.css';
import { useAuthStore } from '../shared/store/authStore';
import { BackendNotifDialog } from '../shared/components/BackendNotifDialog';
import { useBackendStatusStore } from '../shared/store/backendStatusStore';
import { BackendUpdateDialog } from '../shared/components/BackendUpdateDialog';
import { useBackendUpdateStore } from '../shared/store/backendUpdateStore';
import { ServerConfigModal } from '../shared/components/ServerConfigModal';

// Silence development-only navigation registration warnings
LogBox.ignoreLogs([
  'Cannot connect to Expo CLI',
  "The action 'ROUTE_NAMES_CHANGED'",
]);

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 15, // 15 minutes default stale time for dynamic user data
      gcTime: 1000 * 60 * 60 * 24, // 24 hours in-memory cache retention
      refetchOnWindowFocus: false, // Prevent aggressive refetches on app focus switch
      retry: 1,
    },
  },
});

export default function RootLayout() {
  const { isAuthenticated, isLoading, initialize } = useAuthStore();
  const { isBackendDown, title, subtitle, body, iconVariant, hide } = useBackendStatusStore();
  const {
    isUpdateAvailable,
    title: updateTitle,
    subtitle: updateSubtitle,
    body: updateBody,
    hide: hideUpdate,
    reloadApp,
  } = useBackendUpdateStore();
  const segments = useSegments();
  const router = useRouter();
  const navigationState = useRootNavigationState();

  const handleDismissBackendDown = () => {
    hide();
  };

  const handleGoHomeBackendDown = () => {
    hide();
    router.replace('/(tabs)');
  };

  const handleDismissUpdate = () => {
    hideUpdate();
  };

  const handleReloadApp = () => {
    reloadApp();
  };

  const [fontsLoaded] = useFonts({
    'BabyGirl': require('../../assets/fonts/baby-girl.otf'),
    '212BabyGirl': require('../../assets/fonts/baby-girl.otf'),
  });

  useEffect(() => {
    initialize();
  }, []);

  useEffect(() => {
    if (!navigationState?.key || isLoading || !fontsLoaded) return;

    const inAuthGroup = segments[0] === '(auth)';
    const isTermsScreen = segments[1] === 'terms';
    const isIndexScreen = (segments as unknown as string[]).length === 0 || (segments as unknown as string[])[0] === 'index';

    // Allow bootstrap startup screen to orchestrate prefetching before routing
    if (isIndexScreen) return;

    if (!isAuthenticated && !inAuthGroup) {
      // Redirect to login if not authenticated
      router.replace('/(auth)/login');
    } else if (isAuthenticated && inAuthGroup && !isTermsScreen) {
      // Redirect to home if authenticated and trying to access login/register (allow terms)
      router.replace('/(tabs)');
    }
  }, [isAuthenticated, isLoading, segments, navigationState?.key]);

  if (isLoading || !fontsLoaded) {
    return <View className="flex-1 bg-primary" />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen
          name="history/[id]"
          options={{
            animation: 'slide_from_right',
            contentStyle: { backgroundColor: '#6B7B4C' },
          }}
        />
        <Stack.Screen
          name="profile"
          options={{
            animation: 'slide_from_right',
            contentStyle: { backgroundColor: '#6B7B4C' },
          }}
        />
        <Stack.Screen
          name="edit-profile"
          options={{
            animation: 'slide_from_right',
            contentStyle: { backgroundColor: '#6B7B4C' },
          }}
        />
        <Stack.Screen name="favorites" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="about" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="help" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="scan/camera" options={{ animation: 'fade' }} />
        <Stack.Screen name="scan/upload" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="scan/submit" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="library/add-product-form" options={{ animation: 'slide_from_bottom' }} />
      </Stack>
      <Toast />
      {/* Global Backend Server Down Notification Dialog */}
      <BackendNotifDialog
        visible={isBackendDown}
        title={title}
        subtitle={subtitle}
        body={body}
        iconVariant={iconVariant}
        onDismiss={handleDismissBackendDown}
        onGoHome={handleGoHomeBackendDown}
        onClose={handleDismissBackendDown}
      />
      {/* Global Backend Update Notification Dialog */}
      <BackendUpdateDialog
        visible={isUpdateAvailable}
        title={updateTitle}
        subtitle={updateSubtitle}
        body={updateBody}
        onDismiss={handleDismissUpdate}
        onReload={handleReloadApp}
        onClose={handleDismissUpdate}
      />
      {/* Global Server Configuration Modal for Live Hotspot Presentation */}
      <ServerConfigModal />
    </QueryClientProvider>
  );
}
