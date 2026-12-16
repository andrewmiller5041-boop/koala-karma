import { Share } from 'react-native';

/**
 * Sharing the app with a friend.
 *
 * PLACEHOLDER: there is no App Store link until the app exists in App Store
 * Connect, where it becomes https://apps.apple.com/app/id<app id>. Fill
 * APP_LINK in before release. While it is empty the message is shared on its
 * own, so a broken or guessed link can never go out.
 */
export const APP_LINK = '';

const MESSAGE =
  "I've been using Koala Karma to keep track of the kind things I do each day, and my koala is very happy about it. Want to join me?";

/**
 * Opens the share sheet and reports whether something was actually shared.
 * Dismissing the sheet earns nothing, so the karma always matches a real share.
 */
export async function shareApp(): Promise<boolean> {
  const message = APP_LINK ? `${MESSAGE} ${APP_LINK}` : MESSAGE;
  const content = APP_LINK ? { message, url: APP_LINK, title: 'Koala Karma' } : { message, title: 'Koala Karma' };
  const result = await Share.share(content, { subject: 'Koala Karma', dialogTitle: 'Share Koala Karma' });
  return result.action === Share.sharedAction;
}
