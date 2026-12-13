export type CompanyLogoKey =
  | "lms"
  | "sams-kitchen"
  | "al-rahma"
  | "pay-slay"
  | "grocery"
  | "liverpool"
  | "mkes"
  | "google"
  | "ibm"
  | "great-learning"
  | "opencv"
  | "stripe"
  | "github"
  | "linkedin";

export interface CompanyLogoMeta {
  key: CompanyLogoKey;
  name: string;
  svg: string;
}

export const COMPANY_LOGOS: Record<CompanyLogoKey, CompanyLogoMeta> = {
  lms: {
    key: "lms",
    name: "LMS",
    svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="#0F172A"/><rect x="1.5" y="1.5" width="21" height="21" fill="none" stroke="#38BDF8" stroke-width="1.2"/><path d="M4.5 7v10h4v-2H6.5V7h-2zm5.2 0v10h1.8v-6.2l2 4.1h1l2-4.1V17h1.8V7h-2l-2.5 5.2L11.7 7h-2z" fill="#FFFDF8"/><rect x="18" y="4" width="3" height="3" fill="#10B981"/></svg>`
  },
  "sams-kitchen": {
    key: "sams-kitchen",
    name: "Sam's Kitchen",
    svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="#EA580C"/><path d="M5 15h14v2H5v-2zm7-9a6 6 0 0 1 6 6v1H6v-1a6 6 0 0 1 6-6zm0-2a1.4 1.4 0 1 1 0 2.8A1.4 1.4 0 0 1 12 4z" fill="#FFFDF8"/><circle cx="12" cy="11" r="1.7" fill="#0A0A0A"/></svg>`
  },
  "al-rahma": {
    key: "al-rahma",
    name: "Al-Rahma Mosque",
    svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="#0F766E"/><path d="M12 4.5c2.7 2.1 4.8 4.4 4.8 7.5v6.5H7.2V12c0-3.1 2.1-5.4 4.8-7.5z" fill="#FFFDF8"/><path d="M10.2 18.5v-4.2a1.8 1.8 0 0 1 3.6 0v4.2h-3.6z" fill="#0F766E"/><circle cx="18.3" cy="5.7" r="2" fill="#FBBF24"/></svg>`
  },
  "pay-slay": {
    key: "pay-slay",
    name: "Pay & Slay AI",
    svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="#1E1B4B"/><polygon points="12,3 20,12 12,21 4,12" fill="none" stroke="#F97316" stroke-width="1.8"/><polygon points="12,6.5 16.5,12 12,17.5 7.5,12" fill="#38BDF8"/><rect x="10.5" y="10.5" width="3" height="3" fill="#FFFDF8"/></svg>`
  },
  grocery: {
    key: "grocery",
    name: "Grocery Ordering",
    svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="#F59E0B"/><path d="M4.5 9.5h15l-1.6 8.5H6.1L4.5 9.5zm3.7-4h7.6l1.7 4H6.5l1.7-4z" fill="#0A0A0A"/><rect x="8.5" y="12" width="7" height="1.8" fill="#10B981"/></svg>`
  },
  liverpool: {
    key: "liverpool",
    name: "University of Liverpool",
    svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="#1E3A8A"/><path d="M5 4h14v9.2c0 4-3 6.6-7 7.8-4-1.2-7-3.8-7-7.8V4z" fill="none" stroke="#FFFDF8" stroke-width="1.5"/><rect x="7.5" y="6.8" width="9" height="4.2" fill="#EDE5D5"/><path d="M12 6.8V11m-4.5 3h9" stroke="#1E3A8A" stroke-width="1.4"/><circle cx="12" cy="16.4" r="1.4" fill="#FBBF24"/></svg>`
  },
  mkes: {
    key: "mkes",
    name: "MKES Khandwala College",
    svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="#7F1D1D"/><path d="M5 4.5h14v8.8c0 3.7-2.8 6.3-7 7.5-4.2-1.2-7-3.8-7-7.5V4.5z" fill="#FFFDF8"/><path d="M12 7l2.8 4.2h-5.6L12 7zm-3.8 6h7.6v2.2H8.2V13z" fill="#7F1D1D"/><rect x="10.8" y="15.2" width="2.4" height="3.2" fill="#D97706"/></svg>`
  },
  google: {
    key: "google",
    name: "Google",
    svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="#FFFDF8"/><path d="M19.8 12.2c0-.6-.1-1.2-.2-1.7H12v3.3h4.4c-.2 1-.8 1.9-1.7 2.5v2.1h2.7c1.6-1.5 2.4-3.7 2.4-6.2z" fill="#4285F4"/><path d="M12 20c2.2 0 4.1-.7 5.4-2l-2.7-2.1c-.7.5-1.7.8-2.7.8-2.1 0-3.9-1.4-4.5-3.3H4.7v2.1C6.1 18.3 8.8 20 12 20z" fill="#34A853"/><path d="M7.5 13.4c-.2-.5-.3-1-.3-1.4s.1-.9.3-1.4V8.5H4.7C4.2 9.6 4 10.8 4 12s.2 2.4.7 3.5l2.8-2.1z" fill="#FBBC05"/><path d="M12 7.3c1.2 0 2.3.4 3.1 1.2l2.3-2.3C16 4.9 14.2 4 12 4 8.8 4 6.1 5.7 4.7 8.5l2.8 2.1c.6-1.9 2.4-3.3 4.5-3.3z" fill="#EA4335"/></svg>`
  },
  ibm: {
    key: "ibm",
    name: "IBM",
    svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="#0F62FE"/><path d="M4 6.5h16v1.2H4zm0 2.4h16v1.2H4zm0 2.4h16v1.2H4zm0 2.4h16v1.2H4zm0 2.4h16v1.2H4z" fill="#FFFDF8"/><rect x="9" y="6.2" width="1.2" height="11.4" fill="#0F62FE"/><rect x="14.2" y="6.2" width="1.2" height="11.4" fill="#0F62FE"/></svg>`
  },
  "great-learning": {
    key: "great-learning",
    name: "Great Learning",
    svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="#1D4ED8"/><path d="M12 4a8 8 0 1 0 7.7 10.2H12v-3h4.3A4.9 4.9 0 1 1 12 7.1c1.3 0 2.5.5 3.3 1.3l2.2-2.2A7.9 7.9 0 0 0 12 4z" fill="#FFFDF8"/></svg>`
  },
  opencv: {
    key: "opencv",
    name: "OpenCV Vision",
    svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="#0A0A0A"/><circle cx="12" cy="7.3" r="3.4" fill="none" stroke="#EF4444" stroke-width="2.1"/><circle cx="7.4" cy="15.7" r="3.4" fill="none" stroke="#10B981" stroke-width="2.1"/><circle cx="16.6" cy="15.7" r="3.4" fill="none" stroke="#3B82F6" stroke-width="2.1"/></svg>`
  },
  stripe: {
    key: "stripe",
    name: "Stripe",
    svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="#635BFF"/><path d="M11.6 9.8c0-.8.7-1.1 1.7-1.1 1.5 0 3.3.5 4.8 1.3V6c-1.6-.6-3.2-.9-4.8-.9-3.9 0-6.5 2-6.5 5.2 0 5.1 7 4.3 7 6.5 0 .9-.8 1.2-1.9 1.2-1.7 0-3.8-.7-5.5-1.7v4.1c1.9.8 3.8 1.2 5.5 1.2 4 0 6.8-1.9 6.8-5.3 0-5.5-7.1-4.5-7.1-6.5z" fill="#FFFDF8"/></svg>`
  },
  github: {
    key: "github",
    name: "GitHub",
    svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="#111827"/><path d="M12 4.5a7.5 7.5 0 0 0-2.4 14.6c.4.1.5-.2.5-.4v-1.4c-2.1.5-2.6-.9-2.6-.9-.3-.9-.8-1.1-.8-1.1-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.2 1.8.8 2.2.6.1-.5.3-.8.5-1-1.7-.2-3.5-.8-3.5-3.8 0-.8.3-1.5.8-2.1-.1-.2-.3-1 .1-2.1 0 0 .7-.2 2.1.8a7.4 7.4 0 0 1 3.8 0c1.4-1 2.1-.8 2.1-.8.4 1.1.2 1.9.1 2.1.5.6.8 1.3.8 2.1 0 3-1.8 3.6-3.5 3.8.3.2.5.7.5 1.4v2.1c0 .2.1.5.5.4A7.5 7.5 0 0 0 12 4.5z" fill="#FFFDF8"/></svg>`
  },
  linkedin: {
    key: "linkedin",
    name: "LinkedIn",
    svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="#0A66C2"/><rect x="5.5" y="5.5" width="2.7" height="2.7" fill="#FFFDF8"/><rect x="5.5" y="9.8" width="2.7" height="8.7" fill="#FFFDF8"/><path d="M10.5 9.8h2.6v1.2c.5-.8 1.5-1.5 2.9-1.5 2 0 3.2 1.3 3.2 3.7v5.3h-2.7v-4.7c0-1.2-.5-1.9-1.5-1.9-1 0-1.8.8-1.8 2v4.6h-2.7V9.8z" fill="#FFFDF8"/></svg>`
  }
};

export function renderCompanyBadgeHtml(key: CompanyLogoKey, label?: string): string {
  const meta = COMPANY_LOGOS[key];
  if (!meta) return "";
  const text = label || meta.name;
  return `<span class="co-badge" title="${text}"><span class="co-badge-icon">${meta.svg}</span><span class="co-badge-label">${text}</span></span>`;
}
