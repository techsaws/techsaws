"use client";

import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useEffect, useRef, useState, type RefObject } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { useLanguage } from "@/components/providers";
import { Button } from "@/components/ui/button";
import type { PortfolioProject } from "@/lib/portfolio";

gsap.registerPlugin(useGSAP);

type OrbitMode = "idle" | "dragging" | "rotating" | "focused";
type Selection = { mode: OrbitMode; index: number | null };
type OrbitController = {
  select: (index: number) => void;
  dismiss: (restoreFocus?: boolean) => void;
  setRunning: (running: boolean) => void;
};
const turn = Math.PI * 2;

export function PortfolioOrbit({
  projects,
  modelRef,
  running,
  reduced,
}: {
  projects: readonly PortfolioProject[];
  modelRef: RefObject<HTMLDivElement | null>;
  running: boolean;
  reduced: boolean;
}) {
  const { locale, t } = useLanguage();
  const root = useRef<HTMLDivElement>(null);
  const controller = useRef<OrbitController | null>(null);
  const runningRef = useRef(running);
  const suppressFocus = useRef(false);
  const [selection, setSelection] = useState<Selection>({
    mode: "idle",
    index: null,
  });

  useGSAP(
    () => {
      const element = root.current;
      const hero = element?.parentElement;
      if (!element || !hero || !projects.length) return;
      const cards = Array.from(
        element.querySelectorAll<HTMLElement>("[data-portfolio-card]"),
      );
      const planes = Array.from(
        element.querySelectorAll<HTMLElement>("[data-orbit-plane]"),
      );
      const buttons = Array.from(
        element.querySelectorAll<HTMLButtonElement>("[data-project-button]"),
      );
      const pose = { angle: 0.35, focus: 0 };
      let mode: OrbitMode = "idle";
      let active: number | null = null;
      let enabled = runningRef.current;
      let tween: gsap.core.Tween | null = null;
      let modelTween: gsap.core.Tween | null = null;
      let hoverTimer: ReturnType<typeof setTimeout> | undefined;
      let suppressClickUntil = 0;
      let width = hero.clientWidth;
      let height = hero.clientHeight;
      let cardWidth = cards[0].offsetWidth;
      let drag: {
        id: number;
        x: number;
        y: number;
        lastX: number;
        lastTime: number;
        velocity: number;
        moved: boolean;
      } | null = null;

      const clearHover = () => {
        clearTimeout(hoverTimer);
        hoverTimer = undefined;
      };
      const publish = (next: OrbitMode, index: number | null) => {
        mode = next;
        setSelection({ mode: next, index });
      };
      const draw = () => {
        const mobile = width < 768;
        const tablet = width >= 768 && width < 1024;

        const perspective = Math.max(900, Math.min(1800, width * 1.25));

        // Responsive orbital dimensions.
        const radiusX = Math.min(
          width * (mobile ? 0.32 : tablet ? 0.34 : 0.36),
          height * 0.85,
        );

        const radiusY = height * (mobile ? 0.09 : 0.13);

        const radiusZ = Math.min(radiusX * 0.7, mobile ? 120 : 340);

        // Orbit around the model's chest and shoulders.
        const centerY = height * (mobile ? 0.64 : 0.6);

        const focalZ = 90;

        const focalWidth = Math.min(width - 40, height * 0.8, 640);

        cards.forEach((card, index) => {
          const angle = pose.angle + (index / cards.length) * turn;

          const sin = Math.sin(angle);
          const cos = Math.cos(angle);

          const depth = (cos + 1) / 2;

          const blend = active === index ? pose.focus : 0;

          // Elliptical orbit in three-dimensional space.
          const x = radiusX * sin * (1 - blend);

          const y =
            (centerY + cos * radiusY) * (1 - blend) + height * 0.56 * blend;

          const z = radiusZ * cos * (1 - blend) + focalZ * blend;

          // Cards remain readable while following the orbit.
          const rotateY = -sin * 32 * (1 - blend);
          const rotateZ = -sin * 7 * (1 - blend);

          const scale =
            (0.72 + depth * 0.28) * (1 - blend) +
            (focalWidth / Math.max(cardWidth, 1)) *
              (1 - focalZ / perspective) *
              blend;

          const opacity =
            active === index
              ? 0.65 + depth * 0.35 + (1 - depth) * blend * 0.35
              : (0.38 + depth * 0.62) * (1 - pose.focus * 0.78);

          // Critical: cards must cross the model's z-index.
          const layer =
            active === index && pose.focus > 0
              ? 60
              : cos >= 0
                ? 21 + Math.round(depth * 18)
                : 2 + Math.round(depth * 16);

          planes[index].style.perspective = `${perspective}px`;

          planes[index].style.zIndex = String(layer);

          card.style.transform = `
      translate3d(${x}px, ${y}px, ${z}px)
      translate(-50%, -50%)
      rotateY(${rotateY}deg)
      rotateZ(${rotateZ}deg)
      scale(${scale})
    `;

          card.style.opacity = String(opacity);
        });
      };
      const measure = () => {
        width = hero.clientWidth;
        height = hero.clientHeight;
        cardWidth = cards[0].offsetWidth;
        const focusedWidth = Math.min(width - 40, height * 0.8, 640);
        element.style.setProperty("--orbit-focus-width", `${focusedWidth}px`);
        element.style.setProperty(
          "--orbit-focus-height",
          `${(focusedWidth * 10) / 16}px`,
        );
        draw();
      };
      const modelFocus = (focused: boolean) => {
        modelTween?.kill();

        if (!modelRef.current) return;

        modelTween = gsap.to(modelRef.current, {
          filter: focused ? `blur(${width < 768 ? 5 : 10}px)` : "blur(0px)",

          opacity: focused ? 0.55 : 1,

          duration: reduced ? 0 : 0.65,

          ease: "power3.inOut",

          paused: !enabled,
        });
      };
      const idle = () => {
        tween?.kill();
        publish("idle", null);
        if (!reduced)
          tween = gsap.to(pose, {
            angle: pose.angle + turn,
            duration: 36,
            ease: "none",
            repeat: -1,
            paused: !enabled,
            onUpdate: draw,
          });
      };
      const select = (index: number) => {
        if (drag?.moved || !cards[index]) return;
        clearHover();
        tween?.kill();
        active = index;
        publish("rotating", index);
        modelFocus(true);
        const target = (-index / cards.length) * turn;
        const delta = Math.atan2(
          Math.sin(target - pose.angle),
          Math.cos(target - pose.angle),
        );
        tween = gsap.to(pose, {
          angle: pose.angle + delta,
          focus: 1,
          duration: reduced ? 0 : 0.6,
          ease: "power3.inOut",
          paused: !enabled,
          onUpdate: draw,
          onComplete: () => publish("focused", index),
        });
      };
      const dismiss = (restoreFocus = false) => {
        clearHover();
        if (active === null) return;
        const previous = active;
        tween?.kill();
        publish("rotating", previous);
        modelFocus(false);
        tween = gsap.to(pose, {
          focus: 0,
          duration: reduced ? 0 : 0.55,
          ease: "power2.inOut",
          paused: !enabled,
          onUpdate: draw,
          onComplete: () => {
            active = null;
            draw();
            idle();
          },
        });
        if (restoreFocus) {
          suppressFocus.current = true;
          buttons[previous].focus({ preventScroll: true });
          suppressFocus.current = false;
        }
      };
      controller.current = {
        select,
        dismiss,
        setRunning: (value) => {
          enabled = value;
          tween?.paused(!value);
          modelTween?.paused(!value);
        },
      };

      const over = (event: PointerEvent) => {
        if (event.pointerType !== "mouse" || mode !== "idle") return;
        const target = (event.target as Element).closest<HTMLElement>(
          "[data-project-button]",
        );
        if (!target) return;
        clearHover();
        tween?.timeScale(0.25);
        hoverTimer = setTimeout(
          () => select(Number(target.dataset.projectButton)),
          260,
        );
      };
      const out = (event: PointerEvent) => {
        const target = (event.target as Element).closest(
          "[data-project-button]",
        );
        if (target?.contains(event.relatedTarget as Node)) return;
        clearHover();
        if (mode === "idle") tween?.timeScale(1);
      };
      const down = (event: PointerEvent) => {
        if (event.button !== 0 || !enabled) return;
        if ((event.target as Element).closest("[data-orbit-action]")) return;
        clearHover();
        drag = {
          id: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          lastX: event.clientX,
          lastTime: event.timeStamp,
          velocity: 0,
          moved: false,
        };
      };
      const move = (event: PointerEvent) => {
        if (!drag || drag.id !== event.pointerId) return;
        const dx = event.clientX - drag.x;
        const dy = event.clientY - drag.y;
        if (!drag.moved) {
          if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) {
            drag = null;
            return;
          }
          if (Math.abs(dx) < 8) return;
          drag.moved = true;
          tween?.kill();
          active = null;
          pose.focus = 0;
          modelFocus(false);
          publish("dragging", null);
          element.setPointerCapture(event.pointerId);
        }
        event.preventDefault();
        const elapsed = Math.max(8, event.timeStamp - drag.lastTime);
        const delta =
          ((event.clientX - drag.lastX) / Math.max(width * 0.65, 280)) *
          Math.PI;
        pose.angle += delta;
        drag.velocity = (delta / elapsed) * 1000;
        drag.lastX = event.clientX;
        drag.lastTime = event.timeStamp;
        draw();
      };
      const up = (event: PointerEvent) => {
        if (!drag || drag.id !== event.pointerId) return;
        const ended = drag;
        drag = null;
        if (element.hasPointerCapture(event.pointerId))
          element.releasePointerCapture(event.pointerId);
        if (!ended.moved) {
          if (!(event.target as Element).closest("[data-project-button]"))
            dismiss();
          return;
        }
        suppressClickUntil = performance.now() + 350;
        const momentum =
          reduced || event.type === "pointercancel"
            ? 0
            : Math.max(-1.2, Math.min(1.2, ended.velocity * 0.2));
        publish("rotating", null);
        tween = gsap.to(pose, {
          angle: pose.angle + momentum,
          duration: reduced ? 0 : 0.65,
          ease: "power3.out",
          paused: !enabled,
          onUpdate: draw,
          onComplete: idle,
        });
      };
      const click = (event: MouseEvent) => {
        if (performance.now() < suppressClickUntil) {
          event.preventDefault();
          event.stopImmediatePropagation();
          return;
        }
        const target = (event.target as Element).closest<HTMLElement>(
          "[data-project-button]",
        );
        if (target) select(Number(target.dataset.projectButton));
      };
      const outside = (event: PointerEvent) => {
        if (!element.contains(event.target as Node)) dismiss();
      };
      element.addEventListener("pointerover", over);
      element.addEventListener("pointerout", out);
      element.addEventListener("pointerdown", down);
      element.addEventListener("pointermove", move);
      element.addEventListener("pointerup", up);
      element.addEventListener("pointercancel", up);
      element.addEventListener("click", click, true);
      document.addEventListener("pointerdown", outside);
      const observer = new ResizeObserver(measure);
      observer.observe(hero);
      measure();
      idle();
      return () => {
        clearHover();
        tween?.kill();
        modelTween?.kill();
        observer.disconnect();
        element.removeEventListener("pointerover", over);
        element.removeEventListener("pointerout", out);
        element.removeEventListener("pointerdown", down);
        element.removeEventListener("pointermove", move);
        element.removeEventListener("pointerup", up);
        element.removeEventListener("pointercancel", up);
        element.removeEventListener("click", click, true);
        document.removeEventListener("pointerdown", outside);
        if (drag && element.hasPointerCapture(drag.id))
          element.releasePointerCapture(drag.id);
        if (modelRef.current)
          gsap.set(modelRef.current, { clearProps: "filter,opacity" });
        controller.current = null;
      };
    },
    {
      scope: root,
      dependencies: [projects, reduced, modelRef],
      revertOnUpdate: true,
    },
  );

  useEffect(() => {
    runningRef.current = running;
    controller.current?.setRunning(running);
  }, [running, reduced]);

  const selectFromKeyboard = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      controller.current?.dismiss(true);
    }
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const next =
        ((selection.index ?? 0) + direction + projects.length) %
        projects.length;
      controller.current?.select(next);
      suppressFocus.current = true;
      root.current
        ?.querySelector<HTMLButtonElement>(`[data-project-button="${next}"]`)
        ?.focus({ preventScroll: true });
      suppressFocus.current = false;
    }
  };

  return (
    <div
      ref={root}
      data-orbit-mode={selection.mode}
      role="region"
      aria-label={t.portfolio}
      aria-describedby="orbit-help"
      className="absolute inset-0 touch-pan-y"
      onKeyDown={selectFromKeyboard}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node))
          controller.current?.dismiss();
      }}
    >
      <p id="orbit-help" className="sr-only">
        {t.orbitHelp}
      </p>
      {projects.map((project, index) => {
        const title =
          project.title?.[locale] ??
          `${t.projectPreview} ${new Intl.NumberFormat(locale).format(index + 1)}`;
        const active = selection.index === index;
        return (
          <div
            key={project.id}
            data-orbit-plane
            className="pointer-events-none absolute inset-0 perspective-origin-[50%_56%]"
          >
            <div
              data-portfolio-card
              className="pointer-events-auto absolute top-0 left-1/2 aspect-16/10 w-[clamp(6.5rem,16vw,18rem)] rounded-xl border border-border bg-card text-card-foreground shadow-xl shadow-black/10 opacity-0 transform-3d backface-hidden
"
            >
              <button
                type="button"
                data-project-button={index}
                aria-label={title}
                aria-expanded={active}
                className="relative block size-full overflow-hidden rounded-[inherit] text-start focus-visible:outline-offset-4"
                onFocus={() => {
                  if (!suppressFocus.current) controller.current?.select(index);
                }}
              >
                {project.image ? (
                  <Image
                    src={project.image}
                    alt={title}
                    fill
                    sizes="(max-width: 768px) 90vw, 640px"
                    className="object-contain pb-9"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 top-3 bottom-10 rounded-md border border-border/60 bg-muted/35"
                  >
                    <span className="absolute inset-x-3 top-3 h-1 rounded-full bg-border/60" />
                    <span className="absolute inset-x-3 top-6 bottom-3 rounded-sm border border-border/40" />
                  </span>
                )}
                <span className="absolute inset-x-3 bottom-2 block truncate text-[10px] font-medium">
                  {title}
                  {project.category && (
                    <span className="block truncate text-[8px] text-muted-foreground">
                      {project.category[locale]}
                    </span>
                  )}
                </span>
                {!project.image && (
                  <span className="sr-only">{t.screenshotPending}</span>
                )}
              </button>
            </div>
          </div>
        );
      })}
      {selection.index !== null && (
        <div className="pointer-events-none absolute top-[56%] left-1/2 z-70 h-(--orbit-focus-height) w-(--orbit-focus-width) -translate-x-1/2 -translate-y-1/2">
          <Button
            data-orbit-action
            variant="outline"
            size="icon"
            aria-label={t.closeProject}
            onClick={() => controller.current?.dismiss(true)}
            className="pointer-events-auto absolute inset-e-2 top-2 bg-background"
          >
            <X size={16} aria-hidden="true" />
          </Button>
          {projects[selection.index].href && (
            <Button
              data-orbit-action
              asChild
              variant="outline"
              size="small"
              className="pointer-events-auto absolute inset-e-2 bottom-2 bg-background"
            >
              <a href={projects[selection.index].href}>
                {t.visitProject}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
