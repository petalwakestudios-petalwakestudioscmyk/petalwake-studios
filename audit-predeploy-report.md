# Manifest-Driven Pre-Deploy Audit

## Executive summary

- Verdict: **NOT READY**.
- Fresh build: PASS (`npm run build` completed).
- Manifest coverage: 22 rows; 14 MATCH, 0 PARTIAL, 8 NOT_FOUND_ON_PAGE.
- English-page diff: 24 Japanese-containing added lines flagged; see Section 3.
- Built output: 5 pages rendering manifest text; exact JBS credit present on all 5.
- Built leftovers: zero occurrences of each prohibited legacy term.
- Overflow: no overflow/clipping on located elements at 375px, 768px, or 1440px; rows 013–020 could not be measured because their quote text is absent at the specified route.
- Potential unmanifested quote-like blocks: 9, with no exact substring match in the supplied JBS source columns.
- No site content or layout fixes were made: no located block classified WRONG_VERSE/MISMATCH and no measured overflow was found.

## 1. Manifest-driven source comparison

All 22 row results follow. Verse text is intentionally omitted; only citation labels, hashes, and character counts are included.

| row id | page_url | file:line | rendered citation | class | displayed hash | truth hash | char counts |
|---|---|---|---|---|---|---|---:|
| 001 | /ja/about/ | dist/ja/about/index.html:71 | 詩編 19編2節 | MATCH | 57d0ac44cf77 | 9c7b3756a5e6 | 24/22 |
| 002 | /ja/discover-hope/ | dist/ja/discover-hope/index.html:81 | 詩編 139編1-2節 | MATCH | 7c49e73bbbd4 | 7c49e73bbbd4 | 71/71 |
| 003 | /ja/discover-hope/ | dist/ja/discover-hope/index.html:95 | ローマの信徒への手紙 5章8節 | MATCH | ea5f257cdf22 | ea5f257cdf22 | 63/63 |
| 004 | /ja/discover-hope/ | dist/ja/discover-hope/index.html:101 | ペトロの手紙一 1章3節 | MATCH | 7cf25d283917 | 7cf25d283917 | 99/99 |
| 005 | /ja/for-tonight/when-you-feel-alone/ | dist/ja/for-tonight/when-you-feel-alone/index.html:71 | 詩編 34編19節 | MATCH | b10b735d3531 | 1c5f489b03b9 | 32/30 |
| 006 | /ja/for-tonight/ | dist/ja/for-tonight/index.html:75 | 詩編 4編9節 | MATCH | 190fac5482a1 | 20581f6b2a1c | 52/50 |
| 007 | /ja/for-tonight/ | dist/ja/for-tonight/index.html:77 | マタイによる福音書 11章28節 | MATCH | 08bb374a27a8 | 504d660ff7c0 | 45/43 |
| 008 | /ja/for-tonight/ | dist/ja/for-tonight/index.html:79 | 詩編 34編19節 | MATCH | b10b735d3531 | 1c5f489b03b9 | 32/30 |
| 009 | /ja/for-tonight/ | dist/ja/for-tonight/index.html:81 | 詩編 62編2節 | MATCH | 8ea1c231d8f1 | b2fed0c53b84 | 29/27 |
| 010 | /ja/for-tonight/ | dist/ja/for-tonight/index.html:83 | 詩編 103編8節 | MATCH | b06c3284e560 | b16317a53453 | 29/27 |
| 011 | /ja/for-tonight/ | dist/ja/for-tonight/index.html:85 | 詩編 10編17-18節 | MATCH | e9c3d6dacd61 | 8ee69b331029 | 101/99 |
| 012 | /ja/for-tonight/ | dist/ja/for-tonight/index.html:87 | マルコによる福音書 9章24節 | MATCH | a402ba84d7a6 | 18ddd847b04d | 38/36 |
| 013 | /ja/work/the-last-winter/ | dist/ja/work/the-last-winter/index.html:0 | — | NOT_FOUND_ON_PAGE | e3b0c44298fc | e3b0c44298fc | 0/0 |
| 014 | /ja/stories/the-sound-of-rain-clearing/ | dist/ja/stories/the-sound-of-rain-clearing/index.html:0 | — | NOT_FOUND_ON_PAGE | e3b0c44298fc | e3b0c44298fc | 0/0 |
| 015 | /ja/stories/the-carpenter-by-the-sea/ | dist/ja/stories/the-carpenter-by-the-sea/index.html:0 | — | NOT_FOUND_ON_PAGE | e3b0c44298fc | e3b0c44298fc | 0/0 |
| 016 | /ja/stories/lights-along-the-sumida/ | dist/ja/stories/lights-along-the-sumida/index.html:0 | — | NOT_FOUND_ON_PAGE | e3b0c44298fc | e3b0c44298fc | 0/0 |
| 017 | /ja/stories/unwritten-letters/ | dist/ja/stories/unwritten-letters/index.html:0 | — | NOT_FOUND_ON_PAGE | e3b0c44298fc | e3b0c44298fc | 0/0 |
| 018 | /ja/stories/salt-and-winter-stars/ | dist/ja/stories/salt-and-winter-stars/index.html:0 | — | NOT_FOUND_ON_PAGE | e3b0c44298fc | e3b0c44298fc | 0/0 |
| 019 | /ja/stories/salt-and-winter-stars/ | dist/ja/stories/salt-and-winter-stars/index.html:0 | — | NOT_FOUND_ON_PAGE | e3b0c44298fc | e3b0c44298fc | 0/0 |
| 020 | /ja/stories/salt-and-winter-stars/ | dist/ja/stories/salt-and-winter-stars/index.html:0 | — | NOT_FOUND_ON_PAGE | e3b0c44298fc | e3b0c44298fc | 0/0 |
| 021 | /ja/stories/from-familiarity-to-grace/ | dist/ja/stories/from-familiarity-to-grace/index.html:71 | マルコによる福音書 8章36節 | MATCH | a1e57c92eff8 | ab2dcafeb72e | 35/33 |
| 022 | /ja/stories/from-familiarity-to-grace/ | dist/ja/stories/from-familiarity-to-grace/index.html:71 | エフェソの信徒への手紙 2章8-9節 | MATCH | 6264dadffe6e | 118c27952788 | 88/86 |

rows=22 MATCH=14 PARTIAL=0 other=8

**Source lookup:** 13 distinct rendered citation keys fetched from the official JBS search in a headed browser; cache keys were not overwritten. Eight rows had no target text on their manifest-specified built page and therefore had no rendered citation to fetch.

## 2. Unchanged checker discrepancy

- `tools/check_scripture_replacement.py` does not build the site. `DIST = Path("dist")` is at line 11, and its occurrence scan uses the existing `dist` tree at lines 119–136.
- The script counts a match once per manifest-row/file pair, not each rendered quote occurrence (lines 124–136). It also reads raw file text and does not parse quote elements.
- After this task’s fresh build, the unchanged checker reported `occurrence_count=28`, `unique_verse_count=18`; it did not report zero. The earlier zero is consistent with the checker running against an empty or stale `dist`, but the earlier directory state is unavailable, so that historical cause cannot be proven.
- Minimal proposal (not applied): have the checker build or fail when `dist` is absent/stale, and count actual rendered quote elements against citation/reference records rather than row/file substring hits.
- Unchanged checker result now: missing values 0; exact-match, legacy-leftover, cap, styling, and attribution checks PASS; raw match count 28.
- Unchanged `tools/audit_predeploy.py` result: NOT READY; 3 blockers, B flag, 9 C flags, E flag; it reported 30 raw matches and 18 manifest references.

## 3. Japanese additions in non-Japanese site files

Changed English/site-content files outside `/ja/`, excluding Japanese story fields (`content/stories/*.json`), `src/i18n/ja.ts`, reports, manifests, and tooling. Only file:line and machine result are shown.

english_flags=24

| file:line | result |
|---|---|
| `public/llms.txt:43` | FLAG |
| `src/components/SiteFooter.astro:93` | FLAG |
| `src/data/film-reflections-archive.ts:41` | FLAG |
| `src/data/film-reflections-archive.ts:42` | FLAG |
| `src/data/for-tonight-feelings.ts:32` | FLAG |
| `src/data/for-tonight-feelings.ts:33` | FLAG |
| `src/data/for-tonight-feelings.ts:54` | FLAG |
| `src/data/for-tonight-feelings.ts:55` | FLAG |
| `src/data/for-tonight-feelings.ts:76` | FLAG |
| `src/data/for-tonight-feelings.ts:77` | FLAG |
| `src/data/for-tonight-feelings.ts:98` | FLAG |
| `src/data/for-tonight-feelings.ts:99` | FLAG |
| `src/data/for-tonight-feelings.ts:120` | FLAG |
| `src/data/for-tonight-feelings.ts:121` | FLAG |
| `src/data/for-tonight-feelings.ts:142` | FLAG |
| `src/data/for-tonight-feelings.ts:143` | FLAG |
| `src/data/for-tonight-feelings.ts:164` | FLAG |
| `src/data/for-tonight-feelings.ts:165` | FLAG |
| `src/data/for-tonight.ts:70` | FLAG |
| `src/data/for-tonight.ts:71` | FLAG |
| `src/data/works.ts:570` | FLAG |
| `src/data/works.ts:633` | FLAG |
| `src/pages/about.astro:149` | FLAG |
| `src/pages/creative-process.astro:173` | FLAG |

All 24 in-scope added lines contain Japanese characters outside the exact permitted JBS credit string. No in-scope line was classified ALLOWED_CREDIT. No lines were reverted because this audit pass was instructed to report rather than modify content.

## 4. Built-page credits and legacy leftovers

pages_with_scripture=5 credit_ok=5

The six pages containing Scripture/quote-specific DOM classes also pass the same exact-credit check; with the additional `/ja/about/` manifest quote page, all 7 identified Japanese quote pages contain the exact credit.

| built page | manifest rows whose text is rendered | credit |
|---|---|---|
| `dist/ja/about/index.html` | 001 | PASS |
| `dist/ja/discover-hope/index.html` | 002,003,004,013 | PASS |
| `dist/ja/for-tonight/index.html` | 005,006,007,008,009,010,011,012,016 | PASS |
| `dist/ja/for-tonight/when-you-feel-alone/index.html` | 005,008 | PASS |
| `dist/ja/stories/from-familiarity-to-grace/index.html` | 021,022 | PASS |

| legacy search term | occurrences in dist | files |
|---|---:|---|
| 新共同訳 | 0 | none |
| ©1987 | 0 | none |
| 共同訳聖書実行委員会 | 0 | none |

## 5. Per-element overflow and screenshots

Checks used each row’s exact manifest text in the browser DOM, converting `<br>` to a line break for whitespace-only matching. The containing element and direct parent were checked for horizontal overflow, clipped vertical content, ellipsis, and line clamp.

| row id | route | 375px | 768px | 1440px |
|---|---|---|---|---|
| 001 | `/ja/about/` | PASS | PASS | PASS |
| 002 | `/ja/discover-hope/` | PASS | PASS | PASS |
| 003 | `/ja/discover-hope/` | PASS | PASS | PASS |
| 004 | `/ja/discover-hope/` | PASS | PASS | PASS |
| 005 | `/ja/for-tonight/when-you-feel-alone/` | PASS | PASS | PASS |
| 006 | `/ja/for-tonight/` | PASS | PASS | PASS |
| 007 | `/ja/for-tonight/` | PASS | PASS | PASS |
| 008 | `/ja/for-tonight/` | PASS | PASS | PASS |
| 009 | `/ja/for-tonight/` | PASS | PASS | PASS |
| 010 | `/ja/for-tonight/` | PASS | PASS | PASS |
| 011 | `/ja/for-tonight/` | PASS | PASS | PASS |
| 012 | `/ja/for-tonight/` | PASS | PASS | PASS |
| 013 | `/ja/work/the-last-winter/` | NOT_FOUND | NOT_FOUND | NOT_FOUND |
| 014 | `/ja/stories/the-sound-of-rain-clearing/` | NOT_FOUND | NOT_FOUND | NOT_FOUND |
| 015 | `/ja/stories/the-carpenter-by-the-sea/` | NOT_FOUND | NOT_FOUND | NOT_FOUND |
| 016 | `/ja/stories/lights-along-the-sumida/` | NOT_FOUND | NOT_FOUND | NOT_FOUND |
| 017 | `/ja/stories/unwritten-letters/` | NOT_FOUND | NOT_FOUND | NOT_FOUND |
| 018 | `/ja/stories/salt-and-winter-stars/` | NOT_FOUND | NOT_FOUND | NOT_FOUND |
| 019 | `/ja/stories/salt-and-winter-stars/` | NOT_FOUND | NOT_FOUND | NOT_FOUND |
| 020 | `/ja/stories/salt-and-winter-stars/` | NOT_FOUND | NOT_FOUND | NOT_FOUND |
| 021 | `/ja/stories/from-familiarity-to-grace/` | PASS | PASS | PASS |
| 022 | `/ja/stories/from-familiarity-to-grace/` | PASS | PASS | PASS |

Comparison to earlier E flags: rows 002 and 004 were previously flagged at 390px/1440px; the direct element-plus-parent checks now PASS at 375px/768px/1440px. Rows 018 and 020 were previously flagged at 390px/1440px, but neither quote is present at its specified route in the current build, so those flags are NOT_FOUND rather than verified overflow. No CSS change was warranted by the current measurements.

Screenshots captured at 375px: [`qa-screens/discover-hope-375.png`](./qa-screens/discover-hope-375.png) and [`qa-screens/from-familiarity-to-grace-375.png`](./qa-screens/from-familiarity-to-grace-375.png). Screenshots remain untracked and are not included in the commit.

### Unmanifested quote-like DOM elements

Nine elements in Scripture/quote-specific classes do not exactly match any supplied `full_verse_2018` substring after whitespace normalization. Their verse status cannot be decided by meaning, so they remain flagged for source/citation review.

| file:line | selector class | chars | SHA-256 prefix | source comparison |
|---|---|---:|---|---|
| `dist/ja/discover-hope/index.html:111` | `discover-hope-faq__scripture` | 35 | `cdaf5600f03d` | FLAG |
| `dist/ja/discover-hope/index.html:112` | `discover-hope-faq__scripture` | 42 | `457a4f9c0654` | FLAG |
| `dist/ja/discover-hope/index.html:113` | `discover-hope-faq__scripture` | 29 | `57830e1ed6d7` | FLAG |
| `dist/ja/discover-hope/index.html:114` | `discover-hope-faq__scripture` | 28 | `8e98a2742e02` | FLAG |
| `dist/ja/discover-hope/index.html:115` | `discover-hope-faq__scripture` | 46 | `28e9ddcaedb0` | FLAG |
| `dist/ja/discover-hope/index.html:116` | `discover-hope-faq__scripture` | 30 | `cf7d3508298b` | FLAG |
| `dist/ja/discover-hope/index.html:117` | `discover-hope-faq__scripture` | 36 | `11fbb4a0a55a` | FLAG |
| `dist/ja/stories/the-petal-and-the-current/index.html:71` | `story-reading__pullquote-text` | 59 | `c6cec43a78df` | FLAG |
| `dist/ja/stories/the-shoot-beneath-the-frost/index.html:71` | `story-reading__pullquote-text` | 83 | `6c12fbd4dc8b` | FLAG |

## 6. Verse count and verdict

- Manifest: 22 occurrence rows / 18 unique references.
- Built quote-like text elements: 23 total; 14 map to a manifest source row and 9 are the unverified elements listed above.
- Distinct rendered citations established from mapped elements: 13. Conservative unique-reference upper bound including the 9 uncited/unverified elements: 22, below the 250-verse cap.
- Cap result: PASS by conservative upper bound; inventory completeness is NOT READY because 8 manifest rows are missing at their specified routes and 9 additional quote-like elements lack exact source matches.

### Blockers

1. Rows 013–020 are NOT_FOUND_ON_PAGE at their manifest URLs (listed in [`diagnose-report.md`](./diagnose-report.md)).
2. 24 non-Japanese site-file additions contain Japanese characters beyond the permitted credit string (Section 3).
3. Nine Scripture/quote-class elements are not exact substrings of any supplied JBS source text and cannot be classified without further source evidence.

No WRONG_VERSE or MISMATCH result was found among the 14 located manifest rows. No overflow was measured among located elements. This audit made no site-content changes and did not deploy, merge, or push.
