/**
 * One-time $4.99 unlock after the 7-day free trial.
 *
 * PLACEHOLDER: this is not connected to the App Store yet. Before release:
 *  1. In App Store Connect, set the app price to Free and create a
 *     non-consumable in-app purchase for $4.99 (for example "koala_unlock").
 *  2. Add an in-app purchase library (RevenueCat's react-native-purchases or
 *     expo-iap are common choices) and a development build, since Expo Go
 *     can't run in-app purchases.
 *  3. Replace the two functions below with real purchase and restore calls.
 *
 * Until then, buying only works in development builds and the web preview,
 * so a release build can never unlock for free by accident.
 */

export const UNLOCK_PRICE = '$4.99';

const isDevOrPreview = __DEV__ || typeof document !== 'undefined';

export async function purchaseUnlock(): Promise<boolean> {
  if (isDevOrPreview) return true;
  throw new Error('In-app purchase is not set up yet.');
}

export async function restorePurchases(): Promise<boolean> {
  if (isDevOrPreview) return false;
  throw new Error('In-app purchase is not set up yet.');
}
