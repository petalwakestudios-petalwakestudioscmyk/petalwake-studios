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
			en: 'Five independent stories tracing endurance, unmerited kindness, and released control',
			ja: '手放すこと、惜しみない親切、そして冬を越す根に出会う5編の創作小説集',
		},
		description: {
			en: 'Gathered from northern snow country, mountain passes, misty river gorges, city rain, and ancient oak woods, these five self-contained fictional works follow ordinary people and small creatures learning what mercy looks like when pride or self-reliance gives out.',
			ja: '大峰の尾根道、奥羽の森、お茶の水の雨夜、越後魚沼の雪蔵、京都・清滝川。異なる風土と世代を舞台に、自らの力だけで抱え込むのをやめたときに出会う無償の親切と再生の兆しをたどる、独立した5つの創作物語です。',
		},
		curatorNote: {
			en: 'Grouped together by shared thematic roots in Petalwake’s imagination, though each work stands independently as creative fiction.',
			ja: '共通のテーマと創作の想像力から編まれた作品集であり、収録作はいずれも独立したフィクションとしてお読みいただけます。',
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
			en: 'Built as a serialized home for ISHI, uniting Prologue 01: Silence (13 concept plates produced with AI assistance) alongside planned future chapters as Petalwake seeks collaborators for full-scale production.',
			ja: '現在公開中のプロローグ01「静寂」（AI支援による全13ページ）を入口として、今後協働クリエイターとともに制作を進める本編各話へとつながる『ISHI』のシリーズまとめページです。',
		},
		curatorNote: {
			en: 'Prologue 01 is published in both English and Japanese; additional chapters are planned for future collaboration.',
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
			en: 'Gathers Petalwake’s dialogue-free visual films designed to carry emotion through pacing, image, and score—opening with The Last Winter, a portrait of separation, moral responsibility, and late reconciliation.',
			ja: '言葉ではなく映像のリズムと音楽、情景の余白によって感情を伝えるPetalwakeの短編映像アーカイブ。長年離れていた二人の和解を描く『The Last Winter』から始まります。',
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
			en: 'Twelve visual studies united around how warm light alters an ordinary dusk or winter night—spanning residential lanes, harbors, bridges, and mountain paths, with reflection or Scripture alongside fitting plates.',
			ja: '夕暮れの住宅街、港、橋、山道、雪の夜——日々の情景に差し込む光のありかを一つの連作として編み、作品に応じた思索や聖書参照を添えた全12点のビジュアルコレクションです。',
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
