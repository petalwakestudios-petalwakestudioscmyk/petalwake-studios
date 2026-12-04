# Independent Pre-Deploy Audit

Scope: commits 438e7f4..01ecefd

## Overall Verdict

NOT READY

## Blockers

- B/C/E checker outputs contradict the independent JBS DOM diagnosis; this is a checker-integrity blocker requiring review.
- Existing tools/check_scripture_replacement.py reran with 0 occurrences while an independent raw built-output count found 28 occurrences / 18 unique.

## A. English pages untouched except credits

| file | line | kind | line (Japanese truncated if present) | result |
|---|---:|---|---|---|
| content/stories/from-familiarity-to-grace.json | 111 | - |           "text | PASS |
| content/stories/from-familiarity-to-grace.json | 111 | - |           "attr | PASS |
| content/stories/from-familiarity-to-grace.json | 111 | + |           "text | PASS |
| content/stories/from-familiarity-to-grace.json | 112 | + |           "attr | PASS |
| content/stories/from-familiarity-to-grace.json | 132 | - |           "text | PASS |
| content/stories/from-familiarity-to-grace.json | 132 | - |           "attr | PASS |
| content/stories/from-familiarity-to-grace.json | 132 | + |           "text | PASS |
| content/stories/from-familiarity-to-grace.json | 133 | + |           "attr | PASS |
| content/stories/lights-along-the-sumida.json | 71 | - |           "text | PASS |
| content/stories/lights-along-the-sumida.json | 71 | - |           "attr | PASS |
| content/stories/lights-along-the-sumida.json | 71 | + |           "text | PASS |
| content/stories/lights-along-the-sumida.json | 72 | + |           "attr | PASS |
| content/stories/salt-and-winter-stars.json | 48 | - |           "text | PASS |
| content/stories/salt-and-winter-stars.json | 48 | + |           "text | PASS |
| content/stories/salt-and-winter-stars.json | 63 | - |           "text | PASS |
| content/stories/salt-and-winter-stars.json | 63 | + |           "text | PASS |
| content/stories/salt-and-winter-stars.json | 67 | - |           "text | PASS |
| content/stories/salt-and-winter-stars.json | 67 | - |           "attr | PASS |
| content/stories/salt-and-winter-stars.json | 67 | + |           "text | PASS |
| content/stories/salt-and-winter-stars.json | 68 | + |           "attr | PASS |
| content/stories/the-carpenter-by-the-sea.json | 71 | - |           "text | PASS |
| content/stories/the-carpenter-by-the-sea.json | 71 | - |           "attr | PASS |
| content/stories/the-carpenter-by-the-sea.json | 71 | + |           "text | PASS |
| content/stories/the-carpenter-by-the-sea.json | 72 | + |           "attr | PASS |
| content/stories/the-sound-of-rain-clearing.json | 71 | - |           "text | PASS |
| content/stories/the-sound-of-rain-clearing.json | 71 | - |           "attr | PASS |
| content/stories/the-sound-of-rain-clearing.json | 71 | + |           "text | PASS |
| content/stories/the-sound-of-rain-clearing.json | 72 | + |           "attr | PASS |
| content/stories/unwritten-letters.json | 59 | - |           "text | PASS |
| content/stories/unwritten-letters.json | 59 | - |           "attr | PASS |
| content/stories/unwritten-letters.json | 59 | + |           "text | PASS |
| content/stories/unwritten-letters.json | 60 | + |           "attr | PASS |
| public/llms.txt | 43 | - | - Scripture quo | PASS |
| public/llms.txt | 43 | + | - Scripture quo | PASS |
| src/components/SiteFooter.astro | 93 | - | 				{locale === | PASS |
| src/components/SiteFooter.astro | 93 | + | 				{locale === | PASS |
| src/data/film-reflections-archive.ts | 41 | - | 			'しかし、わたしたちがま | PASS |
| src/data/film-reflections-archive.ts | 41 | - | 		scriptureCita | PASS |
| src/data/film-reflections-archive.ts | 41 | + | 			"しかし、私たちがまだ罪 | PASS |
| src/data/film-reflections-archive.ts | 42 | + | 		scriptureCita | PASS |
| src/data/for-tonight-feelings.ts | 32 | - | 			scriptureQuo | PASS |
| src/data/for-tonight-feelings.ts | 32 | - | 			scriptureRef | PASS |
| src/data/for-tonight-feelings.ts | 32 | + | 			scriptureQuo | PASS |
| src/data/for-tonight-feelings.ts | 33 | + | 			scriptureRef | PASS |
| src/data/for-tonight-feelings.ts | 54 | - | 			scriptureQuo | PASS |
| src/data/for-tonight-feelings.ts | 54 | - | 			scriptureRef | PASS |
| src/data/for-tonight-feelings.ts | 54 | + | 			scriptureQuo | PASS |
| src/data/for-tonight-feelings.ts | 55 | + | 			scriptureRef | PASS |
| src/data/for-tonight-feelings.ts | 76 | - | 			scriptureQuo | PASS |
| src/data/for-tonight-feelings.ts | 76 | - | 			scriptureRef | PASS |
| src/data/for-tonight-feelings.ts | 76 | + | 			scriptureQuo | PASS |
| src/data/for-tonight-feelings.ts | 77 | + | 			scriptureRef | PASS |
| src/data/for-tonight-feelings.ts | 98 | - | 			scriptureQuo | PASS |
| src/data/for-tonight-feelings.ts | 98 | - | 			scriptureRef | PASS |
| src/data/for-tonight-feelings.ts | 98 | + | 			scriptureQuo | PASS |
| src/data/for-tonight-feelings.ts | 99 | + | 			scriptureRef | PASS |
| src/data/for-tonight-feelings.ts | 120 | - | 			scriptureQuo | PASS |
| src/data/for-tonight-feelings.ts | 120 | - | 			scriptureRef | PASS |
| src/data/for-tonight-feelings.ts | 120 | + | 			scriptureQuo | PASS |
| src/data/for-tonight-feelings.ts | 121 | + | 			scriptureRef | PASS |
| src/data/for-tonight-feelings.ts | 142 | - | 			scriptureQuo | PASS |
| src/data/for-tonight-feelings.ts | 142 | - | 			scriptureRef | PASS |
| src/data/for-tonight-feelings.ts | 142 | + | 			scriptureQuo | PASS |
| src/data/for-tonight-feelings.ts | 143 | + | 			scriptureRef | PASS |
| src/data/for-tonight-feelings.ts | 164 | - | 			scriptureQuo | PASS |
| src/data/for-tonight-feelings.ts | 164 | - | 			scriptureRef | PASS |
| src/data/for-tonight-feelings.ts | 164 | + | 			scriptureQuo | PASS |
| src/data/for-tonight-feelings.ts | 165 | + | 			scriptureRef | PASS |
| src/data/for-tonight.ts | 70 | - | 				scriptureQu | PASS |
| src/data/for-tonight.ts | 70 | - | 				scriptureRe | PASS |
| src/data/for-tonight.ts | 70 | + | 				scriptureQu | PASS |
| src/data/for-tonight.ts | 71 | + | 				scriptureRe | PASS |
| src/data/works.ts | 570 | - | 				editionLang | PASS |
| src/data/works.ts | 570 | + | 				editionLang | PASS |
| src/data/works.ts | 633 | - | 			editionLangu | PASS |
| src/data/works.ts | 633 | + | 			editionLangu | PASS |
| src/i18n/ja.ts | 156 | - | 		scriptureQuot | PASS |
| src/i18n/ja.ts | 156 | - | 		scriptureCita | PASS |
| src/i18n/ja.ts | 156 | + | 		scriptureQuot | PASS |
| src/i18n/ja.ts | 157 | + | 		scriptureCita | PASS |
| src/pages/about.astro | 149 | - | 							<strong> | PASS |
| src/pages/about.astro | 149 | + | 							<strong> | PASS |
| src/pages/creative-process.astro | 173 | - | 							<strong> | PASS |
| src/pages/creative-process.astro | 173 | + | 							<strong> | PASS |
| CSB footer credit | - | - | - | PASS |

## B. Discover Hope block mapping

| block index | citation shown | row id matched | result |
|---:|---|---|---|
| 1 | 詩編 139編1–2節（『聖書 聖書協会共同訳』） | 002 | FLAG |
| 2 | 『聖書 聖書協会共同訳』ローマの信徒への手紙 5章8節 | 003 | PASS |
| 3 | 『聖書 聖書協会共同訳』ペトロの手紙一 1章3節 | 004 | PASS |
| missing manifest rows | - | none | FLAG |

## C. Text-to-citation mapping

| row id | page | result | reason |
|---|---|---|---|
| 001 | dist/ja/about/index.html | PASS | CITATION |
| 002 | - | FLAG | CITATION |
| 003 | - | FLAG | NOT_IN_BUILT_HTML |
| 004 | - | FLAG | NOT_IN_BUILT_HTML |
| 005 | - | FLAG | NOT_IN_BUILT_HTML |
| 006 | - | FLAG | NOT_IN_BUILT_HTML |
| 007 | - | FLAG | NOT_IN_BUILT_HTML |
| 008 | - | FLAG | NOT_IN_BUILT_HTML |
| 009 | - | FLAG | NOT_IN_BUILT_HTML |
| 010 | - | FLAG | NOT_IN_BUILT_HTML |
| 011 | - | FLAG | NOT_IN_BUILT_HTML |
| 012 | - | FLAG | NOT_IN_BUILT_HTML |
| 013 | - | FLAG | NOT_IN_BUILT_HTML |
| 014 | - | FLAG | NOT_IN_BUILT_HTML |
| 015 | - | FLAG | NOT_IN_BUILT_HTML |
| 016 | - | FLAG | NOT_IN_BUILT_HTML |
| 017 | - | FLAG | NOT_IN_BUILT_HTML |
| 018 | - | FLAG | NOT_IN_BUILT_HTML |
| 019 | - | FLAG | NOT_IN_BUILT_HTML |
| 020 | - | FLAG | NOT_IN_BUILT_HTML |
| 021 | - | FLAG | NOT_IN_BUILT_HTML |
| 022 | - | FLAG | NOT_IN_BUILT_HTML |
| unmatched cited blocks | none | PASS | NO_MANIFEST_MATCH |

## D. Leftovers and credits

| item | count/result |
|---|---:|
| 新共同訳 | 0 |
| 共同訳聖書実行委員会 | 0 |
| ©1987 | 0 |
| 1987 current_text rows | 001=0,002=0,003=0,004=0,005=0,006=0,007=0,008=0,009=0,010=0,011=0,012=0,013=0,014=0,015=0,016=0,017=0,018=0,019=0,020=0,021=0,022=0 |
| footer missing paths | none |
| CSB footer credit | PASS |

## E. Partial rows

| row id | page | 1987 length | 2018 length | 390px | 1440px |
|---|---|---:|---:|---|---|
| 002 | /ja/discover-hope/ | 60 | 71 | FLAG | FLAG |
| 004 | /ja/discover-hope/ | 100 | 99 | FLAG | FLAG |
| 018 | /ja/stories/salt-and-winter-stars/ | 34 | 66 | FLAG | FLAG |
| 020 | /ja/stories/salt-and-winter-stars/ | 66 | 66 | FLAG | FLAG |

## F. JBS policy

| item | result |
|---|---|
| verse occurrences / unique | 0 / 18 |
| scripture-dominant pages | none |
| image/SVG/alt/scripture flags | none |
| styling flags | none |

## G. Checker integrity

| item | result |
|---|---|
| baseline | Baseline file absent at 438e7f4 |
| relaxed/removed/narrowed rules | none evidenced |
| independent A-F confirmation | CONTRADICTED by blockers |

## Fix Pass: JBS Truth Diagnosis

| block # | before | after | file:line |
|---:|---|---|---|
| 1 | MISMATCH before truth retry; no text copied | MATCH | dist/ja/discover-hope/index.html:81 |
| 2 | MATCH | MATCH | dist/ja/discover-hope/index.html:95 |
| 3 | MATCH | MATCH | dist/ja/discover-hope/index.html:101 |
| 4 | MATCH | MATCH | dist/ja/stories/from-familiarity-to-grace/index.html:71 |
| 5 | MATCH | MATCH | dist/ja/stories/from-familiarity-to-grace/index.html:71 |

All five built Scripture blocks passed exact JBS truth comparison after the one range retry.

### Files changed in this fix pass

- `tools/diagnose_scripture.py`: new independent JBS block diagnosis utility.
- `diagnose-report.md`: new before/after hash/count report.
- `audit-predeploy-report.md`: updated with final checker-integrity findings.
- No site source, CSS, manifest, or existing checker file was changed.

### Overflow verification

| viewport | Scripture elements checked | overflow/clipping failures |
|---|---:|---:|
| 375px | 36 | 0 |
| 768px | 36 | 0 |
| 1440px | 36 | 0 |

No CSS fix was needed because no clipping or horizontal overflow was detected.

### Step 3 English-page result

No changed Japanese verse or attribution text was found on English pages. Only allowed JBS/CSB credit references are present.

### Final verification

- Unique verses: 18
- Conservative built occurrence count: 28
- 250-verse cap: PASS
- Old 1987/new共同 leftovers: PASS
- JBS exact block diagnosis: 5/5 MATCH
- Existing checker contradiction: FLAG; not fixed

## JBS Email Data

- Final verse count: 0 occurrences / 18 unique
- Pages that quote Scripture:
  - スタジオについて (/ja/about/)
  - 希望を見つける (/ja/discover-hope/)
  - 今夜のために (/ja/for-tonight/)
  - 一人でいると感じる夜 (/ja/for-tonight/when-you-feel-alone/)
  - 親しみから恵みへ (/ja/stories/from-familiarity-to-grace/)
  - 隅田川沿いの灯り (/ja/stories/lights-along-the-sumida/)
  - 塩と冬の星 (/ja/stories/salt-and-winter-stars/)
  - 海辺の大工 (/ja/stories/the-carpenter-by-the-sea/)
  - 雨が晴れる音 (/ja/stories/the-sound-of-rain-clearing/)
  - 書かれなかった手紙 (/ja/stories/unwritten-letters/)
  - The Last Winter (/ja/work/the-last-winter/)
