import type { Locale } from '../i18n/routing.ts';

export function buildCanonicalShareUrl(origin: string, path: string): string {
	const safePath = path.startsWith('/') ? path : `/${path}`;
	return new URL(safePath, origin).href;
}

export function buildLineShareUrl(canonicalUrl: string): string {
	return `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(canonicalUrl)}`;
}

export function buildEmailShareUrl(title: string, description: string, canonicalUrl: string): string {
	const body = description ? `${description}\n\n${canonicalUrl}` : canonicalUrl;
	return `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
}

export function buildSharePayload(input: {
	origin: string;
	path: string;
	title: string;
	description?: string;
	locale: Locale;
}) {
	const url = buildCanonicalShareUrl(input.origin, input.path);
	const title = input.title;
	const text = input.description
		? input.locale === 'ja'
			? `${input.title} — ${input.description}`
			: `${input.title} — ${input.description}`
		: input.title;

	return {
		url,
		title,
		text,
		lineUrl: buildLineShareUrl(url),
		emailUrl: buildEmailShareUrl(title, text, url),
	};
}
