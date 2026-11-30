import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import "./productFilm.css";

export function demoMediaLocale(language) {
  const value = String(language || "en").toLowerCase();
  if (value.startsWith("he")) return "he";
  if (value.startsWith("es")) return "es";
  if (value.startsWith("pt")) return "pt-br";
  if (value.startsWith("ar")) return "ar";
  return "en";
}

const FILM_IDS = {
  "crm-list": "crm",
  "crm-card": "crm",
  whatsapp: "whatsapp",
  campaigns: "campaigns",
  dashboard: "dashboard",
  automation: "automations",
  automations: "automations",
  appointments: "appointments",
  services: "services",
  reports: "reports",
  clients: "clients",
  ai: "advisor",
  "ai-auto": "automations",
  advisor: "advisor",
  websites: "websites",
};

export function filmLocale(language) {
  const locale = demoMediaLocale(language);
  return locale === "pt-br" ? "pt-BR" : locale;
}

export function filmIdFor(name) {
  return FILM_IDS[name] || name;
}

function localeFromPath() {
  if (typeof window === "undefined") return "";
  const part = window.location.pathname.split("/").filter(Boolean)[0]?.toLowerCase() || "";
  if (part === "he" || part === "ar" || part === "es") return part;
  if (part === "pt-br") return "pt-BR";
  return "";
}

function viewportOf() {
  if (typeof window === "undefined") return "desktop";
  if (window.matchMedia("(max-width: 760px)").matches) return "mobile";
  if (window.matchMedia("(max-width: 1100px)").matches) return "tablet";
  return "desktop";
}

export default function ProductFilm({
  id,
  alt = "",
  className = "",
  width = 1440,
  height = 900,
}) {
  const { i18n } = useTranslation();
  const locale = filmLocale(localeFromPath() || i18n.language);
  const film = filmIdFor(id);
  const videoRef = useRef(null);
  const [view, setView] = useState(viewportOf);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const queries = [
      window.matchMedia("(max-width: 760px)"),
      window.matchMedia("(max-width: 1100px)"),
      window.matchMedia("(prefers-reduced-motion: reduce)"),
    ];
    const apply = () => {
      setView(viewportOf());
      setReduced(queries[2].matches);
    };
    apply();
    queries.forEach((query) => query.addEventListener("change", apply));
    return () => queries.forEach((query) => query.removeEventListener("change", apply));
  }, []);

  const src = `/demo-media/films/${locale}/${view}/${film}.mp4`;
  const poster = `/demo-media/films/${locale}/${view}/${film}.jpg`;

  useEffect(() => {
    const video = videoRef.current;
    if (!video || reduced) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: [0, 0.35, 0.6] },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [reduced, src]);

  return (
    <video
      key={src}
      ref={videoRef}
      className={`product-film ${className}`.trim()}
      muted
      loop
      playsInline
      preload="metadata"
      poster={poster}
      width={width}
      height={height}
      aria-label={alt || undefined}
    >
      <source src={src} type="video/mp4" />
    </video>
  );
}
