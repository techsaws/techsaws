"use client";
import { useSyncExternalStore, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/providers";
const subscribe = () => () => {};
export function ThemeToggle() {
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const { resolvedTheme, setTheme } = useTheme();
  const { t } = useLanguage();
  const dark = !mounted || resolvedTheme === "dark";
  async function toggle(event: MouseEvent<HTMLButtonElement>) {
    const next = dark ? "light" : "dark";
    if (
      !document.startViewTransition ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setTheme(next);
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.detail === 0 ? rect.x + rect.width / 2 : event.clientX;
    const y = event.detail === 0 ? rect.y + rect.height / 2 : event.clientY;
    const radius = Math.hypot(
      Math.max(x, innerWidth - x),
      Math.max(y, innerHeight - y),
    );
    try {
      const transition = document.startViewTransition(() => {
        flushSync(() => setTheme(next));
      });
      await transition.ready;
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 280,
          easing: "ease-out",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    } catch {
      setTheme(next);
    }
  }
  return (
    <Button
      variant="ghost"
      size="icon"
      disabled={!mounted}
      onClick={toggle}
      aria-label={dark ? t.light : t.dark}
      title={dark ? t.light : t.dark}
    >
      {mounted && !dark ? <Moon size={18} /> : <Sun size={18} />}
    </Button>
  );
}
