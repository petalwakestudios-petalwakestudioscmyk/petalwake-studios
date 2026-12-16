import type { Locale } from '../i18n/routing.ts';
import { loadCmsCollection, type CmsLocale, type TranslationStatus } from '../lib/cms-loader.ts';

export type MangaCoverStyle = 'rain' | 'petals' | 'light' | 'mountains' | 'letters' | 'sea';

export interface MangaChapterPage {
	pageNumber: number;
	imageEn: string;
	imageJa: string;
	altEn?: string;
	altJa?: string;
}

export interface MangaChapter {
	chapterNumber: number;
	slug: string;
	publicationStatus?: 'published' | 'draft';
	title: Record<Locale, string>;
	pages: MangaChapterPage[];
}

export interface MangaProject {
	id: string;
	slug?: string;
	number: string;
	order?: number;
	publicationStatus?: 'published' | 'draft';
	publishedLanguages?: readonly CmsLocale[];
	translationStatus?: TranslationStatus;
	title: string;
	titleJa: string;
	subtitle?: Partial<Record<Locale, string>>;
	category: 'original-manga';
	status: 'coming-soon' | 'available';
	coverStyle: MangaCoverStyle;
	readingDirection?: 'ltr' | 'rtl';
	coverImage?: string;
	coverWidth?: number;
	coverHeight?: number;
	coverAlt?: Partial<Record<Locale, string>>;
	description?: Partial<Record<Locale, string>>;
	href?: string;
	pixivUrl?: string;
	pixivUrlJa?: string;
	chapters?: MangaChapter[];
}

async function loadRawManga(): Promise<MangaProject[]> {
	let globModules: Record<string, unknown> | null = null;
	try {
		globModules = import.meta.glob('../../content/manga/*.json', {
			eager: true,
			import: 'default',
		});
	} catch {
		globModules = null;
	}
	return loadCmsCollection<MangaProject>(globModules, '../../content/manga/', import.meta.url);
}

export const ALL_MANGA_PROJECTS: MangaProject[] = (await loadRawManga()).sort(
	(a, b) => (a.order ?? Number(a.number) ?? 0) - (b.order ?? Number(b.number) ?? 0),
);

export const MANGA_PROJECTS: MangaProject[] = ALL_MANGA_PROJECTS.filter(
	(project) => project.publicationStatus !== 'draft',
);

const ishiRecord = ALL_MANGA_PROJECTS.find((p) => p.id === 'ishi');

export const PIXIV_PUBLICATIONS = {
	ishi: {
		title: 'ishi',
		volume: 1,
		destination: 'pixiv',
		volume1Url: ishiRecord?.pixivUrl ?? '',
		volume1UrlJa: ishiRecord?.pixivUrlJa ?? '',
	},
} as const;

export type PixivPublicationId = keyof typeof PIXIV_PUBLICATIONS;

export function resolvePixivUrl(candidate: string | null | undefined): string | null {
	if (!candidate) return null;
	const trimmed = candidate.trim();
	if (!trimmed) return null;
	try {
		const parsed = new URL(trimmed);
		if (parsed.protocol !== 'https:') return null;
		const host = parsed.hostname.toLowerCase();
		if (host !== 'pixiv.net' && !host.endsWith('.pixiv.net')) return null;
		if (!parsed.pathname || parsed.pathname === '/') return null;
		return parsed.href;
	} catch {
		return null;
	}
}

export function getConfiguredPixivUrl(workId: PixivPublicationId, locale: Locale = 'en'): string | null {
	const entry = PIXIV_PUBLICATIONS[workId];
	if (!entry) return null;
	const preferred = locale === 'ja' ? (entry.volume1UrlJa || entry.volume1Url) : entry.volume1Url;
	return resolvePixivUrl(preferred);
}
