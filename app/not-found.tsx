"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/providers";

export default function NotFound() {
  const { t } = useLanguage();

  return (
    <div className="mx-auto w-full max-w-site px-gutter py-section">
      <p className="text-xs text-muted-foreground">404</p>
      <h1 className="mb-8 max-w-200 text-[clamp(2rem,5vw,4rem)]">
        {t.missing}
      </h1>
      <Button asChild>
        <Link href="/">{t.back}</Link>
      </Button>
    </div>
  );
}
