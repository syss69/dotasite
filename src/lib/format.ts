import type { Currency } from "./types";

const RUB_RATE = 90;

export function centsToDisplay(cents: number | null | undefined, currency: Currency): string {
  if (cents == null || Number.isNaN(cents)) return "—";
  const value = cents / 100;
  if (currency === "RUB") {
    return `${value.toLocaleString("ru-RU", { maximumFractionDigits: 0 })} ₽`;
  }
  return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Openskin returns USD dollars; convert to integer cents for UI. */
export function usdToCents(usd: number | null | undefined): number | null {
  if (usd == null || Number.isNaN(usd)) return null;
  return Math.round(usd * 100);
}

export function usdToRubCents(usd: number | null | undefined): number | null {
  const cents = usdToCents(usd);
  if (cents == null) return null;
  return Math.round(cents * RUB_RATE);
}

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/★/g, "")
    .replace(/[^a-z0-9а-яё]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-+/g, "-");
}

export function proxyImageUrl(url: string | null | undefined): string {
  if (!url) return "/placeholder-skin.svg";
  if (url.startsWith("/")) return url;
  return `/api/img?url=${encodeURIComponent(url)}`;
}
