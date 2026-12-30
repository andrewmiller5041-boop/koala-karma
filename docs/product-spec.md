# Karma Koala: product spec

Dec 16, 2026 · @Andrew Miller

## Overview

Karma Koala is a simple iPhone app that rewards everyday kindness, to others and to yourself, with karma points. Every point makes a cute koala avatar happier and brightens the glow behind it. Daily goals and Duolingo-style streaks keep people coming back.

- **Platform:** iPhone (iOS)
- **Price:** $4.99
- **Core loop:** get a gentle reminder, do something kind, tap to log it, watch the koala light up
- **Working name:** Karma Koala (placeholder)

## Karma actions

Actions fall into three categories: Kindness, Health and Charity. Users log them from the Log karma button. Most are worth 1 point, paying for someone's meal is worth 2, and donating, volunteering or donating blood is worth 5. Sharing the app with a friend is worth 10 and is earned from the Home card or the Settings row rather than the action list. Wording stays general so anyone can take part, whatever their household, budget or ability. Users log an action with one tap from the list.

| Category | Action | Points |
| --- | --- | --- |
| Kindness | Pay someone a compliment | 1 |
| Kindness | Hold a door for someone | 1 |
| Kindness | Smile at someone | 1 |
| Kindness | Send a kind message | 1 |
| Kindness | Do a chore without being asked | 1 |
| Kindness | Give a loved one a hug | 1 |
| Kindness | Call or text someone to check in | 1 |
| Kindness | Thank a worker (cashier, driver, server) | 1 |
| Kindness | Let someone go ahead of you in line | 1 |
| Kindness | Help someone carry something | 1 |
| Kindness | Write a thank-you note | 1 |
| Kindness | Really listen to someone | 1 |
| Health | Drink a glass of water | 1 |
| Health | Go for a walk | 1 |
| Health | Exercise, stretch or do yoga | 1 |
| Health | Eat a fruit or vegetable | 1 |
| Health | Cook a meal at home | 1 |
| Health | Spend time outside | 1 |
| Health | Take a few minutes to breathe or relax | 1 |
| Health | Walk your pet | 1 |
| Health | Play with your pet | 1 |
| Health | Take a break from screens | 1 |
| Health | Go to bed on time | 1 |
| Health | Spend time on a hobby | 1 |
| Health | Learn something new today | 1 |
| Charity | Donate to charity (any amount) | 5 |
| Charity | Donate clothes, food or household items | 5 |
| Charity | Volunteer at a soup kitchen or food bank | 5 |
| Charity | Volunteer at a school | 5 |
| Charity | Volunteer at a homeless shelter | 5 |
| Charity | Volunteer at a hospital or care home | 5 |
| Charity | Volunteer at a women's or children's shelter | 5 |
| Charity | Give blood | 5 |
| Charity | Pay for someone else's coffee or meal | 2 |
| Charity | Help a neighbor with an errand | 1 |
| Charity | Pick up litter in your community | 1 |
| Charity | Give someone in need a snack or water | 1 |

## Daily goal

Each user picks their own daily goal, from 3 to 10 karma points, and can change it anytime. There is no automatic ramp.

1. Chosen during first-launch onboarding (default 5).
2. Changed anytime in Settings; the new goal applies from today.

Hitting the daily goal triggers the koala celebration once per day.

## Streaks

A streak continues on any day with at least 1 point logged and breaks only on a day with zero points. Falling short of the daily goal does not break the streak.

- **Day boundary:** each day ends at 11:59 PM in the user's own time zone.
- **Tracked:** daily, weekly and monthly streaks, shown on the home screen.
- **Separate from the goal:** the streak and the daily goal are tracked independently. A 2-point day keeps the streak alive but does not raise the goal.

## Weekly goal

The weekly goal is 25 karma points every week. It is separate from the daily goal and the streak.

- **Week:** Sunday to Saturday, local time.
- **Counts:** points, so a 5-point donation adds 5.

## Streak badges

Users earn a badge when their streak reaches 7 days, 1 month, 2 months, 3 months, then every month after (30, 60, 90, 120 days and so on). Each badge is earned once and kept even if the streak later breaks.

| Milestone | Reward |
| --- | --- |
| 7 days | 1-week badge and a celebration |
| Every 30 days (1, 2, 3 months and on) | Month badge, 10 bonus karma points and a bigger celebration |

The bonus amount of 10 points is a placeholder and easy to change.

## Reminders

The key reminder fires at 5 PM local time whenever the user is still under their daily goal, in a very happy, encouraging tone.

- **5 PM goal nudge:** sent only if points logged today are below the goal. Example copy: "Koala's still cheering for you! There's plenty of day left to spread some kindness."
- **Kindness prompts:** a few light suggestions through the day, such as "Pay someone a compliment today."
- **Tone:** always upbeat. No guilt, no warnings about losing points.
- **Time zone:** all reminder times follow the phone's current time zone.

## Koala avatar

The koala's mood and the glow behind it rise with today's progress toward the goal. The koala is an original design.

- **Mood:** the koala's expression goes from sleepy to smiling to beaming as points add up.
- **Glow:** the background brightens with each point and is fullest when the daily goal is hit.
- **Logging moment:** each tap plays a short happy animation.
- **Reset:** each new day the koala starts calm and rested, never sad.

## Screens

The app needs four main screens.

1. **Home:** the koala in its outfit, today's points versus goal, this week's points, streaks, a Badges button, a "Today's idea" card with an "I did it" button, and "+ Log karma". Each log shows a floating +points, a koala speech bubble and an Undo bar.
2. **Log karma:** Kindness, Health and Charity tiles, then icon tiles for that category's actions, plus "Add your own".
3. **History:** past days with points; any entry can be removed.
4. **Badges:** earned medals, the next three to earn, and a "Dress up your koala" outfit picker.
5. **Settings:** koala name, daily goal, reminder times, custom actions, trial status, unlock and restore.

First launch runs a five-step onboarding: meet the koala, name it, pick a daily goal, pick a reminder time, and start the free trial.

## Pricing

The app is a free download with a 7-day free trial, then a one-time $4.99 unlock. No subscription.

- **Trial:** starts the first time the app opens and runs 7 full days.
- **After the trial:** logging karma stays free forever. Free users log any action and see today's total; the goals, goal celebration, streak, badges, outfits, history and reminders need the unlock. An unlock screen is reachable from Home and Settings, offers Restore purchase, and can always be closed. All data is kept, and unlocking rebuilds the streak and its badges from what was logged while free.
- **App Store setup:** the app price is Free, with a $4.99 non-consumable in-app purchase. Apple's guideline 3.1.1 also describes a $0 "7-day Trial" in-app purchase for this kind of trial.
- **Status:** the purchase code is a placeholder until it is connected to the App Store.

## Technical approach

The app can run entirely on the phone with no server or account needed.

- **UI:** SwiftUI
- **Storage:** on-device (for example SwiftData), holding logged actions, goals and streaks
- **Reminders:** local notifications scheduled on the phone
- **Purchase:** paid app at $4.99 through the App Store
- **Apple costs (approximate, verify on Apple's developer site):** Apple Developer Program about $99 per year; Apple's cut about 15% under the Small Business Program
- **Nice to have later:** a Home Screen widget showing the koala and today's progress

## Open questions

All of the questions this spec opened have since been answered. They are kept here
with their answers so they are not asked twice. `CLAUDE.md` holds the current rules
and wins wherever it and this document disagree.

- [x] **What do weekly and monthly streaks count?** Weeks or months in a row with no
  zero-point day, the same rule as the daily streak one size up. A period still in
  progress is judged only on the days that have already happened.
- [x] **Can users add their own custom kind actions?** Yes, worth 1, 2 or 5 points,
  added from the Log karma screen and managed in Settings.
- [x] **Can the same action be logged more than once a day?** Yes, with no cap. Three
  compliments is three points.
- [x] **How many daytime kindness prompts, and at what times?** One daily karma idea,
  at a user-chosen hour from 8 AM to noon, plus the goal nudge between 3 and 8 PM
  that is only sent when the user is still under their goal.
- [x] **Final app name?** Karma Koala.
- [x] **Pricing?** Free download with a 7-day trial, then a one-time $4.99 unlock. After
  the trial, logging karma stays free forever.
