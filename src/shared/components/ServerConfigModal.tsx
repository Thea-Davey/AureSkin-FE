import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import {
  Server,
  Wifi,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  X,
  Laptop,
  Cloud,
} from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import { theme } from '../theme';
import { useAppStore } from '../store/appStore';
import {
  getActiveApiBaseUrl,
  DEFAULT_LAPTOP_API_URL,
  DEFAULT_CLOUD_API_URL,
  setCustomApiBaseUrl,
  resetApiBaseUrl,
  testBackendConnection,
} from '../services/api';

export function ServerConfigModal() {
  const isOpen = useAppStore((state) => state.isServerConfigOpen);
  const close = useAppStore((state) => state.closeServerConfig);

  const [mode, setMode] = useState<'cloud' | 'laptop'>('laptop');
  const [laptopInput, setLaptopInput] = useState(DEFAULT_LAPTOP_API_URL);
  const [activeUrl, setActiveUrl] = useState(DEFAULT_LAPTOP_API_URL);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    tested: boolean;
    ok: boolean;
    latencyMs?: number;
    error?: string;
  }>({ tested: false, ok: false });

  // On open, sync local state
  useEffect(() => {
    if (isOpen) {
      const current = getActiveApiBaseUrl();
      const isCloud =
        current.includes('railway.app') || current.includes('vercel.app');

      setActiveUrl(current || DEFAULT_LAPTOP_API_URL);
      setTestResult({ tested: false, ok: false });

      if (isCloud) {
        setMode('cloud');
        setLaptopInput(DEFAULT_LAPTOP_API_URL);
      } else {
        setMode('laptop');
        setLaptopInput(current || DEFAULT_LAPTOP_API_URL);
      }
    }
  }, [isOpen]);

  const handleTest = async () => {
    const target = mode === 'cloud' ? DEFAULT_CLOUD_API_URL : laptopInput;
    if (!target.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Missing Server Address',
        text2: 'Please enter your laptop IP address or server URL.',
      });
      return;
    }

    setIsTesting(true);
    setTestResult({ tested: false, ok: false });

    try {
      const res = await testBackendConnection(target);
      setTestResult({
        tested: true,
        ok: res.ok,
        latencyMs: res.latencyMs,
        error: res.error,
      });

      if (res.ok) {
        Toast.show({
          type: 'success',
          text1: 'Server Reachable!',
          text2: `Response received in ${res.latencyMs}ms.`,
        });
      }
    } finally {
      setIsTesting(false);
    }
  };

  const handleSave = async () => {
    try {
      if (mode === 'cloud') {
        const resetUrl = await resetApiBaseUrl(true);
        setActiveUrl(resetUrl);
        Toast.show({
          type: 'success',
          text1: 'Connected to Cloud',
          text2: 'AureSkin is now routing requests to Railway Cloud.',
        });
      } else {
        if (!laptopInput.trim()) {
          Toast.show({
            type: 'error',
            text1: 'Invalid Input',
            text2: 'Please provide a valid laptop IP address.',
          });
          return;
        }
        const updated = await setCustomApiBaseUrl(laptopInput);
        setActiveUrl(updated);
        Toast.show({
          type: 'success',
          text1: 'Connected to Laptop',
          text2: `Routing requests to ${updated}`,
        });
      }
      close();
    } catch (e: any) {
      Toast.show({
        type: 'error',
        text1: 'Failed to Save',
        text2: e?.message || 'Could not update backend URL.',
      });
    }
  };

  if (!isOpen) return null;

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="fade"
      onRequestClose={close}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 justify-center items-center bg-black/60 px-5"
      >
        <View className="w-full max-w-[360px] rounded-card bg-card overflow-hidden shadow-2xl">
          {/* Header */}
          <View className="bg-primary px-5 py-4 flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <Server size={22} color={theme.colors.card} />
              <Text className="text-h3 font-sans-bold text-neutral-white">
                Server Connection
              </Text>
            </View>
            <TouchableOpacity
              onPress={close}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              activeOpacity={0.7}
            >
              <X size={20} color={theme.colors.card} />
            </TouchableOpacity>
          </View>

          <ScrollView className="p-5 max-h-[500px]" keyboardShouldPersistTaps="handled">
            {/* Active URL Status Pill */}
            <View className="mb-4 p-3 rounded-card bg-neutral-offwhite border border-border">
              <Text className="text-caption font-sans-medium text-muted">
                Currently Active Server:
              </Text>
              <Text
                className="mt-0.5 text-body-sm font-sans-semibold text-text"
                numberOfLines={1}
                ellipsizeMode="middle"
              >
                {activeUrl}
              </Text>
            </View>

            {/* Mode Selector Tabs */}
            <Text className="text-body-sm font-sans-bold text-text mb-2">
              Choose Backend Server:
            </Text>
            <View className="flex-row gap-2 mb-4">
              {/* Laptop Hotspot Option (Default) */}
              <Pressable
                onPress={() => {
                  setMode('laptop');
                  setTestResult({ tested: false, ok: false });
                }}
                className={`flex-1 flex-row items-center justify-center py-2.5 px-3 rounded-button border ${
                  mode === 'laptop'
                    ? 'border-primary bg-primary/10'
                    : 'border-border bg-neutral-card'
                }`}
              >
                <Laptop
                  size={16}
                  color={mode === 'laptop' ? theme.colors.primary : theme.colors.muted}
                />
                <Text
                  className={`ml-1.5 text-caption font-sans-bold ${
                    mode === 'laptop' ? 'text-primary' : 'text-muted'
                  }`}
                >
                  Laptop Hotspot
                </Text>
              </Pressable>

              {/* Cloud Option */}
              <Pressable
                onPress={() => {
                  setMode('cloud');
                  setTestResult({ tested: false, ok: false });
                }}
                className={`flex-1 flex-row items-center justify-center py-2.5 px-3 rounded-button border ${
                  mode === 'cloud'
                    ? 'border-primary bg-primary/10'
                    : 'border-border bg-neutral-card'
                }`}
              >
                <Cloud
                  size={16}
                  color={mode === 'cloud' ? theme.colors.primary : theme.colors.muted}
                />
                <Text
                  className={`ml-1.5 text-caption font-sans-bold ${
                    mode === 'cloud' ? 'text-primary' : 'text-muted'
                  }`}
                >
                  Railway Cloud
                </Text>
              </Pressable>
            </View>

            {/* Laptop IP Config Section */}
            {mode === 'laptop' ? (
              <View className="mb-4">
                {/* Information callout */}
                <View className="mb-3 flex-row items-start gap-2.5 rounded-card border border-note-warning-border bg-note-warning p-3">
                  <Wifi size={18} color={theme.colors.note.warning.icon} />
                  <View className="flex-1">
                    <Text className="text-caption font-sans-bold text-note-warning-title">
                      Presentation Hotspot Mode (Port 8001)
                    </Text>
                    <Text className="mt-0.5 text-caption font-sans text-text">
                      1. Connect laptop to phone hotspot.{'\n'}
                      2. Run backend on port 8001 (--port 8001).{'\n'}
                      3. Confirm laptop IP matches below.
                    </Text>
                  </View>
                </View>

                <Text className="text-caption font-sans-semibold text-text mb-1">
                  Laptop Backend URL (Port 8001):
                </Text>
                <TextInput
                  value={laptopInput}
                  onChangeText={setLaptopInput}
                  placeholder="http://192.168.18.61:8001"
                  placeholderTextColor={theme.colors.muted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  className="rounded-input border border-border bg-neutral-card px-3.5 py-2.5 font-sans text-body-sm text-text"
                />
              </View>
            ) : (
              <View className="mb-4 flex-row items-start gap-2.5 rounded-card border border-border bg-neutral-offwhite p-3">
                <Cloud size={18} color={theme.colors.primary} />
                <View className="flex-1">
                  <Text className="text-caption font-sans-bold text-primary">
                    Production Cloud Server
                  </Text>
                  <Text className="mt-0.5 text-caption font-sans text-text">
                    Hosted on Railway. Subject to free-tier container memory limits (512MB-1GB).
                  </Text>
                </View>
              </View>
            )}

            {/* Test Feedback Area */}
            {testResult.tested && (
              <View
                className={`mb-4 flex-row items-start gap-2.5 rounded-card p-3 border ${
                  testResult.ok
                    ? 'border-note-positive-border bg-note-positive'
                    : 'border-note-negative-border bg-note-negative'
                }`}
              >
                {testResult.ok ? (
                  <CheckCircle2 size={18} color={theme.colors.note.positive.icon} />
                ) : (
                  <AlertCircle size={18} color={theme.colors.note.negative.icon} />
                )}
                <View className="flex-1">
                  <Text
                    className={`text-caption font-sans-bold ${
                      testResult.ok
                        ? 'text-note-positive-title'
                        : 'text-note-negative-title'
                    }`}
                  >
                    {testResult.ok ? 'Connection Verified!' : 'Connection Failed'}
                  </Text>
                  <Text className="mt-0.5 text-caption font-sans text-text">
                    {testResult.ok
                      ? `Backend on port 8001 is online and ready (Latency: ${testResult.latencyMs}ms).`
                      : testResult.error || 'Server did not respond on port 8001.'}
                  </Text>
                </View>
              </View>
            )}

            {/* Test Connection Button */}
            <Pressable
              onPress={handleTest}
              disabled={isTesting}
              className="mb-3 flex-row items-center justify-center rounded-button border border-border bg-neutral-card py-2.5 active:opacity-70"
            >
              {isTesting ? (
                <ActivityIndicator size="small" color={theme.colors.primary} />
              ) : (
                <>
                  <RefreshCw size={15} color={theme.colors.primary} />
                  <Text className="ml-2 text-caption font-sans-bold text-primary">
                    Test Connection
                  </Text>
                </>
              )}
            </Pressable>

            {/* Save & Connect CTA */}
            <Pressable
              onPress={handleSave}
              className="flex-row items-center justify-center rounded-button bg-primary py-3 active:opacity-85 shadow-sm"
            >
              <Text className="text-body-sm font-sans-bold text-neutral-white">
                Save & Connect
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export default ServerConfigModal;
