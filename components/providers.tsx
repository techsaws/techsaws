"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { ThemeProvider } from "next-themes";
import { MotionConfig, useReducedMotion } from "framer-motion";
import Lenis from "lenis";
import { dictionaries, type Locale } from "@/lib/i18n";

import { motionTokens } from "@/lib/motion";

const LanguageContext = createContext<Locale>("en");

export function useLanguage() {
  const locale = useContext(LanguageContext);

  return { locale, t: dictionaries[locale] };
}

function SmoothScroll() {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced || !window.matchMedia("(pointer: fine)").matches) return;
    const lenis = new Lenis({ autoRaf: true, duration: 0.85, anchors: true });
    return () => lenis.destroy();
  }, [reduced]);

  return null;
}

export function Providers({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  return (
    <LanguageContext.Provider value={locale}>
      <ThemeProvider
        attribute="class"
        defaultTheme="dark"
        enableSystem
        enableColorScheme
      >
        <MotionConfig
          reducedMotion="user"
          transition={{
            duration: motionTokens.duration,
            ease: motionTokens.ease,
          }}
        >
          <SmoothScroll />
          {children}
        </MotionConfig>
      </ThemeProvider>
    </LanguageContext.Provider>
  );
}
