import {
	AVAILABILITY_OPTIONS,
	COLLABORATION_INTEREST_AREAS,
	COLLABORATION_PREFERRED_LANGUAGES,
	COLLABORATION_TYPES,
	COMMUNICATION_METHODS,
	LANGUAGE_PROFICIENCY_LEVELS,
	PREFERRED_LANGUAGES,
	RESPONSE_PREFERENCES,
	WRITING_INTENTS,
	normalizeHttpUrl,
	type AvailabilityOption,
	type CollaborationInterestArea,
	type CollaborationPreferredLanguage,
	type CollaborationType,
	type CommunicationMethod,
	type ContactResponseCode,
	type ContactTopic,
	type LanguageProficiency,
	type PreferredLanguage,
	type ResponsePreference,
	type WritingIntent,
} from '../lib/contact-contract.ts';
import {
	getCountryDisplayName,
	getLanguageDisplayName,
	isValidCountryCode,
	isValidLanguageCode,
	isValidTimezone,
} from '../lib/collaboration-data.ts';
import {
	availabilityLabels,
	collaborationInterestLabels,
	collaborationPreferredLanguageLabels,
	collaborationTypeLabels,
	communicationMethodLabels,
	languageProficiencyLabels,
} from '../i18n/contact-topics.ts';
import { CONTACT_ROUTING, getContactDestination } from './contact-routing.ts';

const MAX_REQUEST_BYTES = 16_384;
const MAX_NAME_LENGTH = 120;
const MAX_EMAIL_LENGTH = 254;
const MAX_LANGUAGES_LENGTH = 120;
const MAX_PREFERRED_LANGUAGE_OTHER_LENGTH = 80;
const MAX_ADDITIONAL_LANGUAGES = 15;
const MAX_MESSAGE_LENGTH = 2_500;
const MAX_TOKEN_LENGTH = 2_048;
const MAX_CONTEXT_LENGTH = 120;
const MIN_ELAPSED_MS = 600;
const SITEVERIFY_TIMEOUT_MS = 5_000;
const RESEND_TIMEOUT_MS = 10_000;
const EXPECTED_ACTIONS = new Set(['contact', 'collaborate']);
const PRODUCTION_HOSTNAMES = new Set(['petalwakestudios.com', 'www.petalwakestudios.com']);
const ALLOWED_FIELDS = new Set([
	'submissionType',
	'writingIntent',
	'name',
	'email',
	'country',
	'primaryLanguage',
	'additionalLanguages',
	'preferredLanguage',
	'preferredLanguageOther',
	'timezone',
	'communicationMethod',
	'topic',
	'interestArea',
	'interestAreas',
	'collaborationType',
	'availability',
	'languages',
	'portfolioUrl',
	'collaborationAcknowledged',
	'privacyAcknowledged',
	'message',
	'wantsResponse',
	'sourceWork',
	'sourceType',
	'sourcePath',
	'elapsedMs',
	'submissionId',
	'website',
	'cf-turnstile-response',
]);

const WRITING_INTENT_LABELS: Record<WritingIntent, string> = {
	topic: 'Talk about this topic',
	faith: 'Question about Christianity',
	listen: 'Just want someone to listen',
	anonymous: 'Send anonymously',
};

const COLLABORATE_ONLY_FIELDS = new Set([
	'country',
	'primaryLanguage',
	'additionalLanguages',
	'preferredLanguageOther',
	'timezone',
	'communicationMethod',
	'interestArea',
	'interestAreas',
	'collaborationType',
	'availability',
	'languages',
	'portfolioUrl',
	'collaborationAcknowledged',
	'privacyAcknowledged',
]);

const DANGEROUS_MARKUP_PATTERN =
	/<\s*\/?\s*(?:script|iframe|object|embed|svg|img|style|link|meta|form|input|button)\b|javascript\s*:|data\s*:\s*text\/html|\bon(?:error|load|click|mouseover|focus|blur|submit)\s*=/i;
const CONTROL_CHAR_PATTERN = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;
const HEADER_INJECTION_PATTERN = /[\r\n\0]/;
const SAFE_CONTEXT_PATTERN = /^[a-zA-Z0-9/_:?=&.\- ]{1,120}$/;
const SAFE_SUBMISSION_ID_PATTERN = /^[a-zA-Z0-9_-]{8,80}$/;

const recentSubmissionIds = new Set<string>();

export function resetRecentSubmissionsForTest() {
	recentSubmissionIds.clear();
}

export interface ContactEnvironment {
	CONTACT_RATE_LIMITER?: Pick<RateLimit, 'limit'>;
	ENVIRONMENT?: string;
	TURNSTILE_SECRET_KEY?: string;
	RESEND_API_KEY?: string;
	RESEND_FROM_EMAIL?: string;
	TURNSTILE_ALLOWED_HOSTNAMES?: string;
}

interface TurnstileResult {
	success?: boolean;
	hostname?: string;
	action?: string;
	'error-codes'?: string[];
}

function jsonResponse(status: number, code: ContactResponseCode, extraHeaders?: Record<string, string>) {
	return new Response(JSON.stringify({ code }), {
		status,
		headers: {
			'Content-Type': 'application/json; charset=utf-8',
			'Cache-Control': 'no-store',
			'X-Content-Type-Options': 'nosniff',
			'X-Frame-Options': 'DENY',
			'Referrer-Policy': 'no-referrer',
			'Cross-Origin-Resource-Policy': 'same-origin',
			'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
			...extraHeaders,
		},
	});
}

export function methodNotAllowedContactResponse() {
	return jsonResponse(405, 'method_not_allowed', { Allow: 'POST' });
}

function isAllowedContentType(contentType: string | null) {
	if (!contentType) return false;
	const mediaType = contentType.split(';', 1)[0].trim().toLowerCase();
	return mediaType === 'multipart/form-data' || mediaType === 'application/x-www-form-urlencoded';
}

async function readBoundedBody(request: Request) {
	const reader = request.body?.getReader();
	if (!reader) return { bytes: new Uint8Array(), tooLarge: false };

	const chunks: Uint8Array[] = [];
	let size = 0;
	try {
		while (true) {
			const { done, value } = await reader.read();
			if (done) break;
			size += value.byteLength;
			if (size > MAX_REQUEST_BYTES) {
				await reader.cancel();
				return { bytes: new Uint8Array(), tooLarge: true };
			}
			chunks.push(value);
		}
	} finally {
		reader.releaseLock();
	}

	const bytes = new Uint8Array(size);
	let offset = 0;
	for (const chunk of chunks) {
		bytes.set(chunk, offset);
		offset += chunk.byteLength;
	}
	return { bytes, tooLarge: false };
}

function getAllowedHostnames(env: ContactEnvironment) {
	if (env.ENVIRONMENT === 'production') return PRODUCTION_HOSTNAMES;
	const configured = env.TURNSTILE_ALLOWED_HOSTNAMES
		?.split(',')
		.map((hostname) => hostname.trim().toLowerCase())
		.filter(Boolean);
	return new Set(configured?.length ? configured : [
		...PRODUCTION_HOSTNAMES,
		'localhost',
		'127.0.0.1',
		'::1',
	]);
}

function isValidSameOriginHeader(request: Request, requestUrl: URL): boolean {
	const secFetchSite = request.headers.get('sec-fetch-site')?.trim().toLowerCase();
	if (secFetchSite === 'cross-site') {
		return false;
	}

	const originHeader = request.headers.get('origin')?.trim();
	if (originHeader) {
		try {
			const parsedOrigin = new URL(originHeader);
			if (parsedOrigin.origin !== requestUrl.origin) {
				return false;
			}
		} catch {
			return false;
		}
	}

	return true;
}

function readFormFields(formData: FormData) {
	const values = new Map<string, string>();
	for (const [key, value] of formData.entries()) {
		if (!ALLOWED_FIELDS.has(key) || values.has(key) || typeof value !== 'string') return undefined;
		values.set(key, value.trim());
	}
	return values;
}

function sanitizePlainText(input: string): string {
	return input.replaceAll('<', '‹').replaceAll('>', '›');
}

async function verifyTurnstile(
	token: string,
	secret: string,
	clientIp: string,
	expectedHostname: string,
	expectedAction: 'contact' | 'collaborate',
	fetcher: typeof fetch,
) {
	try {
		const response = await fetcher('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ secret, response: token, remoteip: clientIp }),
			signal: AbortSignal.timeout(SITEVERIFY_TIMEOUT_MS),
		});
		if (!response.ok) return { code: 'captcha_unavailable' as const };

		let result: TurnstileResult;
		try {
			result = await response.json() as TurnstileResult;
		} catch {
			return { code: 'captcha_unavailable' as const };
		}
		if (result.success !== true) return { code: 'captcha_invalid' as const };
		if (typeof result.hostname !== 'string' || result.hostname.toLowerCase() !== expectedHostname) {
			return { code: 'captcha_hostname_mismatch' as const };
		}
		if (
			typeof result.action !== 'string'
			|| !EXPECTED_ACTIONS.has(result.action)
			|| result.action !== expectedAction
		) {
			return { code: 'captcha_action_mismatch' as const };
		}
		return { code: undefined };
	} catch {
		return { code: 'captcha_unavailable' as const };
	}
}

function parseInterestAreas(rawInterestAreas: string, rawLegacyInterestArea: string): CollaborationInterestArea[] | null {
	let candidates: string[] = [];
	if (rawInterestAreas) {
		if (rawInterestAreas.startsWith('[')) {
			try {
				const parsed = JSON.parse(rawInterestAreas);
				if (!Array.isArray(parsed)) return null;
				candidates = parsed.map((item) => (typeof item === 'string' ? item.trim() : ''));
			} catch {
				return null;
			}
		} else {
			candidates = rawInterestAreas.split(',').map((item) => item.trim()).filter(Boolean);
		}
	} else if (rawLegacyInterestArea) {
		candidates = [rawLegacyInterestArea.trim()];
	}

	if (candidates.length === 0 || candidates.length > COLLABORATION_INTEREST_AREAS.length) {
		return null;
	}

	const unique = new Set<CollaborationInterestArea>();
	for (const candidate of candidates) {
		if (!COLLABORATION_INTEREST_AREAS.includes(candidate as CollaborationInterestArea)) {
			return null;
		}
		unique.add(candidate as CollaborationInterestArea);
	}
	return Array.from(unique);
}

interface AdditionalLanguageEntry {
	language: string;
	proficiency: LanguageProficiency;
}

function parseAdditionalLanguages(
	raw: string,
	primaryLanguage: string,
): { entries: AdditionalLanguageEntry[]; error?: 'invalid_additional_languages' | 'duplicate_language_selection' } {
	if (!raw) return { entries: [] };
	let parsed: unknown;
	try {
		parsed = JSON.parse(raw);
	} catch {
		return { entries: [], error: 'invalid_additional_languages' };
	}
	if (!Array.isArray(parsed) || parsed.length > MAX_ADDITIONAL_LANGUAGES) {
		return { entries: [], error: 'invalid_additional_languages' };
	}

	const seen = new Set<string>([primaryLanguage.toLowerCase()]);
	const entries: AdditionalLanguageEntry[] = [];
	for (const item of parsed) {
		if (!item || typeof item !== 'object') {
			return { entries: [], error: 'invalid_additional_languages' };
		}
		const lang = typeof (item as { language?: unknown }).language === 'string'
			? (item as { language: string }).language.trim().toLowerCase()
			: '';
		const proficiency = typeof (item as { proficiency?: unknown }).proficiency === 'string'
			? (item as { proficiency: string }).proficiency.trim().toLowerCase()
			: '';
		if (!isValidLanguageCode(lang) || !LANGUAGE_PROFICIENCY_LEVELS.includes(proficiency as LanguageProficiency)) {
			return { entries: [], error: 'invalid_additional_languages' };
		}
		if (seen.has(lang)) {
			return { entries: [], error: 'duplicate_language_selection' };
		}
		seen.add(lang);
		entries.push({ language: lang, proficiency: proficiency as LanguageProficiency });
	}
	return { entries };
}

export async function handleContactPost(
	request: Request,
	env: ContactEnvironment,
	fetcher: typeof fetch = fetch,
) {
	if (request.method.toUpperCase() !== 'POST') {
		return methodNotAllowedContactResponse();
	}

	if (!isAllowedContentType(request.headers.get('content-type'))) {
		return jsonResponse(415, 'invalid_content_type');
	}

	const contentLength = request.headers.get('content-length');
	if (contentLength !== null) {
		if (!/^\d+$/.test(contentLength)) return jsonResponse(400, 'invalid_content_length');
		if (Number(contentLength) > MAX_REQUEST_BYTES) return jsonResponse(413, 'request_too_large');
	}

	let requestUrl: URL;
	try {
		requestUrl = new URL(request.url);
	} catch {
		return jsonResponse(400, 'malformed_request');
	}
	const requestHostname = requestUrl.hostname.toLowerCase();
	const allowedHostnames = getAllowedHostnames(env);
	if (!allowedHostnames.has(requestHostname)) {
		return jsonResponse(400, 'captcha_hostname_mismatch');
	}
	if (!isValidSameOriginHeader(request, requestUrl)) {
		return jsonResponse(403, 'origin_mismatch');
	}

	const clientIp = request.headers.get('cf-connecting-ip')?.trim();
	if (!clientIp || clientIp.length > 64) return jsonResponse(503, 'rate_limit_unavailable');
	if (!env.CONTACT_RATE_LIMITER) return jsonResponse(503, 'rate_limit_unavailable');
	try {
		const { success } = await env.CONTACT_RATE_LIMITER.limit({ key: clientIp });
		if (!success) return jsonResponse(429, 'rate_limited');
	} catch {
		return jsonResponse(503, 'rate_limit_unavailable');
	}

	let body: Awaited<ReturnType<typeof readBoundedBody>>;
	try {
		body = await readBoundedBody(request);
	} catch {
		return jsonResponse(400, 'malformed_request');
	}
	if (body.tooLarge) return jsonResponse(413, 'request_too_large');

	let formData: FormData;
	try {
		formData = await new Request(request.url, {
			method: 'POST',
			headers: request.headers,
			body: body.bytes,
		}).formData();
	} catch {
		return jsonResponse(400, 'malformed_request');
	}
	const fields = readFormFields(formData);
	if (!fields) return jsonResponse(400, 'invalid_fields');

	const submissionType = fields.get('submissionType') || 'letter';
	if (submissionType !== 'letter' && submissionType !== 'collaborate') {
		return jsonResponse(400, 'invalid_fields');
	}
	const isCollaborate = submissionType === 'collaborate';

	if (!isCollaborate) {
		for (const field of COLLABORATE_ONLY_FIELDS) {
			if (fields.has(field)) return jsonResponse(400, 'invalid_fields');
		}
	}

	const name = fields.get('name') ?? '';
	const email = fields.get('email') ?? '';
	const rawCountry = fields.get('country') ?? '';
	const rawPrimaryLanguage = fields.get('primaryLanguage') ?? '';
	const rawAdditionalLanguages = fields.get('additionalLanguages') ?? '';
	const rawWritingIntent = fields.get('writingIntent') ?? '';
	const rawPreferredLanguage = fields.get('preferredLanguage') ?? '';
	const preferredLanguageOther = fields.get('preferredLanguageOther') ?? '';
	const rawTimezone = fields.get('timezone') ?? '';
	const rawCommunicationMethod = fields.get('communicationMethod') ?? '';
	const rawWantsResponse = fields.get('wantsResponse') ?? '';
	const topic = fields.get('topic') ?? '';
	const rawInterestArea = fields.get('interestArea') ?? '';
	const rawInterestAreas = fields.get('interestAreas') ?? '';
	const rawCollaborationType = fields.get('collaborationType') ?? '';
	const rawAvailability = fields.get('availability') ?? '';
	const languages = fields.get('languages') ?? '';
	const portfolioUrlRaw = fields.get('portfolioUrl') ?? '';
	const collaborationAcknowledged = fields.get('collaborationAcknowledged') ?? '';
	const privacyAcknowledged = fields.get('privacyAcknowledged') ?? '';
	const message = fields.get('message') ?? '';
	const sourceWork = fields.get('sourceWork') ?? '';
	const sourceType = fields.get('sourceType') ?? '';
	const sourcePath = fields.get('sourcePath') ?? '';
	const elapsedMs = fields.get('elapsedMs') ?? '';
	const submissionId = fields.get('submissionId') ?? '';
	const honeypot = fields.get('website') ?? '';
	const token = fields.get('cf-turnstile-response') ?? '';

	if (honeypot) return jsonResponse(400, 'spam_detected');

	if (elapsedMs) {
		if (!/^\d{1,10}$/.test(elapsedMs) || Number(elapsedMs) < MIN_ELAPSED_MS) {
			return jsonResponse(400, 'spam_detected');
		}
	}

	if (submissionId) {
		if (!SAFE_SUBMISSION_ID_PATTERN.test(submissionId)) {
			return jsonResponse(400, 'invalid_fields');
		}
		if (recentSubmissionIds.has(submissionId)) {
			return jsonResponse(409, 'duplicate_submission');
		}
	}

	if (
		(isCollaborate && !name)
		|| name.length > MAX_NAME_LENGTH
		|| HEADER_INJECTION_PATTERN.test(name)
		|| CONTROL_CHAR_PATTERN.test(name)
		|| DANGEROUS_MARKUP_PATTERN.test(name)
	) {
		return jsonResponse(400, 'invalid_name');
	}

	if (rawWritingIntent && (isCollaborate || !WRITING_INTENTS.includes(rawWritingIntent as WritingIntent))) {
		return jsonResponse(400, 'invalid_fields');
	}
	const writingIntent: WritingIntent | '' = rawWritingIntent as WritingIntent | '';

	const preferredLanguage = isCollaborate
		? (rawPreferredLanguage
			? (COLLABORATION_PREFERRED_LANGUAGES.includes(rawPreferredLanguage as CollaborationPreferredLanguage)
				? (rawPreferredLanguage as CollaborationPreferredLanguage)
				: (null as never))
			: 'either')
		: (rawPreferredLanguage
			? (PREFERRED_LANGUAGES.includes(rawPreferredLanguage as PreferredLanguage)
				? (rawPreferredLanguage as PreferredLanguage)
				: (null as never))
			: 'either');
	if (!preferredLanguage) return jsonResponse(400, 'invalid_language');

	const wantsResponse: ResponsePreference = isCollaborate
		? 'yes'
		: rawWantsResponse
			? (RESPONSE_PREFERENCES.includes(rawWantsResponse as ResponsePreference)
				? (rawWantsResponse as ResponsePreference)
				: (null as never))
			: writingIntent === 'anonymous' || writingIntent === 'listen'
				? 'no'
				: 'yes';
	if (!wantsResponse) return jsonResponse(400, 'invalid_response_preference');

	const emailRequired = isCollaborate || wantsResponse === 'yes';
	if (emailRequired && !email) {
		return jsonResponse(400, 'invalid_email');
	}
	if (
		email
		&& (
			email.length > MAX_EMAIL_LENGTH
			|| HEADER_INJECTION_PATTERN.test(email)
			|| !/^[^\s@\r\n]+@[^\s@\r\n]+\.[^\s@\r\n]+$/.test(email)
		)
	) {
		return jsonResponse(400, 'invalid_email');
	}

	let normalizedPortfolioUrl = '';
	let normalizedCountry = '';
	let normalizedPrimaryLanguage = '';
	let parsedAdditionalLanguages: AdditionalLanguageEntry[] = [];
	let parsedInterestAreas: CollaborationInterestArea[] = [];
	let normalizedCollaborationType: CollaborationType | '' = '';
	let normalizedAvailability: AvailabilityOption | '' = '';
	let normalizedTimezone = '';
	let normalizedCommunicationMethod: CommunicationMethod | '' = '';
	let normalizedPreferredLanguageOther = '';

	if (isCollaborate) {
		if (!rawCountry || !isValidCountryCode(rawCountry)) {
			return jsonResponse(400, 'invalid_country');
		}
		normalizedCountry = rawCountry.trim().toUpperCase();

		if (!rawPrimaryLanguage || !isValidLanguageCode(rawPrimaryLanguage)) {
			return jsonResponse(400, 'invalid_primary_language');
		}
		normalizedPrimaryLanguage = rawPrimaryLanguage.trim().toLowerCase();

		if (rawAdditionalLanguages) {
			const parsedAdd = parseAdditionalLanguages(rawAdditionalLanguages, normalizedPrimaryLanguage);
			if (parsedAdd.error) {
				return jsonResponse(400, parsedAdd.error);
			}
			parsedAdditionalLanguages = parsedAdd.entries;
		}

		if (preferredLanguage === 'other') {
			if (
				!preferredLanguageOther
				|| preferredLanguageOther.length > MAX_PREFERRED_LANGUAGE_OTHER_LENGTH
				|| HEADER_INJECTION_PATTERN.test(preferredLanguageOther)
				|| CONTROL_CHAR_PATTERN.test(preferredLanguageOther)
				|| DANGEROUS_MARKUP_PATTERN.test(preferredLanguageOther)
			) {
				return jsonResponse(400, 'invalid_preferred_language_other');
			}
			normalizedPreferredLanguageOther = preferredLanguageOther;
		}

		if (rawTimezone) {
			if (!isValidTimezone(rawTimezone)) {
				return jsonResponse(400, 'invalid_timezone');
			}
			normalizedTimezone = rawTimezone.trim();
		}

		if (rawCommunicationMethod) {
			if (!COMMUNICATION_METHODS.includes(rawCommunicationMethod as CommunicationMethod)) {
				return jsonResponse(400, 'invalid_communication_method');
			}
			normalizedCommunicationMethod = rawCommunicationMethod as CommunicationMethod;
		}

		const interestList = parseInterestAreas(rawInterestAreas, rawInterestArea);
		if (!interestList) {
			return jsonResponse(400, 'invalid_interest_area');
		}
		parsedInterestAreas = interestList;

		if (!COLLABORATION_TYPES.includes(rawCollaborationType as CollaborationType)) {
			return jsonResponse(400, 'invalid_collaboration_type');
		}
		normalizedCollaborationType = rawCollaborationType as CollaborationType;

		if (rawAvailability) {
			if (!AVAILABILITY_OPTIONS.includes(rawAvailability as AvailabilityOption)) {
				return jsonResponse(400, 'invalid_availability');
			}
			normalizedAvailability = rawAvailability as AvailabilityOption;
		}

		if (
			languages.length > MAX_LANGUAGES_LENGTH
			|| HEADER_INJECTION_PATTERN.test(languages)
			|| CONTROL_CHAR_PATTERN.test(languages)
			|| DANGEROUS_MARKUP_PATTERN.test(languages)
		) {
			return jsonResponse(400, 'invalid_languages');
		}
		if (portfolioUrlRaw) {
			if (
				HEADER_INJECTION_PATTERN.test(portfolioUrlRaw)
				|| CONTROL_CHAR_PATTERN.test(portfolioUrlRaw)
				|| DANGEROUS_MARKUP_PATTERN.test(portfolioUrlRaw)
			) {
				return jsonResponse(400, 'invalid_portfolio_url');
			}
			const cleanUrl = normalizeHttpUrl(portfolioUrlRaw);
			if (!cleanUrl) return jsonResponse(400, 'invalid_portfolio_url');
			normalizedPortfolioUrl = cleanUrl;
		}
		if (collaborationAcknowledged !== 'yes') {
			return jsonResponse(400, 'collaboration_acknowledgment_required');
		}
		if (privacyAcknowledged !== 'yes') {
			return jsonResponse(400, 'privacy_acknowledgment_required');
		}
	} else {
		if (!Object.hasOwn(CONTACT_ROUTING, topic)) return jsonResponse(400, 'invalid_topic');
	}

	const minMessageLength = isCollaborate ? 20 : 10;
	if (
		message.length < minMessageLength
		|| message.length > MAX_MESSAGE_LENGTH
		|| CONTROL_CHAR_PATTERN.test(message)
		|| DANGEROUS_MARKUP_PATTERN.test(message)
	) {
		return jsonResponse(400, 'invalid_message');
	}

	for (const contextValue of [sourceWork, sourceType, sourcePath]) {
		if (
			contextValue
			&& (
				contextValue.length > MAX_CONTEXT_LENGTH
				|| HEADER_INJECTION_PATTERN.test(contextValue)
				|| !SAFE_CONTEXT_PATTERN.test(contextValue)
			)
		) {
			return jsonResponse(400, 'invalid_fields');
		}
	}

	if (!token) return jsonResponse(400, 'captcha_missing');
	if (token.length > MAX_TOKEN_LENGTH) return jsonResponse(400, 'captcha_invalid');

	const turnstileSecret = env.TURNSTILE_SECRET_KEY?.trim();
	if (!turnstileSecret) return jsonResponse(503, 'not_configured');
	const expectedAction = isCollaborate ? 'collaborate' : 'contact';
	const verification = await verifyTurnstile(token, turnstileSecret, clientIp, requestHostname, expectedAction, fetcher);
	if (verification.code) {
		return jsonResponse(
			verification.code === 'captcha_unavailable' ? 503 : 400,
			verification.code,
		);
	}

	const resendApiKey = env.RESEND_API_KEY?.trim();
	const resendFrom = env.RESEND_FROM_EMAIL?.trim();
	if (!resendApiKey || !resendFrom || HEADER_INJECTION_PATTERN.test(resendFrom)) {
		return jsonResponse(503, 'not_configured');
	}

	const routeTopicKey = isCollaborate ? 'collaboration' : topic;
	const destination = getContactDestination(routeTopicKey);
	if (!destination) return jsonResponse(400, 'invalid_topic');
	const route = CONTACT_ROUTING[routeTopicKey as ContactTopic];
	const sender = resendFrom.includes('<') ? resendFrom : `Petalwake Studios <${resendFrom}>`;
	const safeName = name ? sanitizePlainText(name) : 'Anonymous (not provided)';
	const safeEmail = email || 'Not provided (no reply requested)';
	const safeMessage = sanitizePlainText(message);

	const contextLines = [
		sourceWork ? `Originating Work: ${sanitizePlainText(sourceWork)}` : '',
		sourceType ? `Originating Type: ${sanitizePlainText(sourceType)}` : '',
		sourcePath ? `Originating Path: ${sanitizePlainText(sourcePath)}` : '',
	].filter(Boolean);

	let emailSubject: string;
	let emailBody: string;

	if (isCollaborate) {
		const interestLabelsEn = parsedInterestAreas.map((area) => collaborationInterestLabels.en[area]);
		const interestLabelsBilingual = parsedInterestAreas.map(
			(area) => `${collaborationInterestLabels.en[area]} / ${collaborationInterestLabels.ja[area]}`,
		);
		const countryLabel = `${getCountryDisplayName(normalizedCountry, 'en')} (${normalizedCountry})`;
		const primaryLangLabel = `${getLanguageDisplayName(normalizedPrimaryLanguage, 'en')} (${normalizedPrimaryLanguage})`;
		const additionalLangsLabel = parsedAdditionalLanguages.length > 0
			? parsedAdditionalLanguages
				.map(
					(entry) =>
						`${getLanguageDisplayName(entry.language, 'en')} (${entry.language}) — ${languageProficiencyLabels.en[entry.proficiency]}`,
				)
				.join('; ')
			: languages
				? sanitizePlainText(languages)
				: 'Not specified';
		const collabTypeLabel = normalizedCollaborationType
			? `${collaborationTypeLabels.en[normalizedCollaborationType]} / ${collaborationTypeLabels.ja[normalizedCollaborationType]}`
			: 'Not specified';
		const availabilityLabel = normalizedAvailability
			? `${availabilityLabels.en[normalizedAvailability]} / ${availabilityLabels.ja[normalizedAvailability]}`
			: 'Not specified';
		const commMethodLabel = normalizedCommunicationMethod
			? `${communicationMethodLabels.en[normalizedCommunicationMethod]} / ${communicationMethodLabels.ja[normalizedCommunicationMethod]}`
			: 'Not specified';
		const typedPrefLang = preferredLanguage as CollaborationPreferredLanguage;
		const prefLangLabel = typedPrefLang === 'other'
			? `Other: ${sanitizePlainText(normalizedPreferredLanguageOther)}`
			: collaborationPreferredLanguageLabels.en[typedPrefLang];

		emailSubject = `[Petalwake Collaborate] ${interestLabelsEn.slice(0, 2).join(', ')}${interestLabelsEn.length > 2 ? ` (+${interestLabelsEn.length - 2})` : ''}`;
		emailBody = [
			`Name: ${safeName}`,
			`Email: ${safeEmail}`,
			`Country of Residence: ${countryLabel}`,
			`Primary Language: ${primaryLangLabel}`,
			`Additional Languages: ${additionalLangsLabel}`,
			`Preferred Collaboration Language: ${prefLangLabel}`,
			`Time Zone: ${normalizedTimezone || 'Not specified'}`,
			`Preferred Communication Method: ${commMethodLabel}`,
			`Creative Categories: ${interestLabelsBilingual.join(', ')}`,
			`Collaboration Type: ${collabTypeLabel}`,
			`Current Availability: ${availabilityLabel}`,
			`Portfolio / Website / Social Link: ${normalizedPortfolioUrl || 'Not provided'}`,
			'Voluntary / Unpaid & IP Acknowledgment: Confirmed (explicit agreement checked)',
			'Privacy Policy Acknowledgment: Confirmed (explicit agreement checked)',
			...contextLines,
			'',
			'About what they would like to make or explore:',
			safeMessage,
		].join('\n');
	} else {
		emailSubject = `[Petalwake Letters] ${route.label}`;
		emailBody = [
			`Name: ${safeName}`,
			`Email: ${safeEmail}`,
			`Response Requested: ${wantsResponse === 'yes' ? 'Yes' : 'No (read-only / anonymous)'}`,
			...(writingIntent ? [`Writing Intent: ${WRITING_INTENT_LABELS[writingIntent]}`] : []),
			`Preferred Language: ${preferredLanguage}`,
			`Topic: ${route.label}`,
			...contextLines,
			'',
			'Message:',
			safeMessage,
		].join('\n');
	}

	const resendPayload: Record<string, unknown> = {
		from: sender,
		to: [destination],
		subject: emailSubject,
		text: emailBody,
	};
	if (email) {
		resendPayload.reply_to = email;
	}

	try {
		const sendResult = await fetcher('https://api.resend.com/emails', {
			method: 'POST',
			headers: {
				Authorization: `Bearer ${resendApiKey}`,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(resendPayload),
			signal: AbortSignal.timeout(RESEND_TIMEOUT_MS),
		});
		if (!sendResult.ok) {
			console.error('Resend email send failed', { status: sendResult.status });
			return jsonResponse(502, 'delivery_failed');
		}
	} catch (error) {
		console.error('Resend email request failed', error instanceof Error ? error.name : 'unknown error');
		return jsonResponse(502, 'delivery_failed');
	}

	if (submissionId) {
		if (recentSubmissionIds.size >= 500) {
			const oldest = recentSubmissionIds.values().next().value;
			if (oldest) recentSubmissionIds.delete(oldest);
		}
		recentSubmissionIds.add(submissionId);
	}

	return jsonResponse(200, 'sent');
}
