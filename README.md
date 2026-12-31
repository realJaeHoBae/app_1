# App 1 — Cross-Platform WebView Monorepo (iOS + Android)

A starter monorepo that wraps a modern web app (`apps/web`) inside a native iOS & Android WebView shell (`apps/mobile`) powered by **Expo + React Native WebView**, with shared TypeScript bridge contracts (`packages/shared`) and automated **GitHub Actions** CI/CD pipelines.

## Repository Structure

```text
app_1/
├── apps/
│   ├── web/                  # Vite + React + TypeScript web app ("Hello, World!")
│   └── mobile/               # Expo iOS & Android native WebView wrapper (EAS-ready)
├── packages/
│   └── shared/               # Typed Web <-> Native bridge messages & shared config
├── .github/workflows/
│   ├── ci.yml                # Runs typecheck, web build, and Expo config check on push/PR
│   ├── deploy-web.yml        # Auto-deploys apps/web to GitHub Pages on push to main
│   └── eas-build.yml         # Manual iOS/Android cloud builds & store submission via Expo EAS
└── docs/
    └── PUBLISHING_GUIDE.md   # Step-by-step beginner guide to GitHub, TestFlight, App Store & Google Play
```

## Quick Start (Local Development)

### 1. Install dependencies

```bash
npm install
```

### 2. Run both Web + Mobile together

```bash
npm run dev
```

This starts:
- **Web app** at `http://localhost:5173` (bound to your LAN IP so your phone can load it)
- **Expo dev server** with a QR code in your terminal

### 3. Preview on your phone right now
1. Install the free **Expo Go** app on your iPhone (App Store) or Android phone (Google Play).
2. Make sure your phone and computer are on the **same Wi-Fi network**.
3. Scan the QR code printed in your terminal (iPhone Camera app, or Expo Go app on Android).
4. You should see **"Hello, World!"** inside the native WebView — tap **"Tap me"** to trigger real native haptic feedback through the `@app1/shared` bridge!

> Tip: If your phone can't reach your computer's Wi-Fi IP (e.g., corporate/guest Wi-Fi), the mobile app automatically displays an **"Open Offline Hello World"** fallback button, or you can point `apps/mobile/.env` at your deployed GitHub Pages URL.

## Useful Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts both `apps/web` and `apps/mobile` side-by-side |
| `npm run dev:web` | Starts only the web app on port `5173` |
| `npm run dev:mobile` | Starts only the Expo mobile dev server |
| `npm run mobile:ios` | Opens the mobile app in the macOS iOS Simulator (requires Xcode) |
| `npm run mobile:android` | Opens the mobile app in an Android Emulator (requires Android Studio) |
| `npm run typecheck` | Typechecks `packages/shared`, `apps/web`, and `apps/mobile` |
| `npm run build:web` | Builds `apps/web` for production into `apps/web/dist` |
| `npm run eas:build:preview` | Builds installable test apps (Android APK / iOS internal) in the cloud via EAS |
| `npm run eas:build:prod` | Builds App Store (`.ipa`) & Google Play (`.aab`) binaries in the cloud via EAS |
| `npm run eas:submit:prod` | Submits your latest production builds to App Store Connect & Google Play |

## Publishing to iOS App Store & Google Play

Never published a mobile app before? Follow the complete walkthrough in **[docs/PUBLISHING_GUIDE.md](./docs/PUBLISHING_GUIDE.md)**.
