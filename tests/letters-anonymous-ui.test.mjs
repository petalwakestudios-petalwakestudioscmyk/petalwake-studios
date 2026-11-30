import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import test from 'node:test';
import { chromium } from 'playwright';
import { handleContactPost, resetRecentSubmissionsForTest } from '../src/server/contact-handler.ts';

const distDir = path.resolve('./dist');
const mimeTypes = {
	'.html': 'text/html; charset=utf-8',
	'.js': 'application/javascript; charset=utf-8',
	'.css': 'text/css; charset=utf-8',
	'.webp': 'image/webp',
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.svg': 'image/svg+xml',
	'.json': 'application/json',
	'.woff': 'font/woff',
	'.woff2': 'font/woff2',
};

async function launchChromium() {
	try {
		return await chromium.launch();
	} catch (bundledError) {
		const candidates = ['/usr/bin/chromium', '/usr/bin/google-chrome'].filter((p) => fs.existsSync(p));
		if (candidates.length === 0) throw bundledError;
		return await chromium.launch({
			executablePath: candidates[0],
			args: ['--no-sandbox'],
		});
	}
}

function createServerWithContactApi(resendCalls) {
	const env = {
		ENVIRONMENT: 'development',
		TURNSTILE_ALLOWED_HOSTNAMES: '127.0.0.1,localhost',
		TURNSTILE_SECRET_KEY: 'test-turnstile-secret',
		RESEND_API_KEY: 'test-resend-key',
		RESEND_FROM_EMAIL: 'noreply@petalwakestudios.com',
		CONTACT_RATE_LIMITER: {
			async limit() {
				return { success: true };
			},
		},
	};

	const server = http.createServer(async (req, res) => {
		const reqUrl = new URL(req.url || '/', `http://${req.headers.host || '127.0.0.1'}`);
		if (req.method === 'POST' && reqUrl.pathname === '/api/contact') {
			const chunks = [];
			for await (const chunk of req) chunks.push(chunk);
			const body = Buffer.concat(chunks);
			const headers = new Headers();
			for (const [key, value] of Object.entries(req.headers)) {
				if (typeof value === 'string') headers.set(key, value);
			}
			headers.set('cf-connecting-ip', '203.0.113.42');

			const webRequest = new Request(reqUrl.href, {
				method: 'POST',
				headers,
				body,
			});

			const apiResponse = await handleContactPost(webRequest, env, async (url, init) => {
				const target = String(url);
				if (target.includes('/siteverify')) {
					return Response.json({
						success: true,
						hostname: reqUrl.hostname,
						action: 'contact',
					});
				}
				if (target.includes('api.resend.com/emails')) {
					resendCalls.push(JSON.parse(String(init?.body ?? '{}')));
					return Response.json({ id: 'mock-resend-id' }, { status: 200 });
				}
				throw new Error(`Unexpected outbound fetch: ${target}`);
			});

			const responseBody = Buffer.from(await apiResponse.arrayBuffer());
			res.writeHead(apiResponse.status, Object.fromEntries(apiResponse.headers.entries()));
			res.end(responseBody);
			return;
		}

		let reqPath = decodeURI(reqUrl.pathname);
		if (reqPath.endsWith('/')) reqPath += 'index.html';
		let filePath = path.join(distDir, reqPath);
		if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
			filePath = path.join(filePath, 'index.html');
		}
		if (fs.existsSync(filePath)) {
			const ext = path.extname(filePath);
			res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
			fs.createReadStream(filePath).pipe(res);
		} else {
			res.writeHead(404, { 'Content-Type': 'text/plain' });
			res.end('Not found');
		}
	});

	return server;
}

async function preparePageWithMockTurnstile(page) {
	await page.route('https://challenges.cloudflare.com/turnstile/v0/api.js*', async (route) => {
		await route.fulfill({
			status: 200,
			contentType: 'application/javascript',
			body: `
				window.turnstile = {
					render(container, options) {
						if (options && typeof options.callback === 'function') {
							setTimeout(() => options.callback(), 0);
						}
						return 'mock-widget-id';
					},
					getResponse() { return 'mock-turnstile-token'; },
					reset() {},
					remove() {},
				};
			`,
		});
	});
}

test('Letters UI & API end-to-end: anonymous mode toggle, validation, and full EN/JA submission flow', async (t) => {
	assert.ok(fs.existsSync(distDir), 'dist/ directory must exist. Run astro build first.');

	const resendCalls = [];
	const server = createServerWithContactApi(resendCalls);
	await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
	const baseUrl = `http://127.0.0.1:${server.address().port}`;
	const browser = await launchChromium();

	try {
		await t.test('toggling anonymous mode updates email requirement and restores normal email validation when toggled off', async () => {
			resetRecentSubmissionsForTest();
			const context = await browser.newContext();
			const page = await context.newPage();
			await preparePageWithMockTurnstile(page);

			await page.goto(`${baseUrl}/letters/`, { waitUntil: 'networkidle' });

			// Initially normal mode: email is required
			assert.equal(await page.locator('#contact-form input[name="email"]').evaluate((el) => el.required), true);
			assert.equal(await page.locator('[data-email-required-badge]').isHidden(), false);
			assert.equal(await page.locator('[data-email-optional-badge]').isHidden(), true);

			// Normal submission + missing email -> rejected by client validation before hitting server
			await page.selectOption('#contact-form select[name="topic"]', 'work');
			await page.fill('#contact-form textarea[name="message"]', 'Normal letter missing an email address.');
			await page.click('#contact-form button[type="submit"]');
			assert.equal(await page.locator('#contact-form input[name="email"]').getAttribute('aria-invalid'), 'true');
			assert.equal(await page.locator('#contact-error-email').isHidden(), false);
			assert.equal(resendCalls.length, 0);

			// Normal submission + malformed email -> rejected by client validation
			await page.fill('#contact-form input[name="email"]', 'not-an-email');
			await page.click('#contact-form button[type="submit"]');
			assert.equal(await page.locator('#contact-form input[name="email"]').getAttribute('aria-invalid'), 'true');
			assert.equal(resendCalls.length, 0);

			// Toggle anonymous mode ON via "Send anonymously" radio
			await page.check('#contact-form input[name="writingIntent"][value="anonymous"]');
			assert.equal(await page.locator('#contact-form input[name="email"]').evaluate((el) => el.required), false);
			assert.equal(await page.locator('#contact-form input[name="wantsResponse"][value="no"]').isChecked(), true);
			assert.equal(await page.locator('[data-email-required-badge]').isHidden(), true);
			assert.equal(await page.locator('[data-email-optional-badge]').isHidden(), false);

			// Toggle anonymous mode OFF by switching wantsResponse back to "yes"
			await page.check('#contact-form input[name="wantsResponse"][value="yes"]');
			assert.equal(await page.locator('#contact-form input[name="email"]').evaluate((el) => el.required), true);
			assert.equal(await page.locator('#contact-form input[name="writingIntent"][value="anonymous"]').isChecked(), false);
			assert.equal(await page.locator('[data-email-required-badge]').isHidden(), false);
			assert.equal(await page.locator('[data-email-optional-badge]').isHidden(), true);

			// Submitting without email is blocked again
			await page.fill('#contact-form input[name="email"]', '');
			await page.click('#contact-form button[type="submit"]');
			assert.equal(await page.locator('#contact-form input[name="email"]').getAttribute('aria-invalid'), 'true');
			assert.equal(resendCalls.length, 0);

			// Toggle anonymous ON again, then OFF by choosing writingIntent="topic"
			await page.check('#contact-form input[name="writingIntent"][value="anonymous"]');
			assert.equal(await page.locator('#contact-form input[name="email"]').evaluate((el) => el.required), false);
			await page.check('#contact-form input[name="writingIntent"][value="topic"]');
			assert.equal(await page.locator('#contact-form input[name="email"]').evaluate((el) => el.required), true);

			await context.close();
		});

		for (const route of ['/letters/', '/ja/letters/']) {
			await t.test(`anonymous submission on ${route} without email reaches /api/contact, omits reply_to, and shows success panel`, async () => {
				resetRecentSubmissionsForTest();
				const countBefore = resendCalls.length;
				const context = await browser.newContext();
				const page = await context.newPage();
				await preparePageWithMockTurnstile(page);

				await page.goto(`${baseUrl}${route}?topic=life&intent=anonymous`, { waitUntil: 'networkidle' });

				assert.equal(await page.locator('#contact-form input[name="writingIntent"][value="anonymous"]').isChecked(), true);
				assert.equal(await page.locator('#contact-form input[name="email"]').evaluate((el) => el.required), false);
				assert.equal(await page.locator('#contact-form input[name="email"]').inputValue(), '');

				await page.fill(
					'#contact-form textarea[name="message"]',
					'Writing anonymously from the live form without an email address.',
				);
				await page.click('#contact-form button[type="submit"]');

				await page.waitForSelector('[data-letter-success]:not([hidden])', { timeout: 5000 });
				assert.equal(await page.locator('#contact-form-status').getAttribute('data-state'), 'success');
				assert.equal(resendCalls.length, countBefore + 1);

				const payload = resendCalls[resendCalls.length - 1];
				assert.equal(Object.hasOwn(payload, 'reply_to'), false);
				assert.match(payload.text, /Anonymous \(not provided\)/);
				assert.match(payload.text, /Response Requested: No \(read-only \/ anonymous\)/);
				assert.match(payload.text, /Writing Intent: Send anonymously/);
				assert.doesNotMatch(payload.text, /203\.0\.113\.42/);

				await context.close();
			});
		}

		await t.test('normal submission on /letters/ with valid email succeeds and includes reply_to', async () => {
			resetRecentSubmissionsForTest();
			const countBefore = resendCalls.length;
			const context = await browser.newContext();
			const page = await context.newPage();
			await preparePageWithMockTurnstile(page);

			await page.goto(`${baseUrl}/letters/`, { waitUntil: 'networkidle' });
			await page.fill('#contact-form input[name="name"]', 'Normal Visitor');
			await page.fill('#contact-form input[name="email"]', 'visitor@example.net');
			await page.selectOption('#contact-form select[name="topic"]', 'work');
			await page.fill('#contact-form textarea[name="message"]', 'A normal letter with a valid email address.');
			await page.click('#contact-form button[type="submit"]');

			await page.waitForSelector('[data-letter-success]:not([hidden])', { timeout: 5000 });
			assert.equal(resendCalls.length, countBefore + 1);

			const payload = resendCalls[resendCalls.length - 1];
			assert.equal(payload.reply_to, 'visitor@example.net');
			assert.match(payload.text, /Response Requested: Yes/);

			await context.close();
		});
	} finally {
		await browser.close();
		await new Promise((resolve) => server.close(resolve));
	}
});
