"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { proxyImageUrl } from "@/lib/format";
import { rarityGlow } from "@/lib/rarity";
import type { LiveSkin } from "@/lib/types";

type Filter = "all" | "expensive";

function pickWeighted(pool: LiveSkin[], filter: Filter): LiveSkin | null {
  if (!pool.length) return null;
  const expensive = pool.filter((s) => s.isExpensive);
  const cheap = pool.filter((s) => !s.isExpensive);

  if (filter === "expensive") {
    if (!expensive.length) return null;
    return expensive[Math.floor(Math.random() * expensive.length)];
  }

  // "Все": ~80% cheap / 20% expensive so лента не выглядит как витрина ножей
  const useCheap = cheap.length > 0 && (expensive.length === 0 || Math.random() < 0.8);
  const lane = useCheap ? cheap : expensive.length ? expensive : cheap;
  if (!lane.length) return null;
  return lane[Math.floor(Math.random() * lane.length)];
}

export function LiveFeed() {
  const [skins, setSkins] = useState<LiveSkin[]>([]);
  const [pool, setPool] = useState<LiveSkin[]>([]);
  const [skinsAllSeed, setSkinsAllSeed] = useState<LiveSkin[]>([]);
  const [online, setOnline] = useState(0);
  const [filter, setFilter] = useState<Filter>("expensive");
  const poolRef = useRef<LiveSkin[]>([]);
  const filterRef = useRef<Filter>("expensive");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/live")
      .then((r) => r.json())
      .then(
        (data: {
          skins: LiveSkin[];
          skinsAll?: LiveSkin[];
          pool: LiveSkin[];
          online: number;
        }) => {
          if (cancelled) return;
          setPool(data.pool ?? []);
          poolRef.current = data.pool ?? [];
          setSkinsAllSeed(data.skinsAll ?? []);
          setOnline(data.online ?? 150);
          setSkins((data.skins ?? []).slice(0, 20));
        },
      )
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    filterRef.current = filter;
    const source = poolRef.current;
    if (filter === "expensive") {
      const rich = source.filter((s) => s.isExpensive);
      setSkins(
        (rich.length ? rich : source).slice(0, 20).map((s, i) => ({
          ...s,
          uniqueId: `${s.id}-filter-expensive-${i}-${Date.now()}`,
        })),
      );
      return;
    }

    const seed = skinsAllSeed.length
      ? skinsAllSeed
      : [
          ...source.filter((s) => !s.isExpensive).slice(0, 16),
          ...source.filter((s) => s.isExpensive).slice(0, 4),
        ];
    setSkins(
      seed.slice(0, 20).map((s, i) => ({
        ...s,
        uniqueId: `${s.id}-filter-all-${i}-${Date.now()}`,
      })),
    );
  }, [filter, skinsAllSeed]);

  useEffect(() => {
    if (!pool.length) return;
    const tick = () => {
      const pick = pickWeighted(poolRef.current, filterRef.current);
      if (!pick) return;
      const next: LiveSkin = {
        ...pick,
        uniqueId: `${pick.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      };
      setSkins((prev) => [next, ...prev].slice(0, 24));
      setOnline((o) => {
        const delta = Math.floor(Math.random() * 7) - 3;
        return Math.max(80, Math.min(320, o + delta));
      });
    };

    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      const delay = 2000 + Math.random() * 3000;
      timer = setTimeout(() => {
        tick();
        schedule();
      }, delay);
    };
    schedule();
    return () => clearTimeout(timer);
  }, [pool.length]);

  const visible = useMemo(() => skins.slice(0, 18), [skins]);

  return (
    <div className="relative flex items-center gap-1 overflow-hidden pl-2 md:pl-3">
      <div className="flex h-[98px] w-[96px] shrink-0 flex-col gap-1 md:h-[112px] md:w-[112px]">
        <div
          className="flex h-9 items-center justify-center gap-1.5 rounded-2xl border border-[rgba(0,137,59,0.2)] text-green md:h-11"
          style={{
            background:
              "radial-gradient(88.8px 78.7px at 22.2px 22px, rgba(0, 184, 95, 0.05) 10.96%, rgba(0, 201, 104, 0.45) 100%), rgba(0, 137, 71, 0.05)",
          }}
          title="Онлайн"
        >
          <span className="h-2 w-2 rounded-full bg-green shadow-[0_0_8px_#8affc7]" />
          <span className="text-sm font-semibold">{online || "—"}</span>
        </div>

        <div className="card-island flex min-h-0 flex-1 gap-1 p-1">
          {(
            [
              { id: "all" as const, label: "Все", icon: "◈" },
              { id: "expensive" as const, label: "Дорогие", icon: "◆" },
            ] as const
          ).map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                title={f.label}
                aria-label={f.label}
                onClick={() => setFilter(f.id)}
                className={`flex flex-1 items-center justify-center rounded-xl text-base transition-colors ${
                  active
                    ? f.id === "expensive"
                      ? "border border-white/10 bg-white/10 text-accent"
                      : "border border-white/10 bg-white/10 text-primary"
                    : "text-muted hover:text-secondary"
                }`}
              >
                {f.icon}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex min-w-0 flex-1 gap-1 overflow-hidden">
        {visible.map((skin) => (
          <div
            key={skin.uniqueId}
            className="card-island animate-drop-in relative h-[98px] w-[104px] shrink-0 overflow-hidden md:h-[112px] md:w-[164px]"
            style={{ backgroundImage: rarityGlow(skin.rarity), backgroundSize: "cover" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={proxyImageUrl(skin.image)}
              alt={skin.name}
              className="absolute left-1/2 top-1.5 h-[54px] w-[72px] -translate-x-1/2 object-contain md:top-2 md:h-[69px] md:w-[92px]"
              loading="lazy"
            />
            <div className="absolute bottom-1.5 left-2 right-2 md:bottom-2 md:left-4">
              <p className="truncate text-sm font-semibold leading-tight">{skin.skinName}</p>
              <p className="hidden truncate text-xs text-muted md:block">{skin.weaponName}</p>
            </div>
          </div>
        ))}
        {!visible.length && (
          <div className="flex h-[98px] items-center px-4 text-sm text-muted md:h-[112px]">
            Загрузка ленты...
          </div>
        )}
      </div>

      <div className="pointer-events-none absolute inset-y-0 right-0 w-[60px] bg-gradient-to-l from-canvas to-transparent md:w-[120px]" />
    </div>
  );
}
