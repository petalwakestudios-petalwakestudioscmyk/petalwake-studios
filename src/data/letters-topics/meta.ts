import { loadCmsCollection, type CmsLocale, type TranslationStatus } from '../../lib/cms-loader.ts';
import type { LettersTopicMeta, LettersTopicSlug, TopicContentByLocale } from './types.ts';

export interface LettersTopicRecord extends LettersTopicMeta {
	order?: number;
	publicationStatus?: 'published' | 'draft';
	publishedLanguages?: readonly CmsLocale[];
	translationStatus?: TranslationStatus;
	content: TopicContentByLocale;
}

async function loadRawLettersTopics(): Promise<LettersTopicRecord[]> {
	let globModules: Record<string, unknown> | null = null;
	try {
		globModules = import.meta.glob('../../../content/letters-topics/*.json', {
			eager: true,
			import: 'default',
		});
	} catch {
		globModules = null;
	}
	return loadCmsCollection<LettersTopicRecord>(globModules, '../../../content/letters-topics/', import.meta.url);
}

export const ALL_LETTERS_TOPIC_RECORDS: LettersTopicRecord[] = (await loadRawLettersTopics())
	.filter((item) => item.publicationStatus !== 'draft')
	.sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.slug.localeCompare(b.slug));

export const LETTERS_TOPIC_META: LettersTopicMeta[] = ALL_LETTERS_TOPIC_RECORDS.map((record) => ({
	slug: record.slug,
	title: record.title,
	subtitle: record.subtitle,
	image: record.image,
	related: record.related,
	contactCategory: record.contactCategory,
}));

export const LETTERS_TOPIC_META_BY_SLUG = Object.fromEntries(
	LETTERS_TOPIC_META.map((meta) => [meta.slug, meta]),
) as Record<LettersTopicSlug, LettersTopicMeta>;

export function isLettersTopicSlug(value: unknown): value is LettersTopicSlug {
	return typeof value === 'string' && Object.hasOwn(LETTERS_TOPIC_META_BY_SLUG, value);
}
