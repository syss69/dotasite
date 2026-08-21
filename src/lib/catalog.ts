import treasuresData from "@/data/treasures.json";
import { usdToCents, usdToRubCents } from "./format";
import { isPremiumRarity, rarityColor, rarityRank } from "./rarity";
import type {
  CaseCard,
  CaseDetail,
  CaseSection,
  CaseSectionId,
  CaseSkin,
  LiveSkin,
} from "./types";

/** $25+ counts as "expensive" in the live feed filter */
export const EXPENSIVE_CENTS = 2500;

interface CatalogItem {
  id: string;
  name: string;
  marketHashName: string;
  hero: string;
  image: string;
  rarity: string;
  rarityName: string;
  rarityColor: string;
  priceUsd: number;
  isRare?: boolean;
}

interface CatalogTreasure {
  id: string;
  slug: string;
  name: string;
  image: string;
  priceUsd: number;
  section: CaseSectionId;
  firstSaleDate: string | null;
  items: CatalogItem[];
}

type CacheEntry<T> = { data: T; expires: number };

let catalogCache: CacheEntry<CaseSection[]> | null = null;
let detailCache = new Map<string, CacheEntry<CaseDetail>>();
let livePoolCache: CacheEntry<LiveSkin[]> | null = null;

const CACHE_MS = 10 * 60 * 1000;

const SECTION_TITLES: Record<CaseSectionId, string> = {
  featured: "Подборки Drop4ik",
  current: "Актуальные",
  battlepass: "Battle Pass / TI",
  classic: "Классика",
};

function allTreasures(): CatalogTreasure[] {
  return treasuresData.treasures as CatalogTreasure[];
}

function toSkin(item: CatalogItem): CaseSkin {
  const rarityId = item.rarity;
  const premium = isPremiumRarity(rarityId) || Boolean(item.isRare);
  return {
    id: item.id,
    name: item.name,
    marketHashName: item.marketHashName,
    image: item.image,
    rarity: rarityId,
    rarityName: item.rarityName,
    rarityColor: item.rarityColor || rarityColor(rarityId),
    weaponName: item.hero,
    skinName: item.name,
    priceUsd: usdToCents(item.priceUsd),
    priceRub: usdToRubCents(item.priceUsd),
    isRare: premium,
  };
}

function toDetail(treasure: CatalogTreasure): CaseDetail {
  const skins = treasure.items.map(toSkin).sort((a, b) => (b.priceUsd ?? 0) - (a.priceUsd ?? 0));
  return {
    id: treasure.id,
    slug: treasure.slug,
    name: treasure.name,
    image: treasure.image,
    priceUsd: usdToCents(treasure.priceUsd),
    priceRub: usdToRubCents(treasure.priceUsd),
    firstSaleDate: treasure.firstSaleDate,
    section: treasure.section,
    skinCount: skins.length,
    skins,
  };
}

function toCard(treasure: CatalogTreasure): CaseCard {
  return {
    id: treasure.id,
    slug: treasure.slug,
    name: treasure.name,
    image: treasure.image,
    priceUsd: usdToCents(treasure.priceUsd),
    priceRub: usdToRubCents(treasure.priceUsd),
    firstSaleDate: treasure.firstSaleDate,
    section: treasure.section,
    skinCount: treasure.items.length,
  };
}

export async function getCaseSections(): Promise<CaseSection[]> {
  if (catalogCache && catalogCache.expires > Date.now()) {
    return catalogCache.data;
  }

  const treasures = allTreasures().filter((t) => t.image && t.items.length > 0);
  const order: CaseSectionId[] = ["featured", "current", "battlepass", "classic"];

  const sections = order.map((id) => ({
    id,
    title: SECTION_TITLES[id],
    cases: treasures
      .filter((t) => t.section === id)
      .map(toCard)
      .sort((a, b) => {
        if (id === "featured") return 0;
        const da = a.firstSaleDate ? new Date(a.firstSaleDate).getTime() : 0;
        const db = b.firstSaleDate ? new Date(b.firstSaleDate).getTime() : 0;
        return db - da;
      }),
  }));

  catalogCache = { data: sections, expires: Date.now() + CACHE_MS };
  return sections;
}

export async function getCaseBySlug(slug: string): Promise<CaseDetail | null> {
  const cached = detailCache.get(slug);
  if (cached && cached.expires > Date.now()) return cached.data;

  const treasure = allTreasures().find((t) => t.slug === slug);
  if (!treasure) return null;

  const detail = toDetail(treasure);
  detailCache.set(slug, { data: detail, expires: Date.now() + CACHE_MS });
  return detail;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export async function getLiveSkinPool(): Promise<LiveSkin[]> {
  if (livePoolCache && livePoolCache.expires > Date.now()) {
    return livePoolCache.data;
  }

  const seen = new Set<string>();
  const poolItems: CatalogItem[] = [];
  for (const treasure of allTreasures()) {
    for (const item of treasure.items) {
      if (!item.image || seen.has(item.marketHashName)) continue;
      seen.add(item.marketHashName);
      poolItems.push(item);
    }
  }

  const cheapCandidates = shuffle(
    poolItems.filter(
      (s) => !isPremiumRarity(s.rarity) && rarityRank(s.rarity) <= 2,
    ),
  ).slice(0, 120);

  const midCandidates = shuffle(
    poolItems.filter((s) => {
      const rank = rarityRank(s.rarity);
      return !isPremiumRarity(s.rarity) && rank >= 3 && rank <= 4;
    }),
  ).slice(0, 40);

  const expensiveCandidates = shuffle(
    poolItems.filter((s) => isPremiumRarity(s.rarity) || rarityRank(s.rarity) >= 5),
  ).slice(0, 35);

  const selected = [...cheapCandidates, ...midCandidates, ...expensiveCandidates];

  const toLive = (s: CatalogItem): LiveSkin => {
    const fallbackCents =
      isPremiumRarity(s.rarity) || rarityRank(s.rarity) >= 5
        ? 8000
        : rarityRank(s.rarity) >= 3
          ? 800
          : 80;
    const priceUsd = usdToCents(s.priceUsd) ?? fallbackCents;
    return {
      id: s.id,
      uniqueId: `${s.id}-${Math.random().toString(36).slice(2, 8)}`,
      name: s.name,
      weaponName: s.hero,
      skinName: s.name,
      image: s.image,
      rarity: s.rarity,
      priceUsd,
      priceRub: usdToRubCents(s.priceUsd) ?? Math.round(priceUsd * 90),
      isExpensive: priceUsd >= EXPENSIVE_CENTS || isPremiumRarity(s.rarity),
    };
  };

  let pool = selected.map(toLive);

  const cheap = shuffle(pool.filter((s) => !s.isExpensive));
  const rich = shuffle(pool.filter((s) => s.isExpensive));
  const targetCheap = Math.min(140, cheap.length);
  const targetRich = Math.min(40, rich.length);
  pool = [...cheap.slice(0, targetCheap), ...rich.slice(0, targetRich)];

  livePoolCache = { data: pool, expires: Date.now() + CACHE_MS };
  return pool;
}
