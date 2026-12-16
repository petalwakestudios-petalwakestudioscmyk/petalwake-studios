# Final Scripture Audit

## 1. Rendered text and whitespace

Compared the rendered quote elements' trimmed `innerText` against each row's
JBS 2018 `new_text_2018` value in the manifest. The source-check field is
populated for each checked row. For the rows specifically requested, all
comparisons are exact; there are no raw whitespace differences, so no source
edits were needed.

| Row | Route | Characters | SHA-256 (12) | Result | Whitespace differences |
|---|---|---:|---|---|---|
| 001 | `/ja/about/` | 22 | `9c7b3756a5e6` | EXACT | none |
| 005 | `/ja/for-tonight/when-you-feel-alone/` | 30 | `1c5f489b03b9` | EXACT | none |
| 006 | `/ja/for-tonight/` | 50 | `20581f6b2a1c` | EXACT | none |
| 007 | `/ja/for-tonight/` | 43 | `504d660ff7c0` | EXACT | none |
| 008 | `/ja/for-tonight/` | 30 | `1c5f489b03b9` | EXACT | none |
| 009 | `/ja/for-tonight/` | 27 | `b2fed0c53b84` | EXACT | none |
| 010 | `/ja/for-tonight/` | 27 | `b16317a53453` | EXACT | none |
| 011 | `/ja/for-tonight/` | 99 | `8ee69b331029` | EXACT | none |
| 012 | `/ja/for-tonight/` | 36 | `18ddd847b04d` | EXACT | none |
| 021 | `/ja/stories/from-familiarity-to-grace/` | 33 | `ab2dcafeb72e` | EXACT | none |
| 022 | `/ja/stories/from-familiarity-to-grace/` | 86 | `118c27952788` | EXACT | none |

The collapsed `<details>` blocks on `/ja/for-tonight/` were opened in the test
browser before reading their `innerText`.

The other visible Discover Hope rows also match their manifest text exactly:

| Row | Characters | SHA-256 (12) | Result |
|---|---:|---|---|
| 002 | 71 | `8b743424e597` | EXACT |
| 003 | 63 | `ea5f257cdf22` | EXACT |
| 004 | 99 | `7cf25d283917` | EXACT |

## 2. English pages compared with main

Built `main` (`da20ca0`) in a separate worktree using `npm ci` and `npm run
build`; both succeeded. `npm run build` also succeeded on this branch
(`5ce875e`). Compared visible Japanese runs on all 45 non-`/ja/` routes,
excluding `.language-switch` and `.ishi-language-switch`.

| Change | Run hash (12) | Characters | Classification | Routes | Occurrences |
|---|---|---:|---|---:|---:|
| NEW | `025a3a28934d` | 3 | CREDIT | 45 | 45 |
| NEW | `84c4c88f6421` | 8 | CREDIT | 45 | 47 |
| NEW | `1a010342dad6` | 6 | CREDIT | 45 | 45 |
| REMOVED | `6096439144c1` | 4 | CREDIT | 45 | 45 |
| REMOVED | `1944e9fb92ef` | 5 | CREDIT | 2 | 2 |

There were 110 unchanged Japanese runs. Every added/removed run is part of the
translation/copyright credit change; no new Japanese Scripture or other
Japanese content was found on English routes.

The locations previously called inline Japanese Scripture are credits, not
verse quotations:

| Source location | Classification | Baseline/live version | Citation / lookup |
|---|---|---|---|
| `src/pages/about.astro:149` | OTHER — Japanese translation credit only | Old-translation credit wording; not a verse quote | No verse citation on this line. The nearby `Psalm 19:1 (CSB)` at line 145 belongs to the English quote, not the Japanese credit. |
| `src/pages/creative-process.astro:173` | OTHER — Japanese translation credit only | Old-translation credit wording; not a verse quote | No verse citation on this line. |

No JBS 2018 or 新共同訳 lookup was applicable to those two credit-only lines.

## 3. Story pullquotes B8 and B9

The Japanese pullquote hashes were compared against the normalized text of
each story's Japanese paragraph blocks. Neither pullquote occurs in its own
paragraphs. Neither English counterpart contains a Bible-reference pattern;
neither block has a Scripture citation.

| Item | Source | Japanese pullquote hash (12) | In Japanese paragraphs? | English Bible reference? | English counterpart |
|---|---|---|---|---|---|
| B8 | `content/stories/the-petal-and-the-current.json:90` | `0df944e96198` | No | No | A petal drifts lazily in the wind, departed from its home, finding rest on the surface of the water. The current overwhelms; a peace obtains. |
| B9 | `content/stories/the-shoot-beneath-the-frost.json:122` | `92ef3011cd7e` | No | No | A brisk wind; chill spreads as a blanket. Life grows underneath the solid landscape, yearning for release. A shoot rises, breaking through to possibilities. A seed of hope. |

Owner review: B8 and B9 remain uncited story pullquotes; no changes were made.

## 4. Row 013 visibility

Whitespace-stripped search across `dist/` found one occurrence of row 013's
text, in `dist/ja/discover-hope/index.html`. It is the visible Discover Hope
block already matched to row 003: both values have 63 characters and hash
`ea5f257cdf22`. This is one displayed block, not an additional occurrence.
The row 013 declared route, `/ja/work/the-last-winter/`, does not render a
separate occurrence of that row.

Classification: `VISIBLE_DUPLICATE_OF_ROW_003`; no additional visible unique
verse is introduced.

## 5. Final site counts, credits, and leftovers

### Pages displaying JBS 2018 text

| Japanese route | Japanese page title | English page title | Verse units shown |
|---|---|---|---:|
| `/ja/about/` | スタジオについて｜Petalwake Studios | About \| Petalwake Studios | 1 |
| `/ja/discover-hope/` | キリスト教が語る希望とは｜Petalwake Studios | Discover Hope \| Petalwake Studios | 4 |
| `/ja/for-tonight/` | 今夜のために｜孤独や不安を感じる夜のことば｜Petalwake Studios | For Tonight \| Petalwake Studios | 8 |
| `/ja/for-tonight/when-you-feel-alone/` | 一人だと感じるとき · 今夜のために \| Petalwake Studios | When You Feel Alone · For Tonight \| Petalwake Studios | 1 |
| `/ja/stories/from-familiarity-to-grace/` | 知識から恵みへ \| 創設者の手記 \| Petalwake Studios | From Familiarity to Grace \| Founder Reflection \| Petalwake Studios | 3 |
| **Total** |  |  | **17** |

- Visible built-site total: **17 verse occurrences / 16 unique verses**. Verse
  ranges count each constituent verse; repeated references count as separate
  occurrences but only once in the unique total.
- Manifest total, including unused/unpublished sources: **25 verse
  occurrences / 21 unique verses**.
- The exact credit `『聖書 聖書協会共同訳』©︎2018日本聖書協会` is present on
  all 5 of 5 pages displaying JBS text.
- Built-output counts: `新共同訳` = 0; `©1987` = 0;
  `共同訳聖書実行委員会` = 0.
- Manifest `current_text_1987` scan across built output:
  `old_text_hits=0`.
- Rows 014–020 have no built route and were counted only in the
  manifest/source total.

## 6. Verdict

# READY

No blockers. All visible manifest quotes match the manifest's JBS 2018 source
text by rendered `innerText`; whitespace checks pass; English-page additions
are credit-only; old text and credit scans are zero; visible unique verses are
below 250; and every page displaying JBS text contains the exact required
credit. B8 and B9 are listed above for owner review and are not blockers.
