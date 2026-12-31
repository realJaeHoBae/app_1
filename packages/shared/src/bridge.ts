export const APP_CONFIG = {
  displayName: 'App 1',
  slug: 'app-1',
  scheme: 'app1',
  defaultWebPort: 5173,
} as const;

export type HapticStyle = 'light' | 'medium' | 'heavy' | 'success';

export type WebToNativeMessage =
  | { type: 'WEB_READY' }
  | { type: 'PING_NATIVE'; payload?: { sentAt: string } }
  | { type: 'TRIGGER_HAPTIC'; payload: { style: HapticStyle } };

export type NativeToWebMessage =
  | {
      type: 'NATIVE_INFO';
      payload: {
        platform: 'ios' | 'android' | 'web';
        appVersion: string;
        respondedAt: string;
      };
    }
  | {
      type: 'HAPTIC_ACK';
      payload: {
        style: HapticStyle;
        respondedAt: string;
      };
    };

export function serializeBridgeMessage(
  message: WebToNativeMessage | NativeToWebMessage
): string {
  return JSON.stringify(message);
}

export function parseWebToNativeMessage(
  raw: string
): WebToNativeMessage | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'type' in parsed &&
      typeof (parsed as { type: unknown }).type === 'string'
    ) {
      const type = (parsed as { type: string }).type;
      if (
        type === 'WEB_READY' ||
        type === 'PING_NATIVE' ||
        type === 'TRIGGER_HAPTIC'
      ) {
        return parsed as WebToNativeMessage;
      }
    }
  } catch {
    // Ignore malformed messages from third-party scripts
  }
  return null;
}

export function parseNativeToWebMessage(
  raw: unknown
): NativeToWebMessage | null {
  try {
    const parsed: unknown = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'type' in parsed &&
      typeof (parsed as { type: unknown }).type === 'string'
    ) {
      const type = (parsed as { type: string }).type;
      if (type === 'NATIVE_INFO' || type === 'HAPTIC_ACK') {
        return parsed as NativeToWebMessage;
      }
    }
  } catch {
    // Ignore unrelated window messages
  }
  return null;
}
