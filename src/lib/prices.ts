import treasuresData from "@/data/treasures.json";

type CacheEntry = { data: Map<string, number>; expires: number };

let priceCache: CacheEntry | null = null;
const CACHE_MS = 30 * 60 * 1000;

function buildPriceMap(): Map<string, number> {
  const map = new Map<string, number>();
  for (const treasure of treasuresData.treasures) {
    if (typeof treasure.priceUsd === "number") {
      map.set(treasure.name, treasure.priceUsd);
      map.set(treasure.slug, treasure.priceUsd);
    }
    for (const item of treasure.items) {
      if (typeof item.priceUsd === "number") {
        map.set(item.marketHashName, item.priceUsd);
        map.set(item.name, item.priceUsd);
      }
    }
  }
  return map;
}

/** Prices come from the static Dota catalog (USD dollars). */
export async function getPricesBatch(names: string[]): Promise<Map<string, number>> {
  const unique = [...new Set(names.filter(Boolean))];
  const map = new Map<string, number>();

  if (!priceCache || priceCache.expires <= Date.now()) {
    priceCache = { data: buildPriceMap(), expires: Date.now() + CACHE_MS };
  }

  for (const name of unique) {
    const v = priceCache.data.get(name);
    if (v != null) map.set(name, v);
  }
  return map;
}
