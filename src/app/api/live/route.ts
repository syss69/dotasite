import { NextResponse } from "next/server";
import { getLiveSkinPool } from "@/lib/catalog";

export const dynamic = "force-dynamic";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export async function GET() {
  try {
    const pool = await getLiveSkinPool();
    const cheap = shuffle(pool.filter((s) => !s.isExpensive));
    const rich = shuffle(pool.filter((s) => s.isExpensive));

    // Default "Дорогие" tab: only expensive. Also send cheap-biased "all" seed.
    const initialExpensive = rich.slice(0, 18).map((s, i) => ({
      ...s,
      uniqueId: `${s.id}-init-exp-${i}-${Date.now()}`,
    }));
    const initialAll = [
      ...cheap.slice(0, 16),
      ...rich.slice(0, 4),
    ]
      .sort(() => Math.random() - 0.5)
      .slice(0, 20)
      .map((s, i) => ({
        ...s,
        uniqueId: `${s.id}-init-all-${i}-${Date.now()}`,
      }));

    const online = 120 + Math.floor(Math.random() * 80);
    return NextResponse.json({
      skins: initialExpensive,
      skinsAll: initialAll,
      pool,
      online,
      stats: {
        cheap: cheap.length,
        expensive: rich.length,
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { skins: [], skinsAll: [], pool: [], online: 0 },
      { status: 500 },
    );
  }
}
