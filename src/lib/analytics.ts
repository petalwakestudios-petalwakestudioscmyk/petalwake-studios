import type { Locale } from '../i18n/routing.ts';

export const SAFE_ANALYTICS_EVENTS = [
	'japanese_homepage_viewed',
	'homepage_primary_cta_clicked',
	'for_tonight_state_selected',
	'discover_hope_question_opened',
	'discover_hope_view',
	'discover_hope_next_step',
	'letters_view',
	'letter_form_start',
	'letter_form_started',
	'letter_form_submit_success',
	'letter_form_submitted',
	'letter_form_submit_error',
	'line_panel_viewed',
	'line_click',
	'line_link_clicked',
	'ai_disclosure_expanded',
	'creative_process_opened',
	'language_switched',
	'prayer_interest',
	'jesus_question_interest',
	'bible_interest',
	'reflection_cta_click',
	'for_tonight_view',
	'letters_topic_card_opened',
	'letters_topic_page_viewed',
	'letters_write_cta_opened',
	'letters_write_intent_selected',
	'letters_related_topic_opened',
	'story_viewed',
	'story_read_started',
	'story_read_completed',
	'story_format_selected',
	'story_letter_bridge_clicked',
	'story_hope_bridge_clicked',
	'story_shared',
	// Outbound external reading click event (does NOT prove completed reads; zero PII collected)
	'manga_external_read',
	// Create With Petalwake pathway events (zero PII or submission content collected)
	'collaborate_view',
	'collaborate_form_start',
	'collaborate_submit_success',
	'collaborate_submit_error',
] as const;

export type SafeAnalyticsEvent = (typeof SAFE_ANALYTICS_EVENTS)[number];

export const SAFE_ANALYTICS_PROPERTY_KEYS = [
	'locale',
	'sourcePage',
	'sourceContentType',
	'sourceSlug',
	'ctaPlacement',
	'topicCategory',
	'questionId',
	'feelingState',
	'targetLocale',
	'title',
	'volume',
	'language',
	'destination',
	'source_page',
	'interestArea',
] as const;

export type SafeAnalyticsPropertyKey = (typeof SAFE_ANALYTICS_PROPERTY_KEYS)[number];

export interface SafeAnalyticsProperties {
	locale?: Locale;
	sourcePage?: string;
	sourceContentType?: string;
	sourceSlug?: string;
	ctaPlacement?: string;
	topicCategory?: string;
	questionId?: string;
	feelingState?: string;
	targetLocale?: string;
	title?: string;
	volume?: number | string;
	language?: Locale;
	destination?: string;
	source_page?: string;
	interestArea?: string;
}

const EVENT_SET = new Set<string>(SAFE_ANALYTICS_EVENTS);
const ALLOWED_PROP_SET = new Set<string>(SAFE_ANALYTICS_PROPERTY_KEYS);
const FORBIDDEN_PROP_PATTERN = /name|email|message|body|text|prayer|phone|ip|token|secret|lineid|portfolio|intro/i;

function sanitizeValue(value: unknown): string | undefined {
	const raw =
		typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
			? String(value)
			: typeof value === 'string'
				? value
				: undefined;
	if (raw === undefined) return undefined;
	const trimmed = raw.trim();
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
