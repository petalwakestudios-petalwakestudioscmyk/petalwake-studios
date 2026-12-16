import type { Locale } from '../i18n/routing.ts';
import type { LetterTopic } from '../lib/contact-contract.ts';
import { loadCmsCollection, type CmsLocale, type TranslationStatus } from '../lib/cms-loader.ts';

export interface ForTonightArticleContent {
	title: string;
	subtitle: string;
	metaTitle: string;
	metaDescription: string;
	empatheticOpening: string[];
	reflectionHeading: string;
	reflection: string[];
	scriptureHeading: string;
	scriptureQuote: string;
	scriptureReference: string;
	scriptureNote: string;
	prayerHeading: string;
	prayerIntro: string;
	prayer: string;
}

export interface ForTonightEntry {
	slug:
		| 'when-you-cannot-sleep'
		| 'when-anxiety-feels-overwhelming'
		| 'when-you-feel-alone'
		| 'when-you-feel-like-you-failed'
		| 'when-expectations-feel-heavy'
		| 'when-you-feel-worthless';
	order: number;
	published: boolean;
	publicationStatus?: 'published' | 'draft';
	publishedLanguages?: readonly CmsLocale[];
	translationStatus?: TranslationStatus;
	letterTopic: LetterTopic;
	titles: Record<Locale, string>;
	summaries: Record<Locale, string>;
	content?: Record<Locale, ForTonightArticleContent>;
}

async function loadRawForTonight(): Promise<ForTonightEntry[]> {
	let globModules: Record<string, unknown> | null = null;
	try {
		globModules = import.meta.glob('../../content/for-tonight/*.json', {
			eager: true,
			import: 'default',
		});
	} catch {
		globModules = null;
	}
	return loadCmsCollection<ForTonightEntry>(globModules, '../../content/for-tonight/', import.meta.url);
}

export const FOR_TONIGHT_ENTRIES: ForTonightEntry[] = (await loadRawForTonight()).sort(
	(a, b) => a.order - b.order,
);

export function getPublishedForTonightEntries(): ForTonightEntry[] {
	return FOR_TONIGHT_ENTRIES.filter(
		(entry) => entry.published && entry.publicationStatus !== 'draft' && Boolean(entry.content),
	).sort((a, b) => a.order - b.order);
}

export function getForTonightEntry(slug: ForTonightEntry['slug']): ForTonightEntry | undefined {
	return FOR_TONIGHT_ENTRIES.find(
		(entry) => entry.slug === slug && entry.published && entry.publicationStatus !== 'draft',
	);
}
