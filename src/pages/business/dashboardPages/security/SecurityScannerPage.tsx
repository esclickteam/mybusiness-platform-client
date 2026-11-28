import { FormEvent, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import API from "../../../../api";
import { useLocaleDir } from "../../../../hooks/useLocaleDir";
import "./securityScanner.css";

type Progress = { phase: string; checksDone: number; checksTotal: number; pagesDone: number; pagesPlanned: number };
type Finding = { id: string; check: string; title: string; severity: string; confidence: string; summary: string; businessImpact: string; recommendation: string; evidence: string; scanId?: string; domain?: string };
type Site = { id: string; domain: string; ownership: { status: string; token: string; method: string | null }; scope: { status: string }; authorization?: { status: string } | null };
type Scan = { id: string; siteId: string; domain: string; status: string; mode: string; planId: string; progress: Progress; error?: string; report?: { score: { value: number; methodology: string[]; disclaimer: string }; findings: Finding[]; businessSummary: string; disclaimer: string; usage: { requests: number; durationMs: number; estimatedComputeNis: number; externalAiNis: number }; limitations: string[]; comparison?: { added: Finding[]; resolved: Finding[]; remaining: Finding[] } | null } };
type Plan = { id: string; name: string; priceIls: number; unit: string; sellable: boolean };
type Alert = { id: string; title: string; body: string; severity: string };
type Usage = { requests: number; durationMs: number; estimatedComputeNis: number; externalAiNis: number; billingActivated: boolean; entitlement?: { status: string; credits?: Record<string, number>; introUsed?: number }; orders?: { id: string; packageId: string; amountIls: number; status: string; billingActivated: boolean }[] };

const VIEW_IDS = ["hub", "site", "scans", "findings", "report", "compare", "alerts", "plans"] as const;
type ViewId = (typeof VIEW_IDS)[number];
const PHASES = ["queued", "resolve", "tls", "headers", "cookies", "cors", "exposure", "components", "forms", "api", "dns", "score", "done"];

export default function SecurityScannerPage() {
  const { t, i18n } = useTranslation();
  const dir = useLocaleDir();
  const [view, setView] = useState<ViewId>("hub");
  const [sites, setSites] = useState<Site[]>([]);
  const [scans, setScans] = useState<Scan[]>([]);
  const [findings, setFindings] = useState<Finding[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [selected, setSelected] = useState<Scan | null>(null);
  const [severity, setSeverity] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [domain, setDomain] = useState("");
  const [attested, setAttested] = useState(false);
  const [planId, setPlanId] = useState("professional");
  const [ownerName, setOwnerName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [statement, setStatement] = useState("");
  const [evidenceNote, setEvidenceNote] = useState("");
  const [compareWith, setCompareWith] = useState("");
  const [comparison, setComparison] = useState<{ added: Finding[]; resolved: Finding[]; remaining: Finding[] } | null>(null);
  const [pendingScan, setPendingScan] = useState<{ site: Site; mode: "passive" | "active" } | null>(null);
  const [consentChecked, setConsentChecked] = useState(false);
  const [consentVersion, setConsentVersion] = useState("");
  const [activeEnabled, setActiveEnabled] = useState(false);
  const [email, setEmail] = useState("");

  function message(reason: unknown) {
    const row = reason as { response?: { data?: { error?: string } } };
    return row.response?.data?.error || t("securityScanner.actionFailed");
  }

  function phaseLabel(phase?: string) {
    return phase && PHASES.includes(phase) ? t(`securityScanner.phase.${phase}`) : phase || "";
  }

  async function load() {
    const [siteRes, scanRes, planRes, alertRes, usageRes] = await Promise.all([
      API.get("/security-scanner/sites"),
      API.get("/security-scanner/scans"),
      API.get("/security-scanner/plans"),
      API.get("/security-scanner/alerts"),
      API.get("/security-scanner/usage"),
    ]);
    setSites(siteRes.data.sites || []);
    setScans(scanRes.data.scans || []);
    setPlans(planRes.data.plans || []);
    setConsentVersion(planRes.data.consentVersion || "");
    setActiveEnabled(planRes.data.activeEnabled === true);
    setAlerts(alertRes.data.alerts || []);
    setUsage(usageRes.data);
  }

  useEffect(() => {
    load().catch((reason) => setError(message(reason)));
  }, []);

  useEffect(() => {
    const active = scans.some((scan) => ["queued", "running", "stopping"].includes(scan.status));
    if (!active) return undefined;
    const timer = window.setInterval(() => {
      load().catch(() => undefined);
    }, 2000);
    return () => window.clearInterval(timer);
  }, [scans]);

  async function refreshFindings(level = severity) {
    const response = await API.get("/security-scanner/findings", { params: { severity: level } });
    setFindings(response.data.findings || []);
  }

  async function addSite(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      await API.post("/security-scanner/sites", { domain, attestation: attested });
      setDomain("");
      setAttested(false);
      await load();
      setNotice(t("securityScanner.siteSaved"));
    } catch (reason) {
      setError(message(reason));
    }
  }

  async function verify(site: Site, method: "dns" | "file") {
    setError("");
    try {
      await API.post(`/security-scanner/sites/${site.id}/verify`, { method });
      await load();
      setNotice(t("securityScanner.ownershipVerified"));
    } catch (reason) {
      setError(message(reason));
    }
  }

  function askScan(site: Site, mode: "passive" | "active") {
    setError("");
    setConsentChecked(false);
    setPendingScan({ site, mode });
  }

  async function scan(site: Site, mode: "passive" | "active") {
    setError("");
    if (!consentChecked || !consentVersion) {
      setError(t("securityScanner.consentRequired"));
      return;
    }
    try {
      const response = await API.post(`/security-scanner/sites/${site.id}/scans`, {
        mode,
        planId: mode === "active" ? planId : "intro",
        consentAccepted: true,
        consentVersion,
      });
      setPendingScan(null);
      setConsentChecked(false);
      setSelected(response.data.scan);
      setView("scans");
      await load();
    } catch (reason) {
      setError(message(reason));
    }
  }

  async function stop(scanId: string) {
    await API.post(`/security-scanner/scans/${scanId}/stop`);
    await load();
  }

  async function openReport(scanId: string) {
    const response = await API.get(`/security-scanner/scans/${scanId}`);
    setSelected(response.data);
    setView("report");
  }

  async function download(scanId: string) {
    const response = await API.get(`/security-scanner/scans/${scanId}/pdf`, { responseType: "blob" });
    const url = URL.createObjectURL(response.data);
    const link = document.createElement("a");
    link.href = url;
    link.download = "bizuply-security-report.pdf";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function sendReport(event: FormEvent) {
    event.preventDefault();
    if (!selected) return;
    setError("");
    try {
      const response = await API.post(`/security-scanner/scans/${selected.id}/send`, { to: email });
      setNotice(response.data.sent ? t("securityScanner.reportSent") : t("securityScanner.reportNotSent"));
    } catch (reason) {
      setError(message(reason));
    }
  }

  async function compare(event: FormEvent) {
    event.preventDefault();
    if (!selected) return;
    const response = await API.get(`/security-scanner/scans/${selected.id}/compare`, { params: { against: compareWith } });
    setComparison(response.data);
  }

  async function order(nextPlanId: string) {
    setError("");
    try {
      const response = await API.post("/security-scanner/packages/checkout", { packageId: nextPlanId });
      const row = response.data || {};
      if (row.checkoutUrl && row.liveCharges === true && row.status === "checkout_created") {
        window.location.assign(row.checkoutUrl);
        return;
      }
      setNotice(t("securityScanner.orderSaved", { amount: row.amountIls }));
      await load();
    } catch (reason) {
      setError(message(reason));
    }
  }

  const progress = selected?.progress;
  const percent = progress?.checksTotal ? Math.round((progress.checksDone / progress.checksTotal) * 100) : 0;

  return (
    <section className={`security-scanner${dir === "ltr" ? " security-scanner--ltr" : ""}`} dir={dir} lang={i18n.language}>
      <header className="security-scanner__hero">
        <p className="security-scanner__kicker">{t("securityScanner.kicker")}</p>
        <h1>{t("securityScanner.title")}</h1>
        <p>{t("securityScanner.intro")}</p>
      </header>
      <nav className="security-scanner__tabs" aria-label={t("securityScanner.tabs")}>
        {VIEW_IDS.map((item) => (
          <button key={item} className={view === item ? "is-active" : ""} type="button" onClick={() => { setView(item); if (item === "findings") refreshFindings().catch((reason) => setError(message(reason))); }}>
            {t(`securityScanner.${item}`)}
          </button>
        ))}
      </nav>
      {error ? <p className="security-scanner__error">{error}</p> : null}
      {notice ? <p>{notice}</p> : null}

      {view === "hub" ? (
        <div className="security-scanner__grid">
          <article className="security-scanner__card"><h2>{t("securityScanner.sites")}</h2><p>{sites.length}</p></article>
          <article className="security-scanner__card"><h2>{t("securityScanner.scans")}</h2><p>{scans.length}</p></article>
          <article className="security-scanner__card"><h2>{t("securityScanner.openAlerts")}</h2><p>{alerts.length}</p></article>
          <article className="security-scanner__card"><h2>{t("securityScanner.measuredRequests")}</h2><p>{usage?.requests || 0}</p><p className="security-scanner__muted">{t("securityScanner.computeEstimate", { compute: usage?.estimatedComputeNis || 0, ai: usage?.externalAiNis || 0 })}</p></article>
        </div>
      ) : null}

      {view === "site" ? (
        <div className="security-scanner__list">
          <form className="security-scanner__card" onSubmit={addSite}>
            <h2>{t("securityScanner.addSite")}</h2>
            <label>{t("securityScanner.domain")}<input value={domain} onChange={(event) => setDomain(event.target.value)} placeholder="example.com" required /></label>
            <label><span><input type="checkbox" checked={attested} onChange={(event) => setAttested(event.target.checked)} required /> {t("securityScanner.attest")}</span></label>
            <button className="security-scanner__primary" type="submit">{t("securityScanner.saveSite")}</button>
          </form>
          {sites.map((site) => (
            <article className="security-scanner__card" key={site.id}>
              <div className="security-scanner__row">
                <strong>{site.domain}</strong>
                <span className="security-scanner__badge">{site.ownership.status === "verified" ? t("securityScanner.verified") : t("securityScanner.pendingVerify")}</span>
              </div>
              <p className="security-scanner__muted">{t("securityScanner.txtHint")}</p>
              <code>{site.ownership.token}</code>
              <label>{t("securityScanner.planForActive")}
                <select value={planId} onChange={(event) => setPlanId(event.target.value)}>
                  <option value="basic">{t("securityScanner.basic")}</option>
                  <option value="professional">{t("securityScanner.professional")}</option>
                  <option value="monitoring">{t("securityScanner.monitoring")}</option>
                </select>
              </label>
              <form className="security-scanner__list" onSubmit={async (event) => {
                event.preventDefault();
                setError("");
                try {
                  await API.post(`/security-scanner/sites/${site.id}/authorization`, { ownerName, ownerEmail, statement, evidenceNote });
                  setNotice(t("securityScanner.evidenceSaved"));
                  await load();
                } catch (reason) {
                  setError(message(reason));
                }
              }}>
                <h3>{t("securityScanner.thirdParty")}</h3>
                <label>{t("securityScanner.ownerName")}<input value={ownerName} onChange={(event) => setOwnerName(event.target.value)} /></label>
                <label>{t("securityScanner.email")}<input type="email" value={ownerEmail} onChange={(event) => setOwnerEmail(event.target.value)} /></label>
                <label>{t("securityScanner.scope")}<textarea value={statement} onChange={(event) => setStatement(event.target.value)} placeholder={t("securityScanner.scopePlaceholder")} /></label>
                <label>{t("securityScanner.evidence")}<textarea value={evidenceNote} onChange={(event) => setEvidenceNote(event.target.value)} placeholder={t("securityScanner.evidencePlaceholder")} /></label>
                <button type="submit">{t("securityScanner.saveEvidence")}</button>
              </form>
              <div className="security-scanner__actions">
                <button type="button" onClick={() => verify(site, "dns")}>{t("securityScanner.verifyDns")}</button>
                <button type="button" onClick={() => verify(site, "file")}>{t("securityScanner.verifyFile")}</button>
                <button type="button" onClick={() => askScan(site, "passive")}>{t("securityScanner.passive")}</button>
                <button className="security-scanner__primary" type="button" onClick={() => askScan(site, "active")}>{t("securityScanner.active")}</button>
              </div>
            </article>
          ))}
        </div>
      ) : null}

      {view === "scans" ? (
        <div className="security-scanner__list">
          {scans.map((scan) => {
            const ratio = scan.progress?.checksTotal ? Math.round((scan.progress.checksDone / scan.progress.checksTotal) * 100) : 0;
            return (
              <article className="security-scanner__card" key={scan.id}>
                <div className="security-scanner__row">
                  <strong>{scan.domain}</strong>
                  <span>{phaseLabel(scan.progress?.phase) || scan.status}</span>
                </div>
                <div className="security-scanner__meter" aria-valuenow={ratio} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${ratio}%` }} /></div>
                <p className="security-scanner__muted">{t("securityScanner.checksProgress", { done: scan.progress?.checksDone || 0, total: scan.progress?.checksTotal || 0, pages: scan.progress?.pagesDone || 0 })}</p>
                <div className="security-scanner__actions">
                  <button type="button" onClick={() => openReport(scan.id)}>{t("securityScanner.report")}</button>
                  {["queued", "running", "stopping"].includes(scan.status) ? <button className="security-scanner__danger" type="button" onClick={() => stop(scan.id)}>{t("securityScanner.stop")}</button> : null}
                </div>
              </article>
            );
          })}
        </div>
      ) : null}

      {view === "findings" ? (
        <div className="security-scanner__list">
          <div className="security-scanner__filters">
            {["", "critical", "high", "medium", "low", "info"].map((level) => (
              <button key={level || "all"} className={severity === level ? "is-active" : ""} type="button" onClick={() => { setSeverity(level); refreshFindings(level).catch((reason) => setError(message(reason))); }}>
                {level || t("securityScanner.all")}
              </button>
            ))}
          </div>
          {findings.map((finding) => (
            <article className="security-scanner__card" key={`${finding.scanId}-${finding.id}`}>
              <div className="security-scanner__row">
                <strong>{finding.title}</strong>
                <span className={`security-scanner__badge is-${finding.severity}`}>{finding.confidence === "verified" ? t("securityScanner.verifiedFinding") : finding.confidence === "suspicion" ? t("securityScanner.suspicion") : t("securityScanner.info")} · {finding.severity}</span>
              </div>
              <p>{finding.businessImpact}</p>
            </article>
          ))}
        </div>
      ) : null}

      {view === "report" && selected?.report ? (
        <article className="security-scanner__card">
          <h2>{t("securityScanner.score", { value: selected.report.score.value })}</h2>
          <div className="security-scanner__meter" aria-label={t("securityScanner.progress")}><span style={{ width: `${percent}%` }} /></div>
          <p>{selected.report.businessSummary}</p>
          <ul>{selected.report.score.methodology.map((line) => <li key={line}>{line}</li>)}</ul>
          {selected.report.findings.map((finding) => (
            <div key={finding.id}>
              <h3>{finding.title}</h3>
              <p>{finding.summary}</p>
              <p>{t("securityScanner.recommendation", { text: finding.recommendation })}</p>
              {finding.evidence ? <code>{finding.evidence}</code> : null}
            </div>
          ))}
          <p className="security-scanner__muted">{selected.report.disclaimer}</p>
          <div className="security-scanner__actions">
            <button type="button" onClick={() => download(selected.id)}>{t("securityScanner.downloadPdf")}</button>
          </div>
          <form onSubmit={sendReport}>
            <label>{t("securityScanner.sendEmail")}<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
            <button type="submit">{t("securityScanner.sendReport")}</button>
          </form>
        </article>
      ) : null}

      {view === "compare" ? (
        <form className="security-scanner__card" onSubmit={compare}>
          <h2>{t("securityScanner.compareTitle")}</h2>
          <label>{t("securityScanner.currentScan")}
            <select value={selected?.id || ""} onChange={(event) => setSelected(scans.find((scan) => scan.id === event.target.value) || null)}>
              <option value="">{t("securityScanner.chooseScan")}</option>
              {scans.filter((scan) => scan.status === "completed").map((scan) => <option key={scan.id} value={scan.id}>{scan.domain}</option>)}
            </select>
          </label>
          <label>{t("securityScanner.previousScan")}<input value={compareWith} onChange={(event) => setCompareWith(event.target.value)} placeholder={t("securityScanner.scanId")} required /></label>
          <button type="submit">{t("securityScanner.compareAction")}</button>
          {comparison ? <p>{t("securityScanner.compareResult", { added: comparison.added.length, resolved: comparison.resolved.length, remaining: comparison.remaining.length })}</p> : null}
        </form>
      ) : null}

      {view === "alerts" ? (
        <div className="security-scanner__list">
          {alerts.length === 0 ? <p>{t("securityScanner.noAlerts")}</p> : null}
          {alerts.map((alert) => <article className="security-scanner__card" key={alert.id}><h2>{alert.title}</h2><p>{alert.body}</p></article>)}
        </div>
      ) : null}

      {view === "plans" ? (
        <div className="security-scanner__grid">
          {plans.filter((plan) => plan.sellable).map((plan) => (
            <article className="security-scanner__card" key={plan.id}>
              <h2>{plan.name}</h2>
              <p>{t("securityScanner.perUnit", { price: plan.priceIls, unit: plan.unit })}</p>
              <p className="security-scanner__muted">{t("securityScanner.noCharge")}</p>
              <button type="button" onClick={() => order(plan.id)}>{t("securityScanner.recordOrder")}</button>
            </article>
          ))}
          <article className="security-scanner__card">
            <h2>{t("securityScanner.usage")}</h2>
            <p>{t("securityScanner.balanceStatus", { status: usage?.entitlement?.status || "" })}</p>
            <p className="security-scanner__muted">{t("securityScanner.billingOn", { value: usage?.billingActivated ? t("securityScanner.yes") : t("securityScanner.no") })}</p>
          </article>
          <article className="security-scanner__card">
            <h2>{t("securityScanner.orderHistory")}</h2>
            {(usage?.orders || []).length === 0 ? <p>{t("securityScanner.noOrders")}</p> : null}
            {(usage?.orders || []).map((row) => (
              <p key={row.id}>{t("securityScanner.orderLine", { packageId: row.packageId, amount: row.amountIls, status: row.status, billing: row.billingActivated ? t("securityScanner.billingActive") : t("securityScanner.billingOff") })}</p>
            ))}
          </article>
        </div>
      ) : null}
      {pendingScan ? (
        <div className="security-scanner__dialog" role="dialog" aria-modal="true" aria-labelledby="scan-consent-title">
          <form className="security-scanner__card" onSubmit={(event) => { event.preventDefault(); scan(pendingScan.site, pendingScan.mode).catch((reason) => setError(message(reason))); }}>
            <h2 id="scan-consent-title">{t("securityScanner.consentTitle")}</h2>
            <p>{t("securityScanner.consentBody", { domain: pendingScan.site.domain })}</p>
            <p className="security-scanner__muted">{pendingScan.site.ownership.status === "verified"
              ? t("securityScanner.ownershipOk")
              : t("securityScanner.ownershipBlocked")}
              {pendingScan.mode === "active" && !activeEnabled ? t("securityScanner.activeOff") : ""}
            </p>
            <label className="security-scanner__check">
              <input type="checkbox" checked={consentChecked} onChange={(event) => setConsentChecked(event.target.checked)} />
              <span>{t("securityScanner.consentCheck")}</span>
            </label>
            <div className="security-scanner__actions">
              <button className="security-scanner__primary" type="submit" disabled={!consentChecked || pendingScan.site.ownership.status !== "verified" || (pendingScan.mode === "active" && !activeEnabled)}>
                {t("securityScanner.startScan")}
              </button>
              <button type="button" onClick={() => { setPendingScan(null); setConsentChecked(false); }}>{t("securityScanner.cancel")}</button>
            </div>
          </form>
        </div>
      ) : null}
    </section>
  );
}
