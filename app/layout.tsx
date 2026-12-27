import type { Metadata } from "next";
import { cookies } from "next/headers";
import { dictionaries, getLocale, locales } from "@/lib/i18n";

import { Providers } from "@/components/providers";
import { Header } from "@/components/layouts/header";

import "lenis/dist/lenis.css";
import "@fontsource-variable/manrope";
import "@fontsource-variable/noto-sans-arabic";
import "@/styles/globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const locale = getLocale((await cookies()).get("techsaws-locale")?.value);
  return {
    title: {
      default: "Techsaws® — We Build. We Brand. We Break Boundaries.",
      template: "%s | Techsaws®",
    },
    description: dictionaries[locale].description,
    applicationName: "Techsaws®",
    icons: {
      icon: [
        {
          url: "/favicons/logo.png",
          type: "image/png",
          media: "(prefers-color-scheme: light)",
        },
        {
          url: "/favicons/logo-dark.png",
          type: "image/png",
          media: "(prefers-color-scheme: dark)",
        },
      ],
      shortcut: "/favicons/favicon.ico",
      apple: "/favicons/apple-icon.png",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const locale = getLocale((await cookies()).get("techsaws-locale")?.value);
  const language = locales.find((l) => l.code === locale)!;

  return (
    <html lang={language.lang} dir={language.dir} suppressHydrationWarning>
      <body>
        <Providers locale={locale}>
          <a
            className="fixed start-4 top-4 z-100 -translate-y-[200%] bg-primary p-4 text-primary-foreground focus:translate-y-0"
            href="#main"
          >
            {dictionaries[locale].skip}
          </a>
          <Header />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}
