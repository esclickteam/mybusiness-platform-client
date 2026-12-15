import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { biziCopy } from "./biziPublic";
import BiziCards from "./BiziCards";
import { planDockClearance, readTranslate } from "./clearPurchaseButtons";
import "./biziDock.css";

const STORE = "bizi-transcript";

export default function BiziDock() {
  const { i18n } = useTranslation();
  const copy = biziCopy(i18n.language);
  const [open, setOpen] = useState(false);
  const [entered, setEntered] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([]);
  const listRef = useRef(null);
  const dockRef = useRef(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setEntered(true));
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE) || "[]");
      if (Array.isArray(saved)) setMessages(saved);
    } catch {
      /* keep the empty thread */
    }
    const openFromPage = () => setOpen(true);
    window.addEventListener("bizuply:openSupportChat", openFromPage);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("bizuply:openSupportChat", openFromPage);
    };
  }, []);

  useEffect(() => {
    let watched = null;
    const sync = () => {
      const banner = document.querySelector(".cookie-banner--notice, .cookie-banner--manage");
      const height = banner ? Math.ceil(banner.getBoundingClientRect().height) : 0;
      document.documentElement.style.setProperty("--bizi-cookie", `${height}px`);
      const compact = window.matchMedia("(max-width: 1100px)").matches;
      const short = window.matchMedia("(max-height: 520px)").matches;
      const headline = document.querySelector(".hx-display");
      let dockTop = "";
      if (compact && !short && banner?.classList.contains("cookie-banner--notice") && headline) {
        const bannerTop = banner.getBoundingClientRect().top;
        let place = Math.round(headline.getBoundingClientRect().top - 66);
        if (place + 66 > bannerTop - 8) place = Math.round(bannerTop - 74);
        if (place > 96) dockTop = `${place}px`;
      }
      if (dockTop) document.documentElement.style.setProperty("--bizi-dock-top", dockTop);
      else document.documentElement.style.removeProperty("--bizi-dock-top");
      if (banner !== watched) {
        if (watched) observer.unobserve(watched);
        watched = banner;
        if (banner) observer.observe(banner);
      }
    };
    const observer = new ResizeObserver(sync);
    const mutations = new MutationObserver(sync);
    mutations.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    sync();
    window.addEventListener("resize", sync);
    return () => {
      observer.disconnect();
      mutations.disconnect();
      window.removeEventListener("resize", sync);
      document.documentElement.style.removeProperty("--bizi-cookie");
    };
  }, []);

  useEffect(() => {
    const dock = dockRef.current;
    if (!dock) return undefined;
    delete dock.dataset.biziNatural;
    let frame = 0;
    let applying = false;
    let watchedSection = null;

    const shell = () => dock.querySelector(".bizi-dock__shell");
    const apply = () => {
      frame = 0;
      applying = true;
      const buttons = [...document.querySelectorAll("#platform-packages button")].map((el) => {
        const rect = el.getBoundingClientRect();
        return {
          left: rect.left,
          right: rect.right,
          top: rect.top,
          bottom: rect.bottom,
          width: rect.width,
          height: rect.height,
        };
      });
      const shellEl = shell();
      if (shellEl && !shellEl.style.maxHeight) {
        dock.dataset.biziNatural = String(dock.getBoundingClientRect().height);
      }
      const translate = readTranslate(dock.style.translate);
      const visual = dock.getBoundingClientRect();
      const height = Number(dock.dataset.biziNatural || visual.height);
      const bottom = visual.bottom - translate.y;
      const left = visual.left - translate.x;
      const plan = planDockClearance(
        {
          left,
          top: bottom - height,
          right: left + visual.width,
          bottom,
          width: visual.width,
          height,
        },
        buttons,
        { width: window.innerWidth, height: window.innerHeight }
      );
      const nextTranslate = plan.x || plan.y ? `${plan.x}px ${plan.y}px` : "";
      const nextMax = plan.maxHeight ? `${plan.maxHeight}px` : "";
      if (dock.style.translate !== nextTranslate) dock.style.translate = nextTranslate;
      if (shellEl && shellEl.style.maxHeight !== nextMax) {
        shellEl.style.maxHeight = nextMax;
        shellEl.style.overflow = nextMax ? "hidden" : "";
      }
      const section = document.getElementById("platform-packages");
      if (section && section !== watchedSection) {
        if (watchedSection) observer.unobserve(watchedSection);
        watchedSection = section;
        observer.observe(section);
      }
      applying = false;
    };
    const schedule = () => {
      if (applying || frame) return;
      frame = window.requestAnimationFrame(apply);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(dock);

    schedule();
    window.addEventListener("scroll", schedule, true);
    window.addEventListener("resize", schedule);
    const mutations = new MutationObserver(schedule);
    mutations.observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
      childList: true,
      subtree: true,
    });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", schedule);
      observer.disconnect();
      mutations.disconnect();
      dock.style.translate = "";
      const shellEl = shell();
      if (shellEl) {
        shellEl.style.maxHeight = "";
        shellEl.style.overflow = "";
      }
    };
  }, [open, i18n.language]);

  useEffect(() => {
    if (!open || !window.visualViewport) return undefined;
    const viewport = window.visualViewport;
    const sync = () => {
      const overlap = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      document.documentElement.style.setProperty("--bizi-kb", `${Math.round(overlap)}px`);
    };
    sync();
    viewport.addEventListener("resize", sync);
    viewport.addEventListener("scroll", sync);
    return () => {
      viewport.removeEventListener("resize", sync);
      viewport.removeEventListener("scroll", sync);
      document.documentElement.style.removeProperty("--bizi-kb");
    };
  }, [open]);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORE, JSON.stringify(messages.slice(-40)));
    } catch {
      /* storage can be unavailable */
    }
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, open]);

  async function ask(text, extra = {}) {
    const question = String(text || "").trim();
    if (!question || loading) return;
    setInput("");
    setMessages((current) => [...current, { sender: "user", text: question }]);
    setLoading(true);
    try {
      const recentMessages = messages.slice(-6).map((item) => ({
        role: item.sender === "user" ? "user" : "assistant",
        content: String(item.text || "").slice(0, 800),
      }));
      const response = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          question,
          locale: i18n.language,
          currentPath: window.location.pathname,
          recentMessages,
          channel: "bizi",
          consent: extra.consent === true,
          contact: extra.contact,
        }),
      });
      const data = await response.json().catch(() => ({}));
      setMessages((current) => [
        ...current,
        {
          sender: "bot",
          text: data.answer || copy.hint,
          cards: Array.isArray(data.cards) ? data.cards : [],
          offerHuman: Boolean(data.offerHuman),
        },
      ]);
    } catch {
      setMessages((current) => [...current, { sender: "bot", text: copy.hint }]);
    } finally {
      setLoading(false);
    }
  }

  function toggle() {
    setOpen((value) => !value);
  }

  return (
    <aside
      ref={dockRef}
      className={`bizi-dock${entered ? " is-in" : ""}${open ? " is-open" : ""}${String(i18n.language || "").startsWith("he") || String(i18n.language || "").startsWith("ar") ? "" : " is-ltr"}`}
      dir={i18n.dir()}
    >
      <div className="bizi-dock__shell">
        <header className="bizi-dock__bar">
          <button type="button" className="bizi-dock__hit" onClick={toggle} aria-expanded={open}>
            <span className="bizi-dock__mark" aria-hidden="true">
              <img src="/brand/bizi-advisor.webp" alt="" width="840" height="840" />
            </span>
            <span className="bizi-dock__copy">
              <strong>{open ? copy.title : copy.launcher}</strong>
              <small>{open ? copy.role : copy.launcherSub}</small>
            </span>
            <span className="bizi-dock__chat" aria-hidden="true">
              {open ? "×" : (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 5.5h14a1 1 0 0 1 1 1v8.2a1 1 0 0 1-1 1H9.2L5 19.2V6.5a1 1 0 0 1 1-1z" />
                </svg>
              )}
            </span>
          </button>
        </header>
        {open ? (
          <div className="bizi-dock__panel">
            <div className="bizi-dock__thread" ref={listRef}>
              {messages.length === 0 ? <p className="bizi-dock__hello">{copy.greeting}</p> : null}
              {messages.map((message, index) => (
                <div key={`${message.sender}-${index}`} className={`bizi-dock__msg is-${message.sender}`}>
                  <p>{message.text}</p>
                  {message.cards?.length ? (
                    <BiziCards
                      cards={message.cards}
                      language={i18n.language}
                      onLead={(contact) => ask(copy.agree, { consent: true, contact })}
                    />
                  ) : null}
                  {message.offerHuman ? (
                    <button type="button" className="bizi-dock__human" onClick={() => ask(copy.prompts[5])}>
                      {copy.prompts[5]}
                    </button>
                  ) : null}
                </div>
              ))}
              {loading ? <p className="bizi-dock__msg is-bot">…</p> : null}
              {messages.length === 0 ? (
                <div className="bizi-dock__starts">
                  {copy.prompts.slice(0, 5).map((prompt) => (
                    <button key={prompt} type="button" onClick={() => ask(prompt)}>{prompt}</button>
                  ))}
                </div>
              ) : null}
            </div>
            <form
              className="bizi-dock__form"
              onSubmit={(event) => {
                event.preventDefault();
                ask(input);
              }}
            >
              <input value={input} onChange={(event) => setInput(event.target.value)} aria-label={copy.launcher} />
              <button type="submit">{copy.send}</button>
            </form>
          </div>
        ) : null}
      </div>
    </aside>
  );
}
