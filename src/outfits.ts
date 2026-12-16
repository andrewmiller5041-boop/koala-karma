/** Koala outfits. Each one unlocks with a streak badge. */
export type Outfit = { id: string; name: string; unlockDays: number };

export const OUTFITS: Outfit[] = [
  { id: 'bow', name: 'Pink bow', unlockDays: 7 },
  { id: 'sunglasses', name: 'Sunglasses', unlockDays: 30 },
  { id: 'beanie', name: 'Cozy beanie', unlockDays: 60 },
  { id: 'crown', name: 'Golden crown', unlockDays: 90 },
  { id: 'flower', name: 'Flower', unlockDays: 120 },
];

export const outfitForBadge = (days: number) => OUTFITS.find((o) => o.unlockDays === days);

export const isOutfitUnlocked = (outfit: Outfit, earnedDays: number[]) => earnedDays.includes(outfit.unlockDays);
