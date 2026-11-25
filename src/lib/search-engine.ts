import type { Locale } from '../i18n/routing';
import type { SearchFilterCategory, WorkRecord } from '../data/works';

export type WorkFilterCategory = Exclude<SearchFilterCategory, 'all'>;

export interface SearchIndexItem {
	id: string;
	translationKey: string;
	locale: Locale;
	title: string;
	subtitle?: string;
	synopsis: string;
	themes: readonly string[];
	contentType: string;
	editorialTier: 'creative' | 'reflection' | 'explicit-faith';
	filterCategory: WorkFilterCategory;
	path: string;
	readingMinutes?: number;
	runtime?: string;
	publishedAt?: string;
	revisedAt?: string;
	searchText: string;
}

export interface SearchMatchSpan {
	start: number;
	length: number;
}

export interface SearchExcerptSegment {
	text: string;
	highlighted: boolean;
}

export interface SearchResult {
	item: SearchIndexItem;
	score: number;
	excerptSegments: SearchExcerptSegment[];
}

export const SEARCH_FILTER_CATEGORIES: readonly WorkFilterCategory[] = [
	'film',
	'manga',
	'stories',
	'poetry',
	'reflections',
	'artwork',
];

/**
 * Normalizes English & Japanese text safely:
 * - NFKC converts full-width ASCII / half-width Katakana cleanly
 * - Katakana (U+30A1–U+30F6) -> Hiragana (U+3041–U+3096) for kana-insensitive Japanese search
 * - Lowercases Latin letters
 * - Strips decorative punctuation and collapses whitespace
 */
export function normalizeSearchText(input: string): string {
	const nfkc = input.normalize('NFKC').toLowerCase();
	let out = '';
	for (let i = 0; i < nfkc.length; i += 1) {
		const code = nfkc.charCodeAt(i);
		if (code >= 0x30a1 && code <= 0x30f6) {
			out += String.fromCharCode(code - 0x60);
		} else {
			out += nfkc[i];
		}
	}
	return out
		.replace(/[\u3000\s]+/g, ' ')
		.replace(/[.,/#!$%^&*;:{}=\-_`~()?「」『』、。・？！…“”‘’'"【】\[\]]+/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

export function extractQueryTokens(rawQuery: string): string[] {
	const normalized = normalizeSearchText(rawQuery);
	if (!normalized) return [];
	const parts = normalized.split(' ').filter(Boolean);
	return [...new Set(parts)];
}

export function extractCjkBigrams(input: string): string[] {
	const normalized = normalizeSearchText(input).replace(/\s+/g, '');
	const chars = Array.from(normalized);
	if (chars.length <= 1) return chars;
	const bigrams: string[] = [];
	for (let i = 0; i < chars.length - 1; i += 1) {
		bigrams.push(chars[i] + chars[i + 1]);
	}
	return bigrams;
}

function hasCjk(input: string): boolean {
	return /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/.test(input);
}

export function buildExcerptSegments(
	item: Pick<SearchIndexItem, 'synopsis' | 'searchText'>,
	rawQuery: string,
	maxLength = 156,
): SearchExcerptSegment[] {
	const trimmedQuery = rawQuery.trim();
	const source = item.synopsis && item.synopsis.length > 0 ? item.synopsis : item.searchText;
	if (!trimmedQuery) {
		const clipped = source.length > maxLength ? `${source.slice(0, maxLength - 1).trimEnd()}…` : source;
		return [{ text: clipped, highlighted: false }];
	}

	const candidates = [item.synopsis, item.searchText].filter(Boolean);
	const tokens = extractQueryTokens(trimmedQuery);
	const normalizedTerms = [normalizeSearchText(trimmedQuery), ...tokens].filter((t) => t.length > 0);

	for (const candidate of candidates) {
		const lowerCandidate = candidate.toLowerCase();
		let matchIndex = -1;
		let matchLength = 0;

		for (const term of normalizedTerms) {
			if (!term) continue;
			const directIdx = lowerCandidate.indexOf(term);
			if (directIdx !== -1) {
				matchIndex = directIdx;
				matchLength = term.length;
				break;
			}
			// Kana/NFKC normalized scan for exact substring offset
			const normCandidate = normalizeSearchText(candidate);
			const normIdx = normCandidate.indexOf(term);
			if (normIdx !== -1) {
				// Use raw candidate centered near proportional ratio
				const approxRatio = normIdx / Math.max(1, normCandidate.length);
				const approxStart = Math.max(0, Math.floor(approxRatio * candidate.length) - 42);
				const sliceEnd = Math.min(candidate.length, approxStart + maxLength);
				const prefix = approxStart > 0 ? '…' : '';
				const suffix = sliceEnd < candidate.length ? '…' : '';
				return [{ text: `${prefix}${candidate.slice(approxStart, sliceEnd).trim()}${suffix}`, highlighted: false }];
			}
		}

		if (matchIndex !== -1 && matchLength > 0) {
			const windowStart = Math.max(0, matchIndex - 48);
			const windowEnd = Math.min(candidate.length, windowStart + maxLength);
			const slice = candidate.slice(windowStart, windowEnd);
			const localMatchStart = matchIndex - windowStart;
			const prefix = windowStart > 0 ? '…' : '';
			const suffix = windowEnd < candidate.length ? '…' : '';

			const segments: SearchExcerptSegment[] = [];
			const beforeText = `${prefix}${slice.slice(0, localMatchStart)}`;
			if (beforeText) segments.push({ text: beforeText, highlighted: false });
			segments.push({ text: slice.slice(localMatchStart, localMatchStart + matchLength), highlighted: true });
			const afterText = `${slice.slice(localMatchStart + matchLength)}${suffix}`;
			if (afterText) segments.push({ text: afterText, highlighted: false });
			return segments;
		}
	}

	const fallback = source.length > maxLength ? `${source.slice(0, maxLength - 1).trimEnd()}…` : source;
	return [{ text: fallback, highlighted: false }];
}

export function buildSearchIndexItems(works: readonly WorkRecord[]): SearchIndexItem[] {
	return works
		.filter((work) => work.searchable && work.status === 'published')
		.map((work) => ({
			id: work.id,
			translationKey: work.translationKey,
			locale: work.locale,
			title: work.title,
			subtitle: work.subtitle,
			synopsis: work.synopsis,
			themes: work.themes,
			contentType: work.contentType,
			editorialTier: work.editorialTier,
			filterCategory: work.filterCategory,
			path: work.path,
			readingMinutes: work.readingMinutes,
			runtime: work.runtime,
			publishedAt: work.publishedAt,
			revisedAt: work.revisedAt,
			searchText: work.searchBody,
		}));
}

export interface SearchWorksOptions {
	locale?: Locale | 'all';
	category?: WorkFilterCategory | 'all';
}

export function searchWorks(
	items: readonly SearchIndexItem[],
	rawQuery: string,
	options: SearchWorksOptions = {},
): SearchResult[] {
	const { locale = 'en', category = 'all' } = options;
	const filtered = items.filter((item) => {
		if (locale !== 'all' && item.locale !== locale) return false;
		if (category !== 'all' && item.filterCategory !== category) return false;
		return true;
	});

	const normalizedQuery = normalizeSearchText(rawQuery);
	if (!normalizedQuery) {
		return filtered.map((item) => ({
			item,
			score: 1,
			excerptSegments: buildExcerptSegments(item, ''),
		}));
	}

	const tokens = extractQueryTokens(rawQuery);
	const cjkMode = hasCjk(normalizedQuery);
	const bigrams = cjkMode ? extractCjkBigrams(normalizedQuery) : [];

	const scored: SearchResult[] = [];

	for (const item of filtered) {
		const normTitle = normalizeSearchText(item.title);
		const normSubtitle = normalizeSearchText(item.subtitle ?? '');
		const normType = normalizeSearchText(item.contentType);
		const normThemes = normalizeSearchText(item.themes.join(' '));
		const normSynopsis = normalizeSearchText(item.synopsis);
		const normBody = normalizeSearchText(item.searchText);

		let score = 0;

		// Full phrase matches get strongest priority
		if (normTitle === normalizedQuery) score += 120;
		else if (normTitle.includes(normalizedQuery)) score += 75;
		if (normSubtitle.includes(normalizedQuery)) score += 45;
		if (normType.includes(normalizedQuery) || normThemes.includes(normalizedQuery)) score += 32;
		if (normSynopsis.includes(normalizedQuery)) score += 26;
		if (normBody.includes(normalizedQuery)) score += 16;

		// Token coverage scoring
		let matchedTokens = 0;
		for (const token of tokens) {
			let tokenMatched = false;
			if (normTitle.includes(token)) {
				score += 24;
				tokenMatched = true;
			}
			if (normSubtitle.includes(token)) {
				score += 14;
				tokenMatched = true;
			}
			if (normThemes.includes(token) || normType.includes(token)) {
				score += 10;
				tokenMatched = true;
			}
			if (normSynopsis.includes(token)) {
				score += 9;
				tokenMatched = true;
			}
			if (normBody.includes(token)) {
				score += 5;
				tokenMatched = true;
			}
			if (tokenMatched) matchedTokens += 1;
		}

		// CJK compact bigram assistance for Japanese queries without spaces
		if (cjkMode && bigrams.length > 0 && score === 0) {
			let bigramHits = 0;
			const combinedNoSpace = `${normTitle}${normSubtitle}${normSynopsis}${normBody}`.replace(/\s+/g, '');
			for (const bg of bigrams) {
				if (combinedNoSpace.includes(bg)) bigramHits += 1;
			}
			if (bigramHits === bigrams.length) {
				score += 18;
			} else if (bigrams.length >= 3 && bigramHits >= Math.ceil(bigrams.length * 0.7)) {
				score += bigramHits * 3;
			}
		}

		// Require all space-separated tokens when multi-word Latin query is given
		if (!cjkMode && tokens.length > 1 && matchedTokens < tokens.length) {
			score = 0;
		}

		if (score > 0) {
			scored.push({
				item,
				score,
				excerptSegments: buildExcerptSegments(item, rawQuery),
			});
		}
	}

	return scored.sort((a, b) => {
		if (b.score !== a.score) return b.score - a.score;
		return (b.item.publishedAt ?? '').localeCompare(a.item.publishedAt ?? '');
	});
}
