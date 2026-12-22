# PrismKit — Everything Local. Zero Cloud.

**One unified codebase** for **Web (Vercel / PWA)**, **Windows Desktop (Electron `.exe`)**, and **Android (Capacitor `.apk`)** — featuring **83 privacy-first, 100% offline local tools** across **12 studios**.

- **Live Web App (Vercel):** https://prismkit-one.vercel.app
- **Latest Release & Downloads (`v2.2.0`):** https://github.com/ChaitanyaVenky/LocalForge/releases/tag/v2.2.0
  - **Windows Desktop Installer (`.exe`):** [Download PrismKit-Setup-2.2.0.exe](https://github.com/ChaitanyaVenky/LocalForge/releases/download/v2.2.0/PrismKit-Setup-2.2.0.exe)
  - **Android App (`.apk`):** [Download PrismKit-v2.2.0-Android.apk](https://github.com/ChaitanyaVenky/LocalForge/releases/download/v2.2.0/PrismKit-v2.2.0-Android.apk)

---

## Why PrismKit?
- **Zero Uploads & Zero Cloud:** Every PDF, Image, Audio, Video, Data, Archive, and AES-256 Crypto operation runs strictly in your device's local RAM.
- **Zero API Keys & 100% Free:** No OpenAI/Gemini/cloud API keys, no backend servers, no tracking, no sign-ups.
- **Hard Offline Firewall (Windows Desktop):** `electron/main.cjs` blocks all external outbound network requests at the Electron session layer.
- **2026 Spatial Liquid Glass UI:** Frameless floating pill navigation, Raycast-style Spotlight Command & File Hub (`Ctrl+K` + drag-anywhere file router), Asymmetric Bento showcase, self-hosted `Bricolage Grotesque`, `Instrument Serif`, `Plus Jakarta Sans`, and `Fira Code` fonts, plus **Void Silk Dark** & **Porcelain Light** themes.

---

## All 12 Studios (83 Offline Tools)

| Studio | Tools | Highlights |
| :--- | :---: | :--- |
| **Images** | 15 | Compress, Convert (PNG/JPG/WebP), Resize, Crop & Circle Avatar, Rotate/Flip, Filters, Solid Background Remover, Watermark, Strip EXIF, Palette Extractor, Favicon Maker, Base64, Screenshot Frame Studio |
| **PDF** | 12 | Merge, Split/Extract, Images to PDF, PDF to Images, PDF to Text, Rotate/Reverse, Watermark, Page Numbers, Compress, Metadata Editor/Stripper, Text to PDF, **Sign PDF (Draw Signature)** |
| **Developer** | 14 | JSON Studio, Regex Tester, Diff Checker, JWT Decoder, Base64, URL Parser/UTM Cleaner, YAML ⇄ JSON, SQL Formatter, Hex/Binary/HTML/Morse, UUID v4/v7 & NanoID, Unix Timestamp, Cron Helper, CIDR & `chmod`, Sandboxed HTML/CSS/JS |
| **Text** | 7 | Markdown Studio (XSS-sanitized), Word & Text Analyzer, Case & Slug Converter, Line Sorter/Deduper, Extract Emails/URLs/Numbers, Fancy Unicode Text, Lorem Ipsum |
| **Utilities** | 7 | QR Code Generator, Camera/Image QR Scanner, Universal Unit Converter, Scientific & Aspect Calculator, **Vector Barcode Generator (SVG)**, **Pomodoro Focus Timer**, **Date Diff & Age Calculator** |
| **Security** | 6 | **AES-256-GCM File Vault**, **AES-256-GCM Text Encryptor**, **PII & Secret Log Redactor**, **2FA / TOTP Code Generator**, SHA-1/256/384/512 Hasher, CSPRNG Password Lab |
| **Data** | 5 | CSV Studio & Analyzer, CSV ⇄ JSON, Delimiter Switcher (CSV/TSV/Pipe), Statistics & Percentiles, CSV/JSON to SQL `INSERT` |
| **Design** | 5 | Color Picker & WCAG Contrast, Palette & Scale Generator, CSS Gradient & Glassmorphism, `clamp()` & `px ⇄ rem`, SVG Viewer/Minifier/PNG |
| **Media** | 4 | Web Audio Trimmer & Pitch/Speed WAV Export, Video Frame Extractor, **Screen & Voice Recorder (WebM)**, **SRT / WebVTT Subtitle Shifter** |
| **Files** | 3 | ZIP Creator & Extractor, File Inspector & Hex Viewer (Magic Bytes + SHA-256), Duplicate File Finder |
| **Social** | 3 | Meme & Caption Maker, UTM Link Builder/Cleaner, **1200×630 Open Graph & Social Card Maker** |
| **Business** | 2 | Local PDF Invoice Builder, Margin / GST / Loan EMI Calculator |

---

## Development & Build Commands

### Web / Local Dev
```bash
npm install
npm run dev
```

### Deploy Web to Vercel
```bash
vercel --prod
```

### Build Windows Desktop App (`.exe`)
```bash
npm run electron:build
```
Outputs `dist-electron/PrismKit-Setup-<version>.exe` with embedded `build/icon.ico` and a hard offline firewall (`electron/main.cjs`).

### Build Android App (`.apk`)
Requires JDK 21 + Android SDK:
```bash
npm run cap:sync
cd android && ./gradlew assembleDebug
```
Outputs `android/app/build/outputs/apk/debug/app-debug.apk`.
