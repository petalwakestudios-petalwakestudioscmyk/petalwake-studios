# Petalwake Studios — Pages CMS Integration & Editorial Guide

This document details the architecture, configuration, workflow, image management, and pre-publication checklist for the **Pages CMS** integration on Petalwake Studios.

---

## 1. Architecture Overview

Pages CMS is a **free, Git-based content management system** that connects directly to the Petalwake Studios GitHub repository (`petalwakestudios-petalwakestudioscmyk/petalwake-studios`).

```mermaid
flowchart LR
    A["Site Owner<br>(app.pagescms.org)"] -->|GitHub Auth & Commits| B["GitHub Repository<br>(feature/pages-cms-integration)"]
    B -->|Reads .pages.yml| A
    B -->|Stores JSON Records| C["content/<br>├── films/<br>└── stories/"]
    B -->|Stores Config| D["src/data/featured.json"]
    C -->|Imports with type: json| E["src/data/films.ts<br>src/data/stories/index.ts"]
    D -->|Controls Homepage Features| E
    E -->|Static Site Generation| F["Astro 5 SSG Build<br>Cloudflare Worker"]
```

### Key Design Principles:
1. **Zero Database / Zero Custom Auth**: Pure Git-based content editing. All content changes are committed back to GitHub as atomic commits.
2. **100% Static Generation & Cloudflare Worker Compatibility**: Content is read at build time; pages remain blazing-fast, static, and secure on Cloudflare.
3. **Strict Separation of Published vs. Draft Content**: Unpublished/draft works are never indexed, never rendered into public pages, never included in sitemaps, and never surfaced in related content or homepage features.
4. **Bilingual Integrity**: Complete preservation of English and Japanese titles, subtitles, leads, blocks, contemplation prompts, and SEO metadata.
5. **Unified Media & Accessible Captions**: Every content image is a unified object `{ src, alt_en, alt_ja, caption_en, caption_ja, width, height }` requiring descriptive alt text in both languages.

---

## 2. Directory Structure & Files Created / Modified

### Configuration & Content Files:
- [`.pages.yml`](file:///home/antigravity/petalwake-studios/.pages.yml): The single source of truth for Pages CMS. Configures the media manager (`public/images` ➔ `/images`), content collections, field types, validation patterns, and commit message templates.
- [`content/films/the-last-winter.json`](file:///home/antigravity/petalwake-studios/content/films/the-last-winter.json): Film catalog record preserving all 22+ fields, including logline, synopsis, themes, production steps, credits, and publishing controls (`publicationStatus`, `order`).
- `content/stories/*.json`: 12 individual story records:
  - **7 Published Works**: `the-pilgrim-of-the-eighth-station.json`, `the-keeper-of-the-green-sprout.json`, `the-constellation-of-empty-cups.json`, `the-shoot-beneath-the-frost.json`, `the-petal-and-the-current.json`, `from-familiarity-to-grace.json`, `abyss.json`. (`"status": "published"`)
  - **5 Preserved Draft Works**: `the-sound-of-rain-clearing.json`, `salt-and-winter-stars.json`, `unwritten-letters.json`, `lights-along-the-sumida.json`, `the-carpenter-by-the-sea.json`. (`"status": "draft"`)
- [`src/data/featured.json`](file:///home/antigravity/petalwake-studios/src/data/featured.json): Homepage featured content configuration controlling the featured film, featured literary work, and featured artwork reflection cards.
- [`images/captions-manifest.json`](file:///home/antigravity/petalwake-studios/images/captions-manifest.json): Central inventory of all content images, dimensional metadata, verified visual alt text, and bilingual captions.

---

## 3. How to Set Up and Sign In to Pages CMS

### Step 1: Install the Pages CMS GitHub App
1. Go to [https://app.pagescms.org](https://app.pagescms.org).
2. Click **Sign in with GitHub**.
3. Authorize the **Pages CMS** GitHub App on your account or organization.
4. When prompted to select repositories, choose **Only select repositories** and pick `petalwake-studios`.
5. Grant read and write permissions to repository contents and pull requests.

### Step 2: Open Petalwake Studios in Pages CMS
1. After signing in, select `petalwake-studios` from your repository list.
2. In the branch selector in Pages CMS, select your active working branch (e.g. `feature/pages-cms-integration` or `main` after merging).
3. Pages CMS will immediately read `.pages.yml` and display the content sections in the sidebar:
   - **Films & Animation**
   - **Literary Works & Stories**
   - **Homepage Featured Content**
   - **Media** (Image Manager)

---

## 4. Editorial Workflow & Image Management

### Unified Image Object Schema
To prevent captions and images from drifting apart or showing mismatched scenes (e.g. a calm morning lake caption on a rainy night city crosswalk), every image is stored as a single coherent object:

```json
{
  "src": "/images/letters/topics/letters-anxiety-hero.webp",
  "alt_en": "A lone passenger waiting beneath the canopy of a rain-swept train platform at night.",
  "alt_ja": "雨に濡れた夜の駅のホームで、屋根の下に静かに佇む乗客。",
  "caption_en": "A quiet shelter on a rainy night platform, watching the wet rails gleam in the dark.",
  "caption_ja": "夜の雨に煙る駅のホーム、濡れた線路に光が反射する静かなひととき。",
  "width": 1672,
  "height": 941
}
```

### Alt Text vs. Captions:
- **Alt Text (`alt_en`, `alt_ja`)**: **REQUIRED**. Must accurately describe what the image visually depicts for screen readers and search engines (e.g., *"A craftsman standing knee-deep in a clear winter stream"*).
- **Captions (`caption_en`, `caption_ja`)**: **OPTIONAL**. The editorial text displayed beneath the image in reading view, connecting the visual atmosphere to the literary theme.

---

## 5. Pre-Publication Checklist

Before publishing any work or switching a story from `Draft` to `Published`:

1. [ ] **Title & Subtitle**: Authored in both English and Japanese.
2. [ ] **Meta Description ($\le 155$ chars)**: Must be concise, plain English, and under 155 characters to avoid truncation in Google search results.
3. [ ] **Image & Visuals**:
   - Image uploaded to `public/images/` and referenced via `/images/...`
   - `alt_en` and `alt_ja` are **required** and accurately describe the visual image.
   - Captions match the visual and literary mood.
4. [ ] **Japanese Quality**: All Japanese fields reviewed for tone, cultural context, and accuracy.
5. [ ] **Draft Exclusion**: If the work is still in progress, ensure `Publishing Status` is set to `Draft`. Drafts are automatically excluded from the sitemap and public index.
6. [ ] **Homepage Feature**: If spotlighting on the homepage, ensure the story slug is added to `src/data/featured.json`.

---

## 6. Verification Test Commands

Run the test suite locally or in CI before deploying:

```bash
# 1. Run complete unit, integration, and image audit test suite
npm test

# 2. Run mobile sweep (iPhone 14/15, Android, 320px viewport, JS disabled)
npm run test:mobile

# 3. Validate SEO, canonical tags, and hreflang alternates
npm run check:seo

# 4. Run Astro SSG build, TypeScript check, and Cloudflare dry-run
npm run check

# 5. Full production verification (including Worker contact route)
PUBLIC_TURNSTILE_SITE_KEY=0x4AAAAAAATestKeyDummy npm run check:production
```
