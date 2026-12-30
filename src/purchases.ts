/**
 * The one-time $4.99 unlock, through StoreKit via expo-iap.
 *
 * Written against the expo-iap 6.x typings, where `requestPurchase` is
 * event-based: it kicks off the store sheet and the outcome arrives on
 * `purchaseUpdatedListener` or `purchaseErrorListener`. The two functions here
 * bridge that back into the promises App.tsx already expects.
 *
 * Still to do in App Store Connect: set the app price to Free and create a
 * non-consumable with the product id below.
 *
 * Expo Go and the web preview have no StoreKit, so the connection cannot open
 * there. In development that falls back to a simulated unlock, which keeps the
 * normal workflow usable. A release build never falls back: if the store is
 * unreachable it fails loudly rather than handing out the app for free. A real
 * development build does have StoreKit, so sandbox purchases are exercised for
 * real there, which is the whole point of making one.
 */
import {
  fetchProducts,
  finishTransaction,
  getAvailablePurchases,
  initConnection,
  isUserCancelledError,
  purchaseErrorListener,
  purchaseUpdatedListener,
  requestPurchase,
  restorePurchases as restoreCompletedTransactions,
  type Purchase,
} from 'expo-iap';

/** Must match the non-consumable created in App Store Connect. */
export const UNLOCK_PRODUCT_ID = 'com.karmakoala.app.unlock';

/** Shown until the store's own localized price arrives. See `fetchUnlockPrice`. */
export const UNLOCK_PRICE_FALLBACK = '$4.99';

/** How long to wait for the store sheet to resolve before giving up. */
const PURCHASE_TIMEOUT_MS = 180_000;

let connected = false;

/** Opens the store connection once per app run. Throws where StoreKit is absent. */
async function connect(): Promise<void> {
  if (connected) return;
  await initConnection();
  connected = true;
}

/**
 * True when the store cannot be reached but we are in development, which means
 * Expo Go or the web preview rather than a real failure worth surfacing.
 */
async function simulateInstead(): Promise<boolean> {
  try {
    await connect();
    return false;
  } catch (error) {
    if (__DEV__) return true;
    throw error;
  }
}

/** A purchase of our unlock that the store considers paid for. */
function isOurUnlock(purchase: Purchase): boolean {
  return purchase.productId === UNLOCK_PRODUCT_ID && purchase.purchaseState === 'purchased';
}

/**
 * The unlock's price as the store displays it, already localized and in the
 * buyer's currency. Null when the store cannot be reached, so callers should
 * fall back to `UNLOCK_PRICE_FALLBACK`.
 */
export async function fetchUnlockPrice(): Promise<string | null> {
  try {
    await connect();
    const products = await fetchProducts({ skus: [UNLOCK_PRODUCT_ID], type: 'in-app' });
    const unlock = products?.find((product) => product.id === UNLOCK_PRODUCT_ID);
    return unlock?.displayPrice ?? null;
  } catch {
    // No store here, or the product is not set up yet. The fallback covers it.
    return null;
  }
}

/**
 * Buys the unlock. Resolves true once the store confirms, false if the buyer
 * backs out, and throws on a real failure so the caller can show a message.
 */
export async function purchaseUnlock(): Promise<boolean> {
  if (await simulateInstead()) return true;

  return new Promise<boolean>((resolve, reject) => {
    let settled = false;
    const finish = (outcome: boolean | Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      updates.remove();
      errors.remove();
      if (outcome instanceof Error) reject(outcome);
      else resolve(outcome);
    };

    const timer = setTimeout(
      () => finish(new Error('The App Store did not respond in time.')),
      PURCHASE_TIMEOUT_MS,
    );

    const updates = purchaseUpdatedListener((purchase) => {
      if (!isOurUnlock(purchase)) return;
      // Non-consumable, so the transaction is finished but never consumed.
      finishTransaction({ purchase, isConsumable: false })
        .then(() => finish(true))
        .catch(() => finish(true)); // Paid for either way; do not punish the buyer.
    });

    const errors = purchaseErrorListener((error) => {
      finish(isUserCancelledError(error) ? false : new Error(error.message));
    });

    requestPurchase({
      request: { apple: { sku: UNLOCK_PRODUCT_ID }, google: { skus: [UNLOCK_PRODUCT_ID] } },
      type: 'in-app',
    }).catch((error: unknown) => {
      finish(isUserCancelledError(error) ? false : (error as Error));
    });
  });
}

/**
 * Restores a previous purchase on a new device or after a reinstall, which
 * Apple requires for non-consumables. Resolves true when the unlock is found.
 */
export async function restorePurchases(): Promise<boolean> {
  if (await simulateInstead()) return false;

  await restoreCompletedTransactions();
  const purchases = await getAvailablePurchases();
  const unlock = purchases?.find(isOurUnlock);
  if (!unlock) return false;

  // iOS replays unfinished transactions on every launch, so close this one out.
  await finishTransaction({ purchase: unlock, isConsumable: false }).catch(() => {});
  return true;
}
