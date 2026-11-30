import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import API from "../../api";
import { activeMarketingLocale, marketingLocaleMeta, marketingPublicUrl, MARKETING_LOCALE_PREFIXES } from "../../lib/localePathCore.mjs";
import { SECURITY_SCANNER } from "../../lib/securityScannerStory.mjs";
import "./securityScannerMarketing.css";

type Plan = { id: string; name: string; nameEn?: string; priceIls: number; unit: string; unitEn?: string; sellable: boolean; billing?: string };

type ScannerCopy = (typeof SECURITY_SCANNER)["en"];

function copyFor(locale: string): ScannerCopy {
  return (SECURITY_SCANNER[locale as keyof typeof SECURITY_SCANNER] || SECURITY_SCANNER.en) as ScannerCopy;
}

export default function SecurityScannerMarketing() {
  const { i18n } = useTranslation();
  const locale = activeMarketingLocale(i18n.language);
  const copy = copyFor(locale);
  const ui = copy.ui;
  const meta = marketingLocaleMeta(locale);
  const canonical = marketingPublicUrl("/security-scanner", locale);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [planState, setPlanState] = useState(ui.loadingPrices);

  useEffect(() => {
    let active = true;
    setPlanState(ui.loadingPrices);
    API.get("/security-scanner/plans")
      .then((response) => {
        if (!active) return;
        setPlans((response.data?.plans || []).filter((plan: Plan) => plan.sellable));
        setPlanState(response.data?.billing === "not_activated" ? ui.billingOff : "");
      })
      .catch(() => {
        if (active) setPlanState(ui.pricesFailed);
      });
    return () => {
      active = false;
    };
  }, [locale, ui.billingOff, ui.loadingPrices, ui.pricesFailed]);

  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: meta.htmlLang,
    mainEntity: copy.faq.map(([question, answer]) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
  const hreflang = [
    { lang: "en", href: marketingPublicUrl("/security-scanner", "en") },
    { lang: "x-default", href: marketingPublicUrl("/security-scanner", "en") },
    ...MARKETING_LOCALE_PREFIXES.map((entry) => ({
      lang: entry.htmlLang,
      href: marketingPublicUrl("/security-scanner", entry.locale),
    })),
  ];

  return (
    <article className="scanner-product" dir={meta.dir} lang={meta.htmlLang}>
      <Helmet>
        <title>{copy.title}</title>
        <meta name="description" content={copy.description} />
        <link rel="canonical" href={canonical} />
        <meta name="robots" content="index, follow" />
        {hreflang.map((row) => (
          <link key={row.lang} rel="alternate" hrefLang={row.lang} href={row.href} />
        ))}
        <meta property="og:title" content={copy.title} />
        <meta property="og:description" content={copy.description} />
        <meta property="og:url" content={canonical} />
        <meta property="og:locale" content={meta.og} />
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>

      <header className="scanner-product__hero">
        <div className="scanner-product__wrap">
          <p className="scanner-product__kicker">Bizuply</p>
          <h1>{copy.h1}</h1>
          <p>{copy.lede}</p>
          <p className="scanner-product__notice">{ui.notice}</p>
          <div className="scanner-product__actions">
            <Link to="/login">{ui.startScan}</Link>
            <a href="#sample-report">{ui.sampleReport}</a>
          </div>
        </div>
      </header>

      <section className="scanner-product__section" id="dashboard-preview">
        <div className="scanner-product__wrap">
          <h2>{ui.dashboardTitle}</h2>
          <p>{ui.dashboardLead}</p>
          <div className="scanner-product__board" aria-hidden="true">
            <div><span>{ui.queued}</span><strong>1</strong></div>
            <div><span>{ui.verified}</span><strong>2</strong></div>
            <div><span>{ui.suspicion}</span><strong>1</strong></div>
            <div><span>{ui.score}</span><strong>84</strong></div>
          </div>
        </div>
      </section>

      <section className="scanner-product__section scanner-product__section--white">
        <div className="scanner-product__wrap">
          <h2>{ui.checksTitle}</h2>
          <ul className="scanner-product__cards">
            {ui.checks.map(([title, text]) => (
              <li key={title}><strong>{title}</strong><span>{text}</span></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="scanner-product__section">
        <div className="scanner-product__wrap">
          <h2>{ui.stepsTitle}</h2>
          <ol className="scanner-product__steps">
            {ui.steps.map((step) => <li key={step}>{step}</li>)}
          </ol>
        </div>
      </section>

      <section className="scanner-product__section scanner-product__section--white">
        <div className="scanner-product__wrap">
          <h2>{ui.levelsTitle}</h2>
          <ul className="scanner-product__cards">
            {ui.levels.map(([title, text]) => (
              <li key={title}><strong>{title}</strong><span>{text}</span></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="scanner-product__section" id="sample-report">
        <div className="scanner-product__wrap">
          <h2>{ui.reportTitle}</h2>
          <div className="scanner-product__sheet">
            {ui.report.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </div>
      </section>

      <section className="scanner-product__section scanner-product__section--white">
        <div className="scanner-product__wrap">
          <h2>{ui.compareTitle}</h2>
          <p>{ui.compareBody}</p>
        </div>
      </section>

      <section className="scanner-product__section">
        <div className="scanner-product__wrap">
          <h2>{ui.monitorTitle}</h2>
          {ui.monitor.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </section>

      <section className="scanner-product__section" id="limits">
        <div className="scanner-product__wrap">
          <h2>{ui.beforeTitle}</h2>
          <p className="scanner-product__notice">{ui.notice}</p>
        </div>
      </section>

      <section className="scanner-product__section scanner-product__section--white" id="packages">
        <div className="scanner-product__wrap">
          <h2>{ui.packagesTitle}</h2>
          <p>{planState}</p>
          <ul className="scanner-product__cards">
            {plans.map((plan) => (
              <li key={plan.id}>
                <strong>{locale === "he" ? plan.name : plan.nameEn || plan.name}</strong>
                <span>{plan.priceIls} ₪ / {locale === "he" ? plan.unit : plan.unitEn || plan.unit}</span>
              </li>
            ))}
          </ul>
          <p>{ui.packagesNote}</p>
        </div>
      </section>

      <section className="scanner-product__section">
        <div className="scanner-product__wrap">
          <h2>{ui.faqTitle}</h2>
          {copy.faq.map(([question, answer]) => (
            <details key={question}><summary>{question}</summary><p>{answer}</p></details>
          ))}
        </div>
      </section>

      <section className="scanner-product__section scanner-product__section--white">
        <div className="scanner-product__wrap">
          <h2>{ui.notLiveTitle}</h2>
          <ul>
            {ui.notLive.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <div className="scanner-product__actions">
            <Link to="/login">{ui.dashboardLink}</Link>
            <Link to="/website-scan">{ui.existingScan}</Link>
          </div>
        </div>
      </section>
    </article>
  );
}
