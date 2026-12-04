import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import {
	COLLABORATION_INTEREST_AREAS,
	CONTACT_RESPONSE_CODES,
	CONTACT_TOPICS,
	normalizeHttpUrl,
} from '../src/lib/contact-contract.ts';
import { collaborationInterestLabels, contactTopicLabels } from '../src/i18n/contact-topics.ts';
import { PRIVATE_EMAIL_ADDRESSES, getContactDestination } from '../src/server/contact-routing.ts';
import { handleContactPost } from '../src/server/contact-handler.ts';
import { createContactPost } from '../src/pages/api/contact.ts';
import { collaborateMessages, contactMessages } from '../src/i18n/contact-messages.ts';

const wranglerConfig = JSON.parse(await readFile(new URL('../wrangler.json', import.meta.url), 'utf8'));

const expectedRoutes = {
	work: 'hello@petalwakestudios.com',
	life: 'japan@petalwakestudios.com',
	anxiety_loneliness: 'japan@petalwakestudios.com',
	expectations: 'japan@petalwakestudios.com',
	faith: 'ministry@petalwakestudios.com',
	jesus: 'ministry@petalwakestudios.com',
	bible: 'ministry@petalwakestudios.com',
	prayer: 'ministry@petalwakestudios.com',
	business: 'media@petalwakestudios.com',
	other: 'contact@petalwakestudios.com',
};

const expectedLegacyRoutes = {
	general: 'hello@petalwakestudios.com',
	ministry: 'ministry@petalwakestudios.com',
	japan: 'japan@petalwakestudios.com',
	media: 'media@petalwakestudios.com',
	collaboration: 'contact@petalwakestudios.com',
};

function createRequest(fields = {}, headers = {}) {
	const formData = new FormData();
	for (const [key, value] of Object.entries({
		name: 'Test Visitor',
		preferredLanguage: 'ja',
		wantsResponse: 'yes',
		email: 'visitor@example.net',
		topic: 'work',
		message: 'A sufficiently long test message.',
		'cf-turnstile-response': 'test-token',
		...fields,
	})) {
		formData.set(key, value);
	}
	return new Request('https://petalwakestudios.com/api/contact', {
		method: 'POST',
		headers: { 'cf-connecting-ip': '203.0.113.10', ...headers },
		body: formData,
	});
}

function createEnvironment({ rateLimitSuccess = true } = {}) {
	const rateLimitKeys = [];
	return {
		rateLimitKeys,
		env: {
			ENVIRONMENT: 'production',
			TURNSTILE_SECRET_KEY: 'test-secret',
			RESEND_API_KEY: 'test-api-key',
			RESEND_FROM_EMAIL: 'noreply@petalwakestudios.com',
			CONTACT_RATE_LIMITER: {
				async limit({ key }) {
					rateLimitKeys.push(key);
					return { success: rateLimitSuccess };
				},
			},
		},
	};
}

function createSuccessfulFetch(calls = []) {
	return async (url, init) => {
		calls.push({ url: String(url), init });
		if (String(url).includes('/siteverify')) {
			return Response.json({
				success: true,
				hostname: 'petalwakestudios.com',
				action: 'contact',
			});
		}
		return Response.json({ id: 'test-email-id' }, { status: 200 });
	};
}

async function responseCode(response) {
	return (await response.json()).code;
}

test('all six private addresses are centralized and topic routing is exact', () => {
	assert.deepEqual(Object.values(PRIVATE_EMAIL_ADDRESSES).sort(), [
		'contact@petalwakestudios.com',
		'hello@petalwakestudios.com',
		'info@petalwakestudios.com',
		'japan@petalwakestudios.com',
		'media@petalwakestudios.com',
		'ministry@petalwakestudios.com',
	].sort());
	assert.deepEqual(Object.fromEntries(CONTACT_TOPICS.map((topic) => [topic, getContactDestination(topic)])), expectedRoutes);
	for (const [legacyTopic, destination] of Object.entries(expectedLegacyRoutes)) {
		assert.equal(getContactDestination(legacyTopic), destination);
	}
	assert.equal(getContactDestination('visitor@example.net'), undefined);
	assert.equal(getContactDestination('toString'), undefined);
});

test('production Worker config includes the contact rate-limit binding', () => {
	assert.equal(wranglerConfig.vars.ENVIRONMENT, 'production');
	assert.ok(wranglerConfig.vars.RESEND_FROM_EMAIL);
	const binding = wranglerConfig.ratelimits?.find(({ name }) => name === 'CONTACT_RATE_LIMITER');
	assert.ok(binding);
	assert.match(String(binding.namespace_id), /^\d+$/);
	assert.equal(binding.simple.limit, 5);
	assert.equal(binding.simple.period, 60);
});

test('English and Japanese labels share the same stable topic identifiers and both submit', async (t) => {
	assert.deepEqual(Object.keys(contactTopicLabels.en), CONTACT_TOPICS);
	assert.deepEqual(Object.keys(contactTopicLabels.ja), CONTACT_TOPICS);
	for (const locale of ['en', 'ja']) {
		await t.test(`${locale} form sends the work identifier`, async () => {
			const { env } = createEnvironment();
			const calls = [];
			const response = await handleContactPost(
				createRequest({ topic: 'work' }, { 'accept-language': locale }),
				env,
				createSuccessfulFetch(calls),
			);
			assert.equal(response.status, 200);
			assert.equal(await responseCode(response), 'sent');
			assert.deepEqual(JSON.parse(calls.find((call) => call.url.includes('api.resend.com')).init.body).to, [
				'hello@petalwakestudios.com',
			]);
		});
	}
	assert.equal(contactMessages.en.sent.length > 0, true);
	assert.equal(contactMessages.ja.sent.length > 0, true);
});

test('supports anonymous submissions without name or email and reply-requested submissions with email', async (t) => {
	await t.test('anonymous submission succeeds when wantsResponse is no and name/email are omitted', async () => {
		const { env } = createEnvironment();
		const calls = [];
		const response = await handleContactPost(
			createRequest({
				name: '',
				wantsResponse: 'no',
				email: '',
				topic: 'anxiety_loneliness',
				sourceWork: 'Ishi',
				sourceType: 'manga',
				sourcePath: '/featured-work/ishi/',
			}),
			env,
			createSuccessfulFetch(calls),
		);
		assert.equal(response.status, 200);
		assert.equal(await responseCode(response), 'sent');
		const resendRequest = calls.find(({ url }) => url.includes('api.resend.com/emails'));
		assert.ok(resendRequest);
		const emailPayload = JSON.parse(resendRequest.init.body);
		assert.deepEqual(emailPayload.to, ['japan@petalwakestudios.com']);
		assert.equal(Object.hasOwn(emailPayload, 'reply_to'), false);
		assert.match(emailPayload.text, /Anonymous \(not provided\)/);
		assert.match(emailPayload.text, /Originating Work: Ishi/);
		assert.match(emailPayload.text, /Originating Type: manga/);
		assert.match(emailPayload.text, /Originating Path: \/featured-work\/ishi\//);
	});

	await t.test('anonymous submission with writingIntent=anonymous and omitted email succeeds and omits reply_to', async () => {
		const { env } = createEnvironment();
		const calls = [];
		const formData = new FormData();
		formData.set('writingIntent', 'anonymous');
		formData.set('preferredLanguage', 'en');
		formData.set('wantsResponse', 'no');
		formData.set('topic', 'life');
		formData.set('message', 'Something I could not say out loud, sent anonymously.');
		formData.set('cf-turnstile-response', 'test-token');
		const response = await handleContactPost(
			new Request('https://petalwakestudios.com/api/contact', {
				method: 'POST',
				headers: { 'cf-connecting-ip': '203.0.113.10' },
				body: formData,
			}),
			env,
			createSuccessfulFetch(calls),
		);
		assert.equal(response.status, 200);
		assert.equal(await responseCode(response), 'sent');
		const resendRequest = calls.find(({ url }) => url.includes('api.resend.com/emails'));
		assert.ok(resendRequest);
		const emailPayload = JSON.parse(resendRequest.init.body);
		assert.equal(Object.hasOwn(emailPayload, 'reply_to'), false);
		assert.match(emailPayload.text, /Anonymous \(not provided\)/);
		assert.match(emailPayload.text, /Response Requested: No \(read-only \/ anonymous\)/);
		assert.match(emailPayload.text, /Writing Intent: Send anonymously/);
		assert.doesNotMatch(emailPayload.text, /203\.0\.113\.10/);
	});

	await t.test('anonymous submission with writingIntent=anonymous and empty-string or whitespace email omits reply_to safely', async () => {
		for (const emailValue of ['', '   ']) {
			const { env } = createEnvironment();
			const calls = [];
			const response = await handleContactPost(
				createRequest({
					writingIntent: 'anonymous',
					name: 'Quiet Reader',
					wantsResponse: 'no',
					email: emailValue,
					topic: 'anxiety_loneliness',
				}),
				env,
				createSuccessfulFetch(calls),
			);
			assert.equal(response.status, 200);
			assert.equal(await responseCode(response), 'sent');
			const resendRequest = calls.find(({ url }) => url.includes('api.resend.com/emails'));
			assert.ok(resendRequest);
			const emailPayload = JSON.parse(resendRequest.init.body);
			assert.equal(Object.hasOwn(emailPayload, 'reply_to'), false);
			assert.match(emailPayload.text, /Email: Not provided \(no reply requested\)/);
			assert.match(emailPayload.text, /Response Requested: No \(read-only \/ anonymous\)/);
			assert.match(emailPayload.text, /Writing Intent: Send anonymously/);
		}
	});

	await t.test('anonymous submission with writingIntent=anonymous and omitted wantsResponse/email defaults to no reply and succeeds', async () => {
		const { env } = createEnvironment();
		const calls = [];
		const formData = new FormData();
		formData.set('writingIntent', 'anonymous');
		formData.set('preferredLanguage', 'ja');
		formData.set('topic', 'prayer');
		formData.set('message', 'Anonymous prayer request with no wantsResponse field.');
		formData.set('cf-turnstile-response', 'test-token');
		const response = await handleContactPost(
			new Request('https://petalwakestudios.com/api/contact', {
				method: 'POST',
				headers: { 'cf-connecting-ip': '203.0.113.10' },
				body: formData,
			}),
			env,
			createSuccessfulFetch(calls),
		);
		assert.equal(response.status, 200);
		assert.equal(await responseCode(response), 'sent');
		const resendRequest = calls.find(({ url }) => url.includes('api.resend.com/emails'));
		assert.ok(resendRequest);
		const emailPayload = JSON.parse(resendRequest.init.body);
		assert.equal(Object.hasOwn(emailPayload, 'reply_to'), false);
		assert.match(emailPayload.text, /Writing Intent: Send anonymously/);
	});

	await t.test('rejects invalid writingIntent values and writingIntent on collaborate submissions', async () => {
		const { env } = createEnvironment();
		const invalidIntent = await handleContactPost(
			createRequest({ writingIntent: 'unexpected_intent' }),
			env,
			createSuccessfulFetch(),
		);
		assert.equal(invalidIntent.status, 400);
		assert.equal(await responseCode(invalidIntent), 'invalid_fields');

		const collabWithIntent = await handleContactPost(
			createCollaborateRequest({ writingIntent: 'anonymous' }),
			env,
			createSuccessfulFetch(),
		);
		assert.equal(collabWithIntent.status, 400);
		assert.equal(await responseCode(collabWithIntent), 'invalid_fields');
	});

	await t.test('reply-requested submission requires a valid email address', async () => {
		const { env } = createEnvironment();
		const response = await handleContactPost(
			createRequest({
				wantsResponse: 'yes',
				email: '',
			}),
			env,
			createSuccessfulFetch(),
		);
		assert.equal(response.status, 400);
		assert.equal(await responseCode(response), 'invalid_email');
	});
});

test('Astro API route delegates requests and mocked verification to the contact handler', async (t) => {
	const { env } = createEnvironment();
	const calls = [];
	const post = createContactPost(createSuccessfulFetch(calls));
	const locals = { runtime: { env } };

	await t.test('rejects invalid content before external calls', async () => {
		const response = await post({
			request: new Request('https://petalwakestudios.com/api/contact', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: '{}',
			}),
			locals,
		});
		assert.equal(response.status, 415);
		assert.equal(calls.length, 0);
	});

	await t.test('valid submissions reach mocked Siteverify and email delivery', async () => {
		const response = await post({
			request: createRequest(),
			locals,
		});
		assert.equal(response.status, 200);
		assert.equal(await responseCode(response), 'sent');
		assert.equal(calls.some(({ url }) => url.includes('/siteverify')), true);
		const resendRequest = calls.find(({ url }) => url.includes('api.resend.com/emails'));
		assert.ok(resendRequest);
		assert.equal(resendRequest.init.headers.Authorization, `Bearer ${env.RESEND_API_KEY}`);
		const emailPayload = JSON.parse(resendRequest.init.body);
		assert.equal(emailPayload.reply_to, 'visitor@example.net');
		assert.notEqual(emailPayload.from, emailPayload.reply_to);
	});
});

test('rejects invalid topics and never uses a supplied recipient', async () => {
	const { env } = createEnvironment();
	const calls = [];
	const response = await handleContactPost(
		createRequest({ topic: 'hello@petalwakestudios.com', recipient: 'attacker@example.net' }),
		env,
		createSuccessfulFetch(calls),
	);
	assert.equal(response.status, 400);
	assert.equal(await responseCode(response), 'invalid_fields');
	assert.equal(calls.length, 0);

	const invalidTopicResponse = await handleContactPost(
		createRequest({ topic: 'Hello@petalwakestudios.com' }),
		env,
		createSuccessfulFetch(),
	);
	assert.equal(await responseCode(invalidTopicResponse), 'invalid_topic');
});

test('rejects missing and invalid, expired, or replayed CAPTCHA tokens', async (t) => {
	await t.test('missing token', async () => {
		const { env } = createEnvironment();
		const response = await handleContactPost(
			createRequest({ 'cf-turnstile-response': '' }),
			env,
			createSuccessfulFetch(),
		);
		assert.equal(await responseCode(response), 'captcha_missing');
	});
	for (const scenario of ['invalid', 'expired-or-reused']) {
		await t.test(scenario, async () => {
			const { env } = createEnvironment();
			const response = await handleContactPost(
				createRequest(),
				env,
				async () => Response.json({
					success: false,
					'error-codes': [scenario === 'invalid' ? 'invalid-input-response' : 'timeout-or-duplicate'],
				}),
			);
			assert.equal(await responseCode(response), 'captcha_invalid');
		});
	}
});

test('requires the expected Turnstile hostname and action', async (t) => {
	for (const [field, value, code] of [
		['hostname', 'attacker.example', 'captcha_hostname_mismatch'],
		['action', 'other', 'captcha_action_mismatch'],
	]) {
		await t.test(field, async () => {
			const { env } = createEnvironment();
			const response = await handleContactPost(
				createRequest(),
				env,
				async () => Response.json({
					success: true,
					hostname: field === 'hostname' ? value : 'petalwakestudios.com',
					action: field === 'action' ? value : 'contact',
				}),
			);
			assert.equal(await responseCode(response), code);
		});
	}
});

test('Turnstile service errors, timeouts, and Resend delivery failures fail closed without false success', async (t) => {
	for (const fetcher of [
		async () => new Response('unavailable', { status: 503 }),
		async () => {
			throw new Error('simulated timeout');
		},
	]) {
		await t.test('Turnstile service failure', async () => {
			const { env } = createEnvironment();
			const response = await handleContactPost(createRequest(), env, fetcher);
			assert.equal(response.status, 503);
			assert.equal(await responseCode(response), 'captcha_unavailable');
		});
	}

	await t.test('Resend delivery failure returns 502 delivery_failed', async () => {
		const { env } = createEnvironment();
		const response = await handleContactPost(
			createRequest(),
			env,
			async (url) => {
				if (String(url).includes('/siteverify')) {
					return Response.json({
						success: true,
						hostname: 'petalwakestudios.com',
						action: 'contact',
					});
				}
				return new Response('Resend error', { status: 502 });
			},
		);
		assert.equal(response.status, 502);
		assert.equal(await responseCode(response), 'delivery_failed');
	});
});

test('rate limits by trusted CF-Connecting-IP and fails closed if unavailable', async () => {
	const { env, rateLimitKeys } = createEnvironment();
	const limitedEnvironment = createEnvironment({ rateLimitSuccess: false }).env;
	const limited = await handleContactPost(
		createRequest({}, { 'x-forwarded-for': '198.51.100.99' }),
		limitedEnvironment,
		createSuccessfulFetch(),
	);
	assert.equal(limited.status, 429);
	assert.equal(await responseCode(limited), 'rate_limited');

	const allowed = await handleContactPost(
		createRequest({}, { 'x-forwarded-for': '198.51.100.99' }),
		env,
		createSuccessfulFetch(),
	);
	assert.equal(allowed.status, 200);
	assert.deepEqual(rateLimitKeys, ['203.0.113.10']);

	const unavailable = await handleContactPost(
		createRequest({}, { 'cf-connecting-ip': '' }),
		{ ...env, CONTACT_RATE_LIMITER: undefined },
		createSuccessfulFetch(),
	);
	assert.equal(await responseCode(unavailable), 'rate_limit_unavailable');
});

test('checks content type and request length before parsing the body', async (t) => {
	await t.test('rejects wrong content type', async () => {
		const response = await handleContactPost(new Request(
			'https://petalwakestudios.com/api/contact',
			{ method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' },
		), createEnvironment().env);
		assert.equal(response.status, 415);
		assert.equal(await responseCode(response), 'invalid_content_type');
	});

	await t.test('rejects oversized declared length before accessing the body', async () => {
		const request = new Request('https://petalwakestudios.com/api/contact', {
			method: 'POST',
			headers: {
				'content-type': 'application/x-www-form-urlencoded',
				'content-length': '20000',
			},
			body: 'small=body',
		});
		const response = await handleContactPost(request, createEnvironment().env);
		assert.equal(response.status, 413);
		assert.equal(await responseCode(response), 'request_too_large');
	});
});

test('validates required fields, field limits, malicious HTML/scripts, honeypot, timing, and duplicate submissions', async (t) => {
	const cases = [
		['missing email when response is requested', { wantsResponse: 'yes', email: '' }, 400, 'invalid_email'],
		['invalid email format when provided', { wantsResponse: 'no', email: 'not-an-email' }, 400, 'invalid_email'],
		['missing topic', { topic: '' }, 400, 'invalid_topic'],
		['missing message', { message: '' }, 400, 'invalid_message'],
		['long name', { name: 'n'.repeat(121) }, 400, 'invalid_name'],
		['long email', { email: `${'a'.repeat(244)}@example.net` }, 400, 'invalid_email'],
		['long message', { message: 'm'.repeat(2501) }, 400, 'invalid_message'],
		['script injection in message', { message: 'Hello <script>alert(1)</script>' }, 400, 'invalid_message'],
		['event handler injection in name', { name: 'Visitor onerror=alert(1)' }, 400, 'invalid_name'],
		['honeypot', { website: 'filled by a bot' }, 400, 'spam_detected'],
		['instant bot timing', { elapsedMs: '120' }, 400, 'spam_detected'],
	];
	for (const [label, fields, expectedStatus, expectedCode] of cases) {
		await t.test(label, async () => {
			const response = await handleContactPost(
				createRequest(fields),
				createEnvironment().env,
				createSuccessfulFetch(),
			);
			assert.equal(response.status, expectedStatus);
			assert.equal(await responseCode(response), expectedCode);
		});
	}

	await t.test('rejects duplicate submissionId', async () => {
		const { env } = createEnvironment();
		const first = await handleContactPost(
			createRequest({ submissionId: 'unique-submission-id-1' }),
			env,
			createSuccessfulFetch(),
		);
		assert.equal(first.status, 200);
		assert.equal(await responseCode(first), 'sent');

		const second = await handleContactPost(
			createRequest({ submissionId: 'unique-submission-id-1' }),
			env,
			createSuccessfulFetch(),
		);
		assert.equal(second.status, 409);
		assert.equal(await responseCode(second), 'duplicate_submission');
	});
});

test('English and Japanese Letters pages render the shared topic identifiers and legacy routes redirect', async () => {
	const [english, japanese, legacyContactEn, legacyContactJa, legacyGospelEn, legacyGospelJa] = await Promise.all([
		readFile(new URL('../src/pages/letters.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/pages/ja/letters.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/pages/contact.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/pages/ja/contact.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/pages/gospel.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/pages/ja/gospel.astro', import.meta.url), 'utf8'),
	]);
	for (const [page, locale] of [[english, 'en'], [japanese, 'ja']]) {
		assert.match(page, /CONTACT_TOPICS\.map/);
		assert.match(page, new RegExp(`<option value={topic}>{contactTopicLabels\\.${locale}\\[topic\\]}</option>`));
		assert.doesNotMatch(page, /value=\{contactTopicLabels/);
		assert.match(page, /data-locale=/);
		assert.match(page, /contact-form\.ts/);
	}
	assert.match(legacyContactEn, /Astro\.redirect\('\/letters\/', 301\)/);
	assert.match(legacyContactJa, /Astro\.redirect\('\/ja\/letters\/', 301\)/);
	assert.match(legacyGospelEn, /Astro\.redirect\('\/discover-hope\/', 301\)/);
	assert.match(legacyGospelJa, /Astro\.redirect\('\/ja\/discover-hope\/', 301\)/);
});

function createCollaborateRequest(fields = {}, headers = {}) {
	return createRequest(
		{
			submissionType: 'collaborate',
			name: 'Ren Sato',
			email: 'ren.sato@example.net',
			country: 'JP',
			primaryLanguage: 'ja',
			additionalLanguages: JSON.stringify([{ language: 'en', proficiency: 'fluent' }]),
			preferredLanguage: 'ja',
			timezone: 'Asia/Tokyo',
			communicationMethod: 'email',
			interestAreas: JSON.stringify(['translation_localization']),
			collaborationType: 'existing_project',
			availability: 'within_1_3_months',
			portfolioUrl: 'https://portfolio.site/ren-sato',
			collaborationAcknowledged: 'yes',
			privacyAcknowledged: 'yes',
			message: 'Hello, I translate short indie manga and would love to help with Japanese and English nuance.',
			topic: '',
			wantsResponse: 'yes',
			...fields,
		},
		headers,
	);
}

test('Create With Petalwake (submissionType=collaborate) routes EN and JA submissions to contact@petalwakestudios.com', async (t) => {
	assert.deepEqual(Object.keys(collaborationInterestLabels.en), COLLABORATION_INTEREST_AREAS);
	assert.deepEqual(Object.keys(collaborationInterestLabels.ja), COLLABORATION_INTEREST_AREAS);
	assert.ok(collaborateMessages.en.sent.length > 0);
	assert.ok(collaborateMessages.ja.sent.length > 0);

	await t.test('accepts Turnstile action "collaborate" and includes structured collaboration fields', async () => {
		const { env } = createEnvironment();
		const calls = [];
		const response = await handleContactPost(
			createCollaborateRequest({
				interestAreas: JSON.stringify(['manga_comics', 'translation_localization']),
				sourcePath: '/ja/collaborate/',
			}),
			env,
			async (url, init) => {
				calls.push({ url: String(url), init });
				if (String(url).includes('/siteverify')) {
					return Response.json({
						success: true,
						hostname: 'petalwakestudios.com',
						action: 'collaborate',
					});
				}
				return Response.json({ id: 'collab-email-id' }, { status: 200 });
			},
		);
		assert.equal(response.status, 200);
		assert.equal(await responseCode(response), 'sent');

		const resendRequest = calls.find(({ url }) => url.includes('api.resend.com/emails'));
		assert.ok(resendRequest);
		const payload = JSON.parse(resendRequest.init.body);
		assert.deepEqual(payload.to, ['contact@petalwakestudios.com']);
		assert.match(payload.subject, /^\[Petalwake Collaborate\]/);
		assert.equal(payload.reply_to, 'ren.sato@example.net');
		assert.match(payload.text, /Country of Residence: Japan \(JP\)/);
		assert.match(payload.text, /Primary Language: Japanese \(ja\)/);
		assert.match(payload.text, /Additional Languages: English \(en\) — Fluent/);
		assert.match(payload.text, /Time Zone: Asia\/Tokyo/);
		assert.match(payload.text, /Preferred Communication Method: Email/);
		assert.match(payload.text, /Creative Categories: Manga \/ Comics \/ 漫画・コミック, Translation \/ Localization \/ 翻訳・ローカライズ/);
		assert.match(payload.text, /Collaboration Type: Contributing to an existing PWS project/);
		assert.match(payload.text, /Current Availability: Available within 1–3 months/);
		assert.match(payload.text, /Portfolio \/ Website \/ Social Link: https:\/\/portfolio\.site\/ren-sato/);
		assert.match(payload.text, /Voluntary \/ Unpaid & IP Acknowledgment: Confirmed/);
		assert.match(payload.text, /Privacy Policy Acknowledgment: Confirmed/);
		assert.match(payload.text, /Originating Path: \/ja\/collaborate\//);
	});

	await t.test('succeeds when optional fields (additionalLanguages, timezone, communicationMethod, availability, portfolioUrl) are omitted', async () => {
		const { env } = createEnvironment();
		const calls = [];
		const response = await handleContactPost(
			createCollaborateRequest({
				additionalLanguages: '',
				timezone: '',
				communicationMethod: '',
				availability: '',
				portfolioUrl: '',
				preferredLanguage: 'other',
				preferredLanguageOther: 'Korean',
			}),
			env,
			async (url, init) => {
				calls.push({ url: String(url), init });
				if (String(url).includes('/siteverify')) {
					return Response.json({
						success: true,
						hostname: 'petalwakestudios.com',
						action: 'collaborate',
					});
				}
				return Response.json({ id: 'collab-email-id-2' }, { status: 200 });
			},
		);
		assert.equal(response.status, 200);
		assert.equal(await responseCode(response), 'sent');
		const resendRequest = calls.find(({ url }) => url.includes('api.resend.com/emails'));
		const payload = JSON.parse(resendRequest.init.body);
		assert.match(payload.text, /Preferred Collaboration Language: Other: Korean/);
		assert.match(payload.text, /Time Zone: Not specified/);
		assert.match(payload.text, /Preferred Communication Method: Not specified/);
		assert.match(payload.text, /Current Availability: Not specified/);
		assert.match(payload.text, /Portfolio \/ Website \/ Social Link: Not provided/);
	});

	await t.test('rejects Turnstile "contact" token replayed onto collaborate submission', async () => {
		const { env } = createEnvironment();
		const response = await handleContactPost(
			createCollaborateRequest(),
			env,
			async () => Response.json({
				success: true,
				hostname: 'petalwakestudios.com',
				action: 'contact',
			}),
		);
		assert.equal(response.status, 400);
		assert.equal(await responseCode(response), 'captcha_action_mismatch');
	});
});

test('validates collaboration fields strictly and keeps Letters isolated from collaborate fields', async (t) => {
	assert.equal(normalizeHttpUrl('https://portfolio.site/work'), 'https://portfolio.site/work');
	assert.equal(normalizeHttpUrl('javascript:alert(1)'), null);
	assert.equal(normalizeHttpUrl('ftp://portfolio.site/work'), null);
	assert.equal(normalizeHttpUrl('not a url'), null);

	const cases = [
		['missing name', { name: '' }, 'invalid_name'],
		['missing email', { email: '' }, 'invalid_email'],
		['invalid email', { email: 'not-an-email' }, 'invalid_email'],
		['missing country', { country: '' }, 'invalid_country'],
		['invalid country', { country: 'XX' }, 'invalid_country'],
		['missing primary language', { primaryLanguage: '' }, 'invalid_primary_language'],
		['invalid primary language', { primaryLanguage: 'zz' }, 'invalid_primary_language'],
		['duplicate additional language matching primary', { primaryLanguage: 'ja', additionalLanguages: JSON.stringify([{ language: 'ja', proficiency: 'native' }]) }, 'duplicate_language_selection'],
		['duplicate additional languages', { additionalLanguages: JSON.stringify([{ language: 'en', proficiency: 'fluent' }, { language: 'en', proficiency: 'basic' }]) }, 'duplicate_language_selection'],
		['invalid proficiency level', { additionalLanguages: JSON.stringify([{ language: 'en', proficiency: 'expert' }]) }, 'invalid_additional_languages'],
		['preferredLanguage other without specify', { preferredLanguage: 'other', preferredLanguageOther: '' }, 'invalid_preferred_language_other'],
		['invalid timezone', { timezone: 'Mars/Olympus' }, 'invalid_timezone'],
		['invalid communicationMethod', { communicationMethod: 'carrier_pigeon' }, 'invalid_communication_method'],
		['missing interestAreas', { interestAreas: '[]' }, 'invalid_interest_area'],
		['invalid interest area', { interestAreas: JSON.stringify(['salary_role']) }, 'invalid_interest_area'],
		['invalid collaborationType', { collaborationType: 'full_time_job' }, 'invalid_collaboration_type'],
		['invalid availability', { availability: 'yesterday' }, 'invalid_availability'],
		['javascript portfolioUrl', { portfolioUrl: 'javascript:alert(1)' }, 'invalid_portfolio_url'],
		['malformed portfolioUrl', { portfolioUrl: 'just-text' }, 'invalid_portfolio_url'],
		['message shorter than 20 chars', { message: 'Too short note' }, 'invalid_message'],
		['missing voluntary/unpaid acknowledgment', { collaborationAcknowledged: '' }, 'collaboration_acknowledgment_required'],
		['missing privacy acknowledgment', { privacyAcknowledged: '' }, 'privacy_acknowledgment_required'],
		['honeypot filled', { website: 'https://spam.example' }, 'spam_detected'],
	];

	for (const [label, overrides, expectedCode] of cases) {
		await t.test(label, async () => {
			const response = await handleContactPost(
				createCollaborateRequest(overrides),
				createEnvironment().env,
				async (url) => {
					if (String(url).includes('/siteverify')) {
						return Response.json({ success: true, hostname: 'petalwakestudios.com', action: 'collaborate' });
					}
					return Response.json({ id: 'test-email-id' }, { status: 200 });
				},
			);
			assert.equal(response.status, 400);
			assert.equal(await responseCode(response), expectedCode);
		});
	}

	await t.test('rejects collaborate-only fields sent to a standard letter submission', async () => {
		const response = await handleContactPost(
			createRequest({ country: 'JP' }),
			createEnvironment().env,
			createSuccessfulFetch(),
		);
		assert.equal(response.status, 400);
		assert.equal(await responseCode(response), 'invalid_fields');
	});
});
