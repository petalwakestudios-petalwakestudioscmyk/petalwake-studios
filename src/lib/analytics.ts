import type { Locale } from '../i18n/routing.ts';

export const SAFE_ANALYTICS_EVENTS = [
	'discover_hope_view',
	'discover_hope_next_step',
	'letters_view',
	'letter_form_start',
	'letter_form_submit_success',
	'letter_form_submit_error',
	'line_click',
	'prayer_interest',
	'jesus_question_interest',
	'bible_interest',
	'reflection_cta_click',
	'for_tonight_view',
] as const;

export type SafeAnalyticsEvent = (typeof SAFE_ANALYTICS_EVENTS)[number];

export const SAFE_ANALYTICS_PROPERTY_KEYS = [
	'locale',
	'sourcePage',
	'sourceContentType',
	'sourceSlug',
	'ctaPlacement',
	'topicCategory',
] as const;

export type SafeAnalyticsPropertyKey = (typeof SAFE_ANALYTICS_PROPERTY_KEYS)[number];

export interface SafeAnalyticsProperties {
	locale?: Locale;
	sourcePage?: string;
	sourceContentType?: string;
	sourceSlug?: string;
	ctaPlacement?: string;
	topicCategory?: string;
}

const EVENT_SET = new Set<string>(SAFE_ANALYTICS_EVENTS);
const ALLOWED_PROP_SET = new Set<string>(SAFE_ANALYTICS_PROPERTY_KEYS);
const FORBIDDEN_PROP_PATTERN = /name|email|message|body|text|prayer|phone|ip|token|secret/i;

function sanitizeValue(value: unknown): string | undefined {
	if (typeof value !== 'string') return undefined;
	const trimmed = value.trim();
	if (!trimmed || trimmed.length > 80) return undefined;
	if (trimmed.includes('@') || /\s{2,}/.test(trimmed)) return undefined;
	return trimmed.replace(/[^\w\-/:.?=]/g, '').slice(0, 80) || undefined;
}

export function sanitizeAnalyticsPayload(
	eventName: string,
	rawProps?: Record<string, unknown>,
): { event: SafeAnalyticsEvent; props: Record<string, string> } | null {
	if (!EVENT_SET.has(eventName)) return null;
	const props: Record<string, string> = {};
	if (rawProps && typeof rawProps === 'object') {
		for (const [key, value] of Object.entries(rawProps)) {
			if (FORBIDDEN_PROP_PATTERN.test(key)) continue;
			if (!ALLOWED_PROP_SET.has(key)) continue;
			const clean = sanitizeValue(value);
			if (clean) props[key] = clean;
		}
	}
	return { event: eventName as SafeAnalyticsEvent, props };
}

export function trackPetalwakeEvent(
	eventName: SafeAnalyticsEvent,
	rawProps?: SafeAnalyticsProperties & Record<string, unknown>,
): boolean {
	const sanitized = sanitizeAnalyticsPayload(eventName, rawProps);
	if (!sanitized || typeof window === 'undefined') return false;

	window.dispatchEvent(
		new CustomEvent('petalwake:analytics', {
			detail: sanitized,
		}),
	);

	const win = window as unknown as {
		plausible?: (event: string, options?: { props?: Record<string, string> }) => void;
		umami?: { track?: (event: string, props?: Record<string, string>) => void };
		zaraz?: { track?: (event: string, props?: Record<string, string>) => void };
	};

	try {
		if (typeof win.plausible === 'function') {
			win.plausible(sanitized.event, { props: sanitized.props });
		} else if (typeof win.umami?.track === 'function') {
			win.umami.track(sanitized.event, sanitized.props);
		} else if (typeof win.zaraz?.track === 'function') {
			win.zaraz.track(sanitized.event, sanitized.props);
		}
	} catch {
		// Analytics must never interrupt visitor navigation or conversation flows.
	}

	return true;
}
