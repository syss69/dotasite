export type Currency = "USD" | "RUB";

export type RarityId =
  | "common"
  | "uncommon"
  | "rare"
  | "mythical"
  | "legendary"
  | "immortal"
  | "arcana"
  | string;

export interface LocalizedName {
  en: string;
  ru?: string;
}

export interface CaseSkin {
  id: string;
  name: string;
  marketHashName: string;
  image: string;
  rarity: RarityId;
  rarityName: string;
  rarityColor: string;
  /** Hero name or item slot label */
  weaponName: string;
  skinName: string;
  priceUsd: number | null;
  priceRub: number | null;
  isRare?: boolean;
}

export interface CaseCard {
  id: string;
  slug: string;
  name: string;
  image: string;
  priceUsd: number | null;
  priceRub: number | null;
  firstSaleDate: string | null;
  section: CaseSectionId;
  skinCount: number;
}

export type CaseSectionId = "featured" | "current" | "battlepass" | "classic";

export interface CaseSection {
  id: CaseSectionId;
  title: string;
  cases: CaseCard[];
}

export interface CaseDetail extends CaseCard {
  skins: CaseSkin[];
}

export interface LiveSkin {
  id: string;
  uniqueId: string;
  name: string;
  weaponName: string;
  skinName: string;
  image: string;
  rarity: RarityId;
  priceUsd: number;
  priceRub: number;
  isExpensive: boolean;
}
