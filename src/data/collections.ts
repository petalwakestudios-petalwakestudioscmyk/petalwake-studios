import type { Locale } from '../i18n/routing.ts';
import type { LocalizedText } from './letters-topics/types.ts';
import { loadCmsCollection, type CmsLocale, type TranslationStatus } from '../lib/cms-loader.ts';

export type CollectionKind = 'fiction-collection' | 'manga-series' | 'film-archive' | 'visual-art';

export interface EditorialCollection {
	id: string;
	slug: string;
	order?: number;
	publicationStatus?: 'published' | 'draft';
	publishedLanguages?: readonly CmsLocale[];
	translationStatus?: TranslationStatus;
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

async function loadRawCollections(): Promise<EditorialCollection[]> {
	let globModules: Record<string, unknown> | null = null;
	try {
		globModules = import.meta.glob('../../content/collections/*.json', {
			eager: true,
			import: 'default',
		});
	} catch {
		globModules = null;
	}
	return loadCmsCollection<EditorialCollection>(globModules, '../../content/collections/', import.meta.url);
}

export const ALL_COLLECTIONS: readonly EditorialCollection[] = (await loadRawCollections()).sort(
	(a, b) => (a.order ?? 0) - (b.order ?? 0) || a.slug.localeCompare(b.slug),
);

export const EDITORIAL_COLLECTIONS: readonly EditorialCollection[] = ALL_COLLECTIONS.filter(
	(col) => col.publicationStatus !== 'draft',
);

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
