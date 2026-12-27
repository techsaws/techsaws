import type { Locale } from "@/lib/i18n";

// Add real project copy in all supported languages. No invented client work.
export type PortfolioProject = {
  id: string;
  title?: Record<Locale, string>;
  category?: Record<Locale, string>;
  image?: string;
  href?: string;
};

export const portfolioProjects: readonly PortfolioProject[] = Array.from(
  { length: 7 },
  (_, index) => ({ id: `portfolio-${index + 1}` }),
);
