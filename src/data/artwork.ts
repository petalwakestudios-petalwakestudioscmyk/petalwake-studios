export type ArtworkCollection = 'Little Lights' | 'Eternal Light';
export type ArtworkCollectionJa = '小さな光' | '永遠の光';

export interface ArtworkItem {
	id: string;
	title: string;
	titleJa: string;
	collection: ArtworkCollection;
	collectionJa: ArtworkCollectionJa;
	image: string;
	thumbnail: string;
	mediumThumbnail: string;
	imageWidth: number;
	imageHeight: number;
	srcset: string;
	alt: string;
	altJa: string;
	scriptureReference?: string;
	scriptureReferenceJa?: string;
	featured: boolean;
	order: number;
}

const artworkItems: Omit<ArtworkItem, 'thumbnail' | 'mediumThumbnail' | 'imageWidth' | 'imageHeight' | 'srcset'>[] = [
	{
		id: 'little-lights-01',
		title: 'Little Lights · 01',
		titleJa: '小さな光 · 01',
		collection: 'Little Lights',
		collectionJa: '小さな光',
		image: '/images/scripture-card-thumbnails/petalwake_scripture_card_01_little_lights-768.jpg',
		alt: 'A lamb rests beneath a flowering cherry tree above a sunlit mountain village; a Little Lights scripture reflection card.',
		altJa: '陽光の差し込む山あいの村を見下ろす桜の木の下で休む一匹の子羊。聖書のことばとアート「小さな光 · 01」。',
		scriptureReference: 'Psalm 23:1',
		scriptureReferenceJa: '詩篇 23篇1節',
		featured: true,
		order: 1,
	},
	{
		id: 'eternal-light-02',
		title: 'Eternal Light · 02',
		titleJa: '永遠の光 · 02',
		collection: 'Eternal Light',
		collectionJa: '永遠の光',
		image: '/images/scripture-card-thumbnails/petalwake_scripture_card_02_eternal_light-768.jpg',
		alt: 'A traveler carries a lantern through a snowy mountain village at dusk; an Eternal Light scripture reflection card.',
		altJa: '夕暮れの雪の山村を、灯りを手にして歩く旅人。聖書のことばとアート「永遠の光 · 02」。',
		scriptureReference: 'John 1:5',
		scriptureReferenceJa: 'ヨハネの福音書 1章5節',
		featured: true,
		order: 2,
	},
	{
		id: 'little-lights-03',
		title: 'Little Lights · 03',
		titleJa: '小さな光 · 03',
		collection: 'Little Lights',
		collectionJa: '小さな光',
		image: '/images/scripture-cards/petalwake_scripture_card_03_little_lights.png',
		alt: 'A girl sits among wildflowers and looks toward the morning sun over distant hills; a Little Lights scripture reflection card.',
		altJa: '野の花に囲まれて座り、遠い丘に昇る朝日を見つめる少女。聖書のことばとアート「小さな光 · 03」。',
		scriptureReference: 'Matthew 11:28',
		scriptureReferenceJa: 'マタイの福音書 11章28節',
		featured: true,
		order: 3,
	},
	{
		id: 'little-lights-04',
		title: 'Little Lights · 04',
		titleJa: '小さな光 · 04',
		collection: 'Little Lights',
		collectionJa: '小さな光',
		image: '/images/scripture-cards/petalwake_scripture_card_04_little_lights.png',
		alt: 'Cherry blossoms frame a quiet temple among distant mountains at sunrise; a Little Lights scripture reflection card.',
		altJa: '夜明けの遠い山並みを背に、桜の花が静かな堂宇を縁取る情景。聖書のことばとアート「小さな光 · 04」。',
		scriptureReference: 'Lamentations 3:22–23',
		scriptureReferenceJa: '哀歌 3章22–23節',
		featured: false,
		order: 4,
	},
	{
		id: 'little-lights-05',
		title: 'Little Lights · 05',
		titleJa: '小さな光 · 05',
		collection: 'Little Lights',
		collectionJa: '小さな光',
		image: '/images/scripture-cards/petalwake_scripture_card_05_little_lights.png',
		alt: 'A young lamb stands beside a stream in a green mountain meadow; a Little Lights scripture reflection card.',
		altJa: '緑の山あいの牧草地を流れる小川のほとりに立つ幼い羊。聖書のことばとアート「小さな光 · 05」。',
		scriptureReference: 'Psalm 121:1–2',
		scriptureReferenceJa: '詩篇 121篇1–2節',
		featured: false,
		order: 5,
	},
	{
		id: 'little-lights-06',
		title: 'Little Lights · 06',
		titleJa: '小さな光 · 06',
		collection: 'Little Lights',
		collectionJa: '小さな光',
		image: '/images/scripture-cards/petalwake_scripture_card_06_little_lights.png',
		alt: 'A shepherd stands with lambs and looks across a wide mountain valley beneath a bright sky; a Little Lights scripture reflection card.',
		altJa: '明るい空の下、子羊たちとともに立ち、広い山あいの谷を見渡す羊飼い。聖書のことばとアート「小さな光 · 06」。',
		scriptureReference: 'Matthew 5:14',
		scriptureReferenceJa: 'マタイの福音書 5章14節',
		featured: false,
		order: 6,
	},
	{
		id: 'eternal-light-07',
		title: 'Eternal Light · 07',
		titleJa: '永遠の光 · 07',
		collection: 'Eternal Light',
		collectionJa: '永遠の光',
		image: '/images/scripture-card-thumbnails/petalwake_scripture_card_07_eternal_light-768.jpg',
		alt: 'Sunbeams fall across a stone path and a small shrine in a deep green forest; an Eternal Light scripture reflection card.',
		altJa: '深い緑の森のなか、石段と小さな祠の上に差し込む木漏れ日。聖書のことばとアート「永遠の光 · 07」。',
		scriptureReference: 'Psalm 46:1',
		scriptureReferenceJa: '詩篇 46篇1節',
		featured: false,
		order: 7,
	},
	{
		id: 'eternal-light-08',
		title: 'Eternal Light · 08',
		titleJa: '永遠の光 · 08',
		collection: 'Eternal Light',
		collectionJa: '永遠の光',
		image: '/images/scripture-cards/petalwake_scripture_card_08_eternal_light.png',
		alt: 'A traveler stands on a high ridge facing a golden sunrise above layered mountains; an Eternal Light scripture reflection card.',
		altJa: '幾重にも連なる山並みの上に昇る金色の朝日を見つめ、高い尾根に立つ旅人。聖書のことばとアート「永遠の光 · 08」。',
		scriptureReference: 'Isaiah 40:31',
		scriptureReferenceJa: 'イザヤ書 40章31節',
		featured: false,
		order: 8,
	},
	{
		id: 'eternal-light-09',
		title: 'Eternal Light · 09',
		titleJa: '永遠の光 · 09',
		collection: 'Eternal Light',
		collectionJa: '永遠の光',
		image: '/images/scripture-card-thumbnails/petalwake_scripture_card_09_eternal_light-768.jpg',
		alt: 'A snow-covered village glows with warm lights beneath a twilight sky; an Eternal Light scripture reflection card.',
		altJa: '黄昏の空の下、暖かな灯りがともる雪化粧の山村。聖書のことばとアート「永遠の光 · 09」。',
		scriptureReference: 'Proverbs 3:5',
		scriptureReferenceJa: '箴言 3章5節',
		featured: false,
		order: 9,
	},
	{
		id: 'eternal-light-10',
		title: 'Eternal Light · 10',
		titleJa: '永遠の光 · 10',
		collection: 'Eternal Light',
		collectionJa: '永遠の光',
		image: '/images/scripture-cards/petalwake_scripture_card_10_eternal_light.png',
		alt: 'A calm sea reflects the last light of sunset beneath a starry blue sky; an Eternal Light scripture reflection card.',
		altJa: '星の輝く青い夜空の下、日の入りの最後の光を映す穏やかな海面。聖書のことばとアート「永遠の光 · 10」。',
		scriptureReference: 'John 8:12',
		scriptureReferenceJa: 'ヨハネの福音書 8章12節',
		featured: false,
		order: 10,
	},
	{
		id: 'eternal-light-11',
		title: 'Eternal Light · 11',
		titleJa: '永遠の光 · 11',
		collection: 'Eternal Light',
		collectionJa: '永遠の光',
		image: '/images/scripture-cards/petalwake_scripture_card_11_eternal_light.png',
		alt: 'A warmly lit wooden home rests beneath trees on a quiet evening; an Eternal Light scripture reflection card.',
		altJa: '静かな宵の口、木々の下に佇み、窓から柔らかな灯りがこぼれる木造の家。聖書のことばとアート「永遠の光 · 11」。',
		scriptureReference: 'Romans 8:38–39',
		scriptureReferenceJa: 'ローマ人への手紙 8章38–39節',
		featured: false,
		order: 11,
	},
	{
		id: 'little-lights-12',
		title: 'Little Lights · 12',
		titleJa: '小さな光 · 12',
		collection: 'Little Lights',
		collectionJa: '小さな光',
		image: '/images/scripture-cards/petalwake_scripture_card_12_little_lights.png',
		alt: 'A paper lantern glows beside a garden path at twilight; a Little Lights scripture reflection card.',
		altJa: '薄暮の庭の小道のそばで静かに光を放つ行灯。聖書のことばとアート「小さな光 · 12」。',
		scriptureReference: 'Philippians 4:6',
		scriptureReferenceJa: 'ピリピ人への手紙 4章6節',
		featured: false,
		order: 12,
	},
];

export const ARTWORK: ArtworkItem[] = artworkItems
	.map((item) => {
		const isThumbnailFallback = item.image.startsWith('/images/scripture-card-thumbnails/');
		const thumbnail = isThumbnailFallback
			? item.image.replace(/-768\.jpg$/, '-640.jpg')
			: item.image.replace('/images/scripture-cards/', '/images/scripture-card-thumbnails/').replace(/\.png$/, '-640.jpg');
		const mediumThumbnail = isThumbnailFallback
			? item.image
			: item.image.replace('/images/scripture-cards/', '/images/scripture-card-thumbnails/').replace(/\.png$/, '-768.jpg');
		const imageWidth = isThumbnailFallback ? 768 : 1024;
		const imageHeight = imageWidth * 1.5;
		return {
			...item,
			thumbnail,
			mediumThumbnail,
			imageWidth,
			imageHeight,
			srcset: isThumbnailFallback
				? `${thumbnail} 640w, ${mediumThumbnail} 768w`
				: `${thumbnail} 640w, ${mediumThumbnail} 768w, ${item.image} 1024w`,
		};
	})
	.sort((a, b) => a.order - b.order);

import featuredConfig from './featured.json' with { type: 'json' };

export function getFeaturedArtwork(): ArtworkItem[] {
	const designatedIds = (featuredConfig as { featuredArtwork?: string[] }).featuredArtwork;
	if (Array.isArray(designatedIds) && designatedIds.length > 0) {
		const selected = designatedIds
			.map((id) => ARTWORK.find((item) => item.id === id))
			.filter((item): item is ArtworkItem => item !== undefined);
		if (selected.length > 0) {
			if (selected.length < 3) {
				const fallback = ARTWORK.filter((item) => item.featured && !selected.some((s) => s.id === item.id));
				selected.push(...fallback.slice(0, 3 - selected.length));
			}
			return selected.slice(0, 3);
		}
	}
	return ARTWORK.filter((item) => item.featured).slice(0, 3);
}

export const FEATURED_ARTWORK = getFeaturedArtwork();
