# Scripture Coverage Follow-up Audit

- **Branch:** `scripture-jbs-2018`
- **Scope:** read-only source/site audit; no site code or existing checker changed.
- **Build:** current `dist/` output from the prior fresh build.

## Verdict

**NOT READY.** The published row 013 source field is not rendered on its manifest route; 22 non-Japanese built pages contain Japanese text beyond the permitted credit; and raw display whitespace differences remain flagged for rows 001, 005–012, and 021–022. Two uncited story pullquotes also remain flagged for owner review.

## A. Rows 013–020: publication and rendering

| row | reference | built route | sitemap | internal-link source pages | source file | source contains supplied text | source field / renderer | stripped 1987 hits | classification |
|---|---|---|---:|---:|---|---:|---|---:|---|
| 013 | ローマの信徒への手紙 5:8 | exists | yes | 12 | `src/data/film-reflections-archive.ts` | yes | `scriptureQuote` at line 41; route template `src/pages/ja/work/the-last-winter.astro:23` loads work metadata only | 0 | FIELD_NOT_RENDERED |
| 014 | 詩編 126:5 | absent | no | 0 | `content/stories/the-sound-of-rain-clearing.json` | yes | `content.ja.blocks[9]` pullquote; generic story renderer | 0 | PAGE_UNPUBLISHED |
| 015 | イザヤ書 42:3 | absent | no | 0 | `content/stories/the-carpenter-by-the-sea.json` | yes | `content.ja.blocks[9]` pullquote; generic story renderer | 0 | PAGE_UNPUBLISHED |
| 016 | マタイによる福音書 11:28 | absent | no | 0 | `content/stories/lights-along-the-sumida.json` | yes | `content.ja.blocks[9]` pullquote; generic story renderer | 0 | PAGE_UNPUBLISHED |
| 017 | 詩編 147:3 | absent | no | 0 | `content/stories/unwritten-letters.json` | yes | `content.ja.blocks[6]` pullquote; generic story renderer | 0 | PAGE_UNPUBLISHED |
| 018 | ルカによる福音書 12:7 | absent | no | 0 | `content/stories/salt-and-winter-stars.json` | yes | `content.ja.blocks[3]` paragraph and `[8]` pullquote; generic story renderer | 0 | PAGE_UNPUBLISHED |
| 019 | マルコによる福音書 15:34 | absent | no | 0 | `content/stories/salt-and-winter-stars.json` | yes | `content.ja.blocks[7]` paragraph; generic story renderer | 0 | PAGE_UNPUBLISHED |
| 020 | ルカによる福音書 12:7 | absent | no | 0 | `content/stories/salt-and-winter-stars.json` | yes | `content.ja.blocks[3]` paragraph and `[8]` pullquote; generic story renderer | 0 | PAGE_UNPUBLISHED |

Rows 014–020 have no built page, sitemap entry, or internal link. Source content is present in the listed story JSON blocks, but no Japanese route is currently rendered. The story route template is `src/pages/ja/stories/[slug].astro:24,105`; `src/components/StoryReadingView.astro:151–193` renders paragraph and pullquote blocks when a route exists. Row 013 is a published route (`/ja/work/the-last-winter/`), but its archive `scriptureQuote` field has no consumer on that route.

## B. Nine unlisted quote-class elements

| element | built file:line | source field | citation(s) | classification | chars | SHA-256 prefix |
|---|---|---|---|---|---:|---|
| B1 | `dist/ja/discover-hope/index.html:111` | `src/data/discover-hope-questions.ts:30` | 詩編 19:2; 使徒言行録 17:24-28 | REFERENCE_ONLY | 35 | `cdaf5600f03d` |
| B2 | `dist/ja/discover-hope/index.html:112` | `src/data/discover-hope-questions.ts:50` | ローマの信徒への手紙 5:8; ヨハネによる福音書 14:6 | REFERENCE_ONLY | 42 | `457a4f9c0654` |
| B3 | `dist/ja/discover-hope/index.html:113` | `src/data/discover-hope-questions.ts:70` | エフェソの信徒への手紙 2:8-9 | REFERENCE_ONLY | 29 | `57830e1ed6d7` |
| B4 | `dist/ja/discover-hope/index.html:114` | `src/data/discover-hope-questions.ts:90` | テモテへの手紙二 3:16-17 | REFERENCE_ONLY | 28 | `8e98a2742e02` |
| B5 | `dist/ja/discover-hope/index.html:115` | `src/data/discover-hope-questions.ts:110` | マタイによる福音書 23:4; マタイによる福音書 11:28-30 | REFERENCE_ONLY | 46 | `28e9ddcaedb0` |
| B6 | `dist/ja/discover-hope/index.html:116` | `src/data/discover-hope-questions.ts:130` | ヨハネによる福音書 20:24-29 | REFERENCE_ONLY | 30 | `cf7d3508298b` |
| B7 | `dist/ja/discover-hope/index.html:117` | `src/data/discover-hope-questions.ts:150` | 詩編 62:9; ローマの信徒への手紙 8:26 | REFERENCE_ONLY | 36 | `11fbb4a0a55a` |
| B8 | `dist/ja/stories/the-petal-and-the-current/index.html:71` | `content/stories/the-petal-and-the-current.json:90` | NO_CITATION | NEITHER_NO_CITATION | 59 | `c6cec43a78df` |
| B9 | `dist/ja/stories/the-shoot-beneath-the-frost/index.html:71` | `content/stories/the-shoot-beneath-the-frost.json:122` | NO_CITATION | NEITHER_NO_CITATION | 83 | `6c12fbd4dc8b` |

JBS lookups used the visible browser and polite delays: 11 distinct citation groups (24 distinct verse units) were checked in both editions. FAQ blocks B1–B7 contain citation labels only (`REFERENCE_ONLY`). B8–B9 have no citation (`NEITHER_NO_CITATION`) and remain flagged for owner review. There are no JBS1987 exact/substrings among these elements.

## C. Global 1987 text scan

| metric | result |
|---|---|
| old_text_hits across manifest rows | 0 |
| files with hits | none |
| file types scanned | HTML, JS, JSON, XML, TXT |
| normalization | strip HTML tags and whitespace |

## D. Japanese visible text on non-`/ja/` built pages

The language switcher was excluded. Pages marked **CREDIT ONLY** contain no Japanese characters outside the exact credit below. Other pages report only the hash and count of non-credit Japanese characters.

Permitted credit: `『聖書 聖書協会共同訳』©︎2018日本聖書協会`

| built page | Japanese chars | result | non-credit Japanese detail |
|---|---:|---|---|
| `dist/404.html` | 15 | CREDIT ONLY | 『聖書 聖書協会共同訳』©︎2018日本聖書協会 |
| `dist/about/index.html` | 24 | FLAG | FLAG; chars=9, SHA-256 prefix=`3110798bd69e` |
| `dist/artwork/index.html` | 15 | CREDIT ONLY | 『聖書 聖書協会共同訳』©︎2018日本聖書協会 |
| `dist/collaborate/index.html` | 38 | FLAG | FLAG; chars=23, SHA-256 prefix=`4cebf0101757` |
| `dist/collections/artwork-light/index.html` | 15 | CREDIT ONLY | 『聖書 聖書協会共同訳』©︎2018日本聖書協会 |
| `dist/collections/index.html` | 15 | CREDIT ONLY | 『聖書 聖書協会共同訳』©︎2018日本聖書協会 |
| `dist/collections/ishi/index.html` | 15 | CREDIT ONLY | 『聖書 聖書協会共同訳』©︎2018日本聖書協会 |
| `dist/collections/the-wonder-of-grace/index.html` | 15 | CREDIT ONLY | 『聖書 聖書協会共同訳』©︎2018日本聖書協会 |
| `dist/collections/visual-films/index.html` | 15 | CREDIT ONLY | 『聖書 聖書協会共同訳』©︎2018日本聖書協会 |
| `dist/creative-process/index.html` | 86 | FLAG | FLAG; chars=71, SHA-256 prefix=`5f73b80f6754` |
| `dist/discover-hope/index.html` | 15 | CREDIT ONLY | 『聖書 聖書協会共同訳』©︎2018日本聖書協会 |
| `dist/featured-work/ishi/index.html` | 17 | FLAG | FLAG; chars=2, SHA-256 prefix=`acd8a8738bf6` |
| `dist/for-tonight/index.html` | 171 | FLAG | FLAG; chars=156, SHA-256 prefix=`527539c971cd` |
| `dist/for-tonight/when-you-feel-alone/index.html` | 27 | FLAG | FLAG; chars=12, SHA-256 prefix=`921ce8136bfe` |
| `dist/index.html` | 33 | FLAG | FLAG; chars=18, SHA-256 prefix=`382012e69255` |
| `dist/letters/anxiety/index.html` | 26 | FLAG | FLAG; chars=11, SHA-256 prefix=`52ddf76ad32b` |
| `dist/letters/belonging/index.html` | 25 | FLAG | FLAG; chars=10, SHA-256 prefix=`3a7c7d594861` |
| `dist/letters/forgiveness/index.html` | 22 | FLAG | FLAG; chars=7, SHA-256 prefix=`8433794a8515` |
| `dist/letters/home/index.html` | 26 | FLAG | FLAG; chars=11, SHA-256 prefix=`e7d43494bf83` |
| `dist/letters/hope/index.html` | 25 | FLAG | FLAG; chars=10, SHA-256 prefix=`b6ba7162d919` |
| `dist/letters/index.html` | 97 | FLAG | FLAG; chars=82, SHA-256 prefix=`c47a6297031d` |
| `dist/letters/loneliness/index.html` | 23 | FLAG | FLAG; chars=8, SHA-256 prefix=`5569b886eb15` |
| `dist/letters/loss/index.html` | 22 | FLAG | FLAG; chars=7, SHA-256 prefix=`8551baec5184` |
| `dist/letters/love/index.html` | 23 | FLAG | FLAG; chars=8, SHA-256 prefix=`3aa3c6132dd5` |
| `dist/letters/meaning/index.html` | 26 | FLAG | FLAG; chars=11, SHA-256 prefix=`1d162625ea39` |
| `dist/letters/memory/index.html` | 24 | FLAG | FLAG; chars=9, SHA-256 prefix=`8b98ee43b505` |
| `dist/letters/regret/index.html` | 25 | FLAG | FLAG; chars=10, SHA-256 prefix=`70d38114ffc4` |
| `dist/letters/wounds/index.html` | 22 | FLAG | FLAG; chars=7, SHA-256 prefix=`a8d728e721dd` |
| `dist/manga/index.html` | 26 | FLAG | FLAG; chars=11, SHA-256 prefix=`41f5291ddcba` |
| `dist/portfolio/index.html` | 15 | CREDIT ONLY | 『聖書 聖書協会共同訳』©︎2018日本聖書協会 |
| `dist/portfolio/ishi/index.html` | 15 | CREDIT ONLY | 『聖書 聖書協会共同訳』©︎2018日本聖書協会 |
| `dist/portfolio/petalwake-digital-experience/index.html` | 15 | CREDIT ONLY | 『聖書 聖書協会共同訳』©︎2018日本聖書協会 |
| `dist/portfolio/the-last-winter/index.html` | 15 | CREDIT ONLY | 『聖書 聖書協会共同訳』©︎2018日本聖書協会 |
| `dist/privacy/index.html` | 15 | CREDIT ONLY | 『聖書 聖書協会共同訳』©︎2018日本聖書協会 |
| `dist/search/index.html` | 15 | CREDIT ONLY | 『聖書 聖書協会共同訳』©︎2018日本聖書協会 |
| `dist/stories/abyss/index.html` | 15 | CREDIT ONLY | 『聖書 聖書協会共同訳』©︎2018日本聖書協会 |
| `dist/stories/from-familiarity-to-grace/index.html` | 15 | CREDIT ONLY | 『聖書 聖書協会共同訳』©︎2018日本聖書協会 |
| `dist/stories/index.html` | 43 | FLAG | FLAG; chars=28, SHA-256 prefix=`8d2321b10c21` |
| `dist/stories/the-constellation-of-empty-cups/index.html` | 15 | CREDIT ONLY | 『聖書 聖書協会共同訳』©︎2018日本聖書協会 |
| `dist/stories/the-keeper-of-the-green-sprout/index.html` | 15 | CREDIT ONLY | 『聖書 聖書協会共同訳』©︎2018日本聖書協会 |
| `dist/stories/the-petal-and-the-current/index.html` | 15 | CREDIT ONLY | 『聖書 聖書協会共同訳』©︎2018日本聖書協会 |
| `dist/stories/the-pilgrim-of-the-eighth-station/index.html` | 15 | CREDIT ONLY | 『聖書 聖書協会共同訳』©︎2018日本聖書協会 |
| `dist/stories/the-shoot-beneath-the-frost/index.html` | 15 | CREDIT ONLY | 『聖書 聖書協会共同訳』©︎2018日本聖書協会 |
| `dist/work/index.html` | 15 | CREDIT ONLY | 『聖書 聖書協会共同訳』©︎2018日本聖書協会 |
| `dist/work/the-last-winter/index.html` | 15 | CREDIT ONLY | 『聖書 聖書協会共同訳』©︎2018日本聖書協会 |

`pages_with_japanese=45 credit_only=23 noncredit=22`. The noncredit page list is flagged; the site-wide exact credit does not make additional Japanese content permissible.

### Reclassification of the 24 changed source lines

| file:line | class | property/key |
|---|---|---|
| `public/llms.txt:43` | OTHER | `public text` |
| `src/components/SiteFooter.astro:93` | CREDIT | `footer credit` |
| `src/data/film-reflections-archive.ts:41` | JA_FIELD | `scriptureQuote` |
| `src/data/film-reflections-archive.ts:42` | JA_FIELD | `scriptureCitation` |
| `src/data/for-tonight-feelings.ts:32` | JA_FIELD | `scriptureQuote` |
| `src/data/for-tonight-feelings.ts:33` | JA_FIELD | `scriptureReference` |
| `src/data/for-tonight-feelings.ts:54` | JA_FIELD | `scriptureQuote` |
| `src/data/for-tonight-feelings.ts:55` | JA_FIELD | `scriptureReference` |
| `src/data/for-tonight-feelings.ts:76` | JA_FIELD | `scriptureQuote` |
| `src/data/for-tonight-feelings.ts:77` | JA_FIELD | `scriptureReference` |
| `src/data/for-tonight-feelings.ts:98` | JA_FIELD | `scriptureQuote` |
| `src/data/for-tonight-feelings.ts:99` | JA_FIELD | `scriptureReference` |
| `src/data/for-tonight-feelings.ts:120` | JA_FIELD | `scriptureQuote` |
| `src/data/for-tonight-feelings.ts:121` | JA_FIELD | `scriptureReference` |
| `src/data/for-tonight-feelings.ts:142` | JA_FIELD | `scriptureQuote` |
| `src/data/for-tonight-feelings.ts:143` | JA_FIELD | `scriptureReference` |
| `src/data/for-tonight-feelings.ts:164` | JA_FIELD | `scriptureQuote` |
| `src/data/for-tonight-feelings.ts:165` | JA_FIELD | `scriptureReference` |
| `src/data/for-tonight.ts:70` | JA_FIELD | `scriptureQuote` |
| `src/data/for-tonight.ts:71` | JA_FIELD | `scriptureReference` |
| `src/data/works.ts:570` | JA_FIELD | `editionLanguage` |
| `src/data/works.ts:633` | JA_FIELD | `editionLanguage` |
| `src/pages/about.astro:149` | JA_FIELD | `inline Japanese Scripture content` |
| `src/pages/creative-process.astro:173` | JA_FIELD | `inline Japanese Scripture content` |

`classified_source_lines=24` (`JA_FIELD=22`, `CREDIT=1`, `OTHER=1`). The report artifact and tools/manifests are excluded from this source-line count. `CREDIT` is limited to the exact footer credit; `OTHER` is non-code public text.

## E. Raw displayed-length differences

Raw visible element text was compared with the manifest full-text source. Normalized matches remain matches; raw whitespace-only length differences are flagged under the requested punctuation-only rule. No punctuation-only extra characters were found.

| row | reference | displayed chars | source chars | result | punctuation delta |
|---|---|---:|---:|---|---|
| 001 | 詩編 19:2 | 24 | 22 | FLAG whitespace-only raw difference | none |
| 002 | 詩編 139:1-2 | 71 | 71 | exact | none |
| 003 | ローマの信徒への手紙 5:8 | 63 | 63 | exact | none |
| 004 | ペトロの手紙一 1:3 | 99 | 99 | exact | none |
| 005 | 詩編 34:19 | 32 | 30 | FLAG whitespace-only raw difference | none |
| 006 | 詩編 4:9 | 52 | 50 | FLAG whitespace-only raw difference | none |
| 007 | マタイによる福音書 11:28 | 45 | 43 | FLAG whitespace-only raw difference | none |
| 008 | 詩編 34:19 | 32 | 30 | FLAG whitespace-only raw difference | none |
| 009 | 詩編 62:2 | 29 | 27 | FLAG whitespace-only raw difference | none |
| 010 | 詩編 103:8 | 29 | 27 | FLAG whitespace-only raw difference | none |
| 011 | 詩編 10:17-18 | 101 | 99 | FLAG whitespace-only raw difference | none |
| 012 | マルコによる福音書 9:24 | 38 | 36 | FLAG whitespace-only raw difference | none |
| 013 | ローマの信徒への手紙 5:8 | — | 63 | NOT_FOUND at route | — |
| 014 | 詩編 126:5 | — | 24 | NOT_FOUND at route | — |
| 015 | イザヤ書 42:3 | — | 34 | NOT_FOUND at route | — |
| 016 | マタイによる福音書 11:28 | — | 43 | NOT_FOUND at route | — |
| 017 | 詩編 147:3 | — | 20 | NOT_FOUND at route | — |
| 018 | ルカによる福音書 12:7 | — | 66 | NOT_FOUND at route | — |
| 019 | マルコによる福音書 15:34 | — | 73 | NOT_FOUND at route | — |
| 020 | ルカによる福音書 12:7 | — | 66 | NOT_FOUND at route | — |
| 021 | マルコによる福音書 8:36 | 35 | 33 | FLAG whitespace-only raw difference | none |
| 022 | エフェソの信徒への手紙 2:8-9 | 88 | 86 | FLAG whitespace-only raw difference | none |

Rows 001, 005–012, and 021–022 have equal content after whitespace normalization, but raw DOM character counts differ by whitespace only; these remain **FLAG** per the requested non-punctuation-difference rule. Rows 002–004 are raw exact matches. Rows 013–020 have no displayed text at their specified routes.

## F. Totals and blockers

- Manifest: 22 occurrence rows / 18 unique references.
- Rows 001–012 and 021–022: MATCH; rows 014–020: PAGE_UNPUBLISHED with route/sitemap/link evidence; row 013: FIELD_NOT_RENDERED on a published route.
- `old_text_hits=0`.
- B: no JBS1987 match; B8–B9 remain uncited owner-review items.
- English visible Japanese: 22 pages have non-credit Japanese; 23 have credit only.
- Raw whitespace-only differences flagged: 11 rows (001, 005–012, 021–022); no punctuation-only delta.

### Blockers

1. Row 013 is published, but its source field is not rendered at the manifest route.
2. Twenty-two English/non-`/ja/` pages contain Japanese characters beyond the exact credit.
3. Eleven raw DOM whitespace-only length differences are flagged by the requested rule.

### Owner review

B8–B9 are uncited quote-class story elements. Their source is not attributable to a JBS reference from the built page, so their status remains `NEITHER_NO_CITATION`.

**Overall verdict: NOT READY.** No site content was changed; no deployment, merge, or push was performed.
