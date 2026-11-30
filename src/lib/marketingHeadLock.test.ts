import { afterEach, describe, expect, it } from "vitest";
import { installMarketingHeadLock } from "./marketingHeadLock";

function flush() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

describe("installMarketingHeadLock", () => {
  afterEach(() => {
    document.head.innerHTML = "";
    document.title = "";
    window.history.pushState({}, "", "/");
  });

  it("keeps the canonical and description of the address after a stale helmet pass", async () => {
    document.head.innerHTML = `
      <title>Política de privacidad - Bizuply</title>
      <meta name="description" content="Lea la Política de privacidad">
      <meta property="og:title" content="Política de privacidad - Bizuply">
      <meta property="og:description" content="Lea la Política de privacidad">
      <meta property="og:url" content="https://bizuply.com/es/privacy">
      <meta property="og:locale" content="es_ES">
      <link rel="canonical" href="https://bizuply.com/es/privacy">
    `;
    document.title = "Política de privacidad - Bizuply";
    window.history.pushState({}, "", "/he/privacy");
    const stop = installMarketingHeadLock(document);

    document.title = "מדיניות הפרטיות - Bizuply";
    document.head.insertAdjacentHTML(
      "beforeend",
      `<link rel="canonical" href="https://bizuply.com/he/privacy" data-rh="true">
       <meta name="description" content="קראו את מדיניות הפרטיות" data-rh="true">`,
    );
    await flush();

    document.title = "Política de privacidad - Bizuply";
    document.querySelector('link[rel="canonical"][data-rh]')?.setAttribute("href", "https://bizuply.com/es/privacy");
    document.querySelector('meta[name="description"][data-rh]')?.setAttribute("content", "Lea la Política de privacidad");
    await flush();
    await flush();

    expect(document.title).toBe("מדיניות הפרטיות - Bizuply");
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe("https://bizuply.com/he/privacy");
    expect(document.querySelector('link[rel="canonical"][data-rh]')?.getAttribute("href")).toBe("https://bizuply.com/he/privacy");
    expect(document.querySelector('meta[name="description"]')?.getAttribute("content")).toBe("קראו את מדיניות הפרטיות");
    expect(document.querySelector('meta[property="og:url"]')?.getAttribute("content")).toBe("https://bizuply.com/he/privacy");
    expect(document.querySelector('meta[property="og:locale"]')?.getAttribute("content")).toBe("he_IL");
    expect(document.querySelector('meta[property="og:title"]')?.getAttribute("content")).toBe("מדיניות הפרטיות - Bizuply");
    stop();
  });

  it("copies the translated tags onto the edge nodes when helmet removes its own", async () => {
    document.head.innerHTML = `
      <meta name="description" content="Escanead cualquier sitio">
      <link rel="canonical" href="https://bizuply.com/es/seo-scanner">
    `;
    document.title = "Escáner SEO, GEO y AEO | Bizuply";
    window.history.pushState({}, "", "/he/seo-scanner");
    const stop = installMarketingHeadLock(document);

    document.title = "סורק SEO, GEO ו־AEO | Bizuply";
    const canon = document.createElement("link");
    canon.rel = "canonical";
    canon.href = "https://bizuply.com/he/seo-scanner";
    canon.setAttribute("data-rh", "true");
    const desc = document.createElement("meta");
    desc.setAttribute("name", "description");
    desc.setAttribute("content", "סרקו כל אתר");
    desc.setAttribute("data-rh", "true");
    document.head.append(canon, desc);
    await flush();

    canon.remove();
    desc.remove();
    await flush();
    await flush();

    expect(document.title).toBe("סורק SEO, GEO ו־AEO | Bizuply");
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe("https://bizuply.com/he/seo-scanner");
    expect(document.querySelector('meta[name="description"]')?.getAttribute("content")).toBe("סרקו כל אתר");
    stop();
  });

  it("updates the social locale when the page itself rewrites the canonical", async () => {
    document.head.innerHTML = `
      <meta property="og:locale" content="es_ES">
      <link rel="canonical" href="https://bizuply.com/es">
    `;
    document.title = "Bizuply";
    window.history.pushState({}, "", "/he");
    const stop = installMarketingHeadLock(document);
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", "https://bizuply.com/he");
    await flush();
    expect(document.title).toBe("Bizuply");
    expect(document.querySelector('meta[property="og:locale"]')?.getAttribute("content")).toBe("he_IL");
    stop();
  });
});
