# PK Sales — Mobile App

Native **iOS + Android** customer app for the PK Sales platform. Built with **Expo (React Native)** and consumes the same Laravel API as the web PWA.

## Related repository

| Repo | Path | Role |
|------|------|------|
| Backend + PWA | `C:\wamp64\www\pk-sales` | Laravel API, Filament admin, customer PWA |
| **This repo** | `C:\wamp64\www\pk-sales-mobile-app` | Expo mobile app |

## Prerequisites

- Node.js 20+
- npm
- [Expo Go](https://expo.dev/go) on a physical device, or Android Studio / Xcode emulator
- **pk-sales** backend running locally (WAMP or `php artisan serve`)

This project uses **Expo SDK 54**, which matches the **Expo Go** version on the App Store / Play Store. (SDK 57+ requires a newer Expo Go that may not be published yet — use SDK 54 for phone testing with Expo Go.)

### Windows PowerShell note

If `npm install` fails with *"running scripts is disabled on this system"*, PowerShell is blocking `npm.ps1`. Use any of these:

```powershell
# Option A — call the .cmd shim directly (quickest)
npm.cmd install
npx.cmd expo start

# Option B — allow local scripts for your user (one-time)
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned

# Option C — use Command Prompt (cmd.exe) instead of PowerShell
```

### npm peer dependency note

This project includes `.npmrc` with `legacy-peer-deps=true` because Expo Router’s web dependencies expect a slightly different React patch than Expo SDK pins. This is safe for iOS/Android builds and is a common Expo setup.

## Quick start

1. **Start the backend** (in `pk-sales`):

   ```bash
   php artisan serve --host=0.0.0.0
   php artisan db:seed
   ```

2. **Configure the API URL** (in this repo):

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and set `EXPO_PUBLIC_API_URL` for your target:

   | Target | `EXPO_PUBLIC_API_URL` |
   |--------|------------------------|
   | iOS Simulator | `http://127.0.0.1:8000/api/v1` |
   | Android Emulator | `http://10.0.2.2:8000/api/v1` |
   | Physical device | `http://YOUR_LAN_IP/pk-sales/public/api/v1` (WAMP) or `http://YOUR_LAN_IP:8000/api/v1` (`artisan serve`) |

   **Important:** On a real iPhone, `127.0.0.1` and `localhost` point at the phone, not your PC. Requests will stay **pending** forever. Use your PC’s Wi‑Fi IPv4 address from `ipconfig`.

3. **Install and run**:

   ```bash
   npm.cmd install
   npx.cmd expo start
   ```

   Press `a` for Android emulator, `i` for iOS simulator, or scan the QR code with Expo Go.

## Features (v1)

- Browse verified sales with filters (brands, category, city, branch, search, sort)
- Near Me — geolocation-based nearby deals (15 km)
- Brands directory with follow/unfollow
- Sale detail with share
- Account — register, login, favorites
- **Push notifications:** not included in v1 (Web Push only on PWA; FCM/APNs planned later)

## Project structure

```
app/                 # Expo Router screens
src/api/             # API client (ported from pk-sales PWA)
src/auth/            # AuthContext (SecureStore)
src/components/      # UI components
src/hooks/           # TanStack Query hooks
```

## API authentication

Uses Laravel Sanctum Bearer tokens stored in `expo-secure-store`. Login/register send `device_name: expo-ios` or `expo-android`.

## Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start Expo dev server |
| `npm run android` | Open on Android |
| `npm run ios` | Open on iOS (macOS only for native build) |

## Keeping API client in sync

The TypeScript API layer in `src/api/` was copied from the pk-sales PWA (`resources/js/app/api/`). When you change Laravel API endpoints or response shapes, update both the PWA and this repo manually.

## Troubleshooting: requests stuck on “pending”

| Symptom | Cause | Fix |
|---------|--------|-----|
| Pending in app, works in Postman on PC | Phone uses `127.0.0.1` / `localhost` | Set `EXPO_PUBLIC_API_URL` to `http://YOUR_PC_IP/...` in `.env` |
| Still pending after URL change | Expo cache | `npx.cmd expo start --clear` |
| Pending with WAMP URL | Phone can’t reach PC | Same Wi‑Fi; allow Apache through Windows Firewall |
| Pending with `artisan serve` | Binds to localhost only | `php artisan serve --host=0.0.0.0 --port=8000` |

**Verify from the phone:** open Safari on iPhone and visit the same base URL + `/sales` (e.g. `http://192.168.1.10/pk-sales/public/api/v1/sales`). You should see JSON. If Safari fails, the app will too.

After changing `.env`, always restart Expo with `--clear`.
