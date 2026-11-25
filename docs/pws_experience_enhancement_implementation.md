# Petalwake Studios — Experience Enhancement Implementation Record

**Date:** 2026-11-25  
**Branch:** `main` (local staged commits; not pushed, not deployed to production)  
**Baseline Editorial Commit:** [`325002a`](../) (`feat: separate creative works from explicit faith content`)

---

## 1. Executive Summary

This implementation pass builds on the completed editorial-architecture baseline to deliver unified publication discovery, browser-only reading continuity, structured cross-creative navigation, static-first bilingual search, hardened mobile navigation & lightbox interactions, RSS 2.0 feeds, custom 404 recovery, and accessible typography/motion polish—without introducing external paid services, user accounts, database complexity for reading history, or regression to Tier 1/2/3 editorial boundaries.

---

## 2. Architecture & Publication Model

### 2.1 Shared Metadata Registry (`src/data/works.ts`, `src/data/collections.ts`)
- **`PUBLISHED_WORKS`**: Unifies all 23 bilingual work pairs (46 `WorkRecord` entries: 7 published stories/poetry/reflection pairs, *The Last Winter* film, *ISHI: Prologue 01*, Featured Artwork Gallery, *When You Feel Alone* For Tonight essay, all 12 *Letters* topic essays, and *Discover Hope*).
- **Draft Exclusion**: Archived/draft stories in `content/stories/` (`status !== 'published'`) are strictly excluded from `PUBLISHED_WORKS`, search indexes, collections, recent activity logs, and RSS feeds.
- **Genuine Date Policy**: `publishedAt` and `revisedAt` preserve verified source dates and git history rather than backdating or marking older edited items as new releases. Recently Published and Recently Revised are displayed in distinct lists inside `src/components/RecentWorksShelf.astro`.
- **Curated Collections (`src/data/collections.ts`)**: Four bilingual collections (`the-wonder-of-grace`, `ishi`, `visual-films`, `artwork-light`) exposed at `/collections/`, `/ja/collections/`, `/collections/<slug>/`, and `/ja/collections/<slug>/` via `CollectionsDirectoryView.astro` and `CollectionPageView.astro`.
- **Editorial Tier Boundary Enforcement**: `getRelatedWorksForWork()` enforces that `creative` works (`editorialTier === 'creative'`) never auto-recommend `explicit-faith` works such as `discover-hope`, keeping creative destinations focused on creative continuation while `reflection` and `explicit-faith` entries cross-link openly.

### 2.2 Reading Time Calculation (`src/lib/reading-time.ts`)
- **English**: Word-count calculation at `235` WPM (`estimateProseReadingMinutes`), formatted as `{N} min read`.
- **Japanese**: Printable non-whitespace character count at `500` CPM (`estimateProseReadingMinutes`), formatted as `読了目安 {N}分`.
- Applied consistently to stories, *For Tonight*, and *Letters* topic essays, replacing stale static estimates where prose had changed.

---

## 3. Reading Experience, Continuity & Navigation

- **Reading Progress & Local Persistence (`src/lib/reading-progress.ts`, `src/components/ReadingProgressBar.astro`)**:
  - Measures scroll completion across `[data-reading-region]` via `requestAnimationFrame` throttling.
  - Saves active progress (`5%–95%`) to `localStorage` under `petalwake-reading-progress`; completed items (`>95%`) are automatically removed, corrupted JSON or blocked storage (`SecurityError`/`QuotaExceededError`) fails gracefully, and EN/JA histories remain separated by locale.
- **Continue Reading & Clear History (`src/components/ContinueReadingShelf.astro`)**:
  - Rendered on `/` (`/ja/`) and `/stories/` (`/ja/stories/`), hidden cleanly when empty.
  - Displays `"Reading progress is stored only in this browser."` / `"読書の進み具合はこのブラウザ内にのみ保存されます。"` and provides a working `[data-clear-reading-history]` button.
- **Breadcrumbs, Provenance & Creative Navigation**:
  - `Breadcrumbs.astro` + `BreadcrumbList` JSON-LD integrated on stories, *The Last Winter*, *ISHI*, *For Tonight*, *Letters* topic essays, and Collections.
  - `AboutThisWork.astro` renders collapsible form, series/collection link, reading time/runtime, published/revised dates, human/AI roles, and early influences without exposing internal tier names publicly.
  - `CreativeNavigation.astro` provides sequence Previous/Next navigation and related creative cards cleanly ahead of optional letter invitations.
- **Restrained Sharing (`src/lib/share.ts`, `src/components/WorkShareControl.astro`, `src/components/IshiShare.astro`)**:
  - Uses `navigator.share()` when available alongside `Copy link` (with an inline readonly URL input fallback—no `window.prompt()`), `LINE`, and `Email`. Legacy Facebook/X/LinkedIn share targets were removed from `IshiShare.astro`.

---

## 4. Localized Search & Filtering

- **Search Engine (`src/lib/search-engine.ts`)**:
  - Normalizes queries and fields using `NFKC`, Katakana↔Hiragana folding, punctuation stripping (including ASCII `?`, full-width punctuation, Japanese quotation marks), Latin case-folding, and CJK bigram fallback scoring.
  - Excerpt snippets render match highlights safely via `document.createElement('mark')` and text nodes (never `innerHTML`).
- **Static Build Indexes**:
  - `src/pages/search-index.en.json.ts` (`/search-index.en.json`, `86,763 B` built)
  - `src/pages/search-index.ja.json.ts` (`/search-index.ja.json`, `116,047 B` built)
- **Search Routes (`src/pages/search.astro`, `src/pages/ja/search.astro`, `src/components/SearchExperience.astro`)**:
  - Supports instant filtering, URL `?q=`, `?category=`, `?all=1` syncing, browser `popstate`, category counts without empty filter tabs, and clear/reset controls.
  - Accessible via global header utility icon (`desktop`), mobile menu search form (`<= 1020px`), and footer studio links.
- **Stories Format Filter Sync (`src/components/StoryTopicExplore.astro`)**:
  - Reads `?format=` on load, updates URL cleanly via `history.replaceState`, and responds to `popstate`.

---

## 5. Mobile Polish, Gallery, Metadata, Feeds & 404 Trust

- **Header Drawer & 320px Hardening (`src/components/SiteHeader.astro`, `src/styles/chrome.css`)**:
  - Expanded focus trap inside the open mobile drawer to include all visible `a`, `button`, and `input` controls (including the drawer search bar).
  - Added `pageshow` (bfcache restore) and `orientationchange` cleanup handlers so scroll lock and `inert` never remain stuck.
  - Refined `@media (max-width: 360px)` header spacing so compact `320px` viewports render with zero horizontal overflow across all EN and JA pages (including `/ja/404/`).
- **Artwork Gallery & Lightbox (`src/components/ArtworkExperience.astro`, `src/styles/pages.css`)**:
  - Removed eager full-resolution `srcset` from grid thumbnails so grid plates load `-640.webp` thumbnails while full-resolution artwork loads on lightbox open.
  - Added horizontal touch swipe navigation (`touchstart`/`touchend`), preserved inner-click safety and backdrop-click/Escape closing, and enforced `min-height: 45px` on `.artwork-action` buttons across viewports to prevent subpixel fractional failures (`<44px`).
- **Social / Open Graph Coverage**:
  - Added bespoke `1440×810` OG/Twitter image & JSON-LD metadata on `/for-tonight/when-you-feel-alone/` & `/ja/for-tonight/when-you-feel-alone/` and featured artwork OG plates (`/images/artwork/eternal-light-08.webp`) on `/artwork/` & `/ja/artwork/`. Legal, utility, collaborate, and search pages intentionally retain the studio social card (`/images/petalwake-social.jpg`).
- **RSS 2.0 Feeds (`src/pages/rss.xml.ts`, `src/pages/ja/rss.xml.ts`) & Schema**:
  - Separate static EN (`/rss.xml`, `11,523 B`) and JA (`/ja/rss.xml`, `13,364 B`) RSS feeds using `@astrojs/rss`, linked in `BaseHead.astro` (`<link rel="alternate" type="application/rss+xml">`) and `SiteFooter.astro`.
  - Added `SearchAction` JSON-LD on `/` and `/ja/` homepages; scoped `scripts/check-seo.mjs` hreflang checks cleanly so RSS alternate links validate independently.
- **Custom 404 Pages (`src/pages/404.astro`, `src/pages/ja/404.astro`, `src/pages/ja/[...path].astro`)**:
  - Restrained studio voice with `noindex, follow` (excluded from `sitemap-index.xml`), localized search forms targeting `/search/` and `/ja/search/`, and creative directory buttons.
- **Privacy Disclosure & Accessibility (`src/pages/privacy.astro`, `src/pages/ja/privacy.astro`, `src/styles/tokens.css`)**:
  - Accurately documented `petalwake-reading-progress` alongside `petalwake-language`, `petalwake-appearance`, and `petalwake-artwork-engagement` in Section 7.
  - Added restrained `180ms` vertical settle transition (preserving `opacity: 1` for JS-disabled checks and disabled under `prefers-reduced-motion: reduce`), `scroll-margin-top: 84px`, and `:focus-visible` outlines.

---

## 6. Commit Sequence (`main`, local unpushed)

1. `325002a` — `feat: separate creative works from explicit faith content` (Editorial baseline)
2. `a1dd13b` — `feat: add shared publication metadata and discovery model`
3. `792b993` — `feat: add reading progress and creative navigation`
4. `4b317ce` — `feat: add localized search and recent work discovery`
5. `a120eee` — `feat: improve mobile gallery and sharing experience`
6. `4ed5d63` — `feat: add publication trust accessibility and feeds`
7. Commit 6 (`test: cover integrated experience enhancements`) — adds `tests/experience-enhancements.test.mjs`, Chrome path fallback fixes in Playwright tests (`theme-consistency.test.mjs`, `pixiv-collaboration.test.mjs`), 45px action target & 320px header polish, and this implementation record.

---

## 7. Verification Summary

- `npm run build` — passed cleanly (`462` dist assets built).
- `npx tsc --noEmit` — passed with zero TypeScript errors.
- `npm run check:seo` — passed for `80` indexable pages and `2` noindex pages.
- `npm test` (including `experience-enhancements.test.mjs`, `mobile-sweep.test.mjs`, `theme-consistency.test.mjs`, `pixiv-collaboration.test.mjs`, `site-ui.test.mjs`, `stories.test.mjs`, and all existing suites) — **167/167 passed, 0 failed**.
- `npx wrangler deploy --dry-run` — passed cleanly (`462` assets, `1057.14 KiB` / `240.51 KiB` gzip vs pre-enhancement `413` assets, `1025.97 KiB` / `235.22 KiB` gzip).
- Live Playwright Chromium interactive audit — verified Continue Reading persistence & Clear History deletion, EN/JA live search & URL sync, Lightbox open/image-click/backdrop/Escape close, 0px horizontal overflow at `320px`, `412px`, and `1440px`, zero JS `pageerror`s, and zero missing local assets. (No production push or deployment performed.)
