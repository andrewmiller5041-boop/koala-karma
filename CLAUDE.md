# Karma Koala

@AGENTS.md

## What this is

Karma Koala is an iPhone app (Expo / React Native, TypeScript) that rewards everyday kindness. Users log acts of Kindness, Health or Charity, earn karma points toward goals, build streaks and badges, and a koala avatar gets happier, reacts to each log and celebrates. The owner develops on Windows, so iOS builds go through Expo's cloud build service (EAS), never local Xcode. The original SwiftUI version is kept on the `swift-version` branch.

## Naming

The app was renamed from Koala Karma to Karma Koala. Three things deliberately keep
the old spelling, so do not "fix" them:

- AsyncStorage keys in `src/storage.ts` are still `koala.*`. Renaming them would make
  every existing install look empty, and they are internal, not user-facing.
- The support address is still koalakarmasupport@gmail.com. A Gmail address cannot be
  renamed, so this stays until someone makes a new account and swaps `src/support.ts`.
- The GitHub repos are still `koala-karma` and `koala-karma-site`. Docs refer to them
  by their real names; update the docs only when the repos are actually renamed.

## Commands

- `npm install`, then `npx expo start` and scan the QR code with Expo Go on an iPhone
- `npx tsc --noEmit` (typecheck), `npx expo lint` (lint) and `npm test` (engine rules): run all three before calling any task done
- `npx expo export --platform web` builds the web preview used for quick visual checks

## Where things live

- `App.tsx`: loads saved data, computes goals and streaks, handles logging, undo, badges, celebrations, trial and screen switching (simple state navigation, not Expo Router)
- `src/actions.ts`: the 37 built-in actions, categories, icons and colors
- `src/engine.ts`: day keys (local "YYYY-MM-DD"), streak, weekly goal, badge, trial and daily-idea rules
- `src/engine.test.ts`: tests for those rules. Node runs TypeScript directly, so there is no test framework or transform to maintain. Tests import `./engine.ts` with the extension because that is what Node resolves, which is why tsconfig sets `allowImportingTsExtensions`
- `src/storage.ts`: AsyncStorage keys and Settings defaults (on-device only)
- `src/notifications.ts`: local reminders, rebuilt for the next 7 days on every change
- `src/purchases.ts`: the $4.99 unlock through StoreKit via `expo-iap`. `UNLOCK_PRODUCT_ID` must match the non-consumable in App Store Connect. `requestPurchase` is event-based, so the listeners are bridged back into the promises `App.tsx` expects
- `src/share.ts`: the share sheet for Share with a friend, and the PLACEHOLDER `APP_LINK`
- `src/support.ts`: the support address and the Contact support mailto. Only this address ever ships; the owner's personal inbox is never used in the app or the docs
- `src/outfits.ts`, `src/reactions.ts`, `src/components/` (Koala, Celebration, BadgeMedal, Chips), `src/screens/`
- `docs/product-spec.md`: full product spec (exported from the claude.ai doc where it was written; this repo copy is now the source of truth)
- `docs/app-store-listing.md`: App Store name, subtitle, description, keywords, screenshot plan, privacy answers
- `scripts/make-icons.py`: renders `assets/icon.png`, `assets/splash-icon.png` and
  `assets/favicon.png` from the koala geometry in `src/components/Koala.tsx`. The icon
  used to be drawn by hand and fell out of step with the app's art. Re-run it with
  `python scripts/make-icons.py` whenever Koala.tsx changes
- `docs/privacy.html`: privacy policy. The public copy lives in the `koala-karma-site`
  repo, now actually served by GitHub Pages at
  https://andrewmiller5041-boop.github.io/koala-karma-site/ . Pages was never switched
  on before 2026-12-30, so earlier claims that the policy was live were wrong

## Product rules (decided)

These are the latest decisions. Where `docs/product-spec.md` says something different, follow this list.

- Daily goal: chosen by the user, 3 to 10 points (default 5). Celebration plays once when today's points cross it.
- Weekly goal: 25 points per calendar week, Sunday to Saturday, counted in points.
- Points: most actions 1; paying for someone's coffee or meal 2; donating (any amount), volunteering and giving blood 5; sharing the app with a friend 10. Users can add their own actions worth 1, 2 or 5.
- Streak: breaks only on a day with zero points. Days end at 11:59 PM local time.
- Weeks and months on Home: weeks or months in a row with no zero-point day, the same rule one size up. A period still in progress is judged only on the days that have already happened, so today never counts against you, and a current period that has already missed a day leaves the finished periods behind it standing.
- Badges: 7 days, then every 30 days (30, 60, 90...). Each is earned once and kept. Month badges add 10 bonus points and a bigger celebration. Badges unlock outfits: bow (7), sunglasses (30), beanie (60), crown (90), flower (120).
- Share with a friend: 10 karma, from a card on Home and a Tell a friend row in Settings. Earned every time, with no cap, but only when the share sheet reports a real share, so dismissing it earns nothing. `SHARE_ACTION` is deliberately kept out of `ACTIONS`, so it is not a tile in Log karma and never becomes the daily idea. Repeat sharing can run up karma, goals, the weekly goal and streaks: that is the decided behaviour, not a bug.
- Reminders: goal nudge at a user-chosen hour (3 to 8 PM), only if under the goal; daily idea at 8 AM to noon. Tone is always cheerful, never guilt.
- Pricing: free download, 7-day free trial from first launch, then a one-time $4.99 non-consumable unlock. No subscription. The price shown in the app comes from the store itself (`fetchUnlockPrice`), so it is localized; `UNLOCK_PRICE_FALLBACK` covers the moment before it loads and the environments with no store.
- After the trial: logging stays free forever. Free users can log any action and see today's points total, nothing more. The daily and weekly goals, the goal celebration, the streak, badges, outfits, history and reminders all need the unlock. The app is never fully locked, so the old full-screen paywall is now a screen the user can open and close.
- Unlocking later rebuilds the streak and its badges from everything the user logged while free (`badgesFromHistory` in `src/engine.ts`), so free logging is never wasted. Past month bonuses are not paid out retroactively, since that would rewrite points in weeks already counted.
- Style: no em dashes in any user-facing text or docs.

## Testing the paid and free states

Settings has a Developer card, rendered only when `__DEV__` is true so it can never
reach a release build. It forces the trial expired and clears the unlock and badges.
Without it the free tier cannot be seen for 7 days after a fresh install, since the
trial start date is written to AsyncStorage on first launch.

In Expo Go and the web preview the store cannot be reached, so buying falls back to a
simulated unlock. Only a real development build exercises an actual sandbox purchase.

## Android, if it ever becomes a target

This is an iPhone app today. Android runs fine in Expo Go for development, and the web
build runs anywhere, but four things stand between that and a real Android release:

- `app.json` has no `android.package`. Required for any Android build; `com.karmakoala.app`
  would match iOS.
- `src/notifications.ts` never calls `setNotificationChannelAsync` and passes only `ios:`
  permissions. Android 8 and up needs a channel or scheduled reminders silently never
  appear. This is a real bug, not just missing config.
- Purchases are App Store only. Android needs Google Play Billing, a separate product and
  listing. Play is $25 once rather than $99 a year, but new personal accounts face a closed
  testing requirement of roughly 12 testers for 14 days before publishing.
- `Share.share` always resolves with `sharedAction` on Android, so it cannot tell a real
  share from a dismissal. The 10 karma would be awarded either way, which barely matters
  given sharing is uncapped by decision, but it is a genuine divergence.

## Open items

- Reserve the name Karma Koala in App Store Connect, by registering the App ID
  `com.karmakoala.app` and creating the app record. App Store names are unique and
  first-come, and nothing else is reserved until this is done.
- Create the non-consumable `com.karmakoala.app.unlock` in App Store Connect, then test a sandbox purchase and a restore in a development build. The code is written; only the store side and on-device testing are left.
- Support email is koalakarmasupport@gmail.com, filled into `docs/privacy.html`, reachable in the app from Settings, Contact support, and now live in the `koala-karma-site` repo too. That repo also has a `support.html` page, which is what App Store Connect's Support URL field wants, since Apple will not take a mailto link. Both are pushed and live. App Store Connect still needs the URLs:
  Privacy Policy https://andrewmiller5041-boop.github.io/koala-karma-site/privacy.html
  and Support https://andrewmiller5041-boop.github.io/koala-karma-site/support.html
- `APP_LINK` in `src/share.ts` is empty. The App Store link only exists once the app is in App Store Connect; until then the share goes out as a message with no link.
- Not built yet: Home Screen widget, professional koala artwork.
