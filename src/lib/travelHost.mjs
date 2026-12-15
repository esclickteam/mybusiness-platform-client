/**
 * Public Bizuply Travel marketing host.
 * Kept separate from customer sites (*.sites.bizuply.com) and partner white-label hosts.
 */

export const TRAVEL_CANONICAL_HOST = "travel.bizuply.com";

const TRAVEL_HOSTS = new Set([
  TRAVEL_CANONICAL_HOST,
  "www.travel.bizuply.com",
]);

export const TRAVEL_SEO_TITLE = "Bizuply Travel | Travel Technology Platform";

export const TRAVEL_SEO_DESCRIPTION =
  "Bizuply Travel is a travel technology platform by Bizuply LLC, connecting travel businesses with flights, hotels, cars, activities, events, restaurants, insurance, eSIM and transfer services.";

export const TRAVEL_H1 = "One Platform. Every Travel Experience.";

export function travelCrawlHtml() {
  return `<main lang="en" dir="ltr"><h1>${TRAVEL_H1}</h1><p>${TRAVEL_SEO_DESCRIPTION}</p><p><a href="https://bizuply.com/">Bizuply</a></p></main>`;
}

export function isBizuplyTravelHost(hostname) {
  const host = String(hostname || "")
    .toLowerCase()
    .trim()
    .split(":")[0];
  return TRAVEL_HOSTS.has(host);
}
