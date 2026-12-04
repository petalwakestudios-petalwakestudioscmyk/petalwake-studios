# Scripture Replacement Report

## Status

Replacement work was prepared for review. No merge or deployment was performed.

## Manifest

- Manifest rows: 22
- Rows with `new_text_2018`: 22
- Unique verses: 18
- Partial rows completed as the full 2018 verse fallback: 4
- Source note: JBS official search DOM lookup

## Pages Changed

Affected routes from `scripture-manifest.csv`:

### Japanese

- `/ja/about/`
- `/ja/discover-hope/`
- `/ja/for-tonight/`
- `/ja/for-tonight/when-you-feel-alone/`
- `/ja/stories/from-familiarity-to-grace/`
- `/ja/stories/lights-along-the-sumida/`
- `/ja/stories/salt-and-winter-stars/`
- `/ja/stories/the-carpenter-by-the-sea/`
- `/ja/stories/the-sound-of-rain-clearing/`
- `/ja/stories/unwritten-letters/`
- `/ja/work/the-last-winter/`

### English equivalents

- `/about/`
- `/discover-hope/`
- `/for-tonight/`
- `/for-tonight/when-you-feel-alone/`
- `/stories/from-familiarity-to-grace/`
- `/stories/lights-along-the-sumida/`
- `/stories/salt-and-winter-stars/`
- `/stories/the-carpenter-by-the-sea/`
- `/stories/the-sound-of-rain-clearing/`
- `/stories/unwritten-letters/`
- `/work/the-last-winter/`

## Check Results

| Check | Result |
|---|---|
| Build | PASS |
| Missing `new_text_2018` | PASS (0) |
| Exact built-page text presence | PASS |
| Leftover `新共同訳` / 1987 copyright in `dist/` | PASS |
| Verse cap | PASS (28 built occurrences, 18 unique; 250 cap) |
| Forbidden Scripture styling | PASS |
| Japanese Scripture attribution | PASS |
| Visual QA, 1440px and 390px | PASS (24 route/viewport checks) |
| English CSB text | PASS (no CSB verse text changed) |

The build output contains 28 counted manifest-text occurrences across built files and 18 unique manifest verse references.

## Blocked / Flagged

- No manifest row remains without `new_text_2018`.
- No Japanese Scripture-dominant page/component was identified beyond existing original-content-supported reflection layouts.
- No source/caption/alt text inventory entry was found containing Japanese Scripture text inside an image.
- Rows that correspond to story routes not present in the current build route set remain source records but were excluded from built-page exact-match rendering checks.

## Image Inventory

No Japanese Scripture text was added to or found in artwork source metadata or image references. Image binary files were not edited.

## Visual QA

Before and after screenshots are stored outside the repository:

- Before: `/home/parker/.copilot/session-state/82a9a755-2b59-4317-ae75-db3060114a36/files/visual-qa/before/`
- After: `/home/parker/.copilot/session-state/82a9a755-2b59-4317-ae75-db3060114a36/files/visual-qa/after/`

Desktop and mobile checks confirmed no horizontal overflow and a working Japanese/English language switch control on checked routes.

## Copyright Compliance

- No JBS Scripture text was AI-generated.
- All replacement text was read from `scripture-manifest.csv`.
- The 1987 copyright line was removed from built output.
- 『聖書 聖書協会共同訳』©︎2018日本聖書協会 was used for the Japanese credit.
- The English CSB® credit was preserved.
