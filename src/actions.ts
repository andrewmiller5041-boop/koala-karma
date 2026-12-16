export type Category = 'Kind' | 'Healthy' | 'Charitable';

export const CATEGORIES: Category[] = ['Kind', 'Healthy', 'Charitable'];

export const CATEGORY_EMOJI: Record<Category, string> = {
  Kind: '💛',
  Healthy: '🌿',
  Charitable: '🎁',
};

export type KarmaAction = {
  id: string;
  title: string;
  category: Category;
  points: number;
};

/** The built-in action list, matching the product spec. */
export const ACTIONS: KarmaAction[] = [
  // Kind (1 point each)
  { id: 'compliment', title: 'Pay someone a compliment', category: 'Kind', points: 1 },
  { id: 'hold-door', title: 'Hold a door for someone', category: 'Kind', points: 1 },
  { id: 'smile', title: 'Smile at someone', category: 'Kind', points: 1 },
  { id: 'nice-messages', title: 'Be nice in emails and messages', category: 'Kind', points: 1 },
  { id: 'chore', title: 'Do a chore without being asked', category: 'Kind', points: 1 },
  { id: 'hug', title: 'Give a loved one a hug', category: 'Kind', points: 1 },
  { id: 'check-in', title: 'Call or text someone to check in', category: 'Kind', points: 1 },
  { id: 'thank-worker', title: 'Thank a worker (cashier, driver, server)', category: 'Kind', points: 1 },
  { id: 'let-ahead', title: 'Let someone go ahead of you in line', category: 'Kind', points: 1 },
  { id: 'help-carry', title: 'Help someone carry something', category: 'Kind', points: 1 },
  { id: 'thank-you-note', title: 'Write a thank-you note', category: 'Kind', points: 1 },
  { id: 'listen', title: 'Really listen to someone', category: 'Kind', points: 1 },

  // Healthy (1 point each)
  { id: 'water', title: 'Drink a glass of water', category: 'Healthy', points: 1 },
  { id: 'walk', title: 'Go for a walk', category: 'Healthy', points: 1 },
  { id: 'move', title: 'Move your body in a way that works for you', category: 'Healthy', points: 1 },
  { id: 'fruit-veg', title: 'Eat a fruit or vegetable', category: 'Healthy', points: 1 },
  { id: 'cook', title: 'Cook a meal at home', category: 'Healthy', points: 1 },
  { id: 'outside', title: 'Spend time outside', category: 'Healthy', points: 1 },
  { id: 'breathe', title: 'Take a few minutes to breathe or relax', category: 'Healthy', points: 1 },
  { id: 'walk-pet', title: 'Walk your pet', category: 'Healthy', points: 1 },
  { id: 'play-pet', title: 'Play with your pet', category: 'Healthy', points: 1 },
  { id: 'screen-break', title: 'Take a break from screens', category: 'Healthy', points: 1 },
  { id: 'bedtime', title: 'Go to bed on time', category: 'Healthy', points: 1 },
  { id: 'hobby', title: 'Spend time on a hobby you enjoy', category: 'Healthy', points: 1 },

  // Charitable
  { id: 'donate-money', title: 'Donate to charity (any amount)', category: 'Charitable', points: 5 },
  { id: 'donate-items', title: 'Donate clothes, food or household items', category: 'Charitable', points: 5 },
  { id: 'vol-food', title: 'Volunteer at a soup kitchen or food bank', category: 'Charitable', points: 5 },
  { id: 'vol-school', title: 'Volunteer at a school', category: 'Charitable', points: 5 },
  { id: 'vol-homeless', title: 'Volunteer at a homeless shelter', category: 'Charitable', points: 5 },
  { id: 'vol-hospital', title: 'Volunteer at a hospital or care home', category: 'Charitable', points: 5 },
  { id: 'vol-womens', title: "Volunteer at a women's shelter", category: 'Charitable', points: 5 },
  { id: 'blood', title: 'Give blood', category: 'Charitable', points: 5 },
  { id: 'pay-meal', title: "Pay for someone else's coffee or meal", category: 'Charitable', points: 2 },
  { id: 'neighbor', title: 'Help a neighbor with an errand', category: 'Charitable', points: 1 },
  { id: 'litter', title: 'Pick up litter in your community', category: 'Charitable', points: 1 },
  { id: 'snack', title: 'Give someone in need a snack or water', category: 'Charitable', points: 1 },
];
