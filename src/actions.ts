export type Category = 'Kindness' | 'Health' | 'Charity';

export const CATEGORIES: Category[] = ['Kindness', 'Health', 'Charity'];

export const CATEGORY_EMOJI: Record<Category, string> = {
  Kindness: '💛',
  Health: '🌿',
  Charity: '🎁',
};

export type KarmaAction = {
  id: string;
  title: string;
  category: Category;
  points: number;
};

/** The built-in action list, matching the product spec. */
export const ACTIONS: KarmaAction[] = [
  // Kindness (1 point each)
  { id: 'compliment', title: 'Pay someone a compliment', category: 'Kindness', points: 1 },
  { id: 'hold-door', title: 'Hold a door for someone', category: 'Kindness', points: 1 },
  { id: 'smile', title: 'Smile at someone', category: 'Kindness', points: 1 },
  { id: 'nice-messages', title: 'Be nice in emails and messages', category: 'Kindness', points: 1 },
  { id: 'chore', title: 'Do a chore without being asked', category: 'Kindness', points: 1 },
  { id: 'hug', title: 'Give a loved one a hug', category: 'Kindness', points: 1 },
  { id: 'check-in', title: 'Call or text someone to check in', category: 'Kindness', points: 1 },
  { id: 'thank-worker', title: 'Thank a worker (cashier, driver, server)', category: 'Kindness', points: 1 },
  { id: 'let-ahead', title: 'Let someone go ahead of you in line', category: 'Kindness', points: 1 },
  { id: 'help-carry', title: 'Help someone carry something', category: 'Kindness', points: 1 },
  { id: 'thank-you-note', title: 'Write a thank-you note', category: 'Kindness', points: 1 },
  { id: 'listen', title: 'Really listen to someone', category: 'Kindness', points: 1 },

  // Health (1 point each)
  { id: 'water', title: 'Drink a glass of water', category: 'Health', points: 1 },
  { id: 'walk', title: 'Go for a walk', category: 'Health', points: 1 },
  { id: 'move', title: 'Move your body in a way that works for you', category: 'Health', points: 1 },
  { id: 'fruit-veg', title: 'Eat a fruit or vegetable', category: 'Health', points: 1 },
  { id: 'cook', title: 'Cook a meal at home', category: 'Health', points: 1 },
  { id: 'outside', title: 'Spend time outside', category: 'Health', points: 1 },
  { id: 'breathe', title: 'Take a few minutes to breathe or relax', category: 'Health', points: 1 },
  { id: 'walk-pet', title: 'Walk your pet', category: 'Health', points: 1 },
  { id: 'play-pet', title: 'Play with your pet', category: 'Health', points: 1 },
  { id: 'screen-break', title: 'Take a break from screens', category: 'Health', points: 1 },
  { id: 'bedtime', title: 'Go to bed on time', category: 'Health', points: 1 },
  { id: 'hobby', title: 'Spend time on a hobby you enjoy', category: 'Health', points: 1 },

  // Charity
  { id: 'donate-money', title: 'Donate to charity (any amount)', category: 'Charity', points: 5 },
  { id: 'donate-items', title: 'Donate clothes, food or household items', category: 'Charity', points: 5 },
  { id: 'vol-food', title: 'Volunteer at a soup kitchen or food bank', category: 'Charity', points: 5 },
  { id: 'vol-school', title: 'Volunteer at a school', category: 'Charity', points: 5 },
  { id: 'vol-homeless', title: 'Volunteer at a homeless shelter', category: 'Charity', points: 5 },
  { id: 'vol-hospital', title: 'Volunteer at a hospital or care home', category: 'Charity', points: 5 },
  { id: 'vol-womens', title: "Volunteer at a women's shelter", category: 'Charity', points: 5 },
  { id: 'blood', title: 'Give blood', category: 'Charity', points: 5 },
  { id: 'pay-meal', title: "Pay for someone else's coffee or meal", category: 'Charity', points: 2 },
  { id: 'neighbor', title: 'Help a neighbor with an errand', category: 'Charity', points: 1 },
  { id: 'litter', title: 'Pick up litter in your community', category: 'Charity', points: 1 },
  { id: 'snack', title: 'Give someone in need a snack or water', category: 'Charity', points: 1 },
];
