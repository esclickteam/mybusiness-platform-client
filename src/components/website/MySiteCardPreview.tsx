import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { LayoutTemplate } from "lucide-react";

import type { MySiteSummary } from "../../api/mySitesApi";
import { getSiteCardScreenshotUrl } from "../../utils/captureSiteScreenshot";
import StudioraPages from "../site-builder/studio/data/templates/studiora/pages";
import { NOA_STUDIO_SITE } from "../../guidedDemo/fixtures/noaStudioSite";
import { isGuidedDemoActive, readGuidedDemoLocaleLock } from "../../guidedDemo/sessionStore";

type MySiteCardPreviewProps = {
  site: MySiteSummary;
  eager?: boolean;
};

function NeutralSitePlaceholder({ label }: { label?: string }) {
  const { t } = useTranslation();
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#eef1f4] p-4">
      <LayoutTemplate className="h-10 w-10 text-[#9ca3af]" aria-hidden />
      <span className="max-w-[85%] truncate text-center text-xs font-bold text-[#6b7280]">
        {label || t("leftover.templatePreview.mySite", "My website")}
      </span>
    </div>
  );
}

function GuidedDemoPhotographyPreview() {
  const frameRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(360);
  const locale = readGuidedDemoLocaleLock() || "he";

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || typeof ResizeObserver === "undefined") return undefined;
    const update = () => {
      const next = frame.getBoundingClientRect().width;
      if (next) setWidth(next);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  const scale = Math.max(width / 1280, 0.12);

  return (
    <div ref={frameRef} className="relative h-full w-full overflow-hidden bg-[#0a0a0a]" aria-hidden="true">
      <div
        className="pointer-events-none absolute left-0 top-0 origin-top-left"
        style={{ width: 1280, transform: `scale(${scale})` }}
      >
        <StudioraPages data={NOA_STUDIO_SITE[locale]} mode="preview" />
      </div>
    </div>
  );
}

/**
 * My Sites card preview — static full-page screenshot only.
 * A guided demo without its own screenshot shows the photography site,
 * not the generic template still.
 */
export default function MySiteCardPreview({
  site,
  eager = false,
}: MySiteCardPreviewProps) {
  const { t } = useTranslation();
  const [failed, setFailed] = useState(false);
  if (
    isGuidedDemoActive() &&
    !String(site.screenshotUrl || "").trim() &&
    String(site.templateKey || "").toLowerCase() === "studiora"
  ) {
    return <GuidedDemoPhotographyPreview />;
  }

  const src = getSiteCardScreenshotUrl(site);
  const label =
    site.name ||
    site.templateName ||
    t("leftover.templatePreview.mySite", "My website");

  if (!src || failed) {
    return (
      <div
        className="relative h-full w-full overflow-hidden bg-[#eef1f4]"
        aria-label={label}
      >
        <NeutralSitePlaceholder label={label} />
      </div>
    );
  }

  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[#eef1f4]"
      aria-label={label}
    >
      <img
        src={src}
        alt={label}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
        onError={() => setFailed(true)}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top"
      />
    </div>
  );
}
