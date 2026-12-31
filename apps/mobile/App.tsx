import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Constants from 'expo-constants';
import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  WebView,
  type WebViewMessageEvent,
  type WebViewNavigation,
} from 'react-native-webview';
import {
  APP_CONFIG,
  parseWebToNativeMessage,
  serializeBridgeMessage,
  type NativeToWebMessage,
} from '@app1/shared';
import { resolveWebAppUrl } from './src/config';
import { OFFLINE_HELLO_WORLD_HTML } from './src/offlineHtml';

function MobileWebViewShell() {
  const webViewRef = useRef<WebView<{}>>(null);
  const { url: targetUrl } = useMemo(() => resolveWebAppUrl(), []);

  const [canGoBack, setCanGoBack] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [useOfflineFallback, setUseOfflineFallback] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);

  const postToWeb = useCallback((message: NativeToWebMessage) => {
    const serialized = JSON.stringify(serializeBridgeMessage(message));
    webViewRef.current?.injectJavaScript(`
      (function() {
        window.dispatchEvent(new CustomEvent('native-bridge-message', { detail: JSON.parse(${serialized}) }));
      })();
      true;
    `);
  }, []);

  const sendNativeInfo = useCallback(() => {
    const platform =
      Platform.OS === 'ios' || Platform.OS === 'android' ? Platform.OS : 'web';
    postToWeb({
      type: 'NATIVE_INFO',
      payload: {
        platform,
        appVersion: Constants.expoConfig?.version ?? '1.0.0',
        respondedAt: new Date().toISOString(),
      },
    });
  }, [postToWeb]);

  const handleMessage = useCallback(
    async (event: WebViewMessageEvent) => {
      const message = parseWebToNativeMessage(event.nativeEvent.data);
      if (!message) return;

      switch (message.type) {
        case 'WEB_READY':
        case 'PING_NATIVE':
          sendNativeInfo();
          break;
        case 'TRIGGER_HAPTIC': {
          const style = message.payload.style;
          if (style === 'success') {
            await Haptics.notificationAsync(
              Haptics.NotificationFeedbackType.Success
            );
          } else {
            const impactMap = {
              light: Haptics.ImpactFeedbackStyle.Light,
              medium: Haptics.ImpactFeedbackStyle.Medium,
              heavy: Haptics.ImpactFeedbackStyle.Heavy,
            } as const;
            await Haptics.impactAsync(impactMap[style]);
          }
          postToWeb({
            type: 'HAPTIC_ACK',
            payload: {
              style,
              respondedAt: new Date().toISOString(),
            },
          });
          break;
        }
      }
    },
    [postToWeb, sendNativeInfo]
  );

  // Support Android hardware Back button inside WebView history
  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (canGoBack && webViewRef.current) {
          webViewRef.current.goBack();
          return true;
        }
        return false;
      }
    );

    return () => subscription.remove();
  }, [canGoBack]);

  const handleRetry = () => {
    setLoadError(null);
    setUseOfflineFallback(false);
    setIsLoading(true);
    setReloadNonce((n) => n + 1);
  };

  if (Platform.OS === 'web') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.fallbackCard}>
          <Text style={styles.fallbackTitle}>{APP_CONFIG.displayName}</Text>
          <Text style={styles.fallbackBody}>
            Run the web app directly with{' '}
            <Text style={styles.mono}>npm run dev:web</Text> or open this
            project on iOS/Android via Expo Go.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
      <StatusBar style="light" />

      {loadError && !useOfflineFallback ? (
        <View style={styles.fallbackWrapper}>
          <View style={styles.fallbackCard}>
            <Text style={styles.fallbackTitle}>Couldn&apos;t load web app</Text>
            <Text style={styles.fallbackBody}>{loadError}</Text>
            <Text style={styles.urlLabel}>Target URL</Text>
            <Text style={styles.mono}>{targetUrl}</Text>
            <Text style={styles.hint}>
              For local development, run <Text style={styles.mono}>npm run dev</Text>{' '}
              from the repo root and keep your phone on the same Wi-Fi network.
            </Text>

            <Pressable style={styles.primaryButton} onPress={handleRetry}>
              <Text style={styles.primaryButtonText}>Retry Connection</Text>
            </Pressable>

            <Pressable
              style={styles.secondaryButton}
              onPress={() => {
                setLoadError(null);
                setUseOfflineFallback(true);
              }}
            >
              <Text style={styles.secondaryButtonText}>
                Open Offline Hello World
              </Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={styles.webviewContainer}>
          <WebView<{}>
            key={`${useOfflineFallback ? 'offline' : targetUrl}-${reloadNonce}`}
            ref={webViewRef}
            source={
              useOfflineFallback
                ? { html: OFFLINE_HELLO_WORLD_HTML }
                : { uri: targetUrl }
            }
            style={styles.webview}
            originWhitelist={['*']}
            javaScriptEnabled
            domStorageEnabled
            allowsBackForwardNavigationGestures
            pullToRefreshEnabled
            sharedCookiesEnabled
            onMessage={handleMessage}
            onNavigationStateChange={(navState: WebViewNavigation) => {
              setCanGoBack(navState.canGoBack);
            }}
            onLoadStart={() => setIsLoading(true)}
            onLoadEnd={() => {
              setIsLoading(false);
              sendNativeInfo();
            }}
            onError={(syntheticEvent) => {
              setIsLoading(false);
              setLoadError(
                syntheticEvent.nativeEvent.description ||
                  'Unable to reach the web app URL.'
              );
            }}
            onHttpError={(syntheticEvent) => {
              if (syntheticEvent.nativeEvent.statusCode >= 500) {
                setIsLoading(false);
                setLoadError(
                  `Server returned HTTP ${syntheticEvent.nativeEvent.statusCode}.`
                );
              }
            }}
          />

          {isLoading && (
            <View style={styles.loadingOverlay} pointerEvents="none">
              <ActivityIndicator size="large" color="#38bdf8" />
              <Text style={styles.loadingText}>Loading {APP_CONFIG.displayName}...</Text>
            </View>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <MobileWebViewShell />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  webviewContainer: {
    flex: 1,
  },
  webview: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#0f172a',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    color: '#cbd5e1',
    fontSize: 14,
  },
  fallbackWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  fallbackCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#1e293b',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.25)',
  },
  fallbackTitle: {
    color: '#f8fafc',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  fallbackBody: {
    color: '#cbd5e1',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  urlLabel: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  mono: {
    color: '#38bdf8',
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
    fontSize: 13,
    marginBottom: 14,
  },
  hint: {
    color: '#94a3b8',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 20,
  },
  primaryButton: {
    backgroundColor: '#38bdf8',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  primaryButtonText: {
    color: '#0f172a',
    fontWeight: '700',
    fontSize: 15,
  },
  secondaryButton: {
    backgroundColor: 'rgba(148, 163, 184, 0.14)',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#e2e8f0',
    fontWeight: '600',
    fontSize: 14,
  },
});
