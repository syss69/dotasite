import type { RarityId } from "./types";

const RARITY_COLORS: Record<string, string> = {
  common: "#b0c3d9",
  uncommon: "#5e98d9",
  rare: "#4b69ff",
  mythical: "#8847ff",
  legendary: "#d32ce6",
  immortal: "#e4ae33",
  arcana: "#ade55c",
  Common: "#b0c3d9",
  Uncommon: "#5e98d9",
  Rare: "#4b69ff",
  Mythical: "#8847ff",
  Legendary: "#d32ce6",
  Immortal: "#e4ae33",
  Arcana: "#ade55c",
};

export function rarityColor(rarity: RarityId | string | undefined, fallback = "#8847ff"): string {
  if (!rarity) return fallback;
  return RARITY_COLORS[rarity] ?? RARITY_COLORS[rarity.toLowerCase()] ?? fallback;
}

export function rarityGlow(rarity: RarityId | string | undefined): string {
  const color = rarityColor(rarity);
  return `radial-gradient(ellipse at center, ${color}55 0%, transparent 70%)`;
}

export function rarityRank(rarity: RarityId | string | undefined): number {
  const order = [
    "common",
    "uncommon",
    "rare",
    "mythical",
    "legendary",
    "immortal",
    "arcana",
  ];
  const idx = order.indexOf((rarity ?? "").toLowerCase());
  return idx === -1 ? 2 : idx;
}

export function isPremiumRarity(rarity: RarityId | string | undefined): boolean {
  const r = (rarity ?? "").toLowerCase();
  return r === "immortal" || r === "arcana";
}
