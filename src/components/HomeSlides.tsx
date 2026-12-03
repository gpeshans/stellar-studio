"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { HOME_SLIDES } from "@/lib/data";
import Logo from "./Logo";

const INTERVAL = 5000;
const MENU = [
  { key: "work", href: "/projects" },
  { key: "about", href: "/studio" },
  { key: "contact", href: "/contact" },
] as const;

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
function subscribe(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * The home page: six project photos, a new one every 5 seconds, under a white
 * veil, with the logo across the top and the menu above the middle. The
 * project on screen is named bottom left and opens on click; bottom right
 * pauses the slideshow. With reduced motion it starts paused and switches
 * without fading.
 */
export default function HomeSlides() {
  const t = useTranslations("menu");
  const th = useTranslations("home");
  const tn = useTranslations("nav");
  const tc = useTranslations("common");
  const tp = useTranslations("data.projects");

  const reducedMotion = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
  const [choice, setChoice] = useState<"play" | "pause" | null>(null);
  const playing = choice ? choice === "play" : !reducedMotion;

  const [index, setIndex] = useState(0);
  // The furthest slide shown so far. Slides load one ahead of it, so the page
  // doesn't fetch all six photos up front.
  const [furthest, setFurthest] = useState(0);
  if (index > furthest) setFurthest(index);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % HOME_SLIDES.length), INTERVAL);
    return () => clearInterval(timer);
  }, [playing]);

  const slide = HOME_SLIDES[index];
  const corner = "absolute bottom-[calc(var(--spacing-hpad)*0.9)] z-10 text-small leading-[1.3] transition-colors hover:text-cobalt";

  return (
    <section aria-label={tc("heroSlides")} className="relative h-svh min-h-[480px] overflow-hidden">
      <h1 className="sr-only">{th("hero.title")}</h1>

      {/* Framed within the page margins on wide screens, edge to edge on phones. */}
      <div className="absolute inset-0 bg-[#e9e7e3] md:inset-x-[calc(var(--spacing-side)-16px)]">
        {HOME_SLIDES.map(
          (s, i) =>
            i <= furthest + 1 && (
              <Image
                key={s.slug}
                src={s.image.plain}
                alt=""
                fill
                sizes="100vw"
                preload={i === 0}
                className={`object-cover object-(--phone-position) transition-opacity duration-[1200ms] ease-in-out motion-reduce:transition-none md:object-(--position) ${
                  i === index ? "opacity-100" : "opacity-0"
                }`}
                style={
                  { "--position": s.position, "--phone-position": s.phonePosition } as React.CSSProperties
                }
              />
            ),
        )}
        <div aria-hidden="true" className="absolute inset-0 bg-white/50" />
      </div>

      <Link href="/" aria-label="Stellar Architecture" className="absolute inset-x-side top-hpad z-10 block">
        <Logo />
      </Link>

      <nav aria-label={tn("menu")} className="absolute inset-x-0 top-[30%] z-10 flex justify-center">
        <ul className="flex gap-[1.1em] text-homenav leading-[1.2]">
          {MENU.map((item) => (
            <li key={item.key}>
              <Link href={item.href} className="transition-colors hover:text-cobalt">
                {t(item.key)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <Link href={`/projects/${slide.slug}`} className={`${corner} left-side`}>
        {tp(`${slide.slug}.title`)}
      </Link>
      <button type="button" onClick={() => setChoice(playing ? "pause" : "play")} className={`${corner} right-side`}>
        {playing ? th("pause") : th("play")}
      </button>
    </section>
  );
}
