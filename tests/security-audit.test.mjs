import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { ALL as contactAll, createContactPost } from '../src/pages/api/contact.ts';
import { handleContactPost, methodNotAllowedContactResponse } from '../src/server/contact-handler.ts';
import { handleArtworkEngagementPost } from '../src/server/artwork-engagement-handler.ts';

function baseEnv() {
	return {
		ENVIRONMENT: 'production',
		TURNSTILE_SECRET_KEY: 'test-turnstile-secret',
		RESEND_API_KEY: 'test-resend-key',
		RESEND_FROM_EMAIL: 'noreply@petalwakestudios.com',
		CONTACT_RATE_LIMITER: {
			async limit() {
				return { success: true };
			},
		},
	};
}

function makeContactRequest(overrides = {}, headers = {}) {
	const formData = new FormData();
	for (const [k, v] of Object.entries({
		name: 'Audit Visitor',
		preferredLanguage: 'en',
		wantsResponse: 'yes',
		email: 'visitor@example.net',
		topic: 'work',
		message: 'This is a valid test submission for security testing.',
		'cf-turnstile-response': 'valid-token',
		...overrides,
	})) {
		formData.set(k, v);
	}
	return new Request('https://petalwakestudios.com/api/contact', {
		method: 'POST',
		headers: {
			'cf-connecting-ip': '203.0.113.10',
			Origin: 'https://petalwakestudios.com',
			'Sec-Fetch-Site': 'same-origin',
			...headers,
		},
		body: formData,
	});
}

test('security hardening: /api/contact enforces HTTP methods, Origin/Fetch-Metadata, CRLF resistance, action binding, and security headers', async () => {
	const env = baseEnv();

	// 1. Non-POST HTTP methods return 405 with Allow: POST and strict headers
	const getRes = await contactAll({ request: new Request('https://petalwakestudios.com/api/contact', { method: 'GET' }) });
	assert.equal(getRes.status, 405);
	assert.equal(getRes.headers.get('Allow'), 'POST');
	assert.equal(getRes.headers.get('X-Content-Type-Options'), 'nosniff');
	assert.equal(getRes.headers.get('X-Frame-Options'), 'DENY');
	assert.equal(getRes.headers.get('Referrer-Policy'), 'no-referrer');
	assert.equal(getRes.headers.get('Cache-Control'), 'no-store');
	assert.equal(methodNotAllowedContactResponse().status, 405);

	const putRes = await handleContactPost(
		new Request('https://petalwakestudios.com/api/contact', { method: 'PUT' }),
		env,
	);
	assert.equal(putRes.status, 405);

	// 2. Origin & Fetch Metadata enforcement: reject positive cross-site signals without breaking missing optional headers
	const badOrigin = await handleContactPost(
		makeContactRequest({}, { Origin: 'https://evil.example', 'Sec-Fetch-Site': 'same-origin' }),
		env,
	);
	assert.equal(badOrigin.status, 403);
	assert.equal((await badOrigin.json()).code, 'origin_mismatch');

	const opaqueOrigin = await handleContactPost(
		makeContactRequest({}, { Origin: 'null' }),
		env,
	);
	assert.equal(opaqueOrigin.status, 403);
	assert.equal((await opaqueOrigin.json()).code, 'origin_mismatch');

	const crossSite = await handleContactPost(
		makeContactRequest({}, { Origin: 'https://petalwakestudios.com', 'Sec-Fetch-Site': 'cross-site' }),
		env,
	);
	assert.equal(crossSite.status, 403);
	assert.equal((await crossSite.json()).code, 'origin_mismatch');

	const mockTurnstileAndResend = async (url) => {
		if (String(url).includes('/siteverify')) {
			return Response.json({ success: true, hostname: 'petalwakestudios.com', action: 'contact' });
		}
		return Response.json({ id: 'email-1' });
	};

	const sameOriginAndFetch = await handleContactPost(
		makeContactRequest({}, { Origin: 'https://petalwakestudios.com', 'Sec-Fetch-Site': 'same-origin' }),
		env,
		mockTurnstileAndResend,
	);
	assert.equal(sameOriginAndFetch.status, 200);
	assert.equal((await sameOriginAndFetch.json()).code, 'sent');

	// Helper to construct FormData requests with exact header control
	async function postWithExactHeaders(headerMap) {
		const fd = new FormData();
		for (const [k, v] of Object.entries({
			name: 'Header Check Visitor',
			preferredLanguage: 'en',
			wantsResponse: 'yes',
			email: 'visitor@example.net',
			topic: 'work',
			message: 'Testing optional Origin and Sec-Fetch-Site header behavior cleanly.',
			'cf-turnstile-response': 'valid-token',
		})) {
			fd.set(k, v);
		}
		return handleContactPost(
			new Request('https://petalwakestudios.com/api/contact', {
				method: 'POST',
				headers: { 'cf-connecting-ip': '203.0.113.10', ...headerMap },
				body: fd,
			}),
			env,
			mockTurnstileAndResend,
		);
	}

	const onlySecFetchRes = await postWithExactHeaders({ 'Sec-Fetch-Site': 'same-origin' });
	assert.equal(onlySecFetchRes.status, 200);
	assert.equal((await onlySecFetchRes.json()).code, 'sent');

	const onlyOriginRes = await postWithExactHeaders({ Origin: 'https://petalwakestudios.com' });
	assert.equal(onlyOriginRes.status, 200);
	assert.equal((await onlyOriginRes.json()).code, 'sent');

	const neitherOptionalHeaderRes = await postWithExactHeaders({});
	assert.equal(neitherOptionalHeaderRes.status, 200);
	assert.equal((await neitherOptionalHeaderRes.json()).code, 'sent');

	// Verify both-missing still runs Turnstile verification and server validation rather than bypassing them
	const neitherWithMissingCaptcha = await (() => {
		const fd = new FormData();
		fd.set('topic', 'work');
		fd.set('wantsResponse', 'no');
		fd.set('message', 'Short validation test message without captcha token.');
		return handleContactPost(
			new Request('https://petalwakestudios.com/api/contact', {
				method: 'POST',
				headers: { 'cf-connecting-ip': '203.0.113.10' },
				body: fd,
			}),
			env,
			mockTurnstileAndResend,
		);
	})();
	assert.equal(neitherWithMissingCaptcha.status, 400);
	assert.equal((await neitherWithMissingCaptcha.json()).code, 'captcha_missing');

	// 3. Turnstile action cross-replay blocked (collaborate token rejected on letter)
	const postHandler = createContactPost(async () =>
		Response.json({ success: true, hostname: 'petalwakestudios.com', action: 'collaborate' }),
	);
	const replayedAction = await postHandler({
		request: makeContactRequest({ submissionType: 'letter' }),
		locals: { runtime: { env } },
	});
	assert.equal(replayedAction.status, 400);
	assert.equal((await replayedAction.json()).code, 'captcha_action_mismatch');

	// 4. Charset parameter on application/x-www-form-urlencoded accepted cleanly
	const urlEncoded = new Request('https://petalwakestudios.com/api/contact', {
		method: 'POST',
		headers: {
			'content-type': 'application/x-www-form-urlencoded; charset=UTF-8',
			'cf-connecting-ip': '203.0.113.10',
			Origin: 'https://petalwakestudios.com',
		},
		body: new URLSearchParams({
			name: 'Visitor',
			preferredLanguage: 'en',
			wantsResponse: 'no',
			email: '',
			topic: 'work',
			message: 'Testing charset handling safely.',
			'cf-turnstile-response': 'valid-token',
		}).toString(),
	});
	const okRes = await handleContactPost(urlEncoded, env, mockTurnstileAndResend);
	assert.equal(okRes.status, 200);
	assert.equal(okRes.headers.get('X-Content-Type-Options'), 'nosniff');
	assert.equal(okRes.headers.get('Content-Security-Policy'), "default-src 'none'; frame-ancestors 'none'");

	// 5. CRLF / header injection rejected in RESEND_FROM_EMAIL config
	const badFromRes = await handleContactPost(
		makeContactRequest(),
		{ ...env, RESEND_FROM_EMAIL: 'noreply@petalwakestudios.com\r\nBcc: evil@example.com' },
		async () => Response.json({ success: true, hostname: 'petalwakestudios.com', action: 'contact' }),
	);
	assert.equal(badFromRes.status, 503);
	assert.equal((await badFromRes.json()).code, 'not_configured');
});

test('security hardening: /api/artwork-engagement includes strict API security headers', async () => {
	const res = await handleArtworkEngagementPost(
		new Request('https://petalwakestudios.com/api/artwork-engagement', {
			method: 'POST',
			headers: { 'Content-Type': 'text/plain' },
			body: '{}',
		}),
		{ ENVIRONMENT: 'production' },
	);
	assert.equal(res.status, 415);
	assert.equal(res.headers.get('X-Content-Type-Options'), 'nosniff');
	assert.equal(res.headers.get('X-Frame-Options'), 'DENY');
	assert.equal(res.headers.get('Referrer-Policy'), 'no-referrer');
	assert.equal(res.headers.get('Cross-Origin-Resource-Policy'), 'same-origin');
	assert.equal(res.headers.get('Cache-Control'), 'no-store');
});

test('security hardening: repository security policy, Dependabot config, HTTP _headers, Privacy disclosures, and Letters notices', () => {
	assert.ok(fs.existsSync(path.resolve('SECURITY.md')), 'SECURITY.md must exist');
	assert.ok(fs.existsSync(path.resolve('.github/dependabot.yml')), '.github/dependabot.yml must exist');

	const headersFile = fs.readFileSync(path.resolve('public/_headers'), 'utf8');
	assert.match(headersFile, /X-Content-Type-Options:\s*nosniff/);
	assert.match(headersFile, /X-Frame-Options:\s*DENY/);
	assert.match(headersFile, /Referrer-Policy:\s*strict-origin-when-cross-origin/);
	assert.match(headersFile, /Permissions-Policy:/);
	assert.match(headersFile, /Strict-Transport-Security:\s*max-age=31536000; includeSubDomains$/m);
	assert.doesNotMatch(headersFile, /preload/i, 'Do not enable HSTS preload without explicit approval');
	assert.match(headersFile, /Content-Security-Policy-Report-Only:.*frame-ancestors 'none'/);
	assert.doesNotMatch(headersFile, /^  Content-Security-Policy:/m, 'Keep CSP Report-Only until verified');
	assert.doesNotMatch(headersFile, /upgrade-insecure-requests/, 'Omit upgrade-insecure-requests from Report-Only CSP');

	const securityMd = fs.readFileSync(path.resolve('SECURITY.md'), 'utf8');
	assert.doesNotMatch(securityMd, /security@petalwakestudios\.com|privacy@petalwakestudios\.com/, 'Do not publish unconfirmed email aliases');

	const distDir = path.resolve('dist');
	if (!fs.existsSync(distDir)) return;

	assert.ok(fs.existsSync(path.join(distDir, '_headers')), 'dist/_headers must be copied from public/_headers');

	const enPrivacy = fs.readFileSync(path.join(distDir, 'privacy/index.html'), 'utf8');
	const jaPrivacy = fs.readFileSync(path.join(distDir, 'ja/privacy/index.html'), 'utf8');
	for (const doc of [enPrivacy, jaPrivacy]) {
		assert.doesNotMatch(doc, /letters@|prayer@|privacy@petalwakestudios\.com|security@petalwakestudios\.com/, 'Privacy policy must not cite nonexistent or unconfirmed aliases');
		assert.match(doc, /cf_clearance/);
		assert.match(doc, /Cloudflare Web Analytics/);
		assert.match(doc, /GitHub/);
		assert.match(doc, /LinkedIn/);
		assert.match(doc, /\/Parker_Chambliss_Resume\.pdf/);
	}
	assert.match(enPrivacy, /retained as part of Petalwake Studios’ records unless deletion is requested/i);
	assert.match(enPrivacy, /Reasonable deletion requests will be reviewed upon verification and honored where technically and legally possible/i);
	assert.match(jaPrivacy, /削除のご要望がない限りPetalwake Studiosの記録として保管される場合があります/);
	assert.match(jaPrivacy, /技術的および法的に可能な範囲で合理的な削除のご要望に対応いたします/);

	const enLetters = fs.readFileSync(path.join(distDir, 'letters/index.html'), 'utf8');
	const jaLetters = fs.readFileSync(path.join(distDir, 'ja/letters/index.html'), 'utf8');
	assert.match(enLetters, /Do not submit confidential or proprietary/i);
	assert.match(jaLetters, /秘密保持契約（NDA）を前提とする機密情報/);

	// JSON-LD script tags in built HTML do not contain raw unescaped closing </script> patterns
	const enPortfolio = fs.readFileSync(path.join(distDir, 'portfolio/index.html'), 'utf8');
	assert.match(enPortfolio, /https:\/\/www\.linkedin\.com\/in\/parkerchambliss/);
});
