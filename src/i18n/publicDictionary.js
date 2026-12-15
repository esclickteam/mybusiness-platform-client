import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ensureRouteLocale, routeLocaleReady } from "./i18n";

/**
 * Legal pages map translation arrays. The homepage only loads the slim
 * marketing pack, so a client-side visit reaches those pages before the full
 * dictionary exists. Rendering then calls `.map` on the missing-key string.
 * Wait until the full pack is in, instead of painting an empty document.
 */
export function usePublicDictionaryReady() {
  const { i18n } = useTranslation();
  const location = useLocation();
  const path = typeof window !== "undefined" ? window.location.pathname : location.pathname;
  const ready = routeLocaleReady(i18n.language, path);
  const [, setGeneration] = useState(0);

  useEffect(() => {
    if (ready) return undefined;
    let live = true;
    void ensureRouteLocale(i18n.language, path).then(() => {
      if (live) setGeneration((value) => value + 1);
    });
    return () => {
      live = false;
    };
  }, [ready, i18n.language, path]);

  return ready;
}

export function translationList(value) {
  return Array.isArray(value) ? value : null;
}
