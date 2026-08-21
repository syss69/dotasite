import Link from "next/link";
import type { ReactNode } from "react";

export function DocPage({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-10 md:px-6 md:py-14">
      <Link href="/" className="w-fit text-sm font-semibold text-secondary hover:text-primary">
        ← На главную
      </Link>
      <h1 className="heading-gradient font-[family-name:var(--font-unbounded)] text-2xl font-black uppercase md:text-4xl">
        {title}
      </h1>
      <div className="flex flex-col gap-4 text-sm leading-relaxed text-secondary md:text-base">
        {children}
      </div>
    </div>
  );
}
