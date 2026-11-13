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
	'/stories/',
	'/stories/the-pilgrim-of-the-eighth-station/',
	'/stories/the-keeper-of-the-green-sprout/',
	'/stories/the-constellation-of-empty-cups/',
	'/stories/the-shoot-beneath-the-frost/',
	'/stories/the-petal-and-the-current/',
	'/stories/from-familiarity-to-grace/',
	'/stories/abyss/',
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
