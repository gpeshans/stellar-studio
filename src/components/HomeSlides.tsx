"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { CONTACT } from "@/lib/contact";
import { HOME_SLIDES } from "@/lib/data";
import LanguageSwitcher from "./LanguageSwitcher";
import Logo from "./Logo";
import SocialLinks from "./SocialLinks";

const INTERVAL = 5000;
const MENU = [
  { key: "work", href: "/projects" },
  { key: "studio", href: "/studio" },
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
  const tf = useTranslations("footer");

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

  const link = "transition-colors hover:text-cobalt";

  return (
    <section aria-label={tc("heroSlides")} className="relative h-svh min-h-[480px] overflow-hidden">
      <h1 className="sr-only">{th("hero.title")}</h1>

      {/* The photo fills the screen, edge to edge. */}
      <div className="absolute inset-0 bg-[#e9e7e3]">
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
        <div aria-hidden="true" className="absolute inset-0 bg-paper/50" />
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

      {/* The slideshow's pause, for keyboard and screen reader users: hidden
          until it's reached with Tab. Reduced motion starts it paused. */}
      <button
        type="button"
        onClick={() => setChoice(playing ? "pause" : "play")}
        className="sr-only z-20 bg-paper px-3 py-1.5 text-small focus:not-sr-only focus:absolute focus:top-[30%] focus:right-side"
      >
        {playing ? th("pause") : th("play")}
      </button>

      {/* The home page's footer, over the photo, so the page needs no
          scrolling. It spans the photo's full width: from 1024px three columns
          on two rows (email and phone; the city and icons; the © line and the
          language), below that email and icons, phone and language, then the
          © line. */}
      <footer className="absolute inset-x-hpad bottom-[calc(var(--spacing-hpad)*0.9)] z-10 grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 text-[12px] leading-[1.5] [grid-template-areas:'email_icons'_'phone_lang'_'copy_copy'] md:text-[13px] lg:grid-cols-[1fr_auto_1fr] lg:[grid-template-areas:'email_city_copy'_'phone_icons_lang']">
        <a href={`mailto:${CONTACT.email}`} className={`justify-self-start [grid-area:email] ${link}`}>
          {CONTACT.email}
        </a>
        <a href={`tel:${CONTACT.phoneE164}`} className={`justify-self-start [grid-area:phone] ${link}`}>
          {CONTACT.phone}
        </a>
        <p className="hidden justify-self-center text-center [grid-area:city] lg:block">{tf("location")}</p>
        <SocialLinks small className="justify-self-end [grid-area:icons] lg:justify-self-center" />
        <p className="mt-1 justify-self-start [grid-area:copy] lg:mt-0 lg:justify-self-end lg:text-right">
          {tf("copyright", { year: String(new Date().getFullYear()) })}
        </p>
        <LanguageSwitcher align="end" className="justify-self-end text-[12px] [grid-area:lang] md:text-[13px]" />
      </footer>
    </section>
  );
}
