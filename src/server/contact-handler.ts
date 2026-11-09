import {
	PREFERRED_LANGUAGES,
	RESPONSE_PREFERENCES,
	type ContactResponseCode,
	type ContactTopic,
	type PreferredLanguage,
	type ResponsePreference,
} from '../lib/contact-contract.ts';
import { CONTACT_ROUTING, getContactDestination } from './contact-routing.ts';

const MAX_REQUEST_BYTES = 16_384;
const MAX_NAME_LENGTH = 120;
const MAX_EMAIL_LENGTH = 254;
const MAX_MESSAGE_LENGTH = 2_500;
const MAX_TOKEN_LENGTH = 2_048;
const MAX_CONTEXT_LENGTH = 120;
const MIN_ELAPSED_MS = 600;
const SITEVERIFY_TIMEOUT_MS = 5_000;
const RESEND_TIMEOUT_MS = 10_000;
const EXPECTED_ACTION = 'contact';
const PRODUCTION_HOSTNAMES = new Set(['petalwakestudios.com', 'www.petalwakestudios.com']);
const ALLOWED_FIELDS = new Set([
	'name',
	'email',
	'preferredLanguage',
	'topic',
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

function jsonResponse(status: number, code: ContactResponseCode) {
	return new Response(JSON.stringify({ code }), {
		status,
		headers: {
			'Content-Type': 'application/json; charset=utf-8',
			'Cache-Control': 'no-store',
		},
	});
}

function isAllowedContentType(contentType: string | null) {
	return contentType?.toLowerCase().startsWith('multipart/form-data;') === true
		|| contentType?.toLowerCase() === 'application/x-www-form-urlencoded';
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
		if (result.action !== EXPECTED_ACTION) return { code: 'captcha_action_mismatch' as const };
		return { code: undefined };
	} catch {
		return { code: 'captcha_unavailable' as const };
	}
}

export async function handleContactPost(
	request: Request,
	env: ContactEnvironment,
	fetcher: typeof fetch = fetch,
) {
	if (!isAllowedContentType(request.headers.get('content-type'))) {
		return jsonResponse(415, 'invalid_content_type');
	}

	const contentLength = request.headers.get('content-length');
	if (contentLength !== null) {
		if (!/^\d+$/.test(contentLength)) return jsonResponse(400, 'invalid_content_length');
		if (Number(contentLength) > MAX_REQUEST_BYTES) return jsonResponse(413, 'request_too_large');
	}

	const requestHostname = new URL(request.url).hostname.toLowerCase();
	const allowedHostnames = getAllowedHostnames(env);
	if (!allowedHostnames.has(requestHostname)) {
		return jsonResponse(400, 'captcha_hostname_mismatch');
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

	const name = fields.get('name') ?? '';
	const email = fields.get('email') ?? '';
	const rawPreferredLanguage = fields.get('preferredLanguage') ?? '';
	const rawWantsResponse = fields.get('wantsResponse') ?? '';
	const topic = fields.get('topic') ?? '';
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
		name.length > MAX_NAME_LENGTH
		|| HEADER_INJECTION_PATTERN.test(name)
		|| CONTROL_CHAR_PATTERN.test(name)
		|| DANGEROUS_MARKUP_PATTERN.test(name)
	) {
		return jsonResponse(400, 'invalid_name');
	}

	const preferredLanguage: PreferredLanguage = rawPreferredLanguage
		? (PREFERRED_LANGUAGES.includes(rawPreferredLanguage as PreferredLanguage)
			? (rawPreferredLanguage as PreferredLanguage)
			: (null as never))
		: 'either';
	if (!preferredLanguage) return jsonResponse(400, 'invalid_language');

	const wantsResponse: ResponsePreference = rawWantsResponse
		? (RESPONSE_PREFERENCES.includes(rawWantsResponse as ResponsePreference)
			? (rawWantsResponse as ResponsePreference)
			: (null as never))
		: 'yes';
	if (!wantsResponse) return jsonResponse(400, 'invalid_response_preference');

	const emailRequired = wantsResponse === 'yes';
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

	if (!Object.hasOwn(CONTACT_ROUTING, topic)) return jsonResponse(400, 'invalid_topic');

	if (
		message.length < 10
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
	const verification = await verifyTurnstile(token, turnstileSecret, clientIp, requestHostname, fetcher);
	if (verification.code) {
		return jsonResponse(
			verification.code === 'captcha_unavailable' ? 503 : 400,
			verification.code,
		);
	}

	const resendApiKey = env.RESEND_API_KEY?.trim();
	const resendFrom = env.RESEND_FROM_EMAIL?.trim();
	if (!resendApiKey || !resendFrom) return jsonResponse(503, 'not_configured');

	const destination = getContactDestination(topic);
	if (!destination) return jsonResponse(400, 'invalid_topic');
	const route = CONTACT_ROUTING[topic as ContactTopic];
	const sender = resendFrom.includes('<') ? resendFrom : `Petalwake Studios <${resendFrom}>`;
	const safeName = name ? sanitizePlainText(name) : 'Anonymous (not provided)';
	const safeEmail = email || 'Not provided (no reply requested)';
	const safeMessage = sanitizePlainText(message);

	const contextLines = [
		sourceWork ? `Originating Work: ${sanitizePlainText(sourceWork)}` : '',
		sourceType ? `Originating Type: ${sanitizePlainText(sourceType)}` : '',
		sourcePath ? `Originating Path: ${sanitizePlainText(sourcePath)}` : '',
	].filter(Boolean);

	const emailBody = [
		`Name: ${safeName}`,
		`Email: ${safeEmail}`,
		`Response Requested: ${wantsResponse === 'yes' ? 'Yes' : 'No (read-only / anonymous)'}`,
		`Preferred Language: ${preferredLanguage}`,
		`Topic: ${route.label}`,
		...contextLines,
		'',
		'Message:',
		safeMessage,
	].join('\n');

	const resendPayload: Record<string, unknown> = {
		from: sender,
		to: [destination],
		subject: `[Petalwake Letters] ${route.label}`,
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
