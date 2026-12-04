export const LETTER_TOPICS = [
	'work',
	'life',
	'anxiety_loneliness',
	'expectations',
	'faith',
	'jesus',
	'bible',
	'prayer',
	'business',
	'other',
] as const;

export const LEGACY_CONTACT_TOPICS = [
	'general',
	'ministry',
	'japan',
	'media',
	'collaboration',
] as const;

export const CONTACT_TOPICS = LETTER_TOPICS;

export type LetterTopic = (typeof LETTER_TOPICS)[number];
export type LegacyContactTopic = (typeof LEGACY_CONTACT_TOPICS)[number];
export type ContactTopic = LetterTopic | LegacyContactTopic;

export const SUBMISSION_TYPES = ['letter', 'collaborate'] as const;
export type SubmissionType = (typeof SUBMISSION_TYPES)[number];

export const COLLABORATION_INTEREST_AREAS = [
	'manga_comics',
	'writing_story',
	'illustration_design',
	'animation',
	'film_video',
	'music_sound',
	'voice_acting',
	'translation_localization',
	'editing',
	'other',
] as const;

export type CollaborationInterestArea = (typeof COLLABORATION_INTEREST_AREAS)[number];

export const COLLABORATION_TYPES = [
	'existing_project',
	'original_project',
	'creative_services',
	'creative_partnership',
	'not_sure',
] as const;

export type CollaborationType = (typeof COLLABORATION_TYPES)[number];

export const AVAILABILITY_OPTIONS = [
	'available_now',
	'within_1_3_months',
	'future_opportunities',
	'just_introducing',
] as const;

export type AvailabilityOption = (typeof AVAILABILITY_OPTIONS)[number];

export const LANGUAGE_PROFICIENCY_LEVELS = [
	'native',
	'fluent',
	'advanced',
	'intermediate',
	'basic',
	'learning',
] as const;

export type LanguageProficiency = (typeof LANGUAGE_PROFICIENCY_LEVELS)[number];

export const COMMUNICATION_METHODS = [
	'email',
	'text',
	'voice',
	'video',
	'flexible',
] as const;

export type CommunicationMethod = (typeof COMMUNICATION_METHODS)[number];

export const PREFERRED_LANGUAGES = ['ja', 'en', 'either'] as const;
export type PreferredLanguage = (typeof PREFERRED_LANGUAGES)[number];

export const COLLABORATION_PREFERRED_LANGUAGES = ['en', 'ja', 'either', 'other'] as const;
export type CollaborationPreferredLanguage = (typeof COLLABORATION_PREFERRED_LANGUAGES)[number];

export const RESPONSE_PREFERENCES = ['yes', 'no'] as const;
export type ResponsePreference = (typeof RESPONSE_PREFERENCES)[number];

export const WRITING_INTENTS = ['topic', 'faith', 'listen', 'anonymous'] as const;
export type WritingIntent = (typeof WRITING_INTENTS)[number];

export function normalizeHttpUrl(candidate: string): string | null {
	const trimmed = candidate.trim();
	if (!trimmed || trimmed.length > 300 || /[\s\r\n\0]/.test(trimmed)) return null;
	try {
		const parsed = new URL(trimmed);
		if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
		if (!parsed.hostname || !parsed.hostname.includes('.')) return null;
		return parsed.href;
	} catch {
		return null;
	}
}

export const CONTACT_RESPONSE_CODES = [
	'sent',
	'method_not_allowed',
	'origin_mismatch',
	'invalid_content_type',
	'invalid_content_length',
	'request_too_large',
	'malformed_request',
	'invalid_fields',
	'spam_detected',
	'invalid_name',
	'invalid_email',
	'invalid_language',
	'invalid_response_preference',
	'invalid_topic',
	'invalid_interest_area',
	'invalid_country',
	'invalid_primary_language',
	'invalid_additional_languages',
	'duplicate_language_selection',
	'invalid_preferred_language_other',
	'invalid_timezone',
	'invalid_communication_method',
	'invalid_collaboration_type',
	'invalid_availability',
	'invalid_languages',
	'invalid_portfolio_url',
	'collaboration_acknowledgment_required',
	'privacy_acknowledgment_required',
	'invalid_message',
	'duplicate_submission',
	'rate_limited',
	'rate_limit_unavailable',
	'captcha_missing',
	'captcha_invalid',
	'captcha_unavailable',
	'captcha_hostname_mismatch',
	'captcha_action_mismatch',
	'not_configured',
	'delivery_failed',
] as const;

export type ContactResponseCode = (typeof CONTACT_RESPONSE_CODES)[number];
