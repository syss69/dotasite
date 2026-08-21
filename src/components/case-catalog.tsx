"use client";

import { CaseCardView } from "./case-card";
import type { CaseSection } from "@/lib/types";

export function CaseCatalog({ sections }: { sections: CaseSection[] }) {
  return (
    <div className="flex flex-col gap-10 md:gap-14">
      {sections.map((section) =>
        section.cases.length ? (
          <section key={section.id} className="flex flex-col gap-5">
            <h2 className="heading-gradient font-[family-name:var(--font-unbounded)] text-xl font-black uppercase tracking-wide md:text-3xl">
              {section.title}
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 md:gap-4">
              {section.cases.map((item) => (
                <CaseCardView key={item.id} item={item} />
              ))}
            </div>
          </section>
        ) : null,
      )}
    </div>
  );
}
