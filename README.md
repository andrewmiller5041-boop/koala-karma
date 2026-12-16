# Koala Karma

A simple iPhone app that rewards everyday kindness. Log an act of kindness, health or charity and your koala gets happier and the glow behind it brightens. Built with Expo (React Native + TypeScript), so it can be developed and built from Windows without a Mac.

The original SwiftUI version is saved on the `swift-version` branch.

## What's in here

| Path | What it does |
| --- | --- |
| `App.tsx` | Loads saved data, works out today's goal and streaks, switches screens |
| `src/actions.ts` | The 3 categories and all 36 actions with point values |
| `src/engine.ts` | Streak, weekly goal, badge and trial rules |
| `src/notifications.ts` | 5 PM goal nudge and 11 AM kindness idea (local notifications) |
| `src/storage.ts` | Saves everything on the phone |
| `src/components/Koala.tsx` | The koala and the glow that brightens with progress |
| `src/screens/` | Onboarding, Home, Log karma, History, Badges, Settings and Paywall screens |
| `src/purchases.ts` | Placeholder for the $4.99 unlock (see below) |
| `src/outfits.ts` | Koala outfits unlocked by badges |

## Rules (from the spec)

- **Daily goal:** chosen by the user (3 to 10 karma points), in onboarding and Settings.
- **Weekly goal:** 25 karma points per calendar week (Sunday to Saturday).
- **Streak:** breaks only on a day with zero points. Each day ends at 11:59 PM local time.
- **Badges:** for streaks of 7 days, 1 month, 2 months, 3 months, then every month after. Month badges add 10 bonus karma and a bigger celebration. Badges unlock koala outfits.
- **Reminders:** goal nudge (3 to 8 PM, only when under the goal) and a daily karma idea (8 AM to noon).
- **Pricing:** free download, 7-day free trial, then a one-time $4.99 unlock.

## Privacy policy

`docs/privacy.html` is the app's privacy policy. Host it anywhere public (for example GitHub Pages or your own website) and put its link in App Store Connect. Support email: koalakarmasupport@gmail.com.

## Before release: connect the $4.99 unlock

`src/purchases.ts` is a placeholder and does not talk to the App Store yet. In a release build, the Unlock button shows "Purchases aren't available" until it's connected:

1. In App Store Connect, set the app's price to Free and create a non-consumable in-app purchase for $4.99.
2. Add an in-app purchase library (for example RevenueCat's `react-native-purchases`) and use a development build, since Expo Go can't run purchases.
3. Replace `purchaseUnlock` and `restorePurchases` with real calls.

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

- Home Screen widget (needs native iOS widget code and a development build)
- Professional koala artwork (the current koala is drawn in code)
- Real in-app purchase (see above)
- App Store listing and the $4.99 price (set in App Store Connect, no code needed)
