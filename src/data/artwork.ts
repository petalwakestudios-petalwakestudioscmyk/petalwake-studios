import featuredConfig from './featured.json' with { type: 'json' };
import { loadCmsCollection, type CmsLocale, type TranslationStatus } from '../lib/cms-loader.ts';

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
	publicationStatus?: 'published' | 'draft';
	publishedLanguages?: readonly CmsLocale[];
	translationStatus?: TranslationStatus;
}

type RawArtworkItem = Omit<ArtworkItem, 'thumbnail' | 'srcset'>;

async function loadRawArtwork(): Promise<RawArtworkItem[]> {
	let globModules: Record<string, unknown> | null = null;
	try {
		globModules = import.meta.glob('../../content/artwork/*.json', {
			eager: true,
			import: 'default',
		});
	} catch {
		globModules = null;
	}
	return loadCmsCollection<RawArtworkItem>(globModules, '../../content/artwork/', import.meta.url);
}

const rawArtworkItems = await loadRawArtwork();

export const ALL_ARTWORK: ArtworkItem[] = rawArtworkItems
	.map((item) => {
		const thumbnail = item.image.replace(/\.webp$/, '-640.webp');
		return {
			...item,
			scriptureReference: item.scriptureReference || undefined,
			scriptureReferenceJa: item.scriptureReferenceJa || undefined,
			reflection: item.reflection || undefined,
			reflectionJa: item.reflectionJa || undefined,
			thumbnail,
			srcset: `${thumbnail} 640w, ${item.image} ${item.imageWidth}w`,
		};
	})
	.sort((a, b) => a.order - b.order);

export const ARTWORK: ArtworkItem[] = ALL_ARTWORK.filter(
	(item) => item.publicationStatus !== 'draft',
);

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
