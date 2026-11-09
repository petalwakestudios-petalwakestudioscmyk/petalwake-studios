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

export const PREFERRED_LANGUAGES = ['ja', 'en', 'either'] as const;
export type PreferredLanguage = (typeof PREFERRED_LANGUAGES)[number];

export const RESPONSE_PREFERENCES = ['yes', 'no'] as const;
export type ResponsePreference = (typeof RESPONSE_PREFERENCES)[number];

export const CONTACT_RESPONSE_CODES = [
	'sent',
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
