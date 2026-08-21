"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCurrency } from "./currency-provider";

const NAV = [
  { href: "/", label: "Сокровища" },
  { href: "/maintenance", label: "Апгрейд" },
  { href: "/maintenance", label: "Бонусы" },
];

export function Header() {
  const pathname = usePathname();
  const { currency, setCurrency } = useCurrency();

  return (
    <header className="sticky top-0 z-50 border-b border-stroke bg-canvas/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:h-[72px] md:px-6">
        <div className="flex items-center gap-6 md:gap-10">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#6945AD] to-[#964FFF] text-xs font-black shadow-[0_0_20px_rgba(150,79,255,0.35)]">
              D4
            </span>
            <span className="font-[family-name:var(--font-unbounded)] text-sm font-bold tracking-tight md:text-base">
              dota<span className="text-accent-bright">drop4ik</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 sm:flex">
            {NAV.map((item) => {
              const active = item.href === "/" && pathname === "/";
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`rounded-xl px-3 py-2 text-sm font-semibold transition-colors md:px-4 ${
                    active
                      ? "bg-white/5 text-primary"
                      : "text-secondary hover:text-primary"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          <div className="flex rounded-2xl border border-stroke bg-white/5 p-1">
            {(["USD", "RUB"] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCurrency(c)}
                className={`rounded-xl px-2.5 py-1.5 text-xs font-bold transition-colors md:px-3 md:text-sm ${
                  currency === c
                    ? "bg-white/10 text-primary"
                    : "text-muted hover:text-secondary"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <Link
            href="/maintenance"
            className="btn-accent inline-flex h-[40px] items-center px-4 text-sm md:h-[46px] md:px-6"
          >
            Войти
          </Link>
        </div>
      </div>
    </header>
  );
}
