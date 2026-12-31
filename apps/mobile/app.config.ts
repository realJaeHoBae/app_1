import type { ConfigContext, ExpoConfig } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => {
  const iosBundleId =
    process.env.IOS_BUNDLE_ID || config.ios?.bundleIdentifier || 'com.realjaehobae.app1';
  const androidPackage =
    process.env.ANDROID_PACKAGE || config.android?.package || 'com.realjaehobae.app1';

  return {
    ...config,
    name: config.name || 'App 1',
    slug: config.slug || 'app-1',
    ios: {
      ...config.ios,
      bundleIdentifier: iosBundleId,
    },
    android: {
      ...config.android,
      package: androidPackage,
    },
    extra: {
      ...config.extra,
      webAppUrl: process.env.EXPO_PUBLIC_WEB_URL || '',
    },
  };
};
