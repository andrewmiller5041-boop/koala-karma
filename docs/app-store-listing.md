# Karma Koala App Store listing

Dec 16, 2026 · @Andrew Miller

Copy for the App Store Connect listing. Character limits are as I understand Apple's current rules; App Store Connect shows the live count as you paste.

## Listing basics

| Field | Value | Limit |
| --- | --- | --- |
| App name | Karma Koala | 30 characters |
| Subtitle | Do good. Watch your koala glow | 30 characters (this is exactly 30) |
| Primary category | Lifestyle |  |
| Secondary category | Health & Fitness |  |
| Price | Free, with an in-app purchase |  |
| In-app purchase | Karma Koala Unlock, $4.99, non-consumable, product id `com.karmakoala.app.unlock` | Must match `UNLOCK_PRODUCT_ID` in `src/purchases.ts` |
| Age rating | 4+ (no objectionable content) |  |
| Support URL | Needed: a web page. Apple wants an http(s) URL here, so put koalakarmasupport@gmail.com on a support page in the `koala-karma-site` repo and link that |  |
| Privacy policy URL | Needed: link to the hosted privacy policy |  |

## Promotional text and description

**Promotional text** (170 characters max, can be changed anytime without a new review):

Small acts of kindness add up. Log the good you do each day, build your streak, earn badges and watch your koala light up. Try it free for 7 days.

**Description:**

Karma Koala turns everyday kindness into a happy little habit.

Hold a door. Text a friend. Drink some water. Volunteer at a food bank. Every kind, healthy or generous thing you do earns karma points, and your koala gets happier and glows brighter with each one.

HOW IT WORKS

- Name your koala and pick a daily goal that feels doable.
- Tap Log karma and choose from Kindness, Health and Charity, or add your own.
- Watch your koala react, smile and celebrate when you hit your goal.

STAY MOTIVATED

- Daily and weekly goals
- Streaks that only break on a day with zero karma, so a busy day won't wipe out your progress
- Badges at 7 days, 1 month and every month after
- Outfits for your koala, unlocked by your badges
- A fresh karma idea every day when you're not sure what to do
- Gentle reminders, only when you're still under your goal
- 10 karma for sharing Karma Koala with a friend

PRIVATE BY DESIGN No account, no ads, no tracking. Everything stays on your phone.

FREE TO TRY Use everything free for 7 days. After that, logging your karma stays free forever. Unlock the goals, streak, badges, outfits, history and reminders whenever you like with a one-time purchase of $4.99. No subscription.

## Keywords

Paste as one line, commas with no spaces. This is 99 of the 100 characters allowed. Words already in the name and subtitle (koala, karma, good, glow) are left out, since Apple searches those anyway.

```
kindness,habit,tracker,streak,gratitude,good deeds,self care,daily goals,volunteer,charity,wellness
```

## Screenshot plan

Five screenshots, each with a short caption above the phone. Take them from the app on your iPhone; Apple asks for specific sizes, which App Store Connect lists when you upload.

| # | Screen to capture | Caption |
| --- | --- | --- |
| 1 | Home, koala glowing near the daily goal | Do good. Watch your koala glow. |
| 2 | Log karma with the Kindness tiles | Log kindness, health and charity in one tap |
| 3 | Goal celebration with confetti | Hit your goal and celebrate together |
| 4 | Badges and Dress up your koala | Earn badges and unlock outfits |
| 5 | Home with the Today's idea card | A fresh karma idea every day |

## App privacy and review notes

**App Privacy section:** answer "No, we do not collect data from this app." This stays true as long as the app has no analytics, crash reporting or account sign-in. Purchases go through `expo-iap`, which talks to StoreKit directly with no third-party service in between, so the purchase flow adds nothing to disclose here. Swapping to a hosted service such as RevenueCat later would change that, and these answers would need revisiting.

**Notes for the App Review team:**

Karma Koala stores all data on the device. There is no account or login. The app includes a 7-day free trial. When the trial ends the app is not locked: users can still log their karma and see each day's total for free, with no time limit. The one-time $4.99 non-consumable unlock adds the daily and weekly goals, the streak, badges, koala outfits, full history and reminders. Notifications are local reminders only.

**Still open before submitting:**

- [ ] Host the privacy policy and add its link
- [ ] Put koalakarmasupport@gmail.com on a support page in `koala-karma-site` and use its URL as the Support URL
- [ ] Take the five screenshots
