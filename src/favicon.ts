export function createTokenFaviconSvg(tokenKey: string): string {
  const palette: Record<string, { bg: string; fg: string; accent: string; ch: string }> = {
    "overview": { bg: "#0A0A0A", fg: "#EDE5D5", accent: "#10B981", ch: "S" },
    "gps-rover": { bg: "#1E40AF", fg: "#FFFDF8", accent: "#38BDF8", ch: "R" },
    "ml-core": { bg: "#0D9488", fg: "#FFFDF8", accent: "#EDE5D5", ch: "M" },
    "vision-qa": { bg: "#EA580C", fg: "#FFFDF8", accent: "#0A0A0A", ch: "V" },
    "pay-slay": { bg: "#DC2626", fg: "#FFFDF8", accent: "#38BDF8", ch: "P" },
    "al-rahma": { bg: "#0F766E", fg: "#FFFDF8", accent: "#F59E0B", ch: "A" },
    "openmp-sim": { bg: "#1D4ED8", fg: "#FFFDF8", accent: "#10B981", ch: "C" }
  };
  const cfg = palette[tokenKey] || palette["overview"];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges">
    <rect width="32" height="32" fill="${cfg.bg}"/>
    <rect x="2" y="2" width="28" height="28" fill="none" stroke="${cfg.accent}" stroke-width="2"/>
    <rect x="23" y="4" width="5" height="5" fill="${cfg.accent}"/>
    <text x="16" y="23" text-anchor="middle" font-family="Inter,Helvetica,Arial,sans-serif" font-weight="800" font-size="18" fill="${cfg.fg}">${cfg.ch}</text>
  </svg>`;
}

export function setLiveFavicon(svgMarkup: string): void {
  const link = document.getElementById("app-favicon-svg") as HTMLLinkElement | null;
  if (!link) return;
  link.href = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
}

export function resetLiveFavicon(): void {
  const link = document.getElementById("app-favicon-svg") as HTMLLinkElement | null;
  if (!link) return;
  link.href = "/favicon.svg";
}

declare global {
  interface Window {
    SID_FAVICON?: {
      createTokenFaviconSvg: typeof createTokenFaviconSvg;
      setLiveFavicon: typeof setLiveFavicon;
      resetLiveFavicon: typeof resetLiveFavicon;
    };
  }
}

window.SID_FAVICON = {
  createTokenFaviconSvg,
  setLiveFavicon,
  resetLiveFavicon
};
