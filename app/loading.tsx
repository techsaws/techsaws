"use client";

import { useLanguage } from "@/components/providers";

export default function Loading() {
  const { t } = useLanguage();

  return (
    <div className="h-hero" role="status" aria-label={t.loading}>
      <span className="sr-only">{t.loading}</span>
    </div>
  );
}
