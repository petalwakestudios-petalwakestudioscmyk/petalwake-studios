import type { Locale } from '../i18n/routing.ts';
import { STORIES_LIST, STORY_COLLECTIONS, STORY_FORMAT_INFOS, getStoryPublishingInfo } from './stories/index.ts';
import { FILMS } from './films.ts';
import { MANGA_PROJECTS } from './manga.ts';
import { ARTWORK } from './artwork.ts';
import { FOR_TONIGHT_ENTRIES } from './for-tonight.ts';
import { LETTERS_TOPIC_CONTENT, LETTERS_TOPIC_META } from './letters-topics/index.ts';
import { DISCOVER_HOPE_QUESTIONS } from './discover-hope-questions.ts';
import { WORK_DISCLOSURES } from './disclosures.ts';
import { ja } from '../i18n/ja.ts';
import {
	estimateProseReadingMinutes,
	estimateStoryReadingMinutes,
	extractForTonightReadableText,
	extractLettersTopicReadableText,
	extractStoryReadableText,
} from '../lib/reading-time.ts';

export type EditorialTier = 'creative' | 'reflection' | 'explicit-faith';

export type WorkFormat =
	| 'short-story'
	| 'novella'
	| 'childrens-fantasy'
	| 'poetry'
	| 'essay'
	| 'narrative'
	| 'reflection'
	| 'film'
	| 'manga'
	| 'artwork'
	| 'for-tonight'
	| 'letters-topic'
	| 'discover-hope';

export type SearchFilterCategory =
	| 'all'
	| 'film'
	| 'manga'
	| 'stories'
	| 'poetry'
	| 'reflections'
	| 'artwork';

export interface WorkCreativeNotes {
	formLabel: string;
	editionLanguage: string;
	humanRole: string;
	aiRole: string;
	influences?: string;
	productionNotes: string;
}

export interface WorkRecord {
	id: string;
	locale: Locale;
	translationKey: string;
	alternateLocaleId: string;
	alternateLocalePath: string;
	title: string;
	subtitle?: string;
	slug: string;
	path: string;
	contentType: string;
	editorialTier: EditorialTier;
	format: WorkFormat;
	filterCategory: Exclude<SearchFilterCategory, 'all'>;
	synopsis: string;
	themes: readonly string[];
	series?: string;
	collection?: string;
	sequence?: number;
	/** Genuine site/manuscript publication date (ISO YYYY-MM-DD) when supported; omitted if unverified. */
	publishedAt?: string;
	/** Genuine substantive revision date (ISO YYYY-MM-DD) when modified after initial release. */
	revisedAt?: string;
	status: 'published';
	readingMinutes?: number;
	runtime?: string;
	heroImage?: string;
	thumbnailImage?: string;
	socialImage: string;
	imageAlt: string;
	imageWidth: number;
	imageHeight: number;
	relatedWorkIds: readonly string[];
	previousWorkId?: string;
	nextWorkId?: string;
	creativeNotes: WorkCreativeNotes;
	featured: boolean;
	discoverable: boolean;
	searchable: boolean;
	searchBody: string;
}

const makeWorkId = (translationKey: string, locale: Locale): string => `${translationKey}--${locale}`;

/**
 * Genuine revision dates grounded in repository commit history.
 * Never fabricates or conflates initial publication dates with updates.
 */
const VERIFIED_REVISED_AT: Partial<Record<string, string>> = {
	'the-pilgrim-of-the-eighth-station': '2026-11-25',
	'the-keeper-of-the-green-sprout': '2026-11-25',
	'the-constellation-of-empty-cups': '2026-11-25',
	'the-shoot-beneath-the-frost': '2026-11-25',
	'the-petal-and-the-current': '2026-11-25',
	'from-familiarity-to-grace': '2026-11-25',
	'the-last-winter': '2026-11-25',
	'ishi-prologue-01': '2026-11-25',
	'artwork-gallery': '2026-11-25',
	'discover-hope': '2026-11-25',
	'for-tonight-when-you-feel-alone': '2026-11-23',
	'letters-love': '2026-11-25',
	'letters-hope': '2026-11-25',
	'letters-loss': '2026-11-25',
	'letters-forgiveness': '2026-11-25',
	'letters-memory': '2026-11-25',
	'letters-regret': '2026-11-25',
	'letters-belonging': '2026-11-25',
	'letters-wounds': '2026-11-25',
};

const STORY_CURATED_RELATIONS: Record<string, readonly string[]> = {
	'the-pilgrim-of-the-eighth-station': [
		'the-keeper-of-the-green-sprout',
		'the-constellation-of-empty-cups',
		'the-last-winter',
	],
	'the-keeper-of-the-green-sprout': [
		'the-shoot-beneath-the-frost',
		'the-pilgrim-of-the-eighth-station',
		'artwork-gallery',
	],
	'the-constellation-of-empty-cups': [
		'the-pilgrim-of-the-eighth-station',
		'the-petal-and-the-current',
		'ishi-prologue-01',
	],
	'the-shoot-beneath-the-frost': [
		'the-keeper-of-the-green-sprout',
		'the-petal-and-the-current',
		'the-last-winter',
	],
	'the-petal-and-the-current': [
		'abyss',
		'the-constellation-of-empty-cups',
		'artwork-gallery',
	],
	abyss: [
		'the-petal-and-the-current',
		'the-shoot-beneath-the-frost',
		'artwork-gallery',
	],
	'from-familiarity-to-grace': [
		'for-tonight-when-you-feel-alone',
		'discover-hope',
		'letters-meaning',
	],
};

function mapStoryFilterCategory(format: WorkFormat): Exclude<SearchFilterCategory, 'all'> {
	if (format === 'poetry') return 'poetry';
	if (format === 'reflection' || format === 'essay') return 'reflections';
	return 'stories';
}

const storyRecords: WorkRecord[] = [];
const wonderSlugs = STORY_COLLECTIONS['the-wonder-of-grace']?.storySlugs ?? [];

for (const story of STORIES_LIST) {
	const collectionSeqIndex = wonderSlugs.indexOf(story.slug);
	const inWonderCollection = story.collectionId === 'the-wonder-of-grace' && collectionSeqIndex !== -1;
	const publishing = getStoryPublishingInfo(story);
	const curatedKeys = STORY_CURATED_RELATIONS[story.slug] ?? [];

	for (const locale of ['en', 'ja'] as const) {
		const content = story.content[locale];
		const otherLocale: Locale = locale === 'en' ? 'ja' : 'en';
		const enPath = `/stories/${story.slug}/`;
		const jaPath = `/ja/stories/${story.slug}/`;
		const path = locale === 'ja' ? jaPath : enPath;
		const alternateLocalePath = locale === 'ja' ? enPath : jaPath;
		const readableText = extractStoryReadableText(content);
		const readingMinutes = estimateStoryReadingMinutes(story, locale);
		const formatInfo = STORY_FORMAT_INFOS[story.format];
		const isReflection = story.format === 'reflection';
		const editorialTier: EditorialTier = isReflection ? 'reflection' : 'creative';

		const prevSlug = inWonderCollection && collectionSeqIndex > 0 ? wonderSlugs[collectionSeqIndex - 1] : undefined;
		const nextSlug =
			inWonderCollection && collectionSeqIndex < wonderSlugs.length - 1
				? wonderSlugs[collectionSeqIndex + 1]
				: undefined;

		storyRecords.push({
			id: makeWorkId(story.slug, locale),
			locale,
			translationKey: story.slug,
			alternateLocaleId: makeWorkId(story.slug, otherLocale),
			alternateLocalePath,
			title: content.title,
			subtitle: content.subtitle,
			slug: story.slug,
			path,
			contentType: formatInfo.label[locale],
			editorialTier,
			format: story.format,
			filterCategory: mapStoryFilterCategory(story.format),
			synopsis: content.lead,
			themes: story.topics,
			series: inWonderCollection ? 'the-wonder-of-grace' : undefined,
			collection: story.collectionId,
			sequence: inWonderCollection ? collectionSeqIndex + 1 : story.order,
			publishedAt: story.publishedDate,
			revisedAt: VERIFIED_REVISED_AT[story.slug],
			status: 'published',
			readingMinutes,
			heroImage: story.coverImage?.src,
			thumbnailImage: story.coverImage?.src,
			socialImage: story.coverImage?.src ?? '/images/petalwake-social.jpg',
			imageAlt: story.coverImage
				? (locale === 'ja' ? story.coverImage.alt_ja : story.coverImage.alt_en)
				: (locale === 'ja' ? 'Petalwake Studiosのビジュアル。' : 'Petalwake Studios visual.'),
			imageWidth: story.coverImage?.width ?? 1200,
			imageHeight: story.coverImage?.height ?? 630,
			relatedWorkIds: curatedKeys.map((key) => makeWorkId(key, locale)),
			previousWorkId: prevSlug ? makeWorkId(prevSlug, locale) : undefined,
			nextWorkId: nextSlug ? makeWorkId(nextSlug, locale) : undefined,
			creativeNotes: {
				formLabel: formatInfo.label[locale],
				editionLanguage: locale === 'ja' ? '日本語版（AI翻訳支援・独立校閲前）' : 'English Edition',
				humanRole:
					story.format === 'poetry'
						? (locale === 'ja' ? '創設者が英語原文を執筆し、最終構成を決定。' : 'Founder authored the English verse and approved final presentation.')
						: isReflection
							? (locale === 'ja' ? '創設者自身の実際の歩みに基づく記録。本人の確認と承認のもと公開。' : 'Originated from the founder’s lived personal testimony with founder review and approval.')
							: (locale === 'ja' ? '創設者の原案と方向づけをもとに、表現・構成を編集。' : 'Founded on original seeds and editorial direction by the studio founder.'),
				aiRole: publishing.aiDisclosure.disclosureText[locale],
				productionNotes:
					locale === 'ja'
						? '制作背景の詳細は「制作について」ページで公開しています。'
						: 'AI helped realize the studio’s concepts visibly; full process notes are published on Creative Process.',
			},
			featured: Boolean(story.featured),
			discoverable: true,
			searchable: true,
			searchBody: readableText,
		});
	}
}

// Film: The Last Winter
const filmRecords: WorkRecord[] = [];
for (const film of FILMS) {
	const filmDisclosure = WORK_DISCLOSURES['the-last-winter'];
	for (const locale of ['en', 'ja'] as const) {
		const isJa = locale === 'ja';
		const enPath = `/work/${film.slug}/`;
		const jaPath = `/ja/work/${film.slug}/`;
		const synopsis = isJa ? ja.film.shortDescription : film.shortDescription;
		const body = isJa
			? [ja.film.logline, ja.film.shortDescription, ...ja.film.synopsis, ja.film.aboutStory, ...ja.film.visualLanguage].join('\n')
			: [film.logline, film.shortDescription, film.synopsis, film.aboutStory, film.visualLanguage].join('\n');

		filmRecords.push({
			id: makeWorkId(film.slug, locale),
			locale,
			translationKey: film.slug,
			alternateLocaleId: makeWorkId(film.slug, isJa ? 'en' : 'ja'),
			alternateLocalePath: isJa ? enPath : jaPath,
			title: isJa ? `${film.title}（最後の冬）` : film.title,
			subtitle: isJa ? ja.film.type : 'Animated Short Film',
			slug: film.slug,
			path: isJa ? jaPath : enPath,
			contentType: isJa ? ja.home.filmType : film.type ?? 'Animated Short Film',
			editorialTier: 'creative',
			format: 'film',
			filterCategory: 'film',
			synopsis,
			themes: ['forgiveness', 'memory', 'regret', 'loss'],
			collection: 'visual-films',
			sequence: film.order ?? 1,
			revisedAt: VERIFIED_REVISED_AT[film.slug],
			status: 'published',
			runtime: isJa ? 'セリフなし・短編映像' : 'Wordless animated short',
			heroImage: film.heroImage,
			thumbnailImage: film.thumbnail,
			socialImage: film.heroImage,
			imageAlt: isJa ? ja.metadata.filmImageAlt : film.heroImageAlt,
			imageWidth: film.imageWidth,
			imageHeight: film.imageHeight,
			relatedWorkIds: [
				makeWorkId('ishi-prologue-01', locale),
				makeWorkId('the-pilgrim-of-the-eighth-station', locale),
				makeWorkId('artwork-gallery', locale),
			],
			creativeNotes: {
				formLabel: isJa ? ja.home.filmType : 'Animated Short Film',
				editionLanguage: isJa ? '映像（セリフなし）／解説・日本語字幕環境対応' : 'Wordless film / English page',
				humanRole: isJa
					? '物語のコンセプト、構成、場面の選定、iMovieでの編集と最終判断。'
					: 'Creator conceived story, pacing, selection, iMovie edit, and final master.',
				aiRole: filmDisclosure.summary[locale],
				productionNotes: filmDisclosure.visualProduction?.[locale] ?? '',
			},
			featured: Boolean(film.featured),
			discoverable: true,
			searchable: true,
			searchBody: body,
		});
	}
}

// Manga: ISHI: Prologue 01, Silence
const ishiProjectMeta = MANGA_PROJECTS.find((p) => p.id === 'ishi')!;
const ishiDisclosure = WORK_DISCLOSURES.ishi;
const ishiRecords: WorkRecord[] = (['en', 'ja'] as const).map((locale) => {
	const isJa = locale === 'ja';
	const enPath = '/featured-work/ishi/';
	const jaPath = '/ja/featured-work/ishi/';
	return {
		id: makeWorkId('ishi-prologue-01', locale),
		locale,
		translationKey: 'ishi-prologue-01',
		alternateLocaleId: makeWorkId('ishi-prologue-01', isJa ? 'en' : 'ja'),
		alternateLocalePath: isJa ? enPath : jaPath,
		title: isJa ? 'ISHI 石：プロローグ01「静寂」' : 'ISHI: Prologue 01, Silence',
		subtitle: isJa ? 'オリジナルSFミステリー漫画（開発中コンセプト版）' : 'Original Sci-Fi Mystery Manga (Concept Presentation)',
		slug: 'ishi',
		path: isJa ? jaPath : enPath,
		contentType: isJa ? 'オリジナル漫画（開発中）' : 'Original Manga (In Development)',
		editorialTier: 'creative',
		format: 'manga',
		filterCategory: 'manga',
		synopsis: ishiProjectMeta.description?.[locale] ?? '',
		themes: ['belonging', 'hope', 'meaning'],
		series: 'ishi',
		collection: 'ishi',
		sequence: 1,
		revisedAt: VERIFIED_REVISED_AT['ishi-prologue-01'],
		status: 'published',
		runtime: isJa ? '全13ページ（コンセプト版）' : '13-plate concept presentation',
		heroImage: ishiProjectMeta.coverImage,
		thumbnailImage: ishiProjectMeta.coverImage,
		socialImage: ishiProjectMeta.coverImage ?? '/images/petalwake-social.jpg',
		imageAlt: ishiProjectMeta.coverAlt?.[locale] ?? 'ISHI manga artwork',
		imageWidth: ishiProjectMeta.coverWidth ?? 1254,
		imageHeight: ishiProjectMeta.coverHeight ?? 1254,
		relatedWorkIds: [
			makeWorkId('the-last-winter', locale),
			makeWorkId('artwork-gallery', locale),
			makeWorkId('the-constellation-of-empty-cups', locale),
		],
		creativeNotes: {
			formLabel: isJa ? 'オリジナル漫画（開発中）' : 'Original Manga · Prologue Concept',
			editionLanguage: isJa ? '日本語版／英語版 切替対応' : 'English & Japanese reader editions',
			humanRole: isJa
				? 'オリジナルの寓話的コンセプト、物語・登場人物・トーンの方向づけと編集判断。'
				: 'Human-originated allegorical sci-fi concept, character direction, sequencing, and final edits.',
			aiRole: ishiDisclosure.summary[locale],
			influences: isJa
				? '孤独や記憶、圧倒的な状況のなかに立つ勇気をテーマにしたオリジナルのSF寓話構想から始まりました。'
				: 'Developed from an original allegorical sci-fi concept about isolation, memory, and standing firm when outnumbered.',
			productionNotes: ishiDisclosure.visualProduction?.[locale] ?? '',
		},
		featured: true,
		discoverable: true,
		searchable: true,
		searchBody: [
			ishiProjectMeta.title,
			ishiProjectMeta.titleJa,
			isJa ? 'イシ' : '',
			ishiProjectMeta.description?.[locale] ?? '',
			ishiDisclosure.expandedDescription?.[locale] ?? '',
		]
			.filter(Boolean)
			.join('\n'),
	};
});

// Artwork Gallery
const artworkDisclosure = WORK_DISCLOSURES.artwork;
const firstPlate = ARTWORK[0];
const artworkRecords: WorkRecord[] = (['en', 'ja'] as const).map((locale) => {
	const isJa = locale === 'ja';
	const enPath = '/artwork/';
	const jaPath = '/ja/artwork/';
	const searchBody = ARTWORK.map((a) =>
		[
			isJa ? a.titleJa : a.title,
			isJa ? a.altJa : a.alt,
			isJa ? a.reflectionJa : a.reflection,
			isJa ? a.scriptureReferenceJa : a.scriptureReference,
		]
			.filter(Boolean)
			.join(' '),
	).join('\n');

	return {
		id: makeWorkId('artwork-gallery', locale),
		locale,
		translationKey: 'artwork-gallery',
		alternateLocaleId: makeWorkId('artwork-gallery', isJa ? 'en' : 'ja'),
		alternateLocalePath: isJa ? enPath : jaPath,
		title: isJa ? 'アートワーク：光の情景' : 'Featured Artwork: Light Studies',
		subtitle: isJa ? 'Little Lights & Eternal Light（全12作品）' : 'Little Lights & Eternal Light (12 Plates)',
		slug: 'artwork',
		path: isJa ? jaPath : enPath,
		contentType: isJa ? 'ビジュアルアート' : 'Visual Art',
		editorialTier: 'creative',
		format: 'artwork',
		filterCategory: 'artwork',
		synopsis: isJa
			? ja.artwork.intro
			: 'Twelve atmospheric plates across residential lanes, harbors, bridges, and mountain paths—pairing Little Lights imagery with Scripture-paired Eternal Light studies.',
		themes: ['hope', 'home', 'peace', 'light'],
		collection: 'artwork-light',
		sequence: 1,
		revisedAt: VERIFIED_REVISED_AT['artwork-gallery'],
		status: 'published',
		runtime: isJa ? '全12作品' : '12 visual plates',
		heroImage: firstPlate.image,
		thumbnailImage: firstPlate.thumbnail,
		socialImage: firstPlate.image,
		imageAlt: isJa ? firstPlate.altJa : firstPlate.alt,
		imageWidth: firstPlate.imageWidth,
		imageHeight: firstPlate.imageHeight,
		relatedWorkIds: [
			makeWorkId('the-petal-and-the-current', locale),
			makeWorkId('ishi-prologue-01', locale),
			makeWorkId('the-last-winter', locale),
		],
		creativeNotes: {
			formLabel: isJa ? 'ビジュアルアート・ギャラリー' : 'Visual Art Gallery',
			editionLanguage: isJa ? '日本語・英語 併記' : 'Bilingual exhibition labels',
			humanRole: isJa
				? 'コンセプト選定、ビジュアルディレクション、選定とギャラリー構成。'
				: 'Human concept selection, visual direction, curation, and final gallery sequencing.',
			aiRole: artworkDisclosure.summary[locale],
			productionNotes: artworkDisclosure.expandedDescription?.[locale] ?? '',
		},
		featured: false,
		discoverable: true,
		searchable: true,
		searchBody,
	};
});

// For Tonight published articles
const forTonightRecords: WorkRecord[] = [];
for (const entry of FOR_TONIGHT_ENTRIES) {
	if (!entry.published || !entry.content) continue;
	const key = `for-tonight-${entry.slug}`;
	for (const locale of ['en', 'ja'] as const) {
		const isJa = locale === 'ja';
		const c = entry.content[locale];
		const readable = extractForTonightReadableText(c);
		const readingMinutes = estimateProseReadingMinutes(readable, locale);
		const enPath = `/for-tonight/${entry.slug}/`;
		const jaPath = `/ja/for-tonight/${entry.slug}/`;

		forTonightRecords.push({
			id: makeWorkId(key, locale),
			locale,
			translationKey: key,
			alternateLocaleId: makeWorkId(key, isJa ? 'en' : 'ja'),
			alternateLocalePath: isJa ? enPath : jaPath,
			title: c.title,
			subtitle: c.subtitle,
			slug: entry.slug,
			path: isJa ? jaPath : enPath,
			contentType: isJa ? '今夜のために · 思索' : 'For Tonight · Reflection',
			editorialTier: 'reflection',
			format: 'for-tonight',
			filterCategory: 'reflections',
			synopsis: entry.summaries[locale],
			themes: ['loneliness', 'anxiety', 'hope'],
			sequence: entry.order,
			publishedAt: '2026-11-08',
			revisedAt: VERIFIED_REVISED_AT[key],
			status: 'published',
			readingMinutes,
			heroImage: '/images/for-tonight/quiet-apartment-night-960.webp',
			thumbnailImage: '/images/for-tonight/quiet-apartment-night-640.webp',
			socialImage: '/images/for-tonight/quiet-apartment-night-960.webp',
			imageAlt: isJa
				? '静かな夜のアパートの一室に灯る柔らかな明かり。'
				: 'Soft warm light inside a quiet apartment window late at night.',
			imageWidth: 960,
			imageHeight: 540,
			relatedWorkIds: [
				makeWorkId('letters-loneliness', locale),
				makeWorkId('letters-hope', locale),
				makeWorkId('from-familiarity-to-grace', locale),
			],
			creativeNotes: {
				formLabel: isJa ? '夜の黙想・エッセイ' : 'Night Reflection & Prayer',
				editionLanguage: isJa ? '日本語版' : 'English Edition',
				humanRole: isJa
					? 'Petalwake Studiosによる方針設定と文章監修。'
					: 'Studio-directed editorial reflection with Scripture and optional prayer.',
				aiRole: WORK_DISCLOSURES['for-tonight-artwork']?.summary[locale] ?? '',
				productionNotes: isJa
					? 'キリスト教の聖書のことばと祈りを含む静かな読み物の空間です。'
					: 'Openly contemplative Christian space with optional ambient audio.',
			},
			featured: false,
			discoverable: true,
			searchable: true,
			searchBody: readable,
		});
	}
}

// Letters 12 Topic Reflections
const lettersTopicRecords: WorkRecord[] = [];
for (let idx = 0; idx < LETTERS_TOPIC_META.length; idx++) {
	const meta = LETTERS_TOPIC_META[idx];
	const topicContentByLocale = LETTERS_TOPIC_CONTENT[meta.slug];
	const key = `letters-${meta.slug}`;
	for (const locale of ['en', 'ja'] as const) {
		const isJa = locale === 'ja';
		const c = topicContentByLocale[locale];
		const readable = extractLettersTopicReadableText(c);
		const readingMinutes = estimateProseReadingMinutes(readable, locale);
		const enPath = `/letters/${meta.slug}/`;
		const jaPath = `/ja/letters/${meta.slug}/`;
		const prevMeta = idx > 0 ? LETTERS_TOPIC_META[idx - 1] : undefined;
		const nextMeta = idx < LETTERS_TOPIC_META.length - 1 ? LETTERS_TOPIC_META[idx + 1] : undefined;

		const rawSub = meta.subtitle[locale].trim();
		const strippedSynopsis = c.metaDescription.startsWith(rawSub)
			? c.metaDescription.slice(rawSub.length).replace(/^[.\s　]+/, '').trim()
			: c.metaDescription;
		const synopsis = strippedSynopsis || c.metaDescription;

		lettersTopicRecords.push({
			id: makeWorkId(key, locale),
			locale,
			translationKey: key,
			alternateLocaleId: makeWorkId(key, isJa ? 'en' : 'ja'),
			alternateLocalePath: isJa ? enPath : jaPath,
			title: isJa ? `手紙の問い：${meta.title.ja}` : `${meta.title.en} · Letters`,
			subtitle: meta.subtitle[locale],
			slug: meta.slug,
			path: isJa ? jaPath : enPath,
			contentType: isJa ? '思索エッセイ（手紙）' : 'Reflective Essay',
			editorialTier: 'reflection',
			format: 'letters-topic',
			filterCategory: 'reflections',
			synopsis,
			themes: [meta.slug, ...meta.related],
			sequence: idx + 1,
			publishedAt: '2026-11-12',
			revisedAt: VERIFIED_REVISED_AT[key],
			status: 'published',
			readingMinutes,
			heroImage: meta.image.src,
			thumbnailImage: `/images/letters/topics/letters-${meta.slug}-hero-640.webp`,
			socialImage: meta.image.src,
			imageAlt: meta.image.alt[locale],
			imageWidth: meta.image.width,
			imageHeight: meta.image.height,
			relatedWorkIds: meta.related.map((relSlug) => makeWorkId(`letters-${relSlug}`, locale)),
			previousWorkId: prevMeta ? makeWorkId(`letters-${prevMeta.slug}`, locale) : undefined,
			nextWorkId: nextMeta ? makeWorkId(`letters-${nextMeta.slug}`, locale) : undefined,
			creativeNotes: {
				formLabel: isJa ? '十二の問い・思索エッセイ' : 'Twelve Questions Essay',
				editionLanguage: isJa ? '日本語版（聖書協会共同訳に基づく要約・参照）' : 'English Edition (CSB reference)',
				humanRole: isJa
					? 'Petalwakeによる構成と聖書対話の方向づけ。'
					: 'Curated editorial reflection connecting lived human questions with Scripture.',
				aiRole: WORK_DISCLOSURES['letters-artwork']?.summary[locale] ?? '',
				productionNotes: isJa
					? '匿名または返信希望で個別のお手紙をお送りいただけます。'
					: 'Openly engages Christian thought alongside private letter correspondence.',
			},
			featured: false,
			discoverable: true,
			searchable: true,
			searchBody: `${meta.title[locale]}\n${meta.subtitle[locale]}\n${readable}`,
		});
	}
}

// Discover Hope (Tier 3 Explicit Faith)
const discoverHopeRecords: WorkRecord[] = (['en', 'ja'] as const).map((locale) => {
	const isJa = locale === 'ja';
	const enPath = '/discover-hope/';
	const jaPath = '/ja/discover-hope/';
	const qaText = DISCOVER_HOPE_QUESTIONS.map((q) => {
		const item = q[locale];
		return [item.question, item.shortAnswer, item.detail, item.scripture].filter(Boolean).join('\n');
	}).join('\n');

	return {
		id: makeWorkId('discover-hope', locale),
		locale,
		translationKey: 'discover-hope',
		alternateLocaleId: makeWorkId('discover-hope', isJa ? 'en' : 'ja'),
		alternateLocalePath: isJa ? enPath : jaPath,
		title: isJa ? '希望を見つける（キリスト教の福音とQ&A）' : 'Discover Hope (Christian Faith & Q&A)',
		subtitle: isJa
			? 'Petalwake Studiosの作品の土台にあるキリスト教の信仰とよくある質問'
			: 'The Christian gospel behind Petalwake Studios, with honest Q&A',
		slug: 'discover-hope',
		path: isJa ? jaPath : enPath,
		contentType: isJa ? 'キリスト教の信仰案内' : 'Christian Faith Overview',
		editorialTier: 'explicit-faith',
		format: 'discover-hope',
		filterCategory: 'reflections',
		synopsis: isJa
			? '人の命の価値、罪と現実、イエス・キリストの十字架と復活による赦しと希望について率直に記した案内ページです。'
			: 'An explicit overview of the Christian gospel—worth, brokenness, forgiveness in Jesus Christ, and honest Q&A.',
		themes: ['hope', 'forgiveness', 'love', 'meaning'],
		publishedAt: '2026-11-08',
		revisedAt: VERIFIED_REVISED_AT['discover-hope'],
		status: 'published',
		heroImage: '/images/discover-hope/dawn-shoreline-960.webp',
		thumbnailImage: '/images/discover-hope/dawn-shoreline-640.webp',
		socialImage: '/images/discover-hope/dawn-shoreline-960.webp',
		imageAlt: isJa ? '夜明けの地平線に広がる柔らかな光。' : 'Soft dawn light breaking over a quiet horizon.',
		imageWidth: 960,
		imageHeight: 540,
		relatedWorkIds: [
			makeWorkId('from-familiarity-to-grace', locale),
			makeWorkId('for-tonight-when-you-feel-alone', locale),
			makeWorkId('letters-hope', locale),
		],
		creativeNotes: {
			formLabel: isJa ? 'キリスト教の信仰案内（明示的ページ）' : 'Explicit Christian Faith Page',
			editionLanguage: isJa ? '日本語版（『聖書 聖書協会共同訳』を使用）' : 'English Edition (Christian Standard Bible / CSB)',
			humanRole: isJa
				? '聖書箇所と教理的表現の独立した言語別構成・承認。'
				: 'Independently authored Christian faith overview approved by the studio.',
			aiRole: WORK_DISCLOSURES['discover-hope-artwork']?.summary[locale] ?? '',
			productionNotes: isJa
				? 'クリエイティブ作品とは明確に分けて公開している信仰案内のページです。'
				: 'Explicitly separated from creative works per Petalwake editorial standards.',
		},
		featured: false,
		discoverable: true,
		searchable: true,
		searchBody: qaText,
	};
});

export const PUBLISHED_WORKS: readonly WorkRecord[] = [
	...storyRecords,
	...filmRecords,
	...ishiRecords,
	...artworkRecords,
	...forTonightRecords,
	...lettersTopicRecords,
	...discoverHopeRecords,
];

export const WORKS_BY_ID: Record<string, WorkRecord> = Object.fromEntries(
	PUBLISHED_WORKS.map((w) => [w.id, w]),
);

export const WORKS_BY_PATH: Record<string, WorkRecord> = Object.fromEntries(
	PUBLISHED_WORKS.map((w) => [w.path, w]),
);

export function getWorkById(id: string): WorkRecord | undefined {
	return WORKS_BY_ID[id];
}

export function getWorkByPath(pathname: string): WorkRecord | undefined {
	const normalized = pathname === '/' || pathname.endsWith('/') ? pathname : `${pathname}/`;
	return WORKS_BY_PATH[normalized];
}

export function getWorksByLocale(locale: Locale): WorkRecord[] {
	return PUBLISHED_WORKS.filter((w) => w.locale === locale);
}

export function getWorkByKeyAndLocale(translationKey: string, locale: Locale): WorkRecord | undefined {
	return WORKS_BY_ID[makeWorkId(translationKey, locale)];
}

export function getAlternateWork(workOrId: WorkRecord | string): WorkRecord | undefined {
	const work = typeof workOrId === 'string' ? getWorkById(workOrId) : workOrId;
	if (!work) return undefined;
	return getWorkById(work.alternateLocaleId);
}

export function getPreviousNextForWork(workOrId: WorkRecord | string): {
	previous?: WorkRecord;
	next?: WorkRecord;
} {
	const work = typeof workOrId === 'string' ? getWorkById(workOrId) : workOrId;
	if (!work) return {};
	return {
		previous: work.previousWorkId ? getWorkById(work.previousWorkId) : undefined,
		next: work.nextWorkId ? getWorkById(work.nextWorkId) : undefined,
	};
}

/**
 * Recommends related works strictly adhering to editorial separation:
 * - Same locale by default
 * - Tier 1 ('creative') works NEVER recommend 'explicit-faith' works automatically
 * - Prioritizes curated relatedWorkIds, then series/collection, format, and shared themes
 */
export function getRelatedWorksForWork(workOrId: WorkRecord | string, limit = 3): WorkRecord[] {
	const current = typeof workOrId === 'string' ? getWorkById(workOrId) : workOrId;
	if (!current) return [];

	const isAllowedCandidate = (candidate: WorkRecord): boolean => {
		if (candidate.id === current.id) return false;
		if (candidate.locale !== current.locale) return false;
		if (!candidate.discoverable) return false;
		if (current.editorialTier === 'creative' && candidate.editorialTier === 'explicit-faith') {
			return false;
		}
		return true;
	};

	const results: WorkRecord[] = [];
	const seen = new Set<string>();

	// 1. Curated relationships first
	for (const relId of current.relatedWorkIds) {
		if (results.length >= limit) break;
		const candidate = getWorkById(relId);
		if (candidate && isAllowedCandidate(candidate) && !seen.has(candidate.id)) {
			results.push(candidate);
			seen.add(candidate.id);
		}
	}

	if (results.length >= limit) return results;

	// 2. Scored fallback across same-locale works
	const remaining = PUBLISHED_WORKS.filter((w) => isAllowedCandidate(w) && !seen.has(w.id));
	const scored = remaining.map((candidate) => {
		let score = 0;
		if (current.series && candidate.series === current.series) score += 5;
		if (current.collection && candidate.collection === current.collection) score += 4;
		if (candidate.format === current.format) score += 3;
		for (const theme of candidate.themes) {
			if (current.themes.includes(theme)) score += 2;
		}
		if (current.editorialTier === candidate.editorialTier) score += 1;
		return { candidate, score };
	});

	scored.sort((a, b) => b.score - a.score || (a.candidate.sequence ?? 99) - (b.candidate.sequence ?? 99));
	for (const entry of scored) {
		if (results.length >= limit) break;
		results.push(entry.candidate);
	}

	return results;
}

export function getRecentlyAddedWorks(locale: Locale, limit = 4): WorkRecord[] {
	return PUBLISHED_WORKS
		.filter((w) => w.locale === locale && w.discoverable && Boolean(w.publishedAt) && w.format !== 'discover-hope')
		.sort((a, b) => {
			const dateCmp = (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '');
			if (dateCmp !== 0) return dateCmp;
			return (a.sequence ?? 99) - (b.sequence ?? 99) || a.title.localeCompare(b.title);
		})
		.slice(0, limit);
}

export function getRecentlyUpdatedWorks(locale: Locale, limit = 4): WorkRecord[] {
	return PUBLISHED_WORKS
		.filter(
			(w) =>
				w.locale === locale &&
				w.discoverable &&
				Boolean(w.revisedAt) &&
				w.revisedAt !== w.publishedAt &&
				w.format !== 'discover-hope',
		)
		.sort((a, b) => {
			const dateCmp = (b.revisedAt ?? '').localeCompare(a.revisedAt ?? '');
			if (dateCmp !== 0) return dateCmp;
			return (a.sequence ?? 99) - (b.sequence ?? 99) || a.title.localeCompare(b.title);
		})
		.slice(0, limit);
}

export function getWorksForCollection(collectionSlug: string, locale: Locale): WorkRecord[] {
	return PUBLISHED_WORKS
		.filter((w) => w.locale === locale && (w.collection === collectionSlug || w.series === collectionSlug))
		.sort((a, b) => (a.sequence ?? 99) - (b.sequence ?? 99) || a.title.localeCompare(b.title));
}
