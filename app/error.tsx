"use client";

import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/providers";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useLanguage();

  return (
    <div className="mx-auto w-full max-w-site px-gutter py-section">
      <p className="text-xs text-muted-foreground">Techsaws®</p>
      <h1 className="mb-8 max-w-200 text-[clamp(2rem,5vw,4rem)]">{t.error}</h1>
      <Button onClick={reset}>{t.retry}</Button>
    </div>
  );
}
