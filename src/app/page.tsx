import { LiveFeed } from "@/components/live-feed";
import { CaseCatalog } from "@/components/case-catalog";
import { getCaseSections } from "@/lib/catalog";

export const revalidate = 300;

export default async function HomePage() {
  const sections = await getCaseSections().catch(() => []);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-0 py-4 md:gap-10 md:px-6 md:py-6">
      <LiveFeed />

      <div className="px-4 md:px-0">
        <div className="mb-8 flex flex-col gap-2 md:mb-10">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent-bright">
            dotadrop4ik
          </p>
          <h1 className="heading-gradient font-[family-name:var(--font-unbounded)] text-2xl font-black uppercase md:text-4xl">
            Сокровища Dota 2
          </h1>
          <p className="max-w-xl text-sm text-secondary md:text-base">
            Выбирай сокровище, смотри содержимое и готовься к дропу. Вход временно
            на техобслуживании — витрина уже работает.
          </p>
        </div>

        {sections.length ? (
          <CaseCatalog sections={sections} />
        ) : (
          <div className="card-island p-8 text-center text-secondary">
            Не удалось загрузить каталог сокровищ. Обновите страницу чуть позже.
          </div>
        )}
      </div>
    </div>
  );
}
