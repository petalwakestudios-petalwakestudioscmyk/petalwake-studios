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
	'/work/the-last-winter/',
	'/about/',
	'/creative-process/',
	'/discover-hope/',
	'/letters/',
	'/for-tonight/',
	'/for-tonight/when-you-feel-alone/',
	'/privacy/',
	'/films/the-last-winter/',
]);

export function localeFromPath(pathname: string): Locale {
	return pathname === '/ja' || pathname.startsWith('/ja/') ? 'ja' : 'en';
}

export function localizedPath(pathname: string, locale: Locale): string {
	const rawEnglishPath = localeFromPath(pathname) === 'ja'
		? pathname.replace(/^\/ja(?=\/|$)/, '') || '/'
		: pathname;
	const englishPath = legacyRouteAliases[rawEnglishPath] ?? rawEnglishPath;

	if (!englishRoutes.has(englishPath)) return locale === 'ja' ? '/ja/' : '/';
	if (locale === 'en') return englishPath;
	return englishPath === '/' ? '/ja/' : `/ja${englishPath}`;
}

export const pairedEnglishRoutes = [...englishRoutes].filter(
	(pathname) => pathname !== '/films/' && pathname !== '/films/the-last-winter/',
);

export interface SafeLettersContext {
	topic?: string;
	from?: string;
	type?: string;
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
	const query = params.toString();
	return query ? `${base}?${query}` : base;
}
