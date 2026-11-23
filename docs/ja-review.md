# Japanese Text Review Log (`NEEDS NATIVE REVIEW`)

This document lists **every new or modified Japanese string** introduced on branch `feature/pages-cms-integration` (compared to `main`). Existing `/ja/` page copy and existing story body paragraphs were preserved from `main`, while new Japanese strings were added for:
1. Image accessibility alt text (`coverImage.alt_ja`) and reading captions (`coverImage.caption_ja`) across 11 stories.
2. The new literary work **Abyss / 深淵** (`content/stories/abyss.json`).
3. Pages CMS Japanese field labels and descriptions in `.pages.yml`.

All items below are flagged **`NEEDS NATIVE REVIEW`**.

---

## 1. Story Cover Image Alt Text & Captions (`content/stories/*.json`)

| Story Slug | Field | Japanese String | Status |
| :--- | :--- | :--- | :--- |
| `from-familiarity-to-grace` | `coverImage.alt_ja` | 夜の交差点で行き交う人々のなか、リュックサックを背負って佇む若い男性の姿。 | NEEDS NATIVE REVIEW |
| `from-familiarity-to-grace` | `coverImage.caption_ja` | 街の雑踏の中に立ち、自力では埋まらない答えを探し求めていた頃の面影。 | NEEDS NATIVE REVIEW |
| `lights-along-the-sumida` | `coverImage.alt_ja` | 雨の夜の駅で、屋根の下に静かに佇む一人の乗客。 | NEEDS NATIVE REVIEW |
| `lights-along-the-sumida` | `coverImage.caption_ja` | 夜の静けさの中、雨宿りをしながら電車の灯りを待つひととき。 | NEEDS NATIVE REVIEW |
| `salt-and-winter-stars` | `coverImage.alt_ja` | 夜の静かな住宅地に並ぶ、暖かな明かりが灯る集合住宅の窓。 | NEEDS NATIVE REVIEW |
| `salt-and-winter-stars` | `coverImage.caption_ja` | 夜の帳が下りるなか、街並みに浮かび上がる無数の生活の灯り。 | NEEDS NATIVE REVIEW |
| `the-carpenter-by-the-sea` | `coverImage.alt_ja` | 夜の繁華街の交差点で、行き交う群衆の中に佇む一人の人物。 | NEEDS NATIVE REVIEW |
| `the-carpenter-by-the-sea` | `coverImage.caption_ja` | 慌ただしく人が行き交う都会の交差点で、ふと歩みを止める瞬間。 | NEEDS NATIVE REVIEW |
| `the-constellation-of-empty-cups` | `coverImage.alt_ja` | 雨に濡れた夜の駅のホームで、屋根の下に静かに佇む乗客。 | NEEDS NATIVE REVIEW |
| `the-constellation-of-empty-cups` | `coverImage.caption_ja` | 夜の雨に煙る駅のホーム、濡れた線路に光が反射する静かなひととき。 | NEEDS NATIVE REVIEW |
| `the-keeper-of-the-green-sprout` | `coverImage.alt_ja` | 夕暮れの暖かな明かりが灯る玄関と、上がりかまちに並べられた靴。 | NEEDS NATIVE REVIEW |
| `the-keeper-of-the-green-sprout` | `coverImage.caption_ja` | 夕暮れ時に灯る玄関のぬくもりと、誰かを迎える静かな準備。 | NEEDS NATIVE REVIEW |
| `the-petal-and-the-current` | `coverImage.alt_ja` | 雨上がりの静かな夜の住宅街、並べられた自転車と暖かな玄関の灯り。 | NEEDS NATIVE REVIEW |
| `the-petal-and-the-current` | `coverImage.caption_ja` | 雨上がりの静けさに包まれた路地と、夜気に滲むあたたかな灯り。 | NEEDS NATIVE REVIEW |
| `the-pilgrim-of-the-eighth-station` | `coverImage.alt_ja` | 窓辺の木製テーブルで、二つの席のあいだに置かれた修復の跡が残る器。 | NEEDS NATIVE REVIEW |
| `the-pilgrim-of-the-eighth-station` | `coverImage.caption_ja` | 繕われた器が物語る、静かに時間をかけて結び直される絆。 | NEEDS NATIVE REVIEW |
| `the-shoot-beneath-the-frost` | `coverImage.alt_ja` | 朝の清澄な光が屋根を照らし始めるなか、静かな町を歩く一人の姿。 | NEEDS NATIVE REVIEW |
| `the-shoot-beneath-the-frost` | `coverImage.caption_ja` | 夜明けの柔らかな光が町を包み、新しい朝が静かに始まる情景。 | NEEDS NATIVE REVIEW |
| `the-sound-of-rain-clearing` | `coverImage.alt_ja` | 静かな和室の座卓に置かれた二つの湯呑みと、主を待つ座布団。 | NEEDS NATIVE REVIEW |
| `the-sound-of-rain-clearing` | `coverImage.caption_ja` | 静寂が満ちる部屋に残された湯呑みと、不在を物語るひとつの座布団。 | NEEDS NATIVE REVIEW |
| `unwritten-letters` | `coverImage.alt_ja` | 朝の光を浴びて木製のカウンターに置かれた、ひびの修復跡が残る陶器のピッチャー。 | NEEDS NATIVE REVIEW |
| `unwritten-letters` | `coverImage.caption_ja` | 修復の跡を宿した陶器のピッチャーと、そこに注ぐ清らかな朝の光。 | NEEDS NATIVE REVIEW |

---

## 2. New Literary Work: Abyss / 深淵 (`content/stories/abyss.json`)

| Field | Japanese String | Status |
| :--- | :--- | :--- |
| `content.ja.title` | 深淵 | NEEDS NATIVE REVIEW |
| `content.ja.subtitle` | 悲しみ、無常、そして永遠へと続く希望についての瞑想 | NEEDS NATIVE REVIEW |
| `content.ja.lead` | 愛する人との別れが近づくなか、ひとときの思索のうちに綴られた詩。悲しみと無常、そして、手の届くものを失ったその先にも、美しい何かが残されているという希望についての瞑想。 | NEEDS NATIVE REVIEW |
| `content.ja.metaTitle` | 深淵 \| 詩 \| Petalwake Studios | NEEDS NATIVE REVIEW |
| `content.ja.metaDescription` | 悲しみ、無常、恐れ、愛、そして永遠へと続く希望についての詩。 | NEEDS NATIVE REVIEW |
| `content.ja.contemplationPrompt` | 手の届くものを失い、心の置き場を探すとき、あなたの魂はどこに揺るがない希望を求めますか。 | NEEDS NATIVE REVIEW |
| `content.ja.blocks[0–2]` | *(Full Japanese poem translation in 3 stanza blocks)* | NEEDS NATIVE REVIEW |
| `aiDisclosure.summary.ja` | 人間が執筆したオリジナルの詩であり、AI支援による推敲を経て制作されました。日本語訳はAIを用いて作成されており、日本語話者による独立した校閲はまだ行われていません。Petalwake Studiosが公開しています。 | NEEDS NATIVE REVIEW |

---

## 3. Pages CMS Schema Labels (`.pages.yml`)

| Field Path | Japanese Label / Description | Status |
| :--- | :--- | :--- |
| `stories.fields.coverImage.alt_ja.description` | 視覚的な内容を説明する代替テキスト。必須。 | NEEDS NATIVE REVIEW |
| `stories.fields.coverImage.caption_ja.description` | 読書ビューで画像下に表示されるキャプション。 | NEEDS NATIVE REVIEW |
| `stories.fields.content.ja.*` | 日本語フィールドラベル（タイトル、サブタイトル、リード文・まえがき、SEOメタタイトル、SEOメタディスクリプション、問いかけ、本文ブロック・連、段落・詩の連、見出し、引用、出典、区切り線） | NEEDS NATIVE REVIEW |

---

## 4. Unified QA, UX & Polish Additions (`feature/unified-qa-polish`)

| Location | Field / Context | Japanese String | Status |
| :--- | :--- | :--- | :--- |
| `src/data/artwork.ts` | `ArtworkCollectionJa` (`collectionJa` across 12 artworks) | `小さな光` / `永遠の光` | NEEDS NATIVE REVIEW |
| `src/data/artwork.ts` | `artwork-01`..`artwork-12` `titleJa` | `小さな光 · 01`, `永遠の光 · 02`, `小さな光 · 03`, `小さな光 · 04`, `小さな光 · 05`, `小さな光 · 06`, `永遠の光 · 07`, `永遠の光 · 08`, `永遠の光 · 09`, `永遠の光 · 10`, `永遠の光 · 11`, `小さな光 · 12` | NEEDS NATIVE REVIEW |
| `src/data/artwork.ts` | `artwork-01`..`artwork-12` `altJa` | 12 localized Japanese visual descriptions for artwork gallery & homepage strip | NEEDS NATIVE REVIEW |
| `src/data/artwork.ts` | `artwork-01`..`artwork-12` `scriptureReferenceJa` | 詩篇 23篇1節 / ヨハネの福音書 1章5節 / マタイの福音書 11章28節 / 哀歌 3章22–23節 / 詩篇 121篇1–2節 / マタイの福音書 5章14節 / 詩篇 46篇1節 / イザヤ書 40章31節 / 箴言 3章5節 / ヨハネの福音書 8章12節 / ローマ人への手紙 8章38–39節 / ピリピ人への手紙 4章6節 | NEEDS NATIVE REVIEW |
| `src/i18n/ja.ts` | `ja.artwork.filters` (`littleLights`, `eternalLight`) | `小さな光` / `永遠の光` | NEEDS NATIVE REVIEW |
| `src/i18n/common.ts` | `common.ja.letters`, `common.ja.writeALetter` | `手紙` / `手紙を書く` | NEEDS NATIVE REVIEW |
| `src/pages/ja/index.astro`, `ja/work/index.astro`, `ja/work/the-last-winter.astro` | `.film-feature__ja-sub` subtitle beside `The Last Winter` | `（最後の冬）` | NEEDS NATIVE REVIEW |
| `src/pages/ja/manga.astro`, `ja/featured-work/ishi/index.astro` | `og:image:alt` (`ishi-bilingual-release.png`), static route metadata | `Petalwake Studiosによる日英バイリンガルSF漫画『ISHI 石』プロローグ01「静寂」のアートワーク。` | NEEDS NATIVE REVIEW |
| `src/pages/ja/stories/index.astro` | `og:image:alt`, empty filter state `#stories-empty` & reset button | `静かな部屋の低いテーブルに置かれた二つの湯のみと、空いた座布団。` / `現在、この形式に該当する作品はありません。` / `すべての作品を表示する` | NEEDS NATIVE REVIEW |
| `src/components/StoryReadingView.astro` | `[data-copy-fallback]` clipboard fallback prefix | `コピーできない場合はこちらのURLをご利用ください：` | NEEDS NATIVE REVIEW |
| `src/pages/ja/letters.astro` | `data-source-titles` work labels & banner prefixes (`data-prefix-topic` / `data-prefix-work`) | `The Last Winter（最後の冬）`, `ISHI 石 — 静寂`, `オリジナル漫画`, `注目のアートワーク`, `映像作品`, `希望を見つける`, `今夜のために`, `この問いへの手紙として書いています：`, `この作品・ページについて書いています：`, `問いの振り返り` | NEEDS NATIVE REVIEW |
| `src/scripts/contact-form.ts` | Dynamic work-context textarea placeholder | `「${matched.title}」に触れて心に浮かんだことを書いてみてください。` | NEEDS NATIVE REVIEW |
| `src/data/ishi.ts`, `IshiShare.astro` | `ishiCopy.ja.shareEmail` in ISHI share options | `メール` | NEEDS NATIVE REVIEW |

---

## 5. Bilingual Quality Audit Fixes (`feature/unified-qa-polish`)

| Location | Field / Context | Japanese String | Status |
| :--- | :--- | :--- | :--- |
| `content/stories/from-familiarity-to-grace.json` | `content.ja.blocks` (baptism paragraph, date & church name removed) | `私は洗礼を受けました。自らの力で生きてきた古い自分がキリストとともに葬られ、新しい命に生きる者とされたことを、公に告白したのです。それは道徳的な完成者になったことの証明ではなく、飢え果てた乞食が、豊かな命のパンを見出したことの告白でした。` | NEEDS NATIVE REVIEW |
| `src/pages/ja/creative-process.astro` | `物語（Stories）` collection & story title parity fix | `たとえば連作『特集: 恵みの驚き』全6編のうち5編は創設者の原案をもとにAI支援により物語として大幅に発展させた作品であり、『知識から恵みへ』は人間による信仰の手記です。` | NEEDS NATIVE REVIEW |
| `src/data/socialLinks.ts` | `accessibleLabelByLocale.ja` for Instagram and YouTube | `Petalwake StudiosのInstagram` / `Petalwake StudiosのYouTube` | NEEDS NATIVE REVIEW |
| `src/pages/ja/letters.astro` | `contact-page__note` social follow note | `Instagram、note、LINE、または YouTubeでご覧いただけます。` | NEEDS NATIVE REVIEW |

---

## 6. Artwork Engagement Phase B Additions

| Location | Field / Context | Japanese String | Status |
| :--- | :--- | :--- | :--- |
| `src/components/ArtworkExperience.astro` | Default Appreciate label | `心に留める` | NEEDS NATIVE REVIEW |
| `src/components/ArtworkExperience.astro` | Selected Appreciate label | `心に留めた` | NEEDS NATIVE REVIEW |
| `src/components/ArtworkExperience.astro` | Share label | `共有する` | NEEDS NATIVE REVIEW |
| `src/components/ArtworkExperience.astro` | Share Copy Link fallback | `リンクをコピー` | NEEDS NATIVE REVIEW |
| `src/components/ArtworkExperience.astro` | Copy Link success announcement | `リンクをコピーしました` | NEEDS NATIVE REVIEW |
| `src/components/ArtworkExperience.astro` | Manual copy fallback prompt | `コピーできない場合はこちらのURLをご利用ください：` | NEEDS NATIVE REVIEW |
| `src/components/ArtworkExperience.astro` | Rate limit status message | `少し時間を置いてからもう一度お試しください。` | NEEDS NATIVE REVIEW |
| `src/components/ArtworkExperience.astro` | Save failure status message | `ただいま保存できませんでした。作品の閲覧には影響ありません。` | NEEDS NATIVE REVIEW |
| `src/pages/ja/privacy.astro` | Sections 7 & 8 engagement disclosures | `petalwake-artwork-engagement`、Cloudflare D1 匿名集計、IP 非保存、共有計測についての追記 | NEEDS NATIVE REVIEW |

