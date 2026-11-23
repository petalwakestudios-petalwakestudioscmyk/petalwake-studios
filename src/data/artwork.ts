export type ArtworkCollection = 'Little Lights' | 'Eternal Light';
export type ArtworkCollectionJa = '小さな光' | '永遠の光';

export interface ArtworkItem {
	/** Immutable artwork ID used for gallery fragment links (#id) and engagement storage. */
	id: string;
	title: string;
	titleJa: string;
	collection: ArtworkCollection;
	collectionJa: ArtworkCollectionJa;
	image: string;
	thumbnail: string;
	imageWidth: number;
	imageHeight: number;
	srcset: string;
	alt: string;
	altJa: string;
	scriptureReference?: string;
	scriptureReferenceJa?: string;
	reflection?: string;
	reflectionJa?: string;
	featured: boolean;
	order: number;
}

const artworkItems: Omit<ArtworkItem, 'thumbnail' | 'srcset'>[] = [
	{
		id: 'little-lights-01',
		title: 'Little Lights · 01',
		titleJa: '小さな光 · 01',
		collection: 'Little Lights',
		collectionJa: '小さな光',
		image: '/images/artwork/little-lights-01.webp',
		imageWidth: 768,
		imageHeight: 869,
		alt: 'A lamb rests beneath a flowering cherry tree above a sunlit mountain village.',
		altJa: '陽光の差し込む山あいの村を見下ろす桜の木の下で休む一匹の子羊。',
		scriptureReference: 'Psalm 23:1',
		scriptureReferenceJa: '詩編 23編1節',
		featured: true,
		order: 1,
	},
	{
		id: 'eternal-light-02',
		title: 'Eternal Light · 02',
		titleJa: '永遠の光 · 02',
		collection: 'Eternal Light',
		collectionJa: '永遠の光',
		image: '/images/artwork/eternal-light-02.webp',
		imageWidth: 768,
		imageHeight: 869,
		alt: 'A traveler carries a lantern through a snowy mountain village at dusk.',
		altJa: '夕暮れの雪の山村を、灯りを手にして歩く旅人。',
		scriptureReference: 'John 1:5',
		scriptureReferenceJa: 'ヨハネによる福音書 1章5節',
		featured: true,
		order: 2,
	},
	{
		id: 'little-lights-03',
		title: 'Little Lights · 03',
		titleJa: '小さな光 · 03',
		collection: 'Little Lights',
		collectionJa: '小さな光',
		image: '/images/artwork/little-lights-03.webp',
		imageWidth: 1024,
		imageHeight: 1050,
		alt: 'A girl sits among wildflowers and looks toward the morning sun over distant hills.',
		altJa: '野の花に囲まれて座り、遠い丘に昇る朝日を見つめる少女。',
		scriptureReference: 'Matthew 11:28',
		scriptureReferenceJa: 'マタイによる福音書 11章28節',
		featured: true,
		order: 3,
	},
	{
		id: 'little-lights-04',
		title: 'Little Lights · 04',
		titleJa: '小さな光 · 04',
		collection: 'Little Lights',
		collectionJa: '小さな光',
		image: '/images/artwork/little-lights-04.webp',
		imageWidth: 1024,
		imageHeight: 1050,
		alt: 'Cherry blossoms frame a quiet temple among distant mountains at sunrise.',
		altJa: '夜明けの遠い山並みを背に、桜の花が静かな堂宇を縁取る情景。',
		scriptureReference: 'Lamentations 3:22–24',
		scriptureReferenceJa: '哀歌 3章22–24節',
		featured: false,
		order: 4,
	},
	{
		id: 'little-lights-05',
		title: 'Little Lights · 05',
		titleJa: '小さな光 · 05',
		collection: 'Little Lights',
		collectionJa: '小さな光',
		image: '/images/artwork/little-lights-05.webp',
		imageWidth: 1024,
		imageHeight: 1050,
		alt: 'A young lamb stands beside a stream in a green mountain meadow.',
		altJa: '緑の山あいの牧草地を流れる小川のほとりに立つ幼い羊。',
		scriptureReference: 'Psalm 121:1–2',
		scriptureReferenceJa: '詩編 121編1–2節',
		featured: false,
		order: 5,
	},
	{
		id: 'little-lights-06',
		title: 'Little Lights · 06',
		titleJa: '小さな光 · 06',
		collection: 'Little Lights',
		collectionJa: '小さな光',
		image: '/images/artwork/little-lights-06.webp',
		imageWidth: 1024,
		imageHeight: 1050,
		alt: 'A shepherd stands with lambs and looks across a wide mountain valley beneath a bright sky.',
		altJa: '明るい空の下、子羊たちとともに立ち、広い山あいの谷を見渡す羊飼い。',
		scriptureReference: 'Matthew 5:14',
		scriptureReferenceJa: 'マタイによる福音書 5章14節',
		featured: false,
		order: 6,
	},
	{
		id: 'eternal-light-07',
		title: 'Eternal Light · 07',
		titleJa: '永遠の光 · 07',
		collection: 'Eternal Light',
		collectionJa: '永遠の光',
		image: '/images/artwork/eternal-light-07.webp',
		imageWidth: 768,
		imageHeight: 791,
		alt: 'Sunbeams fall across a stone path and a small shrine in a deep green forest.',
		altJa: '深い緑の森のなか、石段と小さな祠の上に差し込む木漏れ日。',
		// Intentional translation-specific verse numbering: CSB numbers this verse Psalm 46:1,
		// whereas 『聖書 新共同訳』 numbers the Psalm 46 superscription as verse 1 and this verse
		// as 詩編 46編2節. Do NOT normalize 2節 back to 1節.
		scriptureReference: 'Psalm 46:1',
		scriptureReferenceJa: '詩編 46編2節',
		featured: false,
		order: 7,
	},
	{
		id: 'eternal-light-08',
		title: 'Eternal Light · 08',
		titleJa: '永遠の光 · 08',
		collection: 'Eternal Light',
		collectionJa: '永遠の光',
		image: '/images/artwork/eternal-light-08.webp',
		imageWidth: 1024,
		imageHeight: 1050,
		alt: 'A traveler stands on a high ridge facing a golden sunrise above layered mountains.',
		altJa: '幾重にも連なる山並みの上に昇る金色の朝日を見つめ、高い尾根に立つ旅人。',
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
		image: '/images/artwork/eternal-light-09.webp',
		imageWidth: 768,
		imageHeight: 791,
		alt: 'A snow-covered village glows with warm lights beneath a twilight sky.',
		altJa: '黄昏の空の下、暖かな灯りがともる雪化粧の山村。',
		scriptureReference: 'Proverbs 3:5–6',
		scriptureReferenceJa: '箴言 3章5–6節',
		featured: false,
		order: 9,
	},
	{
		id: 'eternal-light-10',
		title: 'Eternal Light · 10',
		titleJa: '永遠の光 · 10',
		collection: 'Eternal Light',
		collectionJa: '永遠の光',
		image: '/images/artwork/eternal-light-10.webp',
		imageWidth: 1024,
		imageHeight: 987,
		alt: 'A calm sea reflects the last light of sunset beneath a starry blue sky.',
		altJa: '星の輝く青い夜空の下、日の入りの最後の光を映す穏やかな海面。',
		scriptureReference: 'John 8:12',
		scriptureReferenceJa: 'ヨハネによる福音書 8章12節',
		featured: false,
		order: 10,
	},
	{
		id: 'eternal-light-11',
		title: 'Eternal Light · 11',
		titleJa: '永遠の光 · 11',
		collection: 'Eternal Light',
		collectionJa: '永遠の光',
		image: '/images/artwork/eternal-light-11.webp',
		imageWidth: 1024,
		imageHeight: 950,
		alt: 'A warmly lit wooden home rests beneath trees on a quiet evening.',
		altJa: '静かな宵の口、木々の下に佇み、窓から柔らかな灯りがこぼれる木造の家。',
		scriptureReference: 'Romans 8:38–39',
		scriptureReferenceJa: 'ローマの信徒への手紙 8章38–39節',
		featured: false,
		order: 11,
	},
	{
		id: 'little-lights-12',
		title: 'Little Lights · 12',
		titleJa: '小さな光 · 12',
		collection: 'Little Lights',
		collectionJa: '小さな光',
		image: '/images/artwork/little-lights-12.webp',
		imageWidth: 1024,
		imageHeight: 1050,
		alt: 'A paper lantern glows beside a garden path at twilight.',
		altJa: '薄暮の庭の小道のそばで静かに光を放つ行灯。',
		scriptureReference: 'Philippians 4:6',
		scriptureReferenceJa: 'フィリピの信徒への手紙 4章6節',
		featured: false,
		order: 12,
	},
];

export const ARTWORK: ArtworkItem[] = artworkItems
	.map((item) => {
		const thumbnail = item.image.replace(/\.webp$/, '-640.webp');
		return {
			...item,
			thumbnail,
			srcset: `${thumbnail} 640w, ${item.image} ${item.imageWidth}w`,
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
