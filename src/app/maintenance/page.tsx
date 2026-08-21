import Link from "next/link";

export default function MaintenancePage() {
  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-lg flex-col items-center justify-center gap-6 px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6945AD] to-[#964FFF] text-2xl shadow-[0_0_40px_rgba(150,79,255,0.4)]">
        ⚙
      </div>
      <h1 className="heading-gradient font-[family-name:var(--font-unbounded)] text-2xl font-black uppercase md:text-3xl">
        Технические работы
      </h1>
      <p className="text-base text-secondary md:text-lg">
        Извините, проводим технические работы. Зайдите чуть позже — скоро всё
        снова заработает.
      </p>
      <Link
        href="/"
        className="btn-accent inline-flex h-[52px] items-center justify-center px-8 text-sm"
      >
        На главную
      </Link>
    </div>
  );
}
