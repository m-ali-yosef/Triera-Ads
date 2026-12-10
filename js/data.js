// Triera Ads — Shared Storage & Data Layer
const STORAGE_KEYS = {
  ARTICLES: "triera_articles_v1",
  INQUIRIES: "triera_inquiries_v1",
  SOCIALS: "triera_socials_v1",
  CONTACTS: "triera_contacts_v1",
  VIDEO_TYPES: "triera_video_types_v1",
  BUSINESS_DOMAINS: "triera_business_domains_v1",
  VIDEOS: "triera_videos_v1",
  ADMIN_PASSWORD: "triera_admin_password_v1"
};

const DEFAULT_ADMIN_PASSWORD = "trieraads2026";

const MIDDLE_EAST_GULF_COUNTRIES = [
  { name: "Egypt", dialCode: "+20", flag: "🇪🇬" },
  { name: "Saudi Arabia", dialCode: "+966", flag: "🇸🇦" },
  { name: "United Arab Emirates", dialCode: "+971", flag: "🇦🇪" },
  { name: "Kuwait", dialCode: "+965", flag: "🇰🇼" },
  { name: "Qatar", dialCode: "+974", flag: "🇶🇦" },
  { name: "Bahrain", dialCode: "+973", flag: "🇧🇭" },
  { name: "Oman", dialCode: "+968", flag: "🇴🇲" },
  { name: "Jordan", dialCode: "+962", flag: "🇯🇴" },
  { name: "Lebanon", dialCode: "+961", flag: "🇱🇧" },
  { name: "Iraq", dialCode: "+964", flag: "🇮🇶" },
  { name: "Palestine", dialCode: "+970", flag: "🇵🇸" },
  { name: "Syria", dialCode: "+963", flag: "🇸🇾" },
  { name: "Yemen", dialCode: "+967", flag: "🇾🇪" },
  { name: "Libya", dialCode: "+218", flag: "🇱🇾" },
  { name: "Tunisia", dialCode: "+216", flag: "🇹🇳" },
  { name: "Algeria", dialCode: "+213", flag: "🇩🇿" },
  { name: "Morocco", dialCode: "+212", flag: "🇲🇦" },
  { name: "Sudan", dialCode: "+249", flag: "🇸🇩" },
  { name: "Turkey", dialCode: "+90", flag: "🇹🇷" },
  { name: "Cyprus", dialCode: "+357", flag: "🇨🇾" }
];

const SOCIAL_ICON_PRESETS = {
  linkedin: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="4" fill="#0A66C2"/><path d="M7.5 10v6.5M7.5 7.2v.1M11.2 16.5V12c0-1.2.8-2 1.9-2s1.7.7 1.7 2v4.5M11.2 10v6.5" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" fill="none"/></svg>`,
  facebook: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="4" fill="#1877F2"/><path d="M14.5 8.5h-1.6c-.5 0-.9.3-.9.9V11h2.5l-.3 2.3H12V20h-2.5v-6.7H8V11h1.5V9.2C9.5 7.4 10.6 6.3 12.5 6.3h2v2.2z" fill="#FFFFFF"/></svg>`,
  instagram: `<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="igGradTriera" x1="15%" y1="85%" x2="85%" y2="15%"><stop offset="0%" stop-color="#F58529"/><stop offset="40%" stop-color="#DD2A7B"/><stop offset="75%" stop-color="#8134AF"/><stop offset="100%" stop-color="#515BD4"/></linearGradient></defs><rect x="2" y="2" width="20" height="20" rx="5.5" fill="url(#igGradTriera)"/><rect x="6.5" y="6.5" width="11" height="11" rx="3.2" fill="none" stroke="#FFFFFF" stroke-width="1.8"/><circle cx="12" cy="12" r="2.5" fill="none" stroke="#FFFFFF" stroke-width="1.8"/><circle cx="15.4" cy="8.6" r="1" fill="#FFFFFF"/></svg>`,
  youtube: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22.5 7.2a2.8 2.8 0 0 0-2-2C18.7 4.7 12 4.7 12 4.7s-6.7 0-8.5.5a2.8 2.8 0 0 0-2 2A29.3 29.3 0 0 0 1 12a29.3 29.3 0 0 0 .5 4.8 2.8 2.8 0 0 0 2 2c1.8.5 8.5.5 8.5.5s6.7 0 8.5-.5a2.8 2.8 0 0 0 2-2A29.3 29.3 0 0 0 23 12a29.3 29.3 0 0 0-.5-4.8z" fill="#FF0000"/><polygon points="10,8.8 15.8,12 10,15.2" fill="#FFFFFF"/></svg>`,
  tiktok: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="4.5" fill="#111827"/><path d="M14.5 6.8c.6 1 1.6 1.6 2.7 1.7v2.1c-1 0-1.9-.3-2.7-.8v4.6a4.1 4.1 0 1 1-4.1-4.1c.2 0 .5 0 .7.1v2.2a2 2 0 1 0 1.3 1.9V6.8h2.1z" fill="#FFFFFF"/></svg>`,
  whatsapp: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="4.5" fill="#25D366"/><path d="M12 6.2a5.6 5.6 0 0 0-4.8 8.5L6.5 18l3.4-.7A5.6 5.6 0 1 0 12 6.2zm3.2 8c-.1.4-.8.7-1.1.8-.3.1-.7.1-1.1 0-.3-.1-.7-.2-1.2-.5-2.1-.9-3.4-3-3.5-3.1-.1-.2-.8-1.1-.8-2s.5-1.4.7-1.6c.2-.2.4-.3.6-.3h.4c.1 0 .3 0 .5.4.2.4.6 1.5.7 1.6.1.1.1.3 0 .4-.1.1-.1.2-.2.4-.1.1-.2.2-.3.3-.1.1-.2.2-.1.4.1.2.6 1 1.3 1.6.9.8 1.6 1 1.9 1.1.2.1.4.1.5-.1.1-.1.6-.7.8-.9.2-.2.3-.2.5-.1.2.1 1.2.6 1.4.7.2.1.3.2.4.3.1.1.1.5 0 .9z" fill="#FFFFFF"/></svg>`,
  x: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="4.5" fill="#111827"/><path d="M7.2 7.5h2.2l2.8 3.9 3.4-3.9h1.9l-4.4 5 4.7 6.5h-2.2l-3.1-4.3-3.7 4.3H5.9l4.7-5.4-3.4-5.4z" fill="#FFFFFF"/></svg>`,
  globe: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`
};

const DEFAULT_ARTICLES = [
  {
    id: 1,
    titleEn: "The Three-Arc Identity Framework: Legacy, Present, and Future",
    readTime: "4 min read",
    excerptEn: "Why every memorable organizational film bridges historical roots, present strength, and future vision.",
    image: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=800&q=75"
  },
  {
    id: 2,
    titleEn: "From Concept to Screen: Structuring Visual Stories",
    readTime: "5 min read",
    excerptEn: "How Triera Ads turns an initial creative spark into structured scenes, motion, and final screen delivery.",
    image: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=800&q=75"
  },
  {
    id: 3,
    titleEn: "AI Video Craftsmanship: Direction Over Generic Templates",
    readTime: "4 min read",
    excerptEn: "Combining creative direction with AI video generation while preserving authentic brand character.",
    image: "https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&w=800&q=75"
  }
];

const DEFAULT_SOCIALS = [
  {
    id: 1,
    name: "LinkedIn",
    url: "https://linkedin.com/company/trieraads",
    iconType: "preset",
    iconValue: "linkedin",
    active: true,
    order: 1
  },
  {
    id: 2,
    name: "Instagram",
    url: "https://instagram.com/trieraads",
    iconType: "preset",
    iconValue: "instagram",
    active: true,
    order: 2
  },
  {
    id: 3,
    name: "Facebook",
    url: "https://facebook.com/trieraads",
    iconType: "preset",
    iconValue: "facebook",
    active: true,
    order: 3
  },
  {
    id: 4,
    name: "YouTube",
    url: "https://youtube.com/@trieraads",
    iconType: "preset",
    iconValue: "youtube",
    active: true,
    order: 4
  },
  {
    id: 5,
    name: "TikTok",
    url: "https://tiktok.com/@trieraads",
    iconType: "preset",
    iconValue: "tiktok",
    active: true,
    order: 5
  },
  {
    id: 6,
    name: "WhatsApp",
    url: "https://wa.me/201000000000",
    iconType: "preset",
    iconValue: "whatsapp",
    active: true,
    order: 6
  }
];

const DEFAULT_CONTACTS = [
  {
    id: 1,
    label: "Main Address",
    type: "address",
    value: "1st Settlement, Cairo, Egypt",
    country: "",
    dialCode: "",
    flag: "",
    phoneLocal: "",
    active: true
  },
  {
    id: 2,
    label: "Studio Email",
    type: "email",
    value: "adstriera@gmail.com",
    country: "",
    dialCode: "",
    flag: "",
    phoneLocal: "",
    active: true
  }
];

const DEFAULT_VIDEO_TYPES = [
  "AI Video Ads",
  "Stories to Films",
  "Creative Content"
];

const DEFAULT_BUSINESS_DOMAINS = [
  "Publishing & Media",
  "E-Commerce & Retail",
  "FinTech & Banking",
  "Real Estate & Construction",
  "Healthcare & Wellness",
  "Education & EdTech",
  "Government & Enterprise"
];

const DEFAULT_VIDEOS = [];

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null || raw === undefined) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return JSON.parse(JSON.stringify(fallback));
    }
    const parsed = JSON.parse(raw);
    if (key === STORAGE_KEYS.SOCIALS && Array.isArray(parsed)) {
      const hasWhatsApp = parsed.some((item) => String(item.name || "").toLowerCase() === "whatsapp");
      if (!hasWhatsApp) {
        const waChannel = DEFAULT_SOCIALS.find((item) => item.name === "WhatsApp");
        if (waChannel) {
          parsed.push(waChannel);
          localStorage.setItem(key, JSON.stringify(parsed));
        }
      }
    }
    return parsed;
  } catch (e) {
    return JSON.parse(JSON.stringify(fallback));
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("triera:storage-updated", { detail: { key } }));
    return true;
  } catch (e) {
    console.warn("Storage write error:", e);
    return false;
  }
}

function getAdminPassword() {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.ADMIN_PASSWORD);
    if (!stored) {
      localStorage.setItem(STORAGE_KEYS.ADMIN_PASSWORD, DEFAULT_ADMIN_PASSWORD);
      return DEFAULT_ADMIN_PASSWORD;
    }
    return stored;
  } catch (e) {
    return DEFAULT_ADMIN_PASSWORD;
  }
}

function saveAdminPassword(newPassword) {
  try {
    localStorage.setItem(STORAGE_KEYS.ADMIN_PASSWORD, String(newPassword));
    window.dispatchEvent(new CustomEvent("triera:storage-updated", { detail: { key: STORAGE_KEYS.ADMIN_PASSWORD } }));
    return true;
  } catch (e) {
    return false;
  }
}

function getArticles() {
  return readStorage(STORAGE_KEYS.ARTICLES, DEFAULT_ARTICLES);
}

function saveArticles(list) {
  return writeStorage(STORAGE_KEYS.ARTICLES, list);
}

function getInquiries() {
  return readStorage(STORAGE_KEYS.INQUIRIES, []);
}

function saveInquiries(list) {
  return writeStorage(STORAGE_KEYS.INQUIRIES, list);
}

function getSocialChannels() {
  const list = readStorage(STORAGE_KEYS.SOCIALS, DEFAULT_SOCIALS);
  return (Array.isArray(list) ? list : []).sort((a, b) => (Number(a.order) || 99) - (Number(b.order) || 99));
}

function saveSocialChannels(list) {
  return writeStorage(STORAGE_KEYS.SOCIALS, list);
}

function getContacts() {
  const list = readStorage(STORAGE_KEYS.CONTACTS, DEFAULT_CONTACTS);
  return Array.isArray(list) ? list : [];
}

function saveContacts(list) {
  return writeStorage(STORAGE_KEYS.CONTACTS, list);
}

function getVideoTypes() {
  const list = readStorage(STORAGE_KEYS.VIDEO_TYPES, DEFAULT_VIDEO_TYPES);
  return Array.isArray(list) ? list : [];
}

function saveVideoTypes(list) {
  return writeStorage(STORAGE_KEYS.VIDEO_TYPES, list);
}

function getBusinessDomains() {
  const list = readStorage(STORAGE_KEYS.BUSINESS_DOMAINS, DEFAULT_BUSINESS_DOMAINS);
  return Array.isArray(list) ? list : [];
}

function saveBusinessDomains(list) {
  return writeStorage(STORAGE_KEYS.BUSINESS_DOMAINS, list);
}

function getVideos() {
  const list = readStorage(STORAGE_KEYS.VIDEOS, DEFAULT_VIDEOS);
  return Array.isArray(list) ? list : [];
}

function saveVideos(list) {
  return writeStorage(STORAGE_KEYS.VIDEOS, list);
}

function getCountryByName(name) {
  return (
    MIDDLE_EAST_GULF_COUNTRIES.find((c) => c.name === name) ||
    MIDDLE_EAST_GULF_COUNTRIES[0]
  );
}

function renderSocialIconHTML(channel) {
  if (!channel) return SOCIAL_ICON_PRESETS.globe;
  if (channel.iconType === "preset" && SOCIAL_ICON_PRESETS[channel.iconValue]) {
    return SOCIAL_ICON_PRESETS[channel.iconValue];
  }
  if (channel.iconValue) {
    return `<img src="${channel.iconValue}" alt="${channel.name}">`;
  }
  return SOCIAL_ICON_PRESETS.globe;
}