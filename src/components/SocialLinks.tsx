import { CONTACT } from "@/lib/contact";

// Filled icons, one rounded square each with the network's mark cut out, so
// the three read as a set. Drawn on a 24-unit grid; the cut-outs are holes
// (even-odd fill), so they show whatever is behind.
const TILE =
  "M6.5 2H17.5A4.5 4.5 0 0 1 22 6.5V17.5A4.5 4.5 0 0 1 17.5 22H6.5A4.5 4.5 0 0 1 2 17.5V6.5A4.5 4.5 0 0 1 6.5 2Z";

const ICONS: Record<string, string> = {
  Instagram:
    TILE +
    "M6.8 12a5.2 5.2 0 1 0 10.4 0a5.2 5.2 0 1 0-10.4 0ZM8.6 12a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0-6.8 0ZM16 6.8a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0Z",
  Facebook:
    TILE +
    "M13.3 22V14.1H10.6V11H13.3V8.7C13.3 6 14.9 4.6 17.3 4.6C18.4 4.6 19.4 4.7 19.6 4.7V7.5H17.9C16.6 7.5 16.4 8.1 16.4 9V11H19.4L19 14.1H16.4V22Z",
  LinkedIn:
    TILE +
    "M4.5 7.3a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0-3.6 0ZM4.7 10H7.9V18.8H4.7ZM9.9 10H13.1V11.4C13.6 10.6 14.7 9.8 16.3 9.8C19.1 9.8 19.4 11.6 19.4 14V18.8H16.2V14.6C16.2 13.6 16.1 12.6 14.9 12.6C13.6 12.6 13.1 13.4 13.1 14.6V18.8H9.9Z",
};

/**
 * The studio's profiles in CONTACT.social, as icons. Black, cobalt on hover.
 * `small` is the size in the home page's footer, over the photo.
 */
export default function SocialLinks({ className = "", small = false }: { className?: string; small?: boolean }) {
  // Tap targets at least 24px (WCAG 2.5.8). The gap keeps the icons 15px apart
  // and the negative margin keeps them where the 20px boxes had them.
  const box = small ? "size-6" : "size-6 md:size-[22px]";
  const icon = small ? "size-[15px]" : "size-[19px] md:size-[18px]";
  return (
    <ul className={`flex items-center ${small ? "-mx-0.5 gap-1.5" : "gap-4 md:gap-3.5"} ${className}`}>
      {CONTACT.social.map(({ name, url }) => (
        <li key={name}>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={name}
            title={name}
            className={`flex ${box} items-center justify-center transition-colors hover:text-cobalt`}
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              focusable="false"
              fillRule="evenodd"
              className={`${icon} fill-current`}
            >
              <path d={ICONS[name]} />
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
