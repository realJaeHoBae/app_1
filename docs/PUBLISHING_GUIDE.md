# First-Time Publishing Guide: GitHub → iOS App Store & Google Play

This guide walks you through everything needed to go from your local `"Hello, World!"` monorepo to an app anyone can download on iOS and Android.

---

## How Everything Fits Together

1. **Web App (`apps/web`)** — Your UI (HTML/CSS/React). When you push to GitHub `main`, GitHub Actions automatically builds and hosts it at a free HTTPS URL via **GitHub Pages** (`https://<your-github-username>.github.io/app_1/`).
2. **Mobile Shell (`apps/mobile`)** — A real native iOS & Android app built with **Expo** that displays your web app inside a full-screen native WebView (plus native safe areas, haptics, back-button navigation, and offline handling).
3. **Expo EAS (Cloud Builds & Store Uploads)** — Builds signed iOS (`.ipa`) and Android (`.aab` / `.apk`) binaries in the cloud and uploads them to Apple App Store Connect and Google Play Console so you don't have to manage Xcode signing certificates or Android keystores manually.

---

## Step 1: Push Your Code to GitHub & Enable Free Web Hosting

1. Create a free account at [github.com](https://github.com) (if you don't have one).
2. Create a new repository (for example, `app_1`) — **Public** is required for free GitHub Pages hosting.
3. Push this local repo to GitHub (if not already pushed):
   ```bash
   cd /Users/jaehobae/workshop/app_1
   git remote add origin https://github.com/realJaeHoBae/app_1.git
   git push -u origin main
   ```
4. Turn on **GitHub Pages** in your repo on GitHub.com:
   - Go to **Settings → Pages**
   - Under **Build and deployment → Source**, choose **GitHub Actions**.
5. Go to the **Actions** tab and run (or wait for) **Deploy Web App to GitHub Pages**.
6. Once green, open `https://realjaehobae.github.io/app_1/` in your browser — you should see your live **"Hello, World!"** web app!

---

## Step 2: Set Your Unique App ID & Live Web URL

Before building for the app stores, every app needs a globally unique reverse-DNS identifier (like `com.yourname.app1`):

1. Edit `apps/mobile/app.json`:
   - Change `expo.name` (the display name under your app icon on phones)
   - Change `expo.ios.bundleIdentifier` (e.g., `com.yourname.app1`)
   - Change `expo.android.package` (e.g., `com.yourname.app1`)
2. Edit `apps/mobile/eas.json`:
   - Replace `YOUR_GITHUB_USERNAME` with your real GitHub username in both `build.preview.env.EXPO_PUBLIC_WEB_URL` and `build.production.env.EXPO_PUBLIC_WEB_URL` (or replace the URL with a custom domain / Vercel / Cloudflare Pages URL if you host `apps/web` elsewhere).
3. *(Optional)* Replace the placeholder icons in `apps/mobile/assets/` with your own 1024×1024 PNG artwork.
4. Commit and push your changes to `main`.

---

## Step 3: Set Up Expo EAS (Free Tier Available)

1. Create a free account at [expo.dev](https://expo.dev).
2. Link this repo to Expo from your terminal:
   ```bash
   cd /Users/jaehobae/workshop/app_1/apps/mobile
   npx eas-cli login
   npx eas-cli init
   ```
   `eas init` automatically writes your Expo `projectId` into `apps/mobile/app.json`. Commit and push that change!
3. *(Optional, for triggering builds from GitHub Actions)*:
   - In Expo's dashboard, go to **Account Settings → Access Tokens** and create a token.
   - In GitHub, go to **Settings → Secrets and variables → Actions → New repository secret**, name it `EXPO_TOKEN`, and paste the token.
   - You can now run **Actions → Build & Submit Mobile App (Expo EAS)** directly from GitHub!

---

## Step 4: Test an Installable Build on Your Own Phone

Before paying for store accounts or submitting publicly, verify an actual standalone build:

### Android (Free, no developer account needed for APK testing!)
```bash
cd /Users/jaehobae/workshop/app_1/apps/mobile
npx eas-cli build --profile preview --platform android
```
When the cloud build finishes (~5–10 min), Expo prints a link + QR code. Open it on an Android phone to download and install the `.apk` directly!

### iOS (Requires an Apple Developer Account)
```bash
cd /Users/jaehobae/workshop/app_1/apps/mobile
npx eas-cli build --profile preview --platform ios
```
Expo guides you through logging into your Apple account and registering your test iPhone, or you can distribute via **TestFlight** using the `production` profile below.

---

## Step 5: Publish to Google Play Store (Android)

**Prerequisite:** A Google Play Developer account (\$25 one-time fee at [play.google.com/console](https://play.google.com/console)).

1. Build the production Android App Bundle (`.aab`):
   ```bash
   npm run eas:build:prod
   # or Android only:
   cd apps/mobile && npx eas-cli build --profile production --platform android
   ```
2. In **Google Play Console**, click **Create app**, fill out the basic app details, store listing (screenshots, description, icon), privacy policy URL, and content rating.
3. **First upload (one-time manual step required by Google):** Download the `.aab` from Expo's build page and upload it to **Testing → Internal testing** (or **Closed testing**) in Google Play Console.
4. **All future releases (automated!):** Set up a Google Service Account key per [Expo's Play Submit docs](https://docs.expo.dev/submit/android/), and run:
   ```bash
   cd apps/mobile && npx eas-cli submit --platform android --latest
   ```
5. Note for new personal Google Play accounts: Google requires a 14-day closed test with 12 testers before opening public production rollout.

---

## Step 6: Publish to Apple App Store (iOS)

**Prerequisite:** An Apple Developer Program membership (\$99/year at [developer.apple.com](https://developer.apple.com/programs/)).

1. In [App Store Connect](https://appstoreconnect.apple.com), go to **Apps → + → New App**:
   - Choose **iOS**
   - Select the **Bundle ID** matching `apps/mobile/app.json` (Expo can also register it for you on first build)
2. Build & submit to TestFlight / App Store Connect:
   ```bash
   cd /Users/jaehobae/workshop/app_1/apps/mobile
   npx eas-cli build --profile production --platform ios
   npx eas-cli submit --platform ios --latest
   ```
   EAS prompts you to sign in with your Apple ID and automatically manages distribution certificates, provisioning profiles, and uploads to App Store Connect.
3. Within ~15 minutes, your build appears in **App Store Connect → TestFlight** — install it on your iPhone using Apple's TestFlight app!
4. Fill out your App Store listing (screenshots, description, privacy policy, support URL), attach the TestFlight build, and click **Add for Review**.

---

## Important Note About Apple App Review for WebView Apps

Apple's **App Store Review Guideline 4.2 (Minimum Functionality)** states that an app should feel like a real mobile app rather than a repackaged simple website. A bare `"Hello, World!"` page is great for **TestFlight** and **internal testing**, and when you're ready to submit publicly to the App Store:
- Build real interactive features and mobile-friendly navigation in `apps/web`
- Leverage native capabilities via our `@app1/shared` bridge (haptics are already wired up; you can easily add push notifications, native share sheets, biometrics, or native tab bars in `apps/mobile`)
- Keep our built-in offline screen and safe-area layout polished so the app behaves smoothly even without internet
