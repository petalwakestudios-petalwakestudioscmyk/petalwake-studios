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
			en: 'Five stories of endurance, unmerited kindness, and letting go',
			ja: '無理を手放した先に出会う、無償の優しさと回復の物語',
		},
		description: {
			en: 'Five independent works—spanning a Yoshino mountain refuge, a winter oak wood, a rain-soaked canal, a snowbound farm, and a Kyoto river workshop—where ordinary effort meets unmerited kindness, relinquished control, or quiet restoration.',
			ja: '大峰の山道、奥羽の森、お茶の水の雨夜、魚沼の雪蔵、京都・清滝川の工房。異なる土地と季節を舞台にした独立した5編が、自力だけでは抱えきれない重荷を下ろしたときに差し込む優しさや回復の兆しを描きます。',
		},
		curatorNote: {
			en: 'Read in sequence or open whichever speaks to the hour; each story stands complete on its own.',
			ja: '一編ずつ独立してお読みいただけます。収録順に通読すると、山道の避難小屋から朝の机、雪の下の芽、川面の紙へと静かに連なります。',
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
			en: 'A science-fiction manga project centered on solitude, memory, and an inert artifact that awakens for one reluctant steward. Prologue 01: Silence opens the visual world in thirteen bilingual concept plates while longer chapters are prepared.',
			ja: '静まり返った世界の片隅で、ただ一人の手に応答する謎めいた「石」を巡るオリジナル漫画シリーズ。本編各話への入口として、プロローグ01「静寂」（全13ページ・日英版）を公開しています。',
		},
		curatorNote: {
			en: 'Prologue 01 is complete in English and Japanese; Petalwake welcomes independent illustrators and writers interested in developing later chapters.',
			ja: '現在、英日両言語でプロローグ01「静寂」を公開しており、続編は独立系クリエイターとの協働に向けて準備中です。',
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
			en: 'Wordless cinema told through winter light, restraint, and visual rhythm',
			ja: 'セリフに頼らず、冬の光と間（ま）で語る短編シネマ',
		},
		description: {
			en: 'Dialogue-free cinema shaped by winter light, musical phrasing, and visual restraint—opening with The Last Winter, a short animated drama of distance, responsibility, and late reconciliation.',
			ja: '言葉に頼らず、冬の光と音楽、間の呼吸で感情を手渡す短編映像のアーカイブ。長く離れていた二人の和解を描く『The Last Winter』を中心に収録しています。',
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
			en: 'Pairing everyday Little Lights scenes with Scripture-paired Eternal Light plates',
			ja: '日々の灯りを描く「小さな光」と聖書のことばを添えた「永遠の光」の連作',
		},
		description: {
			en: 'Twelve visual plates tracing how evening light settles across quiet streets, harbors, bridges, and mountain paths—pairing everyday Little Lights observations with Scripture-anchored Eternal Light meditations.',
			ja: '夕暮れの路地や港、雪道、橋のたもと。日常の風景に差し込む温かな明かりを描く「小さな光（Little Lights）」と、聖書のことばに寄り添う「永遠の光（Eternal Light）」、全12点から成る連作ギャラリーです。',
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
