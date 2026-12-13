// Triera Ads — Shared Storage & Data Layer (with IndexedDB Video Blob Support & Backup/Restore)
const STORAGE_KEYS = {
  ARTICLES: "triera_articles_v1",
  INQUIRIES: "triera_inquiries_v1",
  SOCIALS: "triera_socials_v1",
  CONTACTS: "triera_contacts_v1",
  VIDEO_STYLES: "triera_video_types_v1",
  VIDEO_TYPES: "triera_video_types_v1",
  BUSINESS_DOMAINS: "triera_business_domains_v1",
  VIDEOS: "triera_videos_v1",
  ADMIN_PASSWORD: "triera_admin_password_v1"
};

const DEFAULT_ADMIN_PASSWORD = "trieraads2026";
const VIDEO_IDB_NAME = "triera_media_db_v1";
const VIDEO_IDB_STORE = "video_blobs";
const DEFAULT_HOSTED_VIDEOS_DIR = "videos/";

const FALLBACK_MEDIA_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675">
      <defs>
        <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#122540"/>
          <stop offset="60%" stop-color="#1B365D"/>
          <stop offset="100%" stop-color="#274B7A"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="675" fill="url(#bgGrad)"/>
      <circle cx="960" cy="140" r="220" fill="#C59B5F" opacity="0.12"/>
      <circle cx="220" cy="560" r="260" fill="#93C5FD" opacity="0.10"/>
      <path d="M460 410 C460 290, 740 290, 740 410" fill="none" stroke="#C59B5F" stroke-width="10" stroke-linecap="round"/>
      <path d="M505 410 C505 330, 695 330, 695 410" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"/>
      <path d="M550 410 C550 370, 650 370, 650 410" fill="none" stroke="#93C5FD" stroke-width="8" stroke-linecap="round"/>
      <text x="600" y="475" text-anchor="middle" fill="#FFFFFF" font-family="Arial, sans-serif" font-size="36" font-weight="bold">TRIERA ADS</text>
      <text x="600" y="518" text-anchor="middle" fill="#C59B5F" font-family="Arial, sans-serif" font-size="18" letter-spacing="3">FROM CONCEPT TO SCREEN</text>
    </svg>`
  );

const HERO_SLIDE_IMAGES = [
  "images/5.jpeg",
  "images/6.jpeg",
  "images/7.jpeg"
];

const ABOUT_HERO_IMAGE = "images/8.jpeg";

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
    bodyEn: [
      "Every visual narrative at Triera Ads is shaped across three connected dimensions: Legacy of the Past, Power of the Present, and Vision of the Future.",
      "From initial concept to final screen presentation, each frame is structured to communicate authentic identity clearly, balancing foundational heritage with forward-looking momentum."
    ],
    image: "images/5.jpeg"
  },
  {
    id: 2,
    titleEn: "From Concept to Screen: Structuring Visual Stories",
    readTime: "5 min read",
    excerptEn: "How Triera Ads turns an initial creative spark into structured scenes, motion, and final screen delivery.",
    bodyEn: [
      "Adapting written stories into visual screen experiences requires disciplined narrative architecture before a single frame is generated.",
      "By aligning visual tone, camera rhythm, and emotional beats across scenes, Triera Ads turns written concepts into cohesive films and commercial campaigns."
    ],
    image: "images/6.jpeg"
  },
  {
    id: 3,
    titleEn: "AI Video Craftsmanship: Direction Over Generic Templates",
    readTime: "4 min read",
    excerptEn: "Combining creative direction with AI video generation while preserving authentic brand character.",
    bodyEn: [
      "Memorable campaigns rely on unmistakable visual identity and clear narrative structure rather than disconnected visual tricks.",
      "When every shot reinforces who an organization was, what it delivers today, and where it is heading next, audiences retain the message long after viewing."
    ],
    image: "images/7.jpeg"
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

const DEFAULT_VIDEO_STYLES = [
  "AI Video Ads",
  "Stories to Films",
  "Creative Content"
];

const DEFAULT_BUSINESS_DOMAINS = [
  "Media",
  "Education & EdTech",
  "Publishing & Literature",
  "E-Commerce & Retail",
  "FinTech & Banking",
  "Real Estate & Construction",
  "Healthcare & Wellness",
  "Government & Enterprise"
];

const DEFAULT_VIDEOS = [];

const DISTINCT_CATEGORY_PALETTES = [
  { bg: "#DBEAFE", color: "#1E3A8A", border: "#93C5FD" },
  { bg: "#FEF3C7", color: "#92400E", border: "#FCD34D" },
  { bg: "#D1FAE5", color: "#065F46", border: "#6EE7B7" },
  { bg: "#FCE7F3", color: "#9D174D", border: "#F9A8D4" },
  { bg: "#EDE9FE", color: "#5B21B6", border: "#C4B5FD" },
  { bg: "#FFEDD5", color: "#9A3412", border: "#FDBA74" },
  { bg: "#CFFAFE", color: "#155E75", border: "#67E8F9" },
  { bg: "#ECFCCB", color: "#3F6212", border: "#BEF264" },
  { bg: "#FFE4E6", color: "#9F1239", border: "#FDA4AF" },
  { bg: "#E0E7FF", color: "#3730A3", border: "#A5B4FC" },
  { bg: "#F3E8FF", color: "#6B21A8", border: "#D8B4FE" },
  { bg: "#CCFBF1", color: "#115E59", border: "#5EEAD4" }
];

const MAX_LOCAL_VIDEO_BYTES = 200 * 1024 * 1024; // local (IndexedDB) previews only
const VIDEO_FILE_EXT_RE = /\.(mp4|webm|mov|m4v|ogv)(\?.*)?(#.*)?$/i;

// Escape text for safe insertion into HTML text or double-quoted attributes
function escapeHtmlText(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Allow only http(s), mailto, tel, relative links. Blocks javascript:/data:/vbscript: etc.
function safeExternalUrl(rawUrl) {
  const url = String(rawUrl == null ? "" : rawUrl).trim();
  if (!url) return "";
  const scheme = url.match(/^([a-z][a-z0-9+.-]*):/i);
  if (scheme) {
    return /^(https?|mailto|tel)$/i.test(scheme[1]) ? url : "";
  }
  return url;
}

// Normalize hosted video paths & URLs (slashes, leading ./ or /, bare filenames under videos/).
// Unsafe schemes (javascript:, vbscript:, non-video data:) are rejected and return "".
function normalizeVideoResourcePath(rawInput) {
  let clean = String(rawInput || "").trim();
  if (!clean) return "";
  if (clean.startsWith("idb://") || clean.startsWith("blob:")) {
    return clean;
  }
  if (/^data:video\//i.test(clean)) {
    return clean;
  }
  if (/^(javascript|vbscript|data|file):/i.test(clean)) {
    return "";
  }
  clean = clean.replace(/\\/g, "/");
  if (/^https?:\/\//i.test(clean)) {
    return clean; // direct URLs are kept exactly as entered (CDN signatures/queries stay intact)
  }
  if (clean.startsWith("//")) {
    return `https:${clean}`;
  }
  clean = clean.replace(/^(\.{1,2}\/+)+/, "").replace(/^\/+/, "").replace(/\/{2,}/g, "/");
  if (!clean.includes("/") && VIDEO_FILE_EXT_RE.test(clean)) {
    clean = `${DEFAULT_HOSTED_VIDEOS_DIR}${clean}`;
  }
  return clean;
}

// Returns an error message (string) when a local file is unsuitable, otherwise "".
function validateLocalVideoFile(file) {
  if (!file) return "No file selected.";
  const nameOk = /\.(mp4|m4v|webm|mov)$/i.test(file.name || "");
  if (!(String(file.type || "").startsWith("video/") || nameOk)) {
    return "Please choose a video file (MP4 recommended).";
  }
  if (file.size > MAX_LOCAL_VIDEO_BYTES) {
    const mb = Math.round(MAX_LOCAL_VIDEO_BYTES / (1024 * 1024));
    return `This file is ${(file.size / (1024 * 1024)).toFixed(0)} MB. Local browser previews are limited to ${mb} MB — upload larger files to your hosting storage (e.g. videos/film.mp4) and link the path instead.`;
  }
  return "";
}

// IndexedDB helper for large MP4 blobs so localStorage never fills up
function openVideoMediaDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = indexedDB.open(VIDEO_IDB_NAME, 1);
    req.onupgradeneeded = (evt) => {
      const db = evt.target.result;
      if (!db.objectStoreNames.contains(VIDEO_IDB_STORE)) {
        db.createObjectStore(VIDEO_IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error("IndexedDB open failed"));
  });
}

async function saveVideoBlobToIDB(blobKey, fileOrBlob) {
  const sizeError = validateLocalVideoFile(fileOrBlob);
  if (sizeError) throw new Error(sizeError);

  // Best-effort quota check (not all browsers expose it)
  try {
    if (navigator.storage && typeof navigator.storage.estimate === "function") {
      const { quota, usage } = await navigator.storage.estimate();
      if (quota && usage != null && quota - usage < fileOrBlob.size * 1.1) {
        throw new Error("Not enough free browser storage for this file. Link a hosted path instead.");
      }
    }
  } catch (quotaErr) {
    if (quotaErr && /free browser storage/.test(quotaErr.message)) throw quotaErr;
  }

  const db = await openVideoMediaDB();
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (fn, value) => {
      if (settled) return;
      settled = true;
      db.close();
      fn(value);
    };
    const tx = db.transaction(VIDEO_IDB_STORE, "readwrite");
    tx.objectStore(VIDEO_IDB_STORE).put(fileOrBlob, String(blobKey));
    tx.oncomplete = () => finish(resolve, `idb://${blobKey}`);
    tx.onerror = () => finish(reject, tx.error || new Error("Failed to save video blob"));
    tx.onabort = () => finish(reject, tx.error || new Error("Video save aborted (storage may be full)"));
  });
}

// Resolves to an object URL for idb:// sources ("" when missing/unavailable), or the normalized path otherwise.
// Callers own the returned object URL and must release it with releaseVideoObjectUrl().
async function getVideoBlobUrlFromIDB(videoUrl) {
  const raw = String(videoUrl || "");
  if (!raw.startsWith("idb://")) return normalizeVideoResourcePath(raw);
  const blobKey = raw.slice("idb://".length);
  let db;
  try {
    db = await openVideoMediaDB();
  } catch (e) {
    return "";
  }
  return new Promise((resolve) => {
    let done = false;
    const finish = (value) => {
      if (done) return;
      done = true;
      db.close();
      resolve(value);
    };
    try {
      const tx = db.transaction(VIDEO_IDB_STORE, "readonly");
      const req = tx.objectStore(VIDEO_IDB_STORE).get(blobKey);
      req.onsuccess = () => finish(req.result instanceof Blob ? URL.createObjectURL(req.result) : "");
      req.onerror = () => finish("");
      tx.onabort = () => finish("");
    } catch (e) {
      finish("");
    }
  });
}

function releaseVideoObjectUrl(objectUrl) {
  if (objectUrl && String(objectUrl).startsWith("blob:")) {
    try {
      URL.revokeObjectURL(objectUrl);
    } catch (e) {}
  }
}

async function deleteVideoBlobFromIDB(videoUrl) {
  const raw = String(videoUrl || "");
  if (!raw.startsWith("idb://")) return;
  const blobKey = raw.slice("idb://".length);
  try {
    const db = await openVideoMediaDB();
    await new Promise((resolve) => {
      const tx = db.transaction(VIDEO_IDB_STORE, "readwrite");
      tx.objectStore(VIDEO_IDB_STORE).delete(blobKey);
      const done = () => {
        db.close();
        resolve();
      };
      tx.oncomplete = done;
      tx.onerror = done;
      tx.onabort = done;
    });
  } catch (e) {}
}

function computeCategoryHash(str) {
  const clean = String(str || "").trim().toLowerCase();
  let h = 2166136261;
  for (let i = 0; i < clean.length; i += 1) {
    h ^= clean.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function getCategoryBadgeStyle(categoryValue, knownList = [], offset = 0) {
  const cleanVal = String(categoryValue || "").trim();
  if (!cleanVal) {
    return "background:#F1F5F9;color:#475569;border:1px solid #CBD5E1;";
  }
  const normalizedList = Array.isArray(knownList)
    ? knownList.map((item) => String(item || "").trim().toLowerCase())
    : [];
  const idx = normalizedList.indexOf(cleanVal.toLowerCase());
  const paletteIndex =
    idx >= 0
      ? (idx + offset) % DISTINCT_CATEGORY_PALETTES.length
      : (computeCategoryHash(cleanVal) + offset) % DISTINCT_CATEGORY_PALETTES.length;
  const p = DISTINCT_CATEGORY_PALETTES[paletteIndex];
  return `background:${p.bg};color:${p.color};border:1px solid ${p.border};`;
}

function generateSecureBriefId(existingList = []) {
  const existingSet = new Set(
    (Array.isArray(existingList) ? existingList : []).map((x) => String(x && x.id ? x.id : ""))
  );
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  let id = "";
  let guard = 0;

  do {
    const bytes = new Uint8Array(10);
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i += 1) {
        bytes[i] = Math.floor(Math.random() * 256);
      }
    }

    let chars = "";
    for (let i = 0; i < bytes.length; i += 1) {
      chars += alphabet[bytes[i] % alphabet.length];
    }

    const suffix = (Date.now() + guard).toString(36).toUpperCase().slice(-3);
    id = `TR-${chars.slice(0, 5)}-${chars.slice(5, 9)}${suffix}`;
    guard += 1;
  } while (existingSet.has(id) && guard < 30);

  return id;
}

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

function normalizeArticleRecord(article) {
  if (!article || typeof article !== "object") return article;
  const rawBody = article.bodyEn;
  let paragraphs = [];
  if (Array.isArray(rawBody)) {
    paragraphs = rawBody.map((p) => String(p || "").trim()).filter(Boolean);
  } else if (typeof rawBody === "string" && rawBody.trim()) {
    paragraphs = rawBody
      .split(/\n\s*\n|\n/)
      .map((p) => p.trim())
      .filter(Boolean);
  }
  const summary = String(article.excerptEn != null ? article.excerptEn : article.summary || "").trim();
  const fullDescription =
    String(
      article.descriptionEn != null
        ? article.descriptionEn
        : paragraphs.length > 0
          ? paragraphs.join("\n\n")
          : summary
    ).trim();

  if (paragraphs.length === 0 && fullDescription) {
    paragraphs = fullDescription
      .split(/\n\s*\n|\n/)
      .map((p) => p.trim())
      .filter(Boolean);
  }

  return {
    ...article,
    titleEn: String(article.titleEn || "").slice(0, 100),
    excerptEn: summary.slice(0, 120),
    descriptionEn: fullDescription.slice(0, 3000),
    bodyEn: paragraphs.length > 0 ? paragraphs : summary ? [summary] : []
  };
}

function getArticles() {
  const list = readStorage(STORAGE_KEYS.ARTICLES, DEFAULT_ARTICLES);
  if (!Array.isArray(list)) {
    return JSON.parse(JSON.stringify(DEFAULT_ARTICLES)).map(normalizeArticleRecord);
  }
  return list.map(normalizeArticleRecord);
}

function saveArticles(list) {
  const normalized = (Array.isArray(list) ? list : []).map(normalizeArticleRecord);
  return writeStorage(STORAGE_KEYS.ARTICLES, normalized);
}

function getInquiries() {
  const list = readStorage(STORAGE_KEYS.INQUIRIES, []);
  if (!Array.isArray(list)) return [];
  return list.filter((item) => item && typeof item === "object").map((item) => {
    const styleVal = String(item.videoStyle || item.productionType || "").trim();
    return {
      ...item,
      videoStyle: styleVal,
      productionType: styleVal,
      source: item && item.source === "Admin" ? "Admin" : "Client"
    };
  });
}

function saveInquiries(list) {
  const normalized = (Array.isArray(list) ? list : []).filter((item) => item && typeof item === "object").map((item) => {
    const styleVal = String(item.videoStyle || item.productionType || "").trim();
    return {
      ...item,
      videoStyle: styleVal,
      productionType: styleVal,
      source: item && item.source === "Admin" ? "Admin" : "Client"
    };
  });
  return writeStorage(STORAGE_KEYS.INQUIRIES, normalized);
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

function getVideoStyles() {
  const list = readStorage(STORAGE_KEYS.VIDEO_STYLES, DEFAULT_VIDEO_STYLES);
  return Array.isArray(list) ? list : [];
}

function saveVideoStyles(list) {
  return writeStorage(STORAGE_KEYS.VIDEO_STYLES, list);
}

function getVideoTypes() {
  return getVideoStyles();
}

function saveVideoTypes(list) {
  return saveVideoStyles(list);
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
  return Array.isArray(list)
    ? list.filter((v) => v && typeof v === "object").map((v) => {
        const styleVal = String(v && (v.videoStyle || v.type) ? (v.videoStyle || v.type) : "").trim();
        return {
          ...v,
          type: styleVal,
          videoStyle: styleVal,
          businessDomain: String(v && v.businessDomain ? v.businessDomain : "").trim(),
          videoUrl: normalizeVideoResourcePath(v && v.videoUrl ? v.videoUrl : "")
        };
      })
    : [];
}

function saveVideos(list) {
  const normalized = (Array.isArray(list) ? list : []).filter((v) => v && typeof v === "object").map((v) => {
    const styleVal = String(v && (v.videoStyle || v.type) ? (v.videoStyle || v.type) : "").trim();
    return {
      ...v,
      type: styleVal,
      videoStyle: styleVal,
      businessDomain: String(v && v.businessDomain ? v.businessDomain : "").trim(),
      videoUrl: normalizeVideoResourcePath(v && v.videoUrl ? v.videoUrl : "")
    };
  });
  return writeStorage(STORAGE_KEYS.VIDEOS, normalized);
}

function exportFullBackupSnapshot() {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    data: {
      articles: getArticles(),
      inquiries: getInquiries(),
      socials: getSocialChannels(),
      contacts: getContacts(),
      videoStyles: getVideoStyles(),
      businessDomains: getBusinessDomains(),
      videos: getVideos().filter((v) => !String(v.videoUrl || "").startsWith("idb://"))
    }
  };
}

// Returns true only when the snapshot is recognizable AND every present section was written.
// Local (idb://) videos live only in this browser, so they are never in a backup and are kept on restore.
function restoreFullBackupSnapshot(snapshot) {
  if (!snapshot || typeof snapshot !== "object" || !snapshot.data || typeof snapshot.data !== "object") {
    return false;
  }
  const d = snapshot.data;
  const sections = [
    "articles", "inquiries", "socials", "contacts", "videoStyles", "businessDomains", "videos"
  ];
  if (!sections.some((k) => Array.isArray(d[k]))) return false;

  let allOk = true;
  const run = (key, saver, transform) => {
    if (!Array.isArray(d[key])) return;
    const value = transform ? transform(d[key]) : d[key];
    if (!saver(value)) allOk = false;
  };
  const textList = (arr) => arr.map((x) => String(x == null ? "" : x).trim()).filter(Boolean);

  run("articles", saveArticles);
  run("inquiries", saveInquiries);
  run("socials", saveSocialChannels);
  run("contacts", saveContacts);
  run("videoStyles", saveVideoStyles, textList);
  run("businessDomains", saveBusinessDomains, textList);
  run("videos", saveVideos, (incoming) => {
    const localOnly = getVideos().filter((v) => String(v.videoUrl || "").startsWith("idb://"));
    const incomingIds = new Set(incoming.map((v) => String(v && v.id)));
    return [...incoming, ...localOnly.filter((v) => !incomingIds.has(String(v.id)))];
  });
  return allOk;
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
  const iconSrc = String(channel.iconValue || "").trim();
  if (iconSrc && !/^(javascript|vbscript):/i.test(iconSrc)) {
    return `<img src="${escapeHtmlText(iconSrc)}" alt="${escapeHtmlText(channel.name)}">`;
  }
  return SOCIAL_ICON_PRESETS.globe;
}