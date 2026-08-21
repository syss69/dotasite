"use client";

import Link from "next/link";
import { useCurrency } from "@/components/currency-provider";
import { centsToDisplay, proxyImageUrl } from "@/lib/format";
import type { CaseCard } from "@/lib/types";

export function CaseCardView({ item }: { item: CaseCard }) {
  const { currency } = useCurrency();
  const price = currency === "RUB" ? item.priceRub : item.priceUsd;

  return (
    <Link
      href={`/cases/${item.slug}`}
      className="card-island group flex flex-col overflow-hidden transition-transform duration-200 hover:-translate-y-1 hover:border-accent/30"
    >
      <div className="relative flex aspect-[4/3] items-center justify-center bg-gradient-to-b from-white/[0.04] to-transparent p-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={proxyImageUrl(item.image)}
          alt={item.name}
          className="max-h-full max-w-full object-contain drop-shadow-[0_8px_24px_rgba(150,79,255,0.25)] transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
      </div>
      <div className="flex flex-col gap-3 p-4 pt-1">
        <h3 className="truncate text-center text-sm font-semibold md:text-base">{item.name}</h3>
        <span className="btn-accent inline-flex h-11 items-center justify-center text-sm">
          {centsToDisplay(price, currency)}
        </span>
      </div>
    </Link>
  );
}
