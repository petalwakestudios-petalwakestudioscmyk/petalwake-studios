import type { Locale } from '../i18n/routing';

export interface EnglishScriptureEntry {
	id: string;
	reference: string;
	citation: string;
	edition: 'WEBP';
	text: string;
	usedIn: readonly string[];
}

export interface JapaneseScriptureAuditEntry {
	id: string;
	reference: string;
	location: string;
	kind: 'quotation' | 'paraphrase' | 'reference-only';
	currentSourceAttribution: string;
	needsLicensingReview: boolean;
	notes: string;
}

export const SCRIPTURE_EDITION_NOTE =
	'All direct English Scripture quotations use the World English Bible Protestant 66-book LORD edition (WEBP), a public-domain modern English translation.';

export const SCRIPTURE_FOOTER_NOTE: Record<Locale, string> = {
	en: 'Scripture quotations marked WEB are from the World English Bible, a public-domain translation.',
	ja: '英語版の聖書引用（WEB）にはパブリックドメインのWorld English Bibleを使用しています。',
};

export const ENGLISH_SCRIPTURE = {
	psalm4_8: {
		id: 'psalm-4-8',
		reference: 'Psalm 4:8',
		citation: 'Psalm 4:8 (WEB)',
		edition: 'WEBP',
		text: 'In peace I will both lay myself down and sleep, for you alone, LORD, make me live in safety.',
		usedIn: ['src/data/for-tonight-feelings.ts'],
	},
	psalm10_17: {
		id: 'psalm-10-17',
		reference: 'Psalm 10:17',
		citation: 'Psalm 10:17 (WEB)',
		edition: 'WEBP',
		text: 'LORD, you have heard the desire of the humble. You will prepare their heart. You will cause your ear to hear,',
		usedIn: ['src/data/for-tonight-feelings.ts'],
	},
	psalm19_1: {
		id: 'psalm-19-1',
		reference: 'Psalm 19:1',
		citation: 'Psalm 19:1 (WEB)',
		edition: 'WEBP',
		text: 'The heavens declare the glory of God. The expanse shows his handiwork.',
		usedIn: ['src/pages/about.astro'],
	},
	psalm34_18: {
		id: 'psalm-34-18',
		reference: 'Psalm 34:18',
		citation: 'Psalm 34:18 (WEB)',
		edition: 'WEBP',
		text: 'The LORD is near to those who have a broken heart, and saves those who have a crushed spirit.',
		usedIn: ['src/data/for-tonight.ts', 'src/data/for-tonight-feelings.ts'],
	},
	psalm62_1: {
		id: 'psalm-62-1',
		reference: 'Psalm 62:1',
		citation: 'Psalm 62:1 (WEB)',
		edition: 'WEBP',
		text: 'My soul rests in God alone. My salvation is from him.',
		usedIn: ['src/data/for-tonight-feelings.ts'],
	},
	psalm103_8: {
		id: 'psalm-103-8',
		reference: 'Psalm 103:8',
		citation: 'Psalm 103:8 (WEB)',
		edition: 'WEBP',
		text: 'The LORD is merciful and gracious, slow to anger, and abundant in loving kindness.',
		usedIn: ['src/data/for-tonight-feelings.ts'],
	},
	psalm126_5: {
		id: 'psalm-126-5',
		reference: 'Psalm 126:5',
		citation: 'Psalm 126:5 (WEB)',
		edition: 'WEBP',
		text: 'Those who sow in tears will reap in joy.',
		usedIn: ['content/stories/the-sound-of-rain-clearing.json'],
	},
	psalm139_1_2: {
		id: 'psalm-139-1-2',
		reference: 'Psalm 139:1–2',
		citation: 'Psalm 139:1–2 (WEB)',
		edition: 'WEBP',
		text: 'LORD, you have searched me, and you know me. You know my sitting down and my rising up. You perceive my thoughts from afar.',
		usedIn: ['src/pages/discover-hope.astro'],
	},
	psalm147_3: {
		id: 'psalm-147-3',
		reference: 'Psalm 147:3',
		citation: 'Psalm 147:3 (WEB)',
		edition: 'WEBP',
		text: 'He heals the broken in heart, and binds up their wounds.',
		usedIn: ['content/stories/unwritten-letters.json'],
	},
	isaiah42_3: {
		id: 'isaiah-42-3',
		reference: 'Isaiah 42:3',
		citation: 'Isaiah 42:3 (WEB)',
		edition: 'WEBP',
		text: 'He won’t break a bruised reed. He won’t quench a dimly burning wick. He will faithfully bring justice.',
		usedIn: ['content/stories/the-carpenter-by-the-sea.json'],
	},
	matthew10_29_31: {
		id: 'matthew-10-29-31',
		reference: 'Matthew 10:29–31',
		citation: 'Matthew 10:29–31 (WEB)',
		edition: 'WEBP',
		text: 'Aren’t two sparrows sold for an assarion coin? Not one of them falls on the ground apart from your Father’s will, but the very hairs of your head are all numbered. Therefore don’t be afraid. You are of more value than many sparrows.',
		usedIn: ['content/stories/the-petal-and-the-current.json'],
	},
	matthew11_28: {
		id: 'matthew-11-28',
		reference: 'Matthew 11:28',
		citation: 'Matthew 11:28 (WEB)',
		edition: 'WEBP',
		text: 'Come to me, all you who labor and are heavily burdened, and I will give you rest.',
		usedIn: ['src/data/for-tonight-feelings.ts', 'content/stories/lights-along-the-sumida.json'],
	},
	matthew11_28_29: {
		id: 'matthew-11-28-29',
		reference: 'Matthew 11:28–29',
		citation: 'Matthew 11:28–29 (WEB)',
		edition: 'WEBP',
		text: 'Come to me, all you who labor and are heavily burdened, and I will give you rest. Take my yoke upon you and learn from me, for I am gentle and humble in heart; and you will find rest for your souls.',
		usedIn: ['content/stories/the-pilgrim-of-the-eighth-station.json'],
	},
	mark8_36: {
		id: 'mark-8-36',
		reference: 'Mark 8:36',
		citation: 'Mark 8:36 (WEB)',
		edition: 'WEBP',
		text: 'For what does it profit a man to gain the whole world and forfeit his life?',
		usedIn: ['content/stories/from-familiarity-to-grace.json'],
	},
	mark9_24: {
		id: 'mark-9-24',
		reference: 'Mark 9:24',
		citation: 'Mark 9:24 (WEB)',
		edition: 'WEBP',
		text: 'Immediately the father of the child cried out with tears, “I believe. Help my unbelief!”',
		usedIn: ['src/data/for-tonight-feelings.ts'],
	},
	luke12_7: {
		id: 'luke-12-7',
		reference: 'Luke 12:7',
		citation: 'Luke 12:7 (WEB)',
		edition: 'WEBP',
		text: 'But the very hairs of your head are all numbered. Therefore don’t be afraid. You are of more value than many sparrows.',
		usedIn: ['content/stories/salt-and-winter-stars.json'],
	},
	luke18_13_14: {
		id: 'luke-18-13-14',
		reference: 'Luke 18:13–14',
		citation: 'Luke 18:13–14 (WEB)',
		edition: 'WEBP',
		text: 'But the tax collector, standing far away, wouldn’t even lift up his eyes to heaven, but beat his chest, saying, ‘God, be merciful to me, a sinner!’ I tell you, this man went down to his house justified rather than the other; for everyone who exalts himself will be humbled, but he who humbles himself will be exalted.',
		usedIn: ['content/stories/the-constellation-of-empty-cups.json'],
	},
	john12_24: {
		id: 'john-12-24',
		reference: 'John 12:24',
		citation: 'John 12:24 (WEB)',
		edition: 'WEBP',
		text: 'Most certainly I tell you, unless a grain of wheat falls into the earth and dies, it remains by itself alone. But if it dies, it bears much fruit.',
		usedIn: ['content/stories/the-shoot-beneath-the-frost.json'],
	},
	john15_13: {
		id: 'john-15-13',
		reference: 'John 15:13',
		citation: 'John 15:13 (WEB)',
		edition: 'WEBP',
		text: 'Greater love has no one than this, that someone lay down his life for his friends.',
		usedIn: ['content/stories/the-keeper-of-the-green-sprout.json'],
	},
	romans5_8: {
		id: 'romans-5-8',
		reference: 'Romans 5:8',
		citation: 'Romans 5:8 (WEB)',
		edition: 'WEBP',
		text: 'But God commends his own love toward us, in that while we were yet sinners, Christ died for us.',
		usedIn: ['src/pages/work/the-last-winter.astro', 'src/pages/discover-hope.astro'],
	},
	ephesians2_8_9: {
		id: 'ephesians-2-8-9',
		reference: 'Ephesians 2:8–9',
		citation: 'Ephesians 2:8–9 (WEB)',
		edition: 'WEBP',
		text: 'for by grace you have been saved through faith, and that not of yourselves; it is the gift of God, not of works, that no one would boast.',
		usedIn: ['content/stories/from-familiarity-to-grace.json'],
	},
	firstPeter1_3: {
		id: '1-peter-1-3',
		reference: '1 Peter 1:3',
		citation: '1 Peter 1:3 (WEB)',
		edition: 'WEBP',
		text: 'Blessed be the God and Father of our Lord Jesus Christ, who according to his great mercy caused us to be born again to a living hope through the resurrection of Jesus Christ from the dead.',
		usedIn: ['src/pages/discover-hope.astro'],
	},
} as const satisfies Record<string, EnglishScriptureEntry>;

/**
 * Separate audit record for Japanese Scripture passages.
 * English WEBP verses are never auto-translated into Japanese and attributed to a Japanese Bible edition.
 * Any Japanese Bible quotations without a verified licensed/public-domain source in-repo are flagged here
 * for human theological & licensing review (e.g. 新改訳2017 permission vs. 口語訳1954/1955 public domain).
 */
export const JA_SCRIPTURE_AUDIT: readonly JapaneseScriptureAuditEntry[] = [
	{
		id: 'ja-about-psalm-19-1',
		reference: '詩篇 19篇1節',
		location: 'src/i18n/ja.ts (about.scriptureQuote)',
		kind: 'quotation',
		currentSourceAttribution: '詩篇19篇1節（Petalwake Studiosによる訳）',
		needsLicensingReview: true,
		notes: 'Studio-authored Japanese rendering; confirm whether to retain studio rendering or adopt a verified licensed/public-domain Japanese Bible translation.',
	},
	{
		id: 'ja-for-tonight-psalm-34-18',
		reference: '詩篇 34篇18節',
		location: 'src/data/for-tonight.ts (when-you-feel-alone.content.ja)',
		kind: 'quotation',
		currentSourceAttribution: '詩篇 34篇18節（Petalwake Studiosによる訳）',
		needsLicensingReview: true,
		notes: 'Studio-authored Japanese rendering; requires human native theological and licensing review.',
	},
	{
		id: 'ja-for-tonight-feelings-seven-passages',
		reference: '詩篇 4:8, 10:17, 34:18, 62:1, 103:8; マタイ 11:28; マルコ 9:24',
		location: 'src/data/for-tonight-feelings.ts',
		kind: 'quotation',
		currentSourceAttribution: '聖書の言葉より / イエスの言葉',
		needsLicensingReview: true,
		notes: 'All 7 Japanese quotations require human verification of exact wording and Japanese translation licensing.',
	},
	{
		id: 'ja-last-winter-romans-5-8',
		reference: 'ローマ人への手紙 5章8節',
		location: 'src/i18n/ja.ts (film.scriptureQuote)',
		kind: 'quotation',
		currentSourceAttribution: 'ローマ人への手紙5章8節（聖書の言葉より）',
		needsLicensingReview: true,
		notes: 'Japanese quotation requires human verification of exact translation source and licensing.',
	},
	{
		id: 'ja-discover-hope-three-quotes',
		reference: '詩篇 139:1–2; ローマ人への手紙 5:8; ペテロの手紙第一 1:3',
		location: 'src/pages/ja/discover-hope.astro & src/pages/discover-hope.astro',
		kind: 'quotation',
		currentSourceAttribution: 'Unattributed Japanese text alongside bilingual block',
		needsLicensingReview: true,
		notes: 'Japanese verses also appear on English /discover-hope/; verify exact Japanese translation source/licensing.',
	},
	{
		id: 'ja-stories-pullquotes',
		reference: 'イザヤ 42:3; 詩篇 126:5, 147:3; マタイ 10:29–31, 11:28–29; マルコ 8:36; ルカ 12:7, 18:13–14; ヨハネ 12:24, 15:13; エペソ 2:8–9',
		location: 'content/stories/*.json (ja blocks)',
		kind: 'quotation',
		currentSourceAttribution: 'Book chapter/verse citation only',
		needsLicensingReview: true,
		notes: 'Direct Japanese Scripture pullquotes inside 10 bilingual story JSON files lack an explicit Japanese edition attribution; verify source and licensing.',
	},
	{
		id: 'ja-letters-topics-paraphrases',
		reference: 'Twelve Letters Topics (Scripture frame sections)',
		location: 'src/data/letters-topics/content/*.ts',
		kind: 'paraphrase',
		currentSourceAttribution: 'Contextual paraphrase / narrative summary',
		needsLicensingReview: false,
		notes: 'Presented explicitly as editorial contextual paraphrases rather than verbatim Bible quotes.',
	},
];
