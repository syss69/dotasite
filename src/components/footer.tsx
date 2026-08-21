import Link from "next/link";
import { FOOTER_CTA, FOOTER_NOTE, FOOTER_SECTIONS } from "@/lib/footer";

export function Footer() {
  return (
    <footer className="relative mt-16 overflow-hidden border-t border-stroke bg-island/40">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(60% 80% at 0% 100%, rgba(150,79,255,0.12) 0%, transparent 55%), radial-gradient(50% 60% at 100% 0%, rgba(177,124,255,0.08) 0%, transparent 50%)",
        }}
      />

      <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-10 md:px-6 md:py-14">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex max-w-md flex-col gap-3">
            <Link href="/" className="flex items-center gap-2 w-fit">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#6945AD] to-[#964FFF] text-xs font-black">
                D4
              </span>
              <span className="font-[family-name:var(--font-unbounded)] text-sm font-bold">
                dota<span className="text-accent-bright">drop4ik</span>
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-muted md:text-sm">{FOOTER_NOTE}</p>
          </div>

          <div className="flex w-full max-w-md flex-col gap-2 sm:flex-row">
            <Link
              href={FOOTER_CTA.support.href}
              className="btn-accent inline-flex h-12 flex-1 items-center justify-center text-sm uppercase"
            >
              {FOOTER_CTA.support.label}
            </Link>
            <Link
              href={FOOTER_CTA.partnership.href}
              className="inline-flex h-12 flex-1 items-center justify-center rounded-[20px] border border-accent/40 bg-accent/10 text-sm font-bold uppercase text-accent-bright transition-colors hover:bg-accent/20"
            >
              {FOOTER_CTA.partnership.label}
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          {FOOTER_SECTIONS.map((section) => (
            <div key={section.title} className="flex flex-col gap-2">
              <p className="text-sm font-semibold text-primary">{section.title}</p>
              {section.links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="w-fit text-sm font-medium text-secondary transition-colors hover:text-primary"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
        </div>

        <p className="text-center text-xs text-muted">
          © {new Date().getFullYear()} Dota Drop4ik. Не связан с Valve Corporation.
        </p>
      </div>
    </footer>
  );
}
