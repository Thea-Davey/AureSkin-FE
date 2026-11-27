import axios from 'axios';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';
import { showBackendDownDialog } from '../store/backendStatusStore';
import { useBackendUpdateStore } from '../store/backendUpdateStore';

export const CUSTOM_API_URL_STORAGE_KEY = 'AURESKIN_CUSTOM_API_URL';

export const DEFAULT_LAPTOP_API_URL = 'http://192.168.18.61:8001';
export const DEFAULT_CLOUD_API_URL = 'https://web-production-dd9631eb.up.railway.app';

/**
 * Dynamically resolves the fallback backend API base URL.
 * Defaults to the local laptop server on port 8001 for live presentation/hotspot testing.
 */
function resolveApiBaseUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_BASE_URL;

  if (envUrl && envUrl.trim().length > 0) {
    return envUrl.trim();
  }

  const hostUri =
    Constants.expoConfig?.hostUri ||
    (Constants as unknown as { manifest2?: { extra?: { expoGo?: { debuggerHost?: string } } } })
      .manifest2?.extra?.expoGo?.debuggerHost;

  if (typeof hostUri === 'string' && hostUri.length > 0) {
    const host = hostUri.split(':')[0];
    const isLanIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(host);
    if (isLanIp && host !== '127.0.0.1') {
      return `http://${host}:8001`;
    }
  }

  return DEFAULT_LAPTOP_API_URL;
}

const defaultBaseURL = resolveApiBaseUrl();
let activeBaseURL: string = defaultBaseURL;

// Immediately hydrate custom URL from persistent storage on module load
AsyncStorage.getItem(CUSTOM_API_URL_STORAGE_KEY)
  .then((saved) => {
    if (saved && saved.trim().length > 0) {
      activeBaseURL = saved.trim();
      console.log('[API] Restored custom API baseURL from storage:', activeBaseURL);
    } else {
      activeBaseURL = defaultBaseURL;
      console.log('[API] Using default resolved baseURL:', defaultBaseURL);
    }
  })
  .catch((err) => {
    console.warn('[API] Could not restore custom baseURL from storage:', err);
  });

export function getActiveApiBaseUrl(): string {
  return activeBaseURL;
}

export function getDefaultApiBaseUrl(): string {
  return defaultBaseURL;
}

export function isUsingCustomApiBaseUrl(): boolean {
  return activeBaseURL !== defaultBaseURL;
}

export async function setCustomApiBaseUrl(rawUrl: string): Promise<string> {
  let cleaned = rawUrl.trim();
  if (!cleaned.startsWith('http://') && !cleaned.startsWith('https://')) {
    cleaned = `http://${cleaned}`;
  }
  // If no port specified and not a cloud hostname, default to port 8001
  const slashIdx = cleaned.indexOf('//');
  const rest = cleaned.substring(slashIdx + 2);
  if (!rest.includes(':') && !rest.includes('railway.app') && !rest.includes('vercel.app')) {
    cleaned = `${cleaned}:8001`;
  }
  cleaned = cleaned.replace(/\/+$/, '');

  activeBaseURL = cleaned;
  await AsyncStorage.setItem(CUSTOM_API_URL_STORAGE_KEY, cleaned);
  console.log('[API] Active API baseURL set to:', activeBaseURL);
  return activeBaseURL;
}

export async function resetApiBaseUrl(toCloud: boolean = false): Promise<string> {
  if (toCloud) {
    activeBaseURL = DEFAULT_CLOUD_API_URL;
    await AsyncStorage.setItem(CUSTOM_API_URL_STORAGE_KEY, DEFAULT_CLOUD_API_URL);
    console.log('[API] Switched API baseURL to Cloud:', activeBaseURL);
  } else {
    activeBaseURL = DEFAULT_LAPTOP_API_URL;
    await AsyncStorage.removeItem(CUSTOM_API_URL_STORAGE_KEY);
    console.log('[API] Reset API baseURL to default laptop server:', activeBaseURL);
  }
  return activeBaseURL;
}

export async function testBackendConnection(targetUrl: string): Promise<{
  ok: boolean;
  status?: number;
  latencyMs?: number;
  data?: any;
  error?: string;
}> {
  let cleaned = targetUrl.trim();
  if (!cleaned.startsWith('http://') && !cleaned.startsWith('https://')) {
    cleaned = `http://${cleaned}`;
  }
  const slashIdx = cleaned.indexOf('//');
  const rest = cleaned.substring(slashIdx + 2);
  if (!rest.includes(':') && !rest.includes('railway.app') && !rest.includes('vercel.app')) {
    cleaned = `${cleaned}:8001`;
  }
  cleaned = cleaned.replace(/\/+$/, '');

  const start = Date.now();
  try {
    const res = await axios.get(`${cleaned}/health`, {
      timeout: 4000,
      headers: { Accept: 'application/json' },
    });
    const latencyMs = Date.now() - start;
    if (res.status === 200) {
      return { ok: true, status: 200, latencyMs, data: res.data };
    }
    return { ok: false, status: res.status, latencyMs, error: `Unexpected status code: ${res.status}` };
  } catch (err: any) {
    const latencyMs = Date.now() - start;
    const msg =
      err?.response?.data?.message ||
      err?.response?.data?.error?.message ||
      err?.message ||
      'Connection timed out or host unreachable. Check laptop IP, hotspot connection, and port 8001 firewall.';
    return { ok: false, status: err?.response?.status, latencyMs, error: msg };
  }
}

export const api = axios.create({
  baseURL: activeBaseURL,
  timeout: 15000, // 15s standard baseline timeout for mobile networks (overridden per-request for heavy uploads like /scan or /routine/generate)
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to automatically attach the Supabase JWT token and dynamic activeBaseURL
api.interceptors.request.use(
  async (config) => {
    // Dynamically re-bind baseURL so any runtime switch to Laptop Hotspot takes effect immediately
    config.baseURL = activeBaseURL;

    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token) {
      config.headers.Authorization = `Bearer ${session.access_token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

let isProbingRailway = false;

/**
 * Actively verifies whether the backend container has truly crashed on Railway.
 * When Railway containers crash (e.g. OOM or unhandled exit), Railway's edge router
 * immediately responds with 502 Bad Gateway or 503 Service Unavailable across all routes.
 * A lightweight probe to /health confirms whether the server is down vs. an individual slow route.
 */
async function checkRailwayActuallyCrashed(): Promise<boolean> {
  if (isProbingRailway) return false;
  isProbingRailway = true;
  try {
    const probe = await axios.get(`${activeBaseURL}/health`, {
      timeout: 4000,
      headers: { Accept: 'application/json' },
    });
    if (probe.status === 200) {
      return false;
    }
    return false;
  } catch (err: any) {
    const probeStatus = err.response?.status;
    if (probeStatus === 502 || probeStatus === 503) {
      return true;
    }
    return false;
  } finally {
    isProbingRailway = false;
  }
}

// Response interceptor to handle unified error format, backend updates, and verified server downtime
api.interceptors.response.use(
  (response) => {
    const backendVersion =
      response.headers?.['x-backend-version'] ||
      response.headers?.['x-app-version'] ||
      response.data?.meta?.version;
    if (backendVersion) {
      useBackendUpdateStore.getState().checkVersion(backendVersion);
    }
    return response;
  },
  async (error) => {
    const isCanceled =
      axios.isCancel(error) ||
      error.name === 'AbortError' ||
      error.code === 'ERR_CANCELED';

    const status = error.response?.status;
    const shouldSkip =
      Boolean((error.config as any)?.skipCrashDialog) || isCanceled;

    if (!shouldSkip && (status === 502 || status === 503)) {
      void checkRailwayActuallyCrashed().then((actuallyCrashed) => {
        if (actuallyCrashed) {
          console.warn('[API] Verified Railway backend crash (502/503), displaying notification');
          showBackendDownDialog();
        }
      });
    }

    if (error.response?.data?.error?.message) {
      error.message = error.response.data.error.message;
    }
    return Promise.reject(error);
  }
);
