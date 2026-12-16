# Koala Karma

A simple iPhone app that rewards everyday kindness. Log an act of kindness, health or charity and your koala gets happier and the glow behind it brightens. Built with Expo (React Native + TypeScript), so it can be developed and built from Windows without a Mac.

The original SwiftUI version is saved on the `swift-version` branch.

## What's in here

| Path | What it does |
| --- | --- |
| `App.tsx` | Loads saved data, works out today's goal and streaks, switches screens |
| `src/actions.ts` | The 3 categories and all 36 actions with point values |
| `src/engine.ts` | Goal ramp (3 up to 10) and streak rules |
| `src/notifications.ts` | 5 PM goal nudge and 11 AM kindness idea (local notifications) |
| `src/storage.ts` | Saves everything on the phone |
| `src/components/Koala.tsx` | The koala and the glow that brightens with progress |
| `src/screens/` | Home, Log karma, History and Settings screens |

## Rules (from the spec)

- **Daily goal:** starts at 3 and goes up by 1 only after a day the goal was hit, up to 10. A missed day keeps the same goal.
- **Streak:** breaks only on a day with zero points. Each day ends at 11:59 PM local time.
- **Weekly goal:** 25 karma points in the first calendar week (Sunday to Saturday), 35 every week after.
- **Badges:** for streaks of 7 days, 1 month, 2 months, 3 months, then every month after. Month badges add 10 bonus karma and a bigger celebration.
- **Weekly and monthly streaks:** placeholder rule (any points logged in that week or month) until the spec decides.
- **5 PM reminder:** only when you're still under today's goal.

## Run it on your iPhone from Windows

1. Install [Node.js](https://nodejs.org) (the LTS version).
2. In this folder, run `npm install`.
3. **Quick test:** install the **Expo Go** app on your iPhone, run `npx expo start`, and scan the QR code with your iPhone camera. Your phone and PC need to be on the same Wi-Fi.
4. **Real build:** with a paid Apple Developer account, use Expo's cloud build service (EAS):
   - `npx eas-cli@latest login`
   - `npx eas-cli@latest build:configure`
   - `npx eas-cli@latest build --platform ios --profile production --auto-submit`

   This builds on Expo's Mac servers and uploads to TestFlight, where you can install it on your iPhone. Expo commands change between versions, so check https://docs.expo.dev/build/setup/ before running these.

## Checks

- `npx tsc --noEmit` (typecheck)
- `npx expo lint` (lint)
- The iOS Simulator is Mac only. On Windows, test with Expo Go or an EAS build on your iPhone.

## Not built yet

- First-launch onboarding screens
- Home Screen widget
- Custom koala artwork (the current koala is a simple drawn placeholder)
- App icon and splash screen
- App Store listing and the $4.99 price (set in App Store Connect, no code needed)
