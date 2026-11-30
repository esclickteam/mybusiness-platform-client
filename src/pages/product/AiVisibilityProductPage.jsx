import { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useLocation } from "react-router-dom";
import { runPublicPreview } from "../searchVisibility/publicPreview";
import { MARKETING_LOCALE_PREFIXES, marketingPublicUrl, splitMarketingLocale } from "../../lib/localePathCore.mjs";
import { AI_VISIBILITY_COPY as COPY } from "./aiVisibilityCopy.mjs";
import "./aiVisibilityProduct.css";

export default function AiVisibilityProductPage() {
  const { pathname } = useLocation();
  const routePath = typeof window !== "undefined" ? window.location.pathname : pathname;
  const locale = splitMarketingLocale(routePath).locale;
  const he = locale === "he";
  const t = COPY[locale] || COPY.en;
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(null);
  const [progress, setProgress] = useState("");
  const canonical = marketingPublicUrl("/products/ai-visibility-scanner", locale);
  const schema = useMemo(() => ({
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: t.crumb,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: canonical,
    description: t.description,
    offers: { "@type": "Offer", availability: "https://schema.org/PreOrder", price: "0", priceCurrency: "USD", description: t.offer },
  }), [canonical, t.crumb, t.description, t.offer]);
  const faqSchema = useMemo(() => ({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    url: canonical,
    mainEntity: t.faq.map(([question, answer]) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  }), [canonical, t.faq]);

  async function onScan(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setPreview(null);
    setProgress(t.connecting);
    try {
      const row = await runPublicPreview(url, (update) => {
        const pages = update.pages || 0;
        setProgress(pages ? t.pagesChecked.replace("{count}", String(pages)) : t.connecting);
      });
      setPreview(row);
      setProgress("");
    } catch (err) {
      setError(err instanceof Error ? err.message : t.failed);
      setProgress("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="aiv" dir={t.dir}>
      <Helmet>
        <title>{t.title}</title>
        <meta name="description" content={t.description} />
        <link rel="canonical" href={canonical} />
        <meta name="robots" content="index, follow" />
        <link rel="alternate" hrefLang="en" href={marketingPublicUrl("/products/ai-visibility-scanner", "en")} />
        <link rel="alternate" hrefLang="x-default" href={marketingPublicUrl("/products/ai-visibility-scanner", "en")} />
        {MARKETING_LOCALE_PREFIXES.map((language) => (
          <link key={language.locale} rel="alternate" hrefLang={language.htmlLang} href={marketingPublicUrl("/products/ai-visibility-scanner", language.locale)} />
        ))}
        <meta property="og:title" content={t.title} />
        <meta property="og:description" content={t.description} />
        <meta property="og:url" content={canonical} />
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      </Helmet>
      <section className="aiv-hero">
        <p className="aiv-kicker">Bizuply</p>
        <h1>{t.hero}</h1>
        <p className="aiv-lead">{t.lead}</p>
        <div className="aiv-actions">
          <a className="aiv-button" href="#scan">{t.scan}</a>
          <a className="aiv-button aiv-button-secondary" href="#plans">{t.plans}</a>
        </div>
        <aside className="aiv-demo" aria-label={t.example}>
          <p>{t.example}</p>
          <div className="aiv-demo-row"><span>SEO</span><strong>—</strong></div>
          <div className="aiv-demo-row"><span>GEO</span><strong>—</strong></div>
          <div className="aiv-demo-row"><span>AEO</span><strong>—</strong></div>
        </aside>
      </section>
      <section id="scan" className="aiv-section">
        <h2>{t.scan}</h2>
        <form className="aiv-form" onSubmit={onScan}>
          <label>
            {t.url}
            <input value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://" />
          </label>
          <button className="aiv-button" type="submit" disabled={busy || url.trim().length < 8}>{busy ? t.scanning : t.scan}</button>
        </form>
        <p>{t.limits}</p>
        {progress ? <p className="aiv-progress">{progress}</p> : null}
        {error ? <p className="aiv-error">{error}</p> : null}
        {preview?.status === "completed" ? (
          <div className="aiv-result">
            <p>{preview.host} · {preview.pages ?? 0}</p>
            <p>SEO {preview.scores?.seo?.score ?? "—"} · GEO {preview.scores?.geo?.score ?? "—"} · AEO {preview.scores?.aeo?.score ?? "—"}</p>
            <p>{he ? preview.scores?.disclaimer : preview.scores?.disclaimerEn}</p>
            <ul>
              {(preview.findings || []).map((row) => (
                <li key={row.ruleId}>
                  <strong>{he ? row.titleHe : row.titleEn}</strong>
                  <span>{he ? row.recommendationHe : row.recommendationEn}</span>
                </li>
              ))}
            </ul>
            <p>{preview.note}</p>
            <ul>
              {(preview.limitations || []).map((item) => <li key={item}>{item}</li>)}
            </ul>
            <p>{t.upgradeNote}</p>
            <a className="aiv-button" href="#plans">{t.plans}</a>
            <Link to="/search-visibility">{t.upgrade}</Link>
          </div>
        ) : null}
      </section>
      <section className="aiv-section">
        <div className="aiv-areas">
          {t.areas.map(([title, body]) => (
            <article key={title}>
              <h2>{title}</h2>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="aiv-section">
        <h2>{t.stepsTitle}</h2>
        <ol>{t.steps.map((step) => <li key={step}>{step}</li>)}</ol>
      </section>
      <section id="plans" className="aiv-section">
        <h2>{t.plansTitle}</h2>
        <p>{t.plansNote}</p>
        <div className="aiv-areas">
          {t.planItems.map(([name, body, state]) => (
            <article key={name}>
              <h2>{name}</h2>
              <p>{body}</p>
              <p className="aiv-state">{state}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="aiv-section">
        <h2>{t.faqTitle}</h2>
        {t.faq.map(([question, answer]) => (
          <article key={question}>
            <h3>{question}</h3>
            <p>{answer}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
