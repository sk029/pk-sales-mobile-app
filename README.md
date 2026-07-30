# PK Sales — Mobile App

Native **iOS + Android** customer app for the PK Sales platform. Built with **Expo (React Native)** and consumes the same Laravel API as the web PWA.

> **Documentation:** Keep this `README.md` updated whenever you make major changes (SDK upgrades, env vars, new features, deployment steps, troubleshooting). The backend repo’s [`AI_CONTEXT.md`](../pk-sales/AI_CONTEXT.md) §7c points here but does not replace this file.

## Related repository

| Repo | Path | Role |
|------|------|------|
| Backend + PWA | `C:\wamp64\www\pk-sales` | Laravel API, Filament admin, customer PWA |
| **This repo** | `C:\wamp64\www\pk-sales-mobile-app` | Expo mobile app |

## Tech stack

| Layer | Choice |
|-------|--------|
| Framework | **Expo SDK 54** + **Expo Router** |
| UI | React Native `StyleSheet` + light/dark themes (BrandSale lime `#c9ff2e`, matched to PWA) |
| Server state | TanStack Query v5 |
| Auth storage | `expo-secure-store` (Sanctum Bearer tokens) |
| Location | `expo-location` (Near Me tab) |
| API | Same `/api/v1` as PWA — see `src/api/` |

**Why SDK 54?** Newer SDKs (e.g. 57) may require an Expo Go version not yet on the App Store. This project targets **Expo Go on physical devices** for development. Do not upgrade SDK without checking [Expo Go compatibility](https://docs.expo.dev/workflow/expo-go/) and updating this section.

## Prerequisites

- Node.js 20+
- npm
- [Expo Go](https://expo.dev/go) on a physical device, or Android Studio / Xcode emulator
- **pk-sales** backend running locally (WAMP or `php artisan serve`)

### Windows PowerShell note

If `npm install` fails with *"running scripts is disabled on this system"*, PowerShell is blocking `npm.ps1`:

```powershell
npm.cmd install
npx.cmd expo start --clear
```

Or use **cmd.exe**, or run once: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`

### npm peer dependency note

`.npmrc` sets `legacy-peer-deps=true` (Expo Router web deps vs pinned React). Required for `npm install` without `ERESOLVE` errors.

## Quick start

1. **Start the backend** (in `pk-sales`):

   ```bash
   php artisan serve --host=0.0.0.0
   php artisan db:seed
   ```

   For WAMP, ensure Apache is running; API base is typically `http://localhost/pk-sales/public/api/v1` on the PC.

2. **Configure the API URL** (in this repo):

   ```bash
   copy .env.example .env
   ```

   Edit `.env` — set `EXPO_PUBLIC_API_URL` for your target:

   | Target | `EXPO_PUBLIC_API_URL` |
   |--------|------------------------|
   | iOS Simulator | `http://127.0.0.1:8000/api/v1` |
   | Android Emulator | `http://10.0.2.2:8000/api/v1` |
   | Physical device (WAMP) | `http://YOUR_LAN_IP/pk-sales/public/api/v1` |
   | Physical device (`artisan serve`) | `http://YOUR_LAN_IP:8000/api/v1` |

   Find your PC IP: `ipconfig` → Wi‑Fi **IPv4 Address**.

   **Critical:** On a real phone, `127.0.0.1` / `localhost` point at the **phone**, not your PC. API calls will hang **pending**.

3. **Install and run**:

   ```powershell
   npm.cmd install
   npx.cmd expo start --clear
   ```

   Scan the QR code with Expo Go, or press `a` / `i` for emulators.

## Features (v1)

- Browse verified sales with filters (searchable brands/cities, category API, sort incl. **Most popular**, following, near me)
- **Deal of the Day** hero on Home (default feed)
- Light/dark appearance (`brandsale_theme`); **hot pink** accent `#ff4d8d` (matches PWA `--bs-lime`)
- **Discount heat tiers** — logo-first sale cards with % hero tile (no promo images; matches PWA)
- **Near Me** — geolocation + List/Map toggle (branch pins via `/branches/nearby`) + filters (radius 5–50 km)
- **Brands** — directory with filter sheet (search, category, city, following)
- **Brand sales** — per-brand deals with filters
- **Cards** — bank card discounts feed (`/card-offers`), offer detail, My Cards management
- **Save deals** — bookmark on cards and detail (`POST/DELETE /saved-sales/{id}`), same as PWA
- **Follow brands** — heart on brand tiles / Follow pill on sale & brand detail (`/favorites/{brand}`)
- **Saved** (via Account) — Saved deals / Brands / Alerts (matches PWA Saved & Alerts)
- Sale detail — hero + countdown + sticky **reminder bell** (saves deal) + **Shop this sale**
- Account — register, login; links to Saved hub and My Cards
- Bottom nav — Home · Near Me · Brands · **Cards** · Me (PWA SVG icons)
- **Push notifications:** reminder saves the deal server-side; native FCM/APNs planned later

## Project structure

```
app/                 # Expo Router screens (tabs + stack)
src/api/             # API client (ported from pk-sales PWA)
src/auth/            # AuthContext (SecureStore)
src/components/      # UI components
src/hooks/           # TanStack Query hooks
assets/              # App icon, splash
```

## API authentication

Laravel Sanctum Bearer tokens in `expo-secure-store`. Login/register send `device_name: expo-ios` or `expo-android`.

When Laravel API endpoints or response shapes change in `pk-sales`, update `src/api/types.ts` and `src/api/endpoints.ts` here manually (same as PWA `resources/js/app/api/`).

## Scripts

| Command | Description |
|---------|-------------|
| `npm start` / `npx expo start` | Dev server |
| `npx expo start --clear` | Dev server (reset cache after `.env` changes) |
| `npm run android` | Open on Android |
| `npm run ios` | Open on iOS (macOS + Xcode for native build) |

## Git — what to commit

| Commit | Do not commit |
|--------|----------------|
| `app/`, `src/`, `assets/` | `node_modules/` |
| `package.json`, `package-lock.json` | `.env` (secrets / local API URL) |
| `.env.example`, `.npmrc`, `README.md` | `.expo/`, `dist/`, `web-build/` |
| `app.json`, `babel.config.js`, `tsconfig.json` | `/android/`, `/ios/` (if generated by prebuild) |
| | Signing keys (`*.jks`, `*.p8`, `credentials.json`) |

See `.gitignore` for the full list.

## Troubleshooting

### Expo Go: “Project is incompatible with this version of Expo Go”

The project SDK must match your Expo Go app. This repo uses **SDK 54**. Update Expo Go from the App Store, or downgrade/upgrade the project SDK with `npx expo install expo@~XX.0.0 --fix` and document the change here.

### API requests stuck on “pending”

| Symptom | Fix |
|---------|-----|
| Works in **PC browser**, pending on **phone app** | PC browser is on the same machine — test on **phone Safari** with the exact API URL |
| Phone Safari also hangs | **Windows Firewall** may block WAMP (port 80). Admin PowerShell: `netsh advfirewall firewall add rule name="WAMP Apache HTTP" dir=in action=allow protocol=TCP localport=80 profile=private` |
| Prefer not to open port 80 | In `pk-sales`: `php artisan serve --host=0.0.0.0`, set `EXPO_PUBLIC_API_URL=http://LAN_IP:8000/api/v1`, allow port 8000 in firewall |
| Works in Postman on PC, pending on phone | Use PC **LAN IP** in `.env`, not `127.0.0.1` |
| After `.env` change | `npx.cmd expo start --clear` |
| `EXPO_PUBLIC_API_URL` uses port **8081** | Wrong host — 8081 is Expo Metro. Use WAMP: `http://LAN_IP/pk-sales/public/api/v1` or `artisan serve`: `http://LAN_IP:8000/api/v1` |
| iOS Expo Go | Settings → Expo Go → enable **Local Network** |
| Phone can’t reach PC | Same Wi‑Fi; allow Apache (80) or artisan (8000) in Windows Firewall |

**Phone test:** On the phone (not PC), Safari → `http://YOUR_IP/pk-sales/public/api/v1/sales` — must return JSON before the app will work.

### `npm install` ERESOLVE peer dependency errors

Ensure `.npmrc` exists with `legacy-peer-deps=true`, then `npm.cmd install`.

## Changelog (setup notes)

| Date | Change |
|------|--------|
| 2026-07 | Initial Expo app; separate repo; PWA feature parity v1 |
| 2026-07 | Downgraded **SDK 57 → 54** for App Store Expo Go on physical iPhones |
| 2026-07 | Added `.npmrc`, expanded `.gitignore`, API timeout + dev URL warnings |
| 2026-07 | Navigation: back title “Back” (iOS); dynamic header titles on sale/brand screens |
| 2026-07 | PWA parity: sale likes, card layout (👍 like / ♥ follow), filters on Near Me + Brands + brand sales, sale detail CTA/share updates |
| 2026-07 | UI parity with BrandSale PWA: dark/lime theme, SaleCard (share + bookmark save, countdown, location), Follow pill/heart, filter icon + lime chips, sale detail hero + sticky Shop CTA |
| 2026-07 | Reminder bell on sale detail; Saved tab (deals/brands/alerts); PWA bottom-nav SVG icons (5 tabs) |
| 2026-07 | Near Me List/Map toggle with `react-native-maps` + `/branches/nearby` (PWA parity) |
| 2026-07 | PWA parity: light/dark Appearance (AsyncStorage), discount heat tiers on SaleCard, searchable brand/city filter sheet |
| 2026-07 | BrandSale logo in screen headers (light/dark wordmark from PWA branding) |
| 2026-07 | PWA visual sync: hot pink accent (#ff4d8d), Inter/Space Grotesk fonts, floating tab bar, brand story rail, category chips, home search |
| 2026-07 | PWA parity pass: filter chip fix + clear-all, share icon/URL, compact SaleCard, sale likes + related carousel, tracked shop URL, system theme, brand logo URL resolution |
