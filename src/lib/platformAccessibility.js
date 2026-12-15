/**
 * The platform accessibility button belongs on public Bizuply pages,
 * including the cinematic homepage. It stays off dashboards, customer sites,
 * and private or embedded surfaces.
 */
export function showPlatformAccessibilityWidget(route = {}) {
  return !(
    route.dashboard ||
    route.businessChat ||
    route.earlyAccess ||
    route.saasMarketplace ||
    route.saasPublicSite ||
    route.devVisual ||
    route.privateOwner ||
    route.miniSite ||
    route.publicProposal ||
    route.partnerSign ||
    route.publicPartnerDeal ||
    route.publicPartnerSales ||
    route.publicBooking ||
    route.mobileDemo ||
    route.scanFilm
  );
}
