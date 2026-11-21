import type { Locale } from '../i18n/routing';

export type MangaCoverStyle = 'rain' | 'petals' | 'light' | 'mountains' | 'letters' | 'sea';

/**
 * ============================================================================
 * PIXIV EXTERNAL FULL-VOLUME MANGA CONFIGURATION (SINGLE SOURCE OF TRUTH)
 * ============================================================================
 * Petalwake Studios remains the canonical editorial home for ISHI and future
 * manga works, while pixiv serves as the primary external destination for
 * reading complete volumes.
 *
 * INSERT FINAL PIXIV URL HERE once published:
 * Update `volume1Url` (and optionally `volume1UrlJa` if a separate Japanese
 * release URL exists) with the verified HTTPS pixiv URL, e.g.:
 *   volume1Url: 'https://www.pixiv.net/artworks/XXXXXXXX'
 *
 * Leave empty (`''`) while pending publication; components fail safely and
 * do not render broken links when unconfigured.
 */
export const PIXIV_PUBLICATIONS = {
	ishi: {
		title: 'ishi',
		volume: 1,
		destination: 'pixiv',
		/** Paste the verified English/shared pixiv Volume I URL here when ready: */
		volume1Url: '' as string,
		/** Optional Japanese-edition pixiv Volume I URL (falls back to volume1Url): */
		volume1UrlJa: '' as string,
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

export interface MangaProject {
	id: string;
	number: string;
	title: string;
	titleJa: string;
	category: 'original-manga';
	status: 'coming-soon' | 'available';
	coverStyle: MangaCoverStyle;
	coverImage?: string;
	coverWidth?: number;
	coverHeight?: number;
	coverAlt?: Partial<Record<Locale, string>>;
	description?: Partial<Record<Locale, string>>;
	href?: string;
}

export const MANGA_PROJECTS: MangaProject[] = [
	{
		id: 'ishi',
		number: '01',
		title: 'ISHI: Prologue 01, Silence',
		titleJa: 'ISHI 石：プロローグ01「静寂」',
		category: 'original-manga',
		status: 'available',
		coverStyle: 'light',
		coverImage: '/images/releases/ishi/ishi-bilingual-release.png',
		coverWidth: 1254,
		coverHeight: 1254,
		coverAlt: { en: 'ISHI: Prologue 01, Silence bilingual manga concept artwork', ja: '『ISHI 石』プロローグ01「静寂」英日版コンセプトアート' },
		description: {
			en: 'A quiet science-fiction mystery about isolation, memory, and a forgotten stone that responds to Ren. Currently shared as an AI-assisted concept prologue representing the project’s developing visual direction.',
			ja: '孤独、記憶、そしてレンに反応する忘れられた石をめぐる静かなSFミステリー。現在、本制作に向けた開発段階のビジュアル方向性を伝えるAI支援コンセプト・プロローグとして公開しています。',
		},
		href: '/featured-work/ishi/',
	},
	{ id: 'after-the-rain', number: '02', title: 'After the Rain', titleJa: '雨のあと', category: 'original-manga', status: 'coming-soon', coverStyle: 'rain' },
	{ id: 'petals-at-dawn', number: '03', title: 'Petals at Dawn', titleJa: '夜明けの花びら', category: 'original-manga', status: 'coming-soon', coverStyle: 'petals' },
	{ id: 'the-last-light', number: '04', title: 'The Last Light', titleJa: '最後の光', category: 'original-manga', status: 'coming-soon', coverStyle: 'light' },
	{ id: 'where-the-mountains-sleep', number: '05', title: 'Where the Mountains Sleep', titleJa: '山々が眠る場所', category: 'original-manga', status: 'coming-soon', coverStyle: 'mountains' },
	{ id: 'letters-never-sent', number: '06', title: 'Letters Never Sent', titleJa: '届かなかった手紙', category: 'original-manga', status: 'coming-soon', coverStyle: 'letters' },
	{ id: 'beyond-the-quiet-sea', number: '07', title: 'Beyond the Quiet Sea', titleJa: '静かな海の向こう', category: 'original-manga', status: 'coming-soon', coverStyle: 'sea' },
];
