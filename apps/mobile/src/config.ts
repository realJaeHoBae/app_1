import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { APP_CONFIG } from '@app1/shared';

function extractDevHost(): string | null {
  const hostUri =
    Constants.expoConfig?.hostUri ??
    (Constants as unknown as { manifest2?: { extra?: { expoGo?: { debuggerHost?: string } } } })
      .manifest2?.extra?.expoGo?.debuggerHost;

  if (!hostUri) {
    return null;
  }

  return hostUri.split(':')[0] || null;
}

/**
 * Resolves the WebView URL:
 * 1. Explicit EXPO_PUBLIC_WEB_URL (used in preview/production builds and optional local overrides)
 * 2. Local Vite dev server derived automatically from Expo's LAN host so physical devices work immediately
 * 3. Emulator/Simulator localhost fallback
 */
export function resolveWebAppUrl(): { url: string; source: 'env' | 'dev-lan' | 'localhost' } {
  const configuredUrl =
    process.env.EXPO_PUBLIC_WEB_URL?.trim() ||
    (Constants.expoConfig?.extra?.webAppUrl as string | undefined)?.trim();

  if (configuredUrl && !configuredUrl.includes('YOUR_GITHUB_USERNAME')) {
    return { url: configuredUrl, source: 'env' };
  }

  const devHost = extractDevHost();
  if (devHost) {
    return {
      url: `http://${devHost}:${APP_CONFIG.defaultWebPort}`,
      source: 'dev-lan',
    };
  }

  const fallbackHost = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
  return {
    url: `http://${fallbackHost}:${APP_CONFIG.defaultWebPort}`,
    source: 'localhost',
  };
}
