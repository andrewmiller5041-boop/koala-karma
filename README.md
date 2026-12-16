# Koala Karma: starter SwiftUI code

## What's included

| File | What it does |
| --- | --- |
| KoalaKarmaApp.swift | App entry point, sets up on-device storage (SwiftData) |
| Models.swift | The 3 categories, all 36 actions with point values, and the saved log entry |
| KarmaEngine.swift | Goal ramp (3 up to 10) and streak rules |
| NotificationManager.swift | 5 PM goal nudge and 11 AM kindness idea (local notifications) |
| KoalaView.swift | The koala, drawn with shapes, plus the glow that brightens with progress |
| HomeView.swift | Main screen: koala, points vs goal, streaks, Log button |
| LogView.swift | Action list grouped by category, one tap to log |
| HistoryView.swift | Past days with points |
| SettingsView.swift | Reminder on/off switches |

## Setup (needs a Mac with Xcode)

1. Open Xcode and choose **File > New > Project > iOS > App**.
2. Name it `KoalaKarma`, set Interface to **SwiftUI** and Storage to **None**.
3. Set the minimum iOS version to **iOS 17** (needed for SwiftData).
4. Delete the `ContentView.swift` and `KoalaKarmaApp.swift` files Xcode created.
5. Drag all the `.swift` files from the `KoalaKarma` folder into the project, with "Copy items if needed" checked.
6. Plug in your iPhone (or pick a simulator) and press **Run**.

## Notes

- This code has not been compiled. It was written without Xcode, so expect to fix a few small errors. Xcode will point to each one.
- How reminders work: iOS can't check your progress at the moment a notification fires, so the app schedules a 5 PM nudge for each of the next 7 days and removes today's once the goal is met. If someone doesn't open the app for over a week, the reminders run out.
- Weekly and monthly streaks use a placeholder rule (any points logged in that week or month) until the open question in the spec is settled. The rule is in `KarmaEngine.periodStreak`.

## Not built yet

- First-launch onboarding screens
- Home Screen widget
- Custom koala artwork (the current koala is a simple drawn placeholder)
- App Store listing and the $4.99 price (set in App Store Connect, no code needed)
