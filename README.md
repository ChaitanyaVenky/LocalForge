# PrismKit — 100% Local, Spatial Offline Utility Studio

**One unified codebase** for **Web (GitHub Pages / PWA)**, **Windows Desktop (Electron)**, and **Android (Capacitor)**.

- **83 Local Tools across 12 Studios:** Images, PDF, Data, Developer, Text, Design, Files, Utilities, Business, Social, Security, and Media.
- **Zero Uploads & Zero API Keys:** Every operation runs strictly in your device's local memory — no backend servers, no AI API keys, no tracking, no accounts.
- **Spatial Liquid Glass UI:** Frameless floating pill navigation, Raycast-style Spotlight Command & File Hub, Asymmetric Bento showcase, self-hosted `Bricolage Grotesque`, `Instrument Serif`, `Plus Jakarta Sans`, and `Fira Code` fonts, plus Void Silk Dark & Porcelain Light themes.

## Live Web App
https://chaitanyavenky.github.io/LocalForge/

## Quick Start (Web / Local Dev)
```bash
npm install
npm run dev
```

## Build Production Bundle (Web / PWA)
```bash
npm run build
```

## Build Windows Desktop App (.exe)
```bash
npm run electron:build
```
`electron/main.cjs` enforces a hard network firewall blocking all external outbound requests.

## Build Android App (.apk via Capacitor)
```bash
npm run cap:sync
cd android && ./gradlew assembleDebug
```
