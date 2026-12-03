import { useSyncExternalStore } from "react";

// Everything reading the URL, told when setSearchParam changes it: unlike
// going back or forward, replaceState fires no event of its own.
const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("popstate", onChange);
  };
}

/**
 * A `?name=` value of the current URL, for client components.
 *
 * Read from window.location rather than useSearchParams, which would make a
 * prerendered page render the component on the client only. It is null while
 * prerendering and hydrating, then picks up the real value.
 */
export function useSearchParam(name: string): string | null {
  const search = useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => "",
  );
  return new URLSearchParams(search).get(name);
}

/** Sets `?name=` (or removes it, given null) in place, without a new history entry. */
export function setSearchParam(name: string, value: string | null) {
  const url = new URL(window.location.href);
  if (value === null) url.searchParams.delete(name);
  else url.searchParams.set(name, value);
  window.history.replaceState(null, "", url);
  listeners.forEach((listener) => listener());
}
