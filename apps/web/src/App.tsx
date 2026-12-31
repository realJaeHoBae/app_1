import { useEffect, useState } from 'react';
import {
  APP_CONFIG,
  parseNativeToWebMessage,
  serializeBridgeMessage,
  type NativeToWebMessage,
  type WebToNativeMessage,
} from '@app1/shared';

declare global {
  interface Window {
    ReactNativeWebView?: {
      postMessage: (message: string) => void;
    };
  }
}

function sendToNative(message: WebToNativeMessage): boolean {
  if (!window.ReactNativeWebView) {
    return false;
  }
  window.ReactNativeWebView.postMessage(serializeBridgeMessage(message));
  return true;
}

export function App() {
  const [count, setCount] = useState(0);
  const [nativeInfo, setNativeInfo] = useState<{
    platform: string;
    appVersion: string;
    lastSync: string;
  } | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');

  const isInWebView = Boolean(
    typeof window !== 'undefined' && window.ReactNativeWebView
  );

  useEffect(() => {
    const handleNativeEvent = (event: Event) => {
      const customEvent = event as CustomEvent<NativeToWebMessage>;
      const parsed = parseNativeToWebMessage(customEvent.detail);
      if (!parsed) return;

      if (parsed.type === 'NATIVE_INFO') {
        setNativeInfo({
          platform: parsed.payload.platform,
          appVersion: parsed.payload.appVersion,
          lastSync: new Date(parsed.payload.respondedAt).toLocaleTimeString(),
        });
        setStatusMessage(
          `Connected to ${parsed.payload.platform.toUpperCase()} native shell v${parsed.payload.appVersion}`
        );
      } else if (parsed.type === 'HAPTIC_ACK') {
        setStatusMessage(
          `Native haptic (${parsed.payload.style}) fired at ${new Date(
            parsed.payload.respondedAt
          ).toLocaleTimeString()}`
        );
      }
    };

    window.addEventListener('native-bridge-message', handleNativeEvent);

    if (isInWebView) {
      sendToNative({ type: 'WEB_READY' });
      sendToNative({
        type: 'PING_NATIVE',
        payload: { sentAt: new Date().toISOString() },
      });
    }

    return () => {
      window.removeEventListener('native-bridge-message', handleNativeEvent);
    };
  }, [isInWebView]);

  const handleTap = () => {
    setCount((prev) => prev + 1);
    const sent = sendToNative({
      type: 'TRIGGER_HAPTIC',
      payload: { style: 'medium' },
    });
    if (!sent) {
      setStatusMessage('Running in a standard browser (native haptics activate inside the iOS/Android app).');
    }
  };

  return (
    <main className="page">
      <section className="card">
        <div className="badge">
          <span className={`dot ${isInWebView ? 'dot-live' : 'dot-web'}`} />
          {nativeInfo
            ? `Native WebView · ${nativeInfo.platform.toUpperCase()} v${nativeInfo.appVersion}`
            : isInWebView
              ? 'Native WebView · Connecting...'
              : 'Web Browser Preview'}
        </div>

        <h1 className="title">Hello, World!</h1>
        <p className="subtitle">
          Welcome to <strong>{APP_CONFIG.displayName}</strong>. This web app runs
          inside your native iOS and Android WebView shell from a single monorepo.
        </p>

        <div className="actions">
          <button type="button" className="primary-btn" onClick={handleTap}>
            Tap me ({count})
          </button>
        </div>

        {statusMessage && <p className="status">{statusMessage}</p>}
      </section>
    </main>
  );
}
