import type { Locale } from '../i18n/routing.ts';
import type { LocalizedText } from './letters-topics/types.ts';

export type CollectionKind = 'fiction-collection' | 'manga-series' | 'film-archive' | 'visual-art';

export interface EditorialCollection {
	id: string;
	slug: string;
	kind: CollectionKind;
	kindLabel: LocalizedText;
	title: LocalizedText;
	subtitle: LocalizedText;
	description: LocalizedText;
	curatorNote: LocalizedText;
	coverImage: string;
	coverAlt: LocalizedText;
	coverWidth: number;
	coverHeight: number;
	/** Work IDs in EN translationKey form (mapped per locale in works catalog) */
	workKeys: readonly string[];
	upcomingItems?: readonly { title: LocalizedText; note: LocalizedText }[];
}

export const EDITORIAL_COLLECTIONS: readonly EditorialCollection[] = [
	{
		id: 'the-wonder-of-grace',
		slug: 'the-wonder-of-grace',
		kind: 'fiction-collection',
		kindLabel: {
			en: 'Fiction Collection · 5 Works',
			ja: '創作小説集 · 全5編',
		},
		title: {
			en: 'The Wonder of Grace',
			ja: '特集: 恵みの驚き',
		},
		subtitle: {
			en: 'Five stories of quiet endurance, unearned kindness, and released control',
			ja: '手放すこと、惜しみない親切、そして静かな光に出会う5つの物語',
		},
		description: {
			en: 'From northern snow country and mountain trails to restless cities and winter woodlands, these five self-contained fictional works follow ordinary people and small creatures learning what remains when self-reliance runs out.',
			ja: '雪深い山里や大峰の尾根道、お茶の水の雨夜や奥羽の森まで。力の限りを尽くして握りしめていたものをふと手放した先に訪れる、惜しみない親切や静かな光を描く創作作品集です。',
		},
		curatorNote: {
			en: 'Each story in this collection stands independently as creative fiction.',
			ja: '収録されている各作品は、それぞれ独立した創作物語としてお読みいただけます。',
		},
		coverImage: '/images/stories/the-pilgrim-of-the-eighth-station-anime.png',
		coverAlt: {
			en: 'A mended ceramic cup resting between two place settings at a wooden table beside a window.',
			ja: '窓辺の木製テーブルで、二つの席のあいだに置かれた修復の跡が残る器。',
		},
		coverWidth: 1536,
		coverHeight: 1024,
		workKeys: [
			'the-pilgrim-of-the-eighth-station',
			'the-keeper-of-the-green-sprout',
			'the-constellation-of-empty-cups',
			'the-shoot-beneath-the-frost',
			'the-petal-and-the-current',
		],
	},
	{
		id: 'ishi',
		slug: 'ishi',
		kind: 'manga-series',
		kindLabel: {
			en: 'Original Manga Series · In Development',
			ja: 'オリジナル漫画シリーズ · 開発中',
		},
		title: {
			en: 'ISHI',
			ja: 'ISHI 石',
		},
		subtitle: {
			en: 'Isolation, memory, and a forgotten stone that responds to one person alone',
			ja: '孤独、記憶、そしてただ一人に反応する忘れられた石の物語',
		},
		description: {
			en: 'An original science-fiction mystery currently introduced through Prologue 01: Silence, an AI-assisted 13-plate concept presentation while Petalwake seeks future collaborators for ongoing serialized chapters.',
			ja: '現在公開中のプロローグ01「静寂」（全13ページ）を入口として展開するオリジナルSFミステリー。今後の本編連載は独立系クリエイターとの協働を目指しています。',
		},
		curatorNote: {
			en: 'Prologue 01 is currently published in both English and Japanese; additional chapters are in early development.',
			ja: '現在、英日両言語でプロローグ01「静寂」を公開しており、続編は開発準備段階にあります。',
		},
		coverImage: '/images/releases/ishi/ishi-bilingual-release.png',
		coverAlt: {
			en: 'ISHI: Prologue 01, Silence bilingual manga concept artwork',
			ja: '『ISHI 石』プロローグ01「静寂」英日版コンセプトアート',
		},
		coverWidth: 1254,
		coverHeight: 1254,
		workKeys: ['ishi-prologue-01'],
		upcomingItems: [
			{
				title: { en: 'After the Rain', ja: '雨のあと' },
				note: { en: 'Planned manga chapter · concept stage', ja: '今後の収録予定エピソード（構想段階）' },
			},
			{
				title: { en: 'Petals at Dawn', ja: '夜明けの花びら' },
				note: { en: 'Planned manga chapter · concept stage', ja: '今後の収録予定エピソード（構想段階）' },
			},
		],
	},
	{
		id: 'visual-films',
		slug: 'visual-films',
		kind: 'film-archive',
		kindLabel: {
			en: 'Short Film & Cinema Archive',
			ja: '短編映像・シネマアーカイブ',
		},
		title: {
			en: 'Short Films & Moving Pictures',
			ja: '短編映画・映像作品集',
		},
		subtitle: {
			en: 'Wordless visual stories shaped by winter light, restraint, and silence',
			ja: '言葉を持たない映像、冬の光、沈黙が語る短編シネマ',
		},
		description: {
			en: 'Petalwake’s moving-image catalog begins with The Last Winter, a wordless animated short exploring decades of separation, moral responsibility, and late reconciliation.',
			ja: 'Petalwake Studiosの映像作品は、長年の隔たりと責任、遅れて訪れた和解を描くセリフのない短編アニメーション『The Last Winter』から始まります。',
		},
		curatorNote: {
			en: 'Each film page pairs the complete screening with visual language and production provenance notes.',
			ja: '各作品ページでは、本編映像とともにビジュアル表現や制作工程の記録をご覧いただけます。',
		},
		coverImage: '/images/the-last-winter-thumbnail.webp',
		coverAlt: {
			en: 'A winter-lit interior scene from the animated short film The Last Winter.',
			ja: '短編映画『The Last Winter』より、冬の光が差し込む室内の一場面。',
		},
		coverWidth: 1280,
		coverHeight: 720,
		workKeys: ['the-last-winter'],
	},
	{
		id: 'artwork-light',
		slug: 'artwork-light',
		kind: 'visual-art',
		kindLabel: {
			en: 'Visual Art · 12 Plates',
			ja: 'ビジュアルアート · 全12作品',
		},
		title: {
			en: 'Light Studies (Little Lights & Eternal Light)',
			ja: '光の情景（Little Lights / Eternal Light）',
		},
		subtitle: {
			en: 'Architectural dusk, thresholds, lanterns, and quiet visual plates',
			ja: '夕暮れの街並み、軒先の灯り、光の静けさを描くビジュアル連作',
		},
		description: {
			en: 'Twelve visual studies pairing atmospheric scenery—quiet residential lanes, harbors, bridges, mountain passes, shrines, and snowy evenings—with restrained reflection or Scripture where fitting.',
			ja: '住宅街の夕暮れ、港、橋、山道、雪の夜など、日々の情景を光と影で描いた12点のビジュアル作品集。作品の世界観に応じた思索や聖書参照を添えています。',
		},
		curatorNote: {
			en: 'All twelve plates can be inspected at full proportion in the accessible gallery lightbox.',
			ja: '全12作品はギャラリーページのライトボックスから拡大してご覧いただけます。',
		},
		coverImage: '/images/artwork/little-lights-01.webp',
		coverAlt: {
			en: 'Warm evening porch light glowing across a quiet Japanese residential lane.',
			ja: '静かな日本の住宅街の夕暮れに灯る、玄関の温かな明かり。',
		},
		coverWidth: 1024,
		coverHeight: 1050,
		workKeys: ['artwork-gallery'],
	},
];

export const COLLECTIONS_BY_SLUG: Record<string, EditorialCollection> = Object.fromEntries(
	EDITORIAL_COLLECTIONS.map((col) => [col.slug, col]),
);

export function getAllCollections(): readonly EditorialCollection[] {
	return EDITORIAL_COLLECTIONS;
}

export function getCollectionBySlug(slug: string): EditorialCollection | undefined {
	return COLLECTIONS_BY_SLUG[slug];
}

export function collectionPath(slug: string, locale: Locale): string {
	return locale === 'ja' ? `/ja/collections/${slug}/` : `/collections/${slug}/`;
}

export function collectionsIndexPath(locale: Locale): string {
	return locale === 'ja' ? '/ja/collections/' : '/collections/';
}
