# Triera Ads — From Concept to Screen

Static site (HTML, CSS, vanilla JS) with a browser-side admin portal. No build step.

## Pages

| File | Purpose |
|---|---|
| `index.html` | Hero slider, Featured Videos (Video Style / Business Domains filters, lazy batches), Three Arcs, latest articles, Start Project drawer |
| `articles.html`, `article.html` | Article list (Title + Summary ≤ 120) and detail (full Description ≤ 3000, chunked reading) |
| `about.html` | Studio overview, dynamic contacts, English chat assistant (n8n webhook) |
| `admin.html` | Admin portal (login gate, then Setup, Reach, Videos, Articles, Projects, Overview) |
| `js/data.js` | Storage layer, IndexedDB video helpers, shared helpers (`escapeHtmlText`, `safeExternalUrl`, `normalizeVideoResourcePath`) |
| `js/main.js` | Public UI, video hydration/cleanup, lazy section controller, Start Project drawer |
| `css/style.css` | Shared styles |

`blog.html` is a legacy page that is not linked from the navigation; it was left untouched.

## Accessing the admin portal

Open `admin.html` (e.g. `https://your-domain/admin.html`, or `http://localhost:PORT/admin.html` when testing).
Username `admin`; the initial password is the `DEFAULT_ADMIN_PASSWORD` constant in `js/data.js`.
Change it on the login screen with **Change Password** straight away.

> **Honest client-side boundary.** The login gate, the password, and all data live in the visitor's own browser
> (`localStorage` / `sessionStorage` / IndexedDB). That means:
> * The gate keeps casual visitors out of the UI, but it is **not server security**: anyone with DevTools can read or change the data on *their own* browser.
> * Data entered in the admin on one device is **not** shared with other devices. Visitors only see what is in *their* browser's storage (plus the built-in defaults) — to publish the same content to everyone you need a server/database or to ship the values in `js/data.js`.
> * `localStorage` is limited to roughly 5 MB per origin; large images should be referenced by path (e.g. `images/6.jpeg`) instead of uploaded.
> * `admin.html` is marked `noindex, nofollow`.

## Videos — the core flow

**Production path (what visitors stream):**

1. Upload the MP4 to your hosting storage, e.g. `videos/film.mp4` (H.264 video + AAC audio plays everywhere).
2. Admin → **Videos → Add**: enter `videos/film.mp4` (or a full `https://…/film.mp4`) in *Hosted Video Path or Direct URL*.
3. Press **Check Link** — it loads the file's metadata and reports *Playable (N s)* or a clear error.
4. Save. The public Featured Videos section renders a `<video controls playsinline preload="metadata">` with sound available.

Path rules (`normalizeVideoResourcePath`): backslashes become `/`; leading `./`, `../`, `/` and duplicate slashes are removed; a bare `film.mp4` becomes `videos/film.mp4`; `https://` URLs are kept exactly as typed (query strings stay intact); `//cdn…` becomes `https://cdn…`; `javascript:`, `vbscript:`, `file:` and non-video `data:` values are rejected. On edit the stored value is kept unless you type a new one.

**Local preview (testing only):** *Choose Local MP4 File* stores the file in IndexedDB (`idb://vid_<id>`) in this browser only. Limit 200 MB, video types only, free-quota check before writing. Local videos are never included in backups and are preserved when a backup is restored.

**Playback behaviour:** never force-muted; starting one video pauses any other that is playing; broken or missing sources show an inline notice instead of an empty player; blob object URLs are revoked whenever a grid is rebuilt or the page is left; "Load More" appends cards without rebuilding the ones on screen; background storage events do not rebuild unchanged grids (so a playing video is not interrupted).

## SEO

* Unique `<title>` / meta description / Open Graph / Twitter tags on every public page; one `<h1>` per page (the two extra hero-slide headings on the home page are now `<h2>`).
* JSON-LD: `Organization` (home), `AboutPage` (about), `CollectionPage` (articles), `Article` (per article, filled at runtime). Only facts already in the project are used (name, slogan, Cairo/1st Settlement address).
* Deliberately **not** added, because the real values are unknown: canonical URL, `og:url`, `og:image`, `sitemap.xml`, `sameAs` social links (the default channels in `js/data.js` are placeholders), phone numbers. Add them once the production domain is final.
* Note: article content is rendered by JavaScript from browser storage, so crawlers see the built-in default articles only. For indexable per-article content, publish article pages as static HTML.

## Changes in this revision (summary)

* **Videos:** path normalisation hardened; safe `idb://` handling (size/type/quota checks, abort handling, blob URL revocation); pause-others; error states; **Check Link** tool; edit no longer swaps a video's style/domain when that category was removed from Setup; blob deleted only after the record is saved/deleted; thumbnails no longer cropped (`object-fit: contain`).
* **Security/robustness:** all public rendering is escaped (video title/description, categories, contacts, articles, select options); social URLs restricted to `http(s)/mailto/tel`; chip delete buttons use data attributes instead of inline string escaping.
* **Backup/Restore:** confirmation, size cap, section validation, honest failure report, local videos preserved.
* **Projects:** `.xls` cells carry per-cell text format and keep line breaks; save failures (quota) are reported rather than ignored; removed Setup categories stay selectable when editing a project.

## Manual QA checklist

1. `admin.html` → wrong password is rejected; correct login mounts the dashboard; Logout returns to the gate. Tabs appear as Setup, Reach (Channels, Contacts), Videos, Articles, Projects, Overview.
2. **Setup:** add/remove a Business Domain and a Video Style; Backup downloads JSON; Restore (with confirmation) loads it; invalid JSON shows an error.
3. **Videos (hosted):** add `videos/film.mp4`, press Check Link (OK / error), save; it appears on `index.html` with working audio.
4. **Videos (edge):** `javascript:alert(1)` is refused; a missing file shows the red notice on both admin and public; a >200 MB local file is refused with a clear message.
5. **Videos (local):** choose a small MP4; row shows *Browser Local*; plays on the same browser; edit → switch to a hosted path → the blob is removed after save; delete removes the blob.
6. Start two videos on the home page: the first pauses. Load More keeps the playing video running. Filters by style/domain/date work and reset to the first batch.
7. Remove a Video Style that a video uses → edit that video → the style shows "(removed from Setup)" and is kept on save; filter dropdowns still list it.
8. **Articles:** counters stop at 100 / 120 / 3000; article page loads and "Continue Reading"/scroll reveals more text; the page title and meta description update.
9. **Projects:** Start Project (source Admin); client brief from the public drawer (source Client); search + source/status/country/domain/style/date filters; ⋮ → View / Edit / Delete (Edit disabled when Ended or Cancelled); status flow New → Under Progress → Ended / Cancelled.
10. **Export to Excel:** open the `.xls`; phone numbers (`+20 1012345678`) and IDs remain text with no scientific notation or lost digits.
11. Footer shows one circular social row under the brand text; none under Contact; disabled channels are hidden.

## Out of scope / not changed

localStorage keys, the `idb://` prefix, tab names/order, project status rules, and the English-only copy are unchanged.
