import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ComponentProps } from 'react';

export type Category = 'Kindness' | 'Health' | 'Charity';

export const CATEGORIES: Category[] = ['Kindness', 'Health', 'Charity'];

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

/** Tile colour and icon for each category. */
export const CATEGORY_STYLE: Record<Category, { color: string; icon: IconName }> = {
  Kindness: { color: '#FF5A7A', icon: 'heart' },
  Health: { color: '#3CC46B', icon: 'leaf' },
  Charity: { color: '#1CA7EC', icon: 'hand-heart' },
};

export type KarmaAction = {
  id: string;
  title: string;
  category: Category;
  points: number;
  icon: IconName;
};

/** The built-in action list, matching the product spec. */
export const ACTIONS: KarmaAction[] = [
  // Kindness (1 point each)
  { id: 'compliment', title: 'Pay someone a compliment', category: 'Kindness', points: 1, icon: 'message-text' },
  { id: 'hold-door', title: 'Hold a door for someone', category: 'Kindness', points: 1, icon: 'door-open' },
  { id: 'smile', title: 'Smile at someone', category: 'Kindness', points: 1, icon: 'emoticon-happy' },
  { id: 'nice-messages', title: 'Be nice in emails and messages', category: 'Kindness', points: 1, icon: 'email-heart-outline' },
  { id: 'chore', title: 'Do a chore without being asked', category: 'Kindness', points: 1, icon: 'broom' },
  { id: 'hug', title: 'Give a loved one a hug', category: 'Kindness', points: 1, icon: 'account-heart' },
  { id: 'check-in', title: 'Call or text someone to check in', category: 'Kindness', points: 1, icon: 'phone' },
  { id: 'thank-worker', title: 'Thank a worker (cashier, driver, server)', category: 'Kindness', points: 1, icon: 'hand-wave' },
  { id: 'let-ahead', title: 'Let someone go ahead of you in line', category: 'Kindness', points: 1, icon: 'human-queue' },
  { id: 'help-carry', title: 'Help someone carry something', category: 'Kindness', points: 1, icon: 'package-variant' },
  { id: 'thank-you-note', title: 'Write a thank-you note', category: 'Kindness', points: 1, icon: 'card-text' },
  { id: 'listen', title: 'Really listen to someone', category: 'Kindness', points: 1, icon: 'ear-hearing' },

  // Health (1 point each)
  { id: 'water', title: 'Drink a glass of water', category: 'Health', points: 1, icon: 'cup-water' },
  { id: 'walk', title: 'Go for a walk', category: 'Health', points: 1, icon: 'walk' },
  { id: 'move', title: 'Move your body in a way that works for you', category: 'Health', points: 1, icon: 'run' },
  { id: 'fruit-veg', title: 'Eat a fruit or vegetable', category: 'Health', points: 1, icon: 'food-apple' },
  { id: 'cook', title: 'Cook a meal at home', category: 'Health', points: 1, icon: 'chef-hat' },
  { id: 'outside', title: 'Spend time outside', category: 'Health', points: 1, icon: 'tree' },
  { id: 'breathe', title: 'Take a few minutes to breathe or relax', category: 'Health', points: 1, icon: 'meditation' },
  { id: 'walk-pet', title: 'Walk your pet', category: 'Health', points: 1, icon: 'dog-side' },
  { id: 'play-pet', title: 'Play with your pet', category: 'Health', points: 1, icon: 'paw' },
  { id: 'screen-break', title: 'Take a break from screens', category: 'Health', points: 1, icon: 'cellphone-off' },
  { id: 'bedtime', title: 'Go to bed on time', category: 'Health', points: 1, icon: 'bed' },
  { id: 'hobby', title: 'Spend time on a hobby you enjoy', category: 'Health', points: 1, icon: 'palette' },

  // Charity
  { id: 'donate-money', title: 'Donate to charity (any amount)', category: 'Charity', points: 5, icon: 'hand-coin' },
  { id: 'donate-items', title: 'Donate clothes, food or household items', category: 'Charity', points: 5, icon: 'tshirt-crew' },
  { id: 'vol-food', title: 'Volunteer at a soup kitchen or food bank', category: 'Charity', points: 5, icon: 'bowl-mix' },
  { id: 'vol-school', title: 'Volunteer at a school', category: 'Charity', points: 5, icon: 'school' },
  { id: 'vol-homeless', title: 'Volunteer at a homeless shelter', category: 'Charity', points: 5, icon: 'home-heart' },
  { id: 'vol-hospital', title: 'Volunteer at a hospital or care home', category: 'Charity', points: 5, icon: 'hospital-building' },
  { id: 'vol-womens', title: "Volunteer at a women's shelter", category: 'Charity', points: 5, icon: 'shield-home' },
  { id: 'blood', title: 'Give blood', category: 'Charity', points: 5, icon: 'heart-pulse' },
  { id: 'pay-meal', title: "Pay for someone else's coffee or meal", category: 'Charity', points: 2, icon: 'coffee' },
  { id: 'neighbor', title: 'Help a neighbor with an errand', category: 'Charity', points: 1, icon: 'basket' },
  { id: 'litter', title: 'Pick up litter in your community', category: 'Charity', points: 1, icon: 'trash-can' },
  { id: 'snack', title: 'Give someone in need a snack or water', category: 'Charity', points: 1, icon: 'bottle-soda' },
];

/**
 * Sharing the app with a friend, worth 10 karma.
 *
 * Deliberately kept out of ACTIONS: it is earned by actually opening the share
 * sheet from Home or Settings, not by tapping a tile in the Log karma list, and
 * it should never turn up as the daily idea.
 */
export const SHARE_ACTION: KarmaAction = {
  id: 'share-app',
  title: 'Share Koala Karma with a friend',
  category: 'Kindness',
  points: 10,
  icon: 'account-multiple-plus',
};
