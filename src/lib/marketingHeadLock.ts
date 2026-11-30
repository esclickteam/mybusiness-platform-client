import { marketingLocaleMeta, splitMarketingLocale } from "./localePathCore.mjs";

type HeadSnapshot = {
  title: string;
  canonical: string;
  description: string;
};

function barePath(pathname: string): string {
  const clean = String(pathname || "/").split(/[?#]/)[0] || "/";
  return clean.length > 1 && clean.endsWith("/") ? clean.slice(0, -1) : clean;
}

function canonicalMatchesLocation(href: string, win: Window): boolean {
  try {
    const url = new URL(href, win.location.origin);
    return barePath(url.pathname) === barePath(win.location.pathname);
  } catch {
    return false;
  }
}

function setAttr(node: Element | null, name: string, value: string) {
  if (!node || !value || node.getAttribute(name) === value) return;
  node.setAttribute(name, value);
}

/**
 * Helmet writes the translated title, canonical, and description, then a second
 * pass puts the previous language back on the data-rh tags. The edge tags are
 * left untouched, so the first canonical and description stay in the old language.
 * Keep whichever head matches the address bar, including the original edge tags.
 */
export function installMarketingHeadLock(doc: Document = document): () => void {
  const win = doc.defaultView;
  if (!win?.MutationObserver || !doc.head) return () => {};

  let snap: HeadSnapshot | null = null;
  let applying = false;

  const apply = (next: HeadSnapshot) => {
    if (applying) return;
    applying = true;
    try {
      if (next.title && doc.title !== next.title) doc.title = next.title;
      doc.querySelectorAll('link[rel="canonical"]').forEach((node) => {
        setAttr(node, "href", next.canonical);
      });
      if (next.description) {
        doc.querySelectorAll('meta[name="description"]').forEach((node) => {
          setAttr(node, "content", next.description);
        });
      }
      const locale = splitMarketingLocale(win.location.pathname).locale;
      const ogLocale = marketingLocaleMeta(locale).og;
      doc.querySelectorAll('meta[property="og:title"], meta[name="twitter:title"]').forEach((node) => {
        setAttr(node, "content", next.title);
      });
      doc.querySelectorAll('meta[property="og:description"], meta[name="twitter:description"]').forEach((node) => {
        setAttr(node, "content", next.description);
      });
      doc.querySelectorAll('meta[property="og:url"]').forEach((node) => {
        setAttr(node, "content", next.canonical);
      });
      doc.querySelectorAll('meta[property="og:locale"]').forEach((node) => {
        setAttr(node, "content", ogLocale);
      });
    } finally {
      applying = false;
    }
  };

  const syncOpenGraphLocale = () => {
    const edge = doc.querySelector('link[rel="canonical"]');
    const href = edge?.getAttribute("href") || "";
    if (!href || !canonicalMatchesLocation(href, win)) return;
    const ogLocale = marketingLocaleMeta(splitMarketingLocale(win.location.pathname).locale).og;
    doc.querySelectorAll('meta[property="og:locale"]').forEach((node) => {
      setAttr(node, "content", ogLocale);
    });
  };

  const sync = () => {
    if (applying) return;
    const live = doc.querySelector('link[rel="canonical"][data-rh]');
    const href = live?.getAttribute("href") || "";
    if (href && canonicalMatchesLocation(href, win)) {
      const description = doc.querySelector('meta[name="description"][data-rh]')?.getAttribute("content") || snap?.description || "";
      snap = { title: doc.title, canonical: href, description };
      apply(snap);
      return;
    }
    if (snap && canonicalMatchesLocation(snap.canonical, win)) {
      apply(snap);
      return;
    }
    syncOpenGraphLocale();
  };

  const observer = new win.MutationObserver(sync);
  observer.observe(doc.head, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["href", "content"],
  });
  return () => observer.disconnect();
}
