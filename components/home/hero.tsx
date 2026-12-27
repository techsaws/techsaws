"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  animate,
  easeInOut,
  motion,
  useInView,
  useMotionValue,
  useTransform,
  type AnimationPlaybackControls,
} from "framer-motion";

import { PortfolioOrbit } from "@/components/home/portfolio-orbit";
import { portfolioProjects } from "@/lib/portfolio";

// Alpha bounds measured from the original PNGs; no assets are cropped or altered.
const models = [
  {
    src: "/images/t-model-yellow.png",
    width: 1277,
    height: 1231,
    left: 71,
    right: 1259,
    glow: "hero-glow-y",
  },
  {
    src: "/images/t-model-red.png",
    width: 1198,
    height: 1313,
    left: 4,
    right: 1197,
    glow: "hero-glow-r",
  },
  {
    src: "/images/t-model-green.png",
    width: 1198,
    height: 1313,
    left: 0,
    right: 1197,
    glow: "hero-glow-g",
  },
] as const;
const frameAspect = (models[0].right - models[0].left + 1) / models[0].height;
const hold = 10;
const fade = 3;
const step = hold + fade;
const cycle = step * models.length;
type LoadState = "loading" | "ready" | "failed";

function opacityAt(time: number, index: number) {
  const phase = (time % cycle) / step;
  const current = Math.floor(phase);
  const blend = easeInOut(Math.max(0, ((time % step) - hold) / fade));
  if (index === current) return 1 - blend;
  if (index === (current + 1) % models.length) return blend;
  return 0;
}

function subscribeReducedMotion(onChange: () => void) {
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  preference.addEventListener("change", onChange);
  return () => preference.removeEventListener("change", onChange);
}

export function Hero() {
  const hero = useRef<HTMLDivElement>(null);
  const mounted = useRef(false);
  const modelVisual = useRef<HTMLDivElement>(null);
  const animation = useRef<AnimationPlaybackControls | null>(null);
  const [loads, setLoads] = useState<LoadState[]>(() =>
    models.map(() => "loading"),
  );
  const [visible, setVisible] = useState(true);
  const inView = useInView(hero, { amount: 0.01 });
  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true,
  );
  const time = useMotionValue(0);
  const yellow = useTransform(time, (value) => opacityAt(value, 0));
  const red = useTransform(time, (value) => opacityAt(value, 1));
  const green = useTransform(time, (value) => opacityAt(value, 2));
  const opacities = [yellow, red, green];
  const ready = loads.every((state) => state === "ready");

  useEffect(() => {
    mounted.current = true;
    const visibility = () => setVisible(!document.hidden);
    visibility();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      mounted.current = false;
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  async function decoded(image: HTMLImageElement, index: number) {
    const source = image.currentSrc;
    try {
      await image.decode();
      if (image.currentSrc !== source) return;
      if (mounted.current)
        setLoads((previous) =>
          previous[index] === "ready"
            ? previous
            : previous.map((state, i) => (i === index ? "ready" : state)),
        );
    } catch {
      // A responsive source replacement can cancel decoding without a load failure.
      if (image.currentSrc === source) failed(index);
    }
  }

  function failed(index: number) {
    if (mounted.current)
      setLoads((previous) =>
        previous[index] === "failed"
          ? previous
          : previous.map((state, i) => (i === index ? "failed" : state)),
      );
  }

  useEffect(() => {
    if (!ready || reduced !== false) {
      // Never fade toward an unavailable image. Prefer yellow during initial loading.
      if (loads.includes("failed")) {
        const available = loads
          .map((state, index) => ({
            state,
            index,
            opacity: opacityAt(time.get(), index),
          }))
          .filter((item) => item.state === "ready")
          .sort((a, b) => b.opacity - a.opacity);
        if (available.length) time.set(available[0].index * step);
      } else {
        time.set(0);
      }
      return;
    }
    const playback = animate(time, [0, cycle], {
      duration: cycle,
      ease: "linear",
      repeat: Infinity,
      autoplay: false,
    });
    animation.current = playback;
    return () => {
      playback.stop();
      animation.current = null;
    };
  }, [ready, reduced, loads, time]);

  useEffect(() => {
    for (const playback of [animation.current]) {
      if (!playback) continue;
      if (!visible || !inView) playback.pause();
      else playback.play();
    }
  }, [visible, inView, ready, reduced, loads]);

  return (
    <div
      ref={hero}
      data-hero
      data-ready={ready}
      className="relative isolate h-hero w-full overflow-clip bg-background"
    >
      <div
        aria-hidden="true"
        className="hero-light-fade pointer-events-none absolute inset-0 isolate"
      >
        {models.map((model, index) => (
          <motion.div
            key={model.src}
            data-hero-glow={index}
            className={`absolute inset-0 mix-blend-plus-lighter ${model.glow}`}
            style={{ opacity: opacities[index] }}
          />
        ))}
      </div>
      <PortfolioOrbit
        projects={portfolioProjects}
        modelRef={modelVisual}
        running={visible && inView}
        reduced={reduced}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 [container-type:size]"
      >
        <div
          ref={modelVisual}
          data-model-visual
          className="hero-model-fade absolute bottom-0 left-1/2 isolate aspect-[1189/1231] h-[min(80cqh,97.32cqw)] -translate-x-1/2 md:h-[min(86cqh,calc(100cqh-var(--header-height)-1.5rem),97.32cqw)]"
        >
          {models.map((model, index) => (
            <motion.div
              key={model.src}
              data-hero-model={index}
              className="absolute inset-0 mix-blend-plus-lighter"
              style={{ opacity: opacities[index] }}
            >
              <Image
                src={model.src}
                alt=""
                width={model.width}
                height={model.height}
                sizes="(min-width: 768px) 92vh, 94vw"
                loading="eager"
                fetchPriority={index === 0 ? "high" : "low"}
                onLoad={(event) => void decoded(event.currentTarget, index)}
                onError={() => failed(index)}
                className="absolute bottom-0 left-1/2 h-full max-w-none"
                style={{
                  width: `${(model.width / model.height / frameAspect) * 100}%`,
                  transform: `translateX(-${((model.left + model.right + 1) / 2 / model.width) * 100}%)`,
                }}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
