import { Linking } from 'react-native';

/**
 * The app's own support address, made for Koala Karma. This is the only contact
 * address that ships in the app or the docs: the owner's personal inbox is never
 * used anywhere in this project.
 */
export const SUPPORT_EMAIL = 'koalakarmasupport@gmail.com';

/**
 * Opens the phone's mail app with a blank message to support. Nothing is sent
 * automatically, and the user writes and sends it themselves. Throws when the
 * phone has no mail app set up, so the caller can offer the address instead.
 */
export async function contactSupport(): Promise<void> {
  await Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Koala Karma support')}`);
}
