# RealWalk — UMD Campus Safety App

A mobile app (React Native / Expo) designed to help women feel safer walking on the University of Maryland campus, especially at night.

## Features

| Feature | Details |
|---|---|
| **Safe Route Planning** | Up to 4 pedestrian routes via Valhalla, ranked by safety score |
| **Safety Score** | Scored 0–100 based on average proximity to emergency blue lights along each route |
| **Emergency Blue Lights** | All 60 UMD blue light phones on the map (toggleable layer) |
| **Community Pins** | Long-press the map to report unsafe spots, broken lights, or safe zones; upvote reports |
| **SOS Sheet** | One-tap call to 911 or UMD Campus Police (301-405-3333) |
| **Share Location** | Sends your GPS coordinates via SMS to your saved emergency contact |
| **Location Search** | Nominatim geocoding with UMD campus bounds + local building database fallback |

## Getting Started

### Prerequisites
- Node.js 18+
- Expo CLI: `npm install -g expo`
- Expo Go app on your phone **or** a development build (recommended — see below)

### Install & Run

```bash
npm install --legacy-peer-deps
npx expo start
```

Scan the QR code with the **Expo Go** app (iOS/Android).

### Development Build (Recommended for Maps)

`react-native-maps` requires a development build for full functionality on Android. On iOS it works with Expo Go using Apple Maps.

```bash
# iOS simulator
npx expo run:ios

# Android emulator
npx expo run:android
```

### Google Maps API Key (Android only)

1. Get an API key from [Google Cloud Console](https://console.cloud.google.com/) with **Maps SDK for Android** enabled.
2. Replace `YOUR_GOOGLE_MAPS_API_KEY_HERE` in [app.json](app.json) under `expo.android.config.googleMaps.apiKey`.

iOS uses Apple Maps by default — no key required.

## Architecture

```
src/
├── types/         TypeScript interfaces (Route, BlueLight, CommunityPin, …)
├── data/
│   ├── blueLights.ts    60 UMD emergency blue light coordinates
│   └── buildings.ts     35 UMD buildings for local search fallback
├── services/
│   ├── routing.ts       Valhalla API client + polyline decoder
│   ├── geocoding.ts     Nominatim search + UMD building fallback
│   ├── safety.ts        Safety score calculator (Haversine sampling)
│   └── storage.ts       AsyncStorage for pins + emergency contact
├── hooks/
│   ├── useLocation.ts   expo-location with permission handling
│   └── usePins.ts       Community pin CRUD
├── components/
│   ├── SearchPanel.tsx        Route origin/destination search
│   ├── RouteCards.tsx         Horizontal scroll of route options
│   ├── PinModal.tsx           Add & view community reports
│   ├── EmergencySheet.tsx     911 / UMD Police / SMS share
│   ├── EmergencyContactModal  Contact management
│   └── LayerToggles.tsx       Blue light + pin layer controls
└── screens/
    └── MapScreen.tsx    Main screen — map + all overlaid UI
```

## Safety Score Algorithm

For each route:
1. Sample a point every 30 m along the polyline
2. Find the nearest blue light to each sample point (Haversine)
3. `score = clamp(0, 100, (300 - avgDistance) / (300 - 50) * 100)`
   - avg ≤ 50 m from a blue light → score 100
   - avg ≥ 300 m from a blue light → score 0

Routes are sorted safest-first and color-coded green / amber / red.

## Routing

Uses the public [Valhalla](https://valhalla1.openstreetmap.de) routing engine with the **pedestrian** costing profile, which follows footways, campus paths, crossings, and sidewalks. Up to 4 alternate routes are requested.

## Community Pins

Pins are stored locally in AsyncStorage. Categories:
- 🔴 **Unsafe Spot** — felt unsafe, harassment, poor visibility
- 🟠 **Broken Light** — non-functioning street or blue light
- 🟢 **Safe Location** — well-lit, cameras present, busy area

Long-press anywhere on the map to add a pin. Tap an existing pin to view details, upvote, or remove it.
