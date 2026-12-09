# LocalForge — 100% Local, Privacy-First Utility Suite

**One unified codebase** for **Web (GitHub Pages / PWA)**, **Windows Desktop (Electron)**, and **Android (Capacitor)**.

- **Zero Uploads:** Every PDF, Image, Audio, Video, Data, Archive, and AES-256 Crypto operation runs strictly on your local device.
- **Zero API Keys & 100% Free:** No backend servers, no paid APIs, no tracking, no accounts.
- **Obsidian Glass & Bento Studio UI:** Built with self-hosted `Space Grotesk`, `DM Sans`, and `JetBrains Mono` fonts, responsive desktop rail, `Ctrl+K` Command Palette, Smart Universal Dropzone, and Android bottom navigation dock.

## Quick Start (Web / Local Dev)
```bash
npm install
npm run dev
```

## Build Production Bundle (Web / GitHub Pages)
```bash
npm run build
```
Push to GitHub (`main` branch) and enable **Settings → Pages → Source: GitHub Actions** — `.github/workflows/deploy.yml` automatically deploys for free.

## Run as Windows Desktop App (Electron)
```bash
npm install --save-dev electron electron-builder
npm run build
npm run electron:dev
```
`electron/main.cjs` enforces a hard network firewall blocking all external outbound requests.

## Build as Android App (.apk via Capacitor)
Requires Android Studio + JDK 17:
```bash
npm install @capacitor/android
npx cap add android
npm run cap:android
```
