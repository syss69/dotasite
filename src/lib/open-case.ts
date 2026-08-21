import { rarityRank } from "./rarity";
import type { CaseSkin } from "./types";

/** Approximate Dota treasure tier weights (percent). */
const TIER_WEIGHTS: { minRank: number; maxRank: number; weight: number; rare?: boolean }[] = [
  { minRank: 0, maxRank: 2, weight: 72 },
  { minRank: 3, maxRank: 3, weight: 18 },
  { minRank: 4, maxRank: 4, weight: 7 },
  { minRank: 5, maxRank: 5, weight: 2.5 },
  { minRank: 6, maxRank: 99, weight: 0.5, rare: true },
];

function tierForSkin(skin: CaseSkin): number {
  if (skin.isRare) return 4;
  const rank = rarityRank(skin.rarity);
  if (rank <= 2) return 0;
  if (rank === 3) return 1;
  if (rank === 4) return 2;
  if (rank === 5) return 3;
  return 4;
}

function pickFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function pickCaseDrop(skins: CaseSkin[]): CaseSkin {
  if (!skins.length) {
    throw new Error("No skins in case");
  }

  const buckets: CaseSkin[][] = [[], [], [], [], []];
  for (const skin of skins) {
    buckets[tierForSkin(skin)].push(skin);
  }

  const available = TIER_WEIGHTS.map((t, i) => ({
    ...t,
    skins: buckets[i],
  })).filter((t) => t.skins.length > 0);

  if (!available.length) return pickFrom(skins);

  const total = available.reduce((s, t) => s + t.weight, 0);
  let roll = Math.random() * total;
  for (const tier of available) {
    roll -= tier.weight;
    if (roll <= 0) return pickFrom(tier.skins);
  }
  return pickFrom(available[available.length - 1].skins);
}

/** Build a long strip with the winner near the end for roulette animation. */
export function buildRouletteStrip(
  skins: CaseSkin[],
  winner: CaseSkin,
  length = 60,
  winnerIndex = 50,
): CaseSkin[] {
  if (!skins.length) return [winner];
  const strip: CaseSkin[] = [];
  for (let i = 0; i < length; i++) {
    strip.push(i === winnerIndex ? winner : pickFrom(skins));
  }
  strip[winnerIndex] = winner;
  return strip;
}

export const ROULETTE_WINNER_INDEX = 50;
export const ROULETTE_ITEM_WIDTH = 140;
export const ROULETTE_DURATION_MS = 4500;
