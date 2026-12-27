"use client";

import Link from "next/link";
import Image from "next/image";
import { locales } from "@/lib/i18n";

import { useLanguage } from "@/components/providers";
import { ThemeToggle } from "@/components/theme-toggle";

import { Globe2, ChevronDown } from "lucide-react";

export function Header() {
  const { locale, t } = useLanguage();

  function changeLanguage(value: string) {
    document.cookie = `techsaws-locale=${value}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
    window.location.reload();
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-transparent">
      <div className="mx-auto w-full max-w-site px-gutter flex h-header items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-1 text-[clamp(1.25rem,2.5vw,1.9rem)] font-[750] tracking-[-0.065em] text-black dark:text-white"
          aria-label={`Techsaws® — ${t.home}`}
          dir="ltr"
        >
          <span
            className="relative me-1 size-8 shrink-0 sm:size-10"
            aria-hidden="true"
          >
            <Image
              src="/favicons/logo.png"
              alt=""
              fill
              sizes="(min-width: 640px) 40px, 32px"
              className="object-contain dark:hidden"
            />
            <Image
              src="/favicons/logo-dark.png"
              alt=""
              fill
              sizes="(min-width: 640px) 40px, 32px"
              className="hidden object-contain dark:block"
            />
          </span>
          <span className="inline-flex items-baseline gap-[0.08em] whitespace-nowrap">
            Techsaws
            <span
              data-brand-mark
              className="relative top-[-0.7em] shrink-0 text-[0.4em] font-semibold leading-none tracking-normal"
            >
              ®
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-2 max-[380px]:gap-[0.2rem] min-[900px]:gap-4">
          <div className="relative flex items-center gap-[0.4rem] text-muted-foreground">
            <Globe2
              className="max-[380px]:hidden"
              size={16}
              aria-hidden="true"
            />
            <select
              className="min-h-11 max-w-25 appearance-none border-0 bg-transparent ps-1 pe-5 text-xs text-foreground"
              aria-label={t.language}
              value={locale}
              onChange={(e) => changeLanguage(e.target.value)}
            >
              {locales.map((l) => (
                <option
                  className="bg-popover text-popover-foreground"
                  key={l.code}
                  value={l.code}
                  lang={l.lang}
                >
                  {l.name}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute inset-e-1"
              size={12}
              aria-hidden="true"
            />
          </div>
          <span className="h-4.5 border-s" />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
