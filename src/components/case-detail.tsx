"use client";

import Link from "next/link";
import { CaseRoulette } from "@/components/case-roulette";
import { useCurrency } from "@/components/currency-provider";
import { centsToDisplay, proxyImageUrl } from "@/lib/format";
import { rarityGlow } from "@/lib/rarity";
import type { CaseDetail } from "@/lib/types";

export function CaseDetailView({ detail }: { detail: CaseDetail }) {
  const { currency } = useCurrency();
  const price = currency === "RUB" ? detail.priceRub : detail.priceUsd;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-8 md:px-6 md:py-12">
      <div className="flex flex-col items-center gap-6 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-muted">
          Сокровище Dota 2
        </p>
        <h1 className="heading-gradient font-[family-name:var(--font-unbounded)] text-3xl font-black uppercase md:text-5xl">
          {detail.name}
        </h1>

        <div className="relative flex h-48 w-full max-w-md items-center justify-center md:h-64">
          <div
            className="absolute inset-0 opacity-60"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(150,79,255,0.35) 0%, transparent 65%)",
            }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={proxyImageUrl(detail.image)}
            alt={detail.name}
            className="relative z-10 max-h-full max-w-full object-contain drop-shadow-[0_12px_40px_rgba(150,79,255,0.4)]"
          />
        </div>

        <Link
          href="/maintenance"
          className="btn-accent inline-flex h-[52px] min-w-[200px] items-center justify-center px-8 text-base"
        >
          Открыть · {centsToDisplay(price, currency)}
        </Link>

        <CaseRoulette
          skins={detail.skins}
          casePriceUsdCents={detail.priceUsd}
        />
      </div>

      <section className="flex flex-col gap-5">
        <h2 className="text-lg font-bold md:text-xl">Возможные призы</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 md:gap-4">
          {detail.skins.map((skin) => (
            <div
              key={skin.id + skin.marketHashName}
              className="card-island relative flex flex-col overflow-hidden"
              style={{
                backgroundImage: rarityGlow(skin.rarity),
                backgroundSize: "cover",
              }}
            >
              <div
                className="absolute left-0 top-0 h-full w-1"
                style={{ background: skin.rarityColor }}
              />
              <div className="flex aspect-[5/4] items-center justify-center p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={proxyImageUrl(skin.image)}
                  alt={skin.name}
                  className="max-h-full max-w-full object-contain"
                  loading="lazy"
                />
              </div>
              <div className="flex flex-col gap-1 p-3 pt-0">
                <p className="truncate text-xs text-muted">{skin.weaponName}</p>
                <p className="truncate text-sm font-semibold">{skin.skinName}</p>
                <p className="text-sm font-bold text-accent-bright">
                  {centsToDisplay(
                    currency === "RUB" ? skin.priceRub : skin.priceUsd,
                    currency,
                  )}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
