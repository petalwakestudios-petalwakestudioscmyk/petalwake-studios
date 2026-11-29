import { getAllStorySlugs } from '../data/stories/index.ts';
import { EDITORIAL_COLLECTIONS } from '../data/collections.ts';
import { PORTFOLIO_PROJECTS } from '../data/portfolio.ts';

export type Locale = 'en' | 'ja';

const legacyRouteAliases: Record<string, string> = {
	'/gospel/': '/discover-hope/',
	'/contact/': '/letters/',
};

const englishRoutes = new Set([
	'/',
	'/work/',
	'/films/',
	'/manga/',
	'/artwork/',
	'/collections/',
	'/featured-work/ishi/',
	'/work/the-last-winter/',
	'/about/',
	'/creative-process/',
	'/collaborate/',
	'/portfolio/',
	'/discover-hope/',
	'/letters/',
	'/for-tonight/',
	'/for-tonight/when-you-feel-alone/',
	'/privacy/',
	'/films/the-last-winter/',
	'/letters/loneliness/',
	'/letters/belonging/',
	'/letters/anxiety/',
	'/letters/loss/',
	'/letters/forgiveness/',
	'/letters/regret/',
	'/letters/hope/',
	'/letters/meaning/',
	'/letters/love/',
	'/letters/wounds/',
	'/letters/memory/',
	'/letters/home/',
	'/search/',
	'/stories/',
	...getAllStorySlugs().map((slug) => `/stories/${slug}/`),
	...EDITORIAL_COLLECTIONS.map((col) => `/collections/${col.slug}/`),
	...PORTFOLIO_PROJECTS.map((project) => `/portfolio/${project.slug}/`),
]);

const directoryFallbacks: readonly [string, string][] = [
	['/stories/', '/stories/'],
	['/collections/', '/collections/'],
	['/portfolio/', '/portfolio/'],
	['/letters/', '/letters/'],
	['/for-tonight/', '/for-tonight/'],
	['/work/', '/work/'],
	['/featured-work/', '/manga/'],
	['/manga/', '/manga/'],
	['/films/', '/work/'],
];

export function localeFromPath(pathname: string): Locale {
	return pathname === '/ja' || pathname.startsWith('/ja/') ? 'ja' : 'en';
}

export function localizedPath(pathname: string, locale: Locale): string {
	const rawEnglishPath = localeFromPath(pathname) === 'ja'
		? pathname.replace(/^\/ja(?=\/|$)/, '') || '/'
		: pathname;
	const normalizedEnglishPath =
		rawEnglishPath !== '/' && !rawEnglishPath.endsWith('/')
			? `${rawEnglishPath}/`
			: rawEnglishPath;
	const englishPath = legacyRouteAliases[normalizedEnglishPath] ?? normalizedEnglishPath;

	if (englishRoutes.has(englishPath)) {
		if (locale === 'en') return englishPath;
		return englishPath === '/' ? '/ja/' : `/ja${englishPath}`;
	}

	const directoryMatch = directoryFallbacks.find(([prefix]) => englishPath.startsWith(prefix));
	const fallbackEn = directoryMatch ? directoryMatch[1] : '/';
	if (locale === 'en') return fallbackEn;
	return fallbackEn === '/' ? '/ja/' : `/ja${fallbackEn}`;
}

export const pairedEnglishRoutes = [...englishRoutes].filter(
	(pathname) => pathname !== '/films/' && pathname !== '/films/the-last-winter/',
);

export interface SafeLettersContext {
	topic?: string;
	from?: string;
	type?: string;
	intent?: string;
	hash?: string;
}

const SAFE_SLUG_PATTERN = /^[a-z0-9-]{1,64}$/;

export function buildLettersHref(locale: Locale, context?: SafeLettersContext): string {
	const base = localizedPath('/letters/', locale);
	if (!context) return base;

	const params = new URLSearchParams();
	if (context.topic && SAFE_SLUG_PATTERN.test(context.topic)) {
		params.set('topic', context.topic);
	}
	if (context.from && SAFE_SLUG_PATTERN.test(context.from)) {
		params.set('from', context.from);
	}
	if (context.type && SAFE_SLUG_PATTERN.test(context.type)) {
		params.set('type', context.type);
	}
	if (context.intent && SAFE_SLUG_PATTERN.test(context.intent)) {
		params.set('intent', context.intent);
	}
	const query = params.toString();
	const pathWithQuery = query ? `${base}?${query}` : base;
	if (context.hash && SAFE_SLUG_PATTERN.test(context.hash)) {
		return `${pathWithQuery}#${context.hash}`;
	}
	return pathWithQuery;
}
