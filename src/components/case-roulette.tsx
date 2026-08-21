"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useCurrency } from "@/components/currency-provider";
import { centsToDisplay, proxyImageUrl } from "@/lib/format";
import { rarityGlow } from "@/lib/rarity";
import {
  ROULETTE_DURATION_MS,
  ROULETTE_ITEM_WIDTH,
  ROULETTE_WINNER_INDEX,
  buildRouletteStrip,
  pickCaseDrop,
} from "@/lib/open-case";
import type { CaseSkin } from "@/lib/types";

const BIG_WIN_MULT = 3;

function isBigWin(skin: CaseSkin, casePriceUsdCents: number | null): boolean {
  if (!casePriceUsdCents || casePriceUsdCents <= 0) return false;
  const skinPrice = skin.priceUsd ?? 0;
  return skinPrice >= casePriceUsdCents * BIG_WIN_MULT;
}

const PARTICLES = [
  { dx: "-90px", dy: "-110px", color: "#FFD700" },
  { dx: "95px", dy: "-100px", color: "#B17CFF" },
  { dx: "-120px", dy: "20px", color: "#FFCC70" },
  { dx: "110px", dy: "30px", color: "#964FFF" },
  { dx: "0px", dy: "-140px", color: "#8AFFC7" },
  { dx: "-60px", dy: "90px", color: "#FFD700" },
  { dx: "70px", dy: "95px", color: "#AE7CF7" },
  { dx: "130px", dy: "-40px", color: "#FFCC70" },
];

export function CaseRoulette({
  skins,
  casePriceUsdCents,
}: {
  skins: CaseSkin[];
  casePriceUsdCents: number | null;
}) {
  const { currency } = useCurrency();
  const trackRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [animate, setAnimate] = useState(false);
  const [strip, setStrip] = useState<CaseSkin[]>([]);
  const [offset, setOffset] = useState(0);
  const [winner, setWinner] = useState<CaseSkin | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [bigWin, setBigWin] = useState(false);

  const canSpin = skins.length > 0 && !spinning;
  const itemWidth = ROULETTE_ITEM_WIDTH;

  const multiplier = useMemo(() => {
    if (!winner || !casePriceUsdCents || casePriceUsdCents <= 0) return null;
    const skinPrice = winner.priceUsd ?? 0;
    return skinPrice / casePriceUsdCents;
  }, [winner, casePriceUsdCents]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const spin = () => {
    if (!canSpin || !trackRef.current) return;

    if (timerRef.current) clearTimeout(timerRef.current);

    const drop = pickCaseDrop(skins);
    const nextStrip = buildRouletteStrip(skins, drop);
    const viewport = trackRef.current.parentElement;
    const viewportWidth = viewport?.clientWidth ?? 600;
    const target =
      ROULETTE_WINNER_INDEX * itemWidth -
      viewportWidth / 2 +
      itemWidth / 2 +
      (Math.random() * 40 - 20);

    setShowResult(false);
    setBigWin(false);
    setWinner(drop);
    setSpinning(true);
    setStrip(nextStrip);

    setAnimate(false);
    setOffset(0);
    void trackRef.current.offsetWidth;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!trackRef.current) return;
        void trackRef.current.offsetWidth;
        setAnimate(true);
        setOffset(target);
      });
    });

    timerRef.current = setTimeout(() => {
      setSpinning(false);
      setAnimate(false);
      setShowResult(true);
      setBigWin(isBigWin(drop, casePriceUsdCents));
    }, ROULETTE_DURATION_MS + 100);
  };

  const visibleStrip = strip.length ? strip : skins.slice(0, 12);

  return (
    <div className="relative flex w-full max-w-4xl flex-col items-center gap-4">
      <div className="relative w-full overflow-hidden rounded-[20px] border border-stroke bg-island/60">
        <div className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-0.5 -translate-x-1/2 bg-accent-bright shadow-[0_0_12px_#b17cff]" />
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-canvas to-transparent md:w-24" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-canvas to-transparent md:w-24" />

        <div className="relative h-[160px] overflow-hidden">
          <div
            ref={trackRef}
            className="absolute top-0 left-0 flex h-full will-change-transform"
            style={{
              transform: `translate3d(-${offset}px, 0, 0)`,
              transition: animate
                ? `transform ${ROULETTE_DURATION_MS}ms cubic-bezier(0.08, 0.62, 0.12, 1)`
                : "none",
            }}
          >
            {visibleStrip.map((skin, i) => (
              <div
                key={`${skin.marketHashName}-${i}`}
                className="relative flex h-full shrink-0 flex-col items-center justify-end overflow-hidden border-r border-stroke/40 px-2 pb-3 pt-2"
                style={{
                  width: itemWidth,
                  backgroundImage: rarityGlow(skin.rarity),
                  backgroundSize: "cover",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={proxyImageUrl(skin.image)}
                  alt={skin.skinName}
                  className="mb-1 h-[72px] w-[96px] object-contain"
                  draggable={false}
                />
                <p className="w-full truncate text-center text-[11px] font-semibold leading-tight">
                  {skin.skinName}
                </p>
                <p className="w-full truncate text-center text-[10px] text-muted">
                  {skin.weaponName}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <button
        type="button"
        disabled={!canSpin}
        onClick={spin}
        className="inline-flex h-[52px] min-w-[240px] items-center justify-center rounded-[20px] border border-stroke bg-white/5 px-8 text-base font-bold text-primary transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {spinning ? "Крутим..." : "Симулировать открытие"}
      </button>

      {showResult && winner && (
        <div
          className={`card-island relative flex w-full max-w-md flex-col items-center gap-3 overflow-hidden p-5 text-center ${
            bigWin ? "big-win-overlay border-[#FFD700]/55 shadow-[0_0_40px_rgba(255,215,0,0.25)]" : "animate-[fade-in_0.3s_ease-out]"
          }`}
        >
          {bigWin && (
            <>
              <div
                className="big-win-burst pointer-events-none absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  background:
                    "radial-gradient(circle, rgba(255,215,0,0.45) 0%, rgba(150,79,255,0.2) 45%, transparent 70%)",
                }}
              />
              {PARTICLES.map((p, i) => (
                <span
                  key={i}
                  className="big-win-particle pointer-events-none absolute left-1/2 top-[42%] h-2.5 w-2.5 rounded-full"
                  style={
                    {
                      background: p.color,
                      boxShadow: `0 0 10px ${p.color}`,
                      animationDelay: `${i * 0.04}s`,
                      ["--dx" as string]: p.dx,
                      ["--dy" as string]: p.dy,
                    } as CSSProperties
                  }
                />
              ))}
            </>
          )}

          <p
            className={`relative z-10 text-sm font-black uppercase tracking-[0.2em] ${
              bigWin
                ? "big-win-title font-[family-name:var(--font-unbounded)] text-xl text-[#FFD700] md:text-2xl"
                : "text-accent-bright"
            }`}
          >
            {bigWin ? "Big Win!" : "Выпало"}
          </p>

          {bigWin && multiplier != null && (
            <p className="relative z-10 rounded-full border border-[#FFD700]/40 bg-[#FFD700]/10 px-3 py-1 text-xs font-bold text-[#FFD700]">
              ×{multiplier.toFixed(1)} от цены сокровища
            </p>
          )}

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={proxyImageUrl(winner.image)}
            alt={winner.name}
            className={`relative z-10 h-28 w-auto object-contain ${
              bigWin
                ? "drop-shadow-[0_0_28px_rgba(255,215,0,0.55)]"
                : "drop-shadow-[0_8px_24px_rgba(150,79,255,0.35)]"
            }`}
          />
          <div className="relative z-10">
            <p className="text-lg font-bold">{winner.skinName}</p>
            <p className="text-sm text-secondary">{winner.weaponName}</p>
            <p
              className={`mt-1 text-sm font-bold ${
                bigWin ? "text-[#FFD700]" : "text-accent-bright"
              }`}
            >
              {centsToDisplay(
                currency === "RUB" ? winner.priceRub : winner.priceUsd,
                currency,
              )}
            </p>
          </div>
          <p className="relative z-10 text-xs text-muted">
            Только симуляция — баланс и вывод не используются
          </p>
        </div>
      )}
    </div>
  );
}
