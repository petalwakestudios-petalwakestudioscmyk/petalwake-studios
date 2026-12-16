# Petalwake Studios — Comprehensive Bilingual Pages CMS Coverage

This document inventories every public-facing content area on `petalwakestudios.com`, its corresponding Pages CMS collection or singleton in [`.pages.yml`](../.pages.yml), the backing JSON files in the repository, English/Japanese localization support, and remaining optional enhancements.

## Architecture Overview

- **CMS Platform:** [Pages CMS](https://pagescms.org/) (`petalwakestudios-petalwakestudioscmyk/petalwake-studios`)
- **Storage & Persistence:** Git-backed JSON files in `content/` and `src/data/`. All CMS edits commit directly to the configured GitHub branch, remaining persistent across rebuilds and Cloudflare Workers deployments without an external database.
- **Bilingual Model & Translation Safety:**
  - Bilingual collections and singletons store structured `en` and `ja` fields (or `title` / `titleJa`, `ja` sub-objects) in the same record.
  - Editing English content does **not** overwrite Japanese content.
  - Records include `translationStatus` (`up-to-date`, `needs-review`, `draft`, `not-translated`) and `publishedLanguages` (`en`, `ja`) for independent language publishing and review tracking.
- **Media Management:** `public/images` mapped to `/images` in `.pages.yml`.

---

## CMS Coverage Matrix

| Public Website Area / Route | Pages CMS Section | Repository Path | Editable Fields | EN / JA Support | Status |
|---|---|---|---|---|---|
| **Films** (`/work/`, `/work/the-last-winter/`, `/ja/work/...`) | Films & Animation (`films`) | `content/films/{slug}.json` | Title, slug, status, order, featured, logline, synopsis, aboutStory, reflectionQuestion, YouTube ID/URL, hero/thumbnail images & alts, themes, credits, productionSteps, gallery, `ja.*` | Full EN + JA (`ja` object, `publishedLanguages`, `translationStatus`) | **Complete** |
| **Literary Works & Stories** (`/stories/`, `/stories/[slug]/`, `/ja/stories/...`) | Literary Works & Stories (`stories`) | `content/stories/{slug}.json` | Slug, status, order, format, featured, publishedDate, readingTime, authorId, collectionId, topics, coverImage (with EN/JA alt & caption), aiDisclosure, `content.en` & `content.ja` blocks | Full EN + JA (`publishedLanguages`, `translationStatus`) | **Complete** |
| **Manga & ISHI Reader** (`/manga/`, `/featured-work/ishi/`, `/ja/...`) | Manga & Interactive Reader (`manga`) | `content/manga/{slug}.json` | ID, slug, number, order, publicationStatus, release status, coverStyle, readingDirection (`ltr`/`rtl`), title/titleJa, subtitle, description, coverImage/alt, pixivUrl/pixivUrlJa, `chapters` & `pages` (`pageNumber`, `imageEn`, `imageJa`, `altEn`, `altJa`) | Full EN + JA (`publishedLanguages`, `translationStatus`) | **Complete** |
| **Artwork Gallery** (`/artwork/`, `/ja/artwork/`) | Artwork Gallery (`artwork`) | `content/artwork/{id}.json` | ID, order, publicationStatus, featured, collection (`Little Lights` / `Eternal Light`), title/titleJa, image, dimensions, alt/altJa, scriptureReference/Ja, reflection/Ja | Full EN + JA (`publishedLanguages`, `translationStatus`) | **Complete** |
| **Editorial Collections** (`/collections/`, `/collections/[slug]/`, `/ja/collections/...`) | Editorial Collections (`collections`) | `content/collections/{slug}.json` | ID, slug, order, publicationStatus, kind, kindLabel, title, subtitle, description, curatorNote, coverImage/alt, workKeys, upcomingItems | Full EN + JA (`publishedLanguages`, `translationStatus`) | **Complete** |
| **For Tonight** (`/for-tonight/`, `/for-tonight/when-you-feel-alone/`, `/ja/for-tonight/...`) | For Tonight (`forTonight`) | `content/for-tonight/{slug}.json` | Slug, order, published, letterTopic, titles, summaries, full `content.en` & `content.ja` (title, subtitle, meta, opening, reflection, scripture, prayer) | Full EN + JA (`publishedLanguages`, `translationStatus`) | **Complete** |
| **Letters Topics (12 Questions)** (`/letters/[topic]/`, `/ja/letters/[topic]/`) | Letters Topics (`lettersTopics`) | `content/letters-topics/{slug}.json` | Slug, order, publicationStatus, contactCategory, title, subtitle, hero/card image & alts, related topics, full `content.en` & `content.ja` (questions, reflections, pause, bridge, scripture) | Full EN + JA (`publishedLanguages`, `translationStatus`) | **Complete** |
| **Portfolio Projects & Case Studies** (`/portfolio/[slug]/`, `/ja/portfolio/[slug]/`) | Portfolio Projects (`portfolioProjects`) | `content/portfolio/projects/{slug}.json` | ID, slug, order, publicationStatus, featured, year, title, subtitle, category, statusLabel, summary, seoDescription, media (image, YouTube ID/URL, alt, caption) | Full EN + JA | **Complete** |
| **Portfolio Profile & Resume** (`/portfolio/`, `/ja/portfolio/`) | Portfolio Profile & Resume (`portfolioProfile`) | `src/data/portfolio-profile.json` | Name, role, location, resumePath, LinkedIn, GitHub, summary, biography, workExperience, education, skills, certifications, currentExplorations, processStages | Full EN + JA (`translationStatus`) | **Complete** |
| **Homepage Featured Overrides** (`/`, `/ja/`) | Homepage Featured Content (`featured`) | `src/data/featured.json` | `featuredFilm`, `featuredStory`, `featuredArtwork` (1–3 IDs) | Shared across EN/JA | **Complete** |
| **Site Presentation Toggles** (Site-wide) | Site Presentation Settings (`siteSettings`) | `src/data/site-settings.json` | `showInstagramSpotlight`, `showRelatedStories`, `showStoryShareBar`, `showHomeArtworkStrip` | Shared across EN/JA | **Complete** |
| **Homepage Content & SEO** (`/`, `/ja/`) | Homepage Content & SEO (`homePage`) | `src/data/cms/home.json` | SEO meta (`en`/`ja`), hero image/alt, eyebrow, title, lead, primary CTA, For Tonight aside, manifesto | Full EN + JA (`translationStatus`) | **Complete** (EN hero wired; JA hero alt wired) |
| **Navigation, Footer & Contact Links** (Site-wide) | Navigation, Footer & Contact Links (`siteChrome`) | `src/data/cms/site-chrome.json` | Site title, siteDescription, tagline, wordmarkSub, footer notes, YouTube/LINE URLs & QR image, socialLinks | Full EN + JA (`translationStatus`) | **Complete** |
| **Studio Pages** (`/about/`, `/creative-process/`, `/collaborate/`, `/discover-hope/`, `/letters/`, `/privacy/`) | Studio Pages (`studioPages`) | `src/data/cms/studio-pages.json` | Eyebrow, headline, lead (`en`/`ja`) for About, Creative Process, Collaborate, Discover Hope, Letters Hub, Privacy | Full EN + JA (`translationStatus`) | **Schema & Data Ready** (long-form page bodies remain in Astro templates) |

---

## Remaining Optional Enhancements

1. **Long-form Studio Page Bodies:** `src/data/cms/studio-pages.json` currently structures the eyebrow, headline, and lead copy for `/about/`, `/creative-process/`, `/collaborate/`, `/discover-hope/`, `/letters/`, and `/privacy/`. The multi-section body paragraphs in those `.astro` pages can be migrated into `studio-pages.json` if full body editing is desired.
2. **Dynamic Film & For Tonight Routing:** `src/pages/work/the-last-winter.astro` and `src/pages/for-tonight/when-you-feel-alone.astro` are individual static route files; converting them to `[slug].astro` routes would allow adding brand-new films or For Tonight articles solely from Pages CMS without adding route files.
3. **Pages CMS Branch Verification:** Once `feature/comprehensive-bilingual-cms` is pushed to GitHub, open it in Pages CMS (`https://app.pagescms.org/github/petalwakestudios-petalwakestudioscmyk/petalwake-studios/feature/comprehensive-bilingual-cms`) to test edits safely before merging into `main`.
