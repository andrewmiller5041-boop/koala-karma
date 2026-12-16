import type { Category } from './actions';

/** What the koala says after each log, by category. */
const REACTIONS: Record<Category, string[]> = {
  Kindness: [
    "That made someone's day!",
    'Kindness looks good on you.',
    'The world just got a little nicer.',
    'You make my heart happy!',
  ],
  Health: [
    'Taking care of you counts too!',
    'Your body says thank you.',
    'Healthy and happy. Nice!',
    'That was a gift to yourself.',
  ],
  Charity: [
    'Wow, that was generous!',
    'You made a real difference.',
    'Your community is lucky to have you.',
    'Big heart, big karma!',
  ],
};

export function pickReaction(category: Category): string {
  const options = REACTIONS[category];
  return options[Math.floor(Math.random() * options.length)];
}
