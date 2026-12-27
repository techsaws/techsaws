import type { Locale } from "@/lib/i18n";

export type PortfolioProject = {
  id: string;
  title?: Record<Locale, string>;
  category?: Record<Locale, string>;
  image: string;
  href?: string;
};

export const portfolioProjects: readonly PortfolioProject[] = Array.from(
  { length: 18 },
  (_, index) => ({
    id: `portfolio-${index + 1}`,
    image: `/images/projects/project-${String(index + 1).padStart(2, "0")}.webp`,
  }),
);
