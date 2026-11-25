import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { readBundledStyles } from './helpers/styles.mjs';

const head = await readFile(new URL('../src/components/BaseHead.astro', import.meta.url), 'utf8');
const footer = await readFile(new URL('../src/components/SiteFooter.astro', import.meta.url), 'utf8');
const privacyEn = await readFile(new URL('../src/pages/privacy.astro', import.meta.url), 'utf8');
const privacyJa = await readFile(new URL('../src/pages/ja/privacy.astro', import.meta.url), 'utf8');
const styles = await readBundledStyles();

test('obsolete MailerLite ljpsGB integration and global universal.js script are completely removed from source', () => {
	assert.doesNotMatch(head, /assets\.mailerlite\.com|universal\.js|2791324|ljpsGB/, 'BaseHead must not load obsolete MailerLite script or account');
	assert.doesNotMatch(footer, /NewsletterSubscription|showNewsletter|ml-embedded|ljpsGB/, 'SiteFooter must not instantiate dead newsletter component');
	assert.equal(fs.existsSync(path.resolve('src/components/NewsletterSubscription.astro')), false, 'NewsletterSubscription.astro dead component must be removed');
	assert.doesNotMatch(styles, /\.newsletter-subscription|\.ml-form-embed/, 'Bundled styles must not retain dead MailerLite overrides');
});

test('EN and JA privacy pages accurately reflect absence of active MailerLite scripts', () => {
	assert.doesNotMatch(privacyEn, /MailerLite|assets\.mailerlite\.com/i, 'EN privacy page must not claim MailerLite scripts operate');
	assert.doesNotMatch(privacyJa, /MailerLite|assets\.mailerlite\.com/i, 'JA privacy page must not claim MailerLite scripts operate');
});

test('built pages emit zero MailerLite markup and make zero requests to assets.mailerlite.com at runtime', async () => {
	const distDir = path.resolve('dist');
	const representativeRoutes = [
		'/',
		'/stories/',
		'/stories/the-pilgrim-of-the-eighth-station/',
		'/featured-work/ishi/',
		'/artwork/',
		'/search/',
		'/collections/',
		'/discover-hope/',
		'/about/',
		'/privacy/',
		'/ja/',
		'/ja/stories/',
		'/ja/privacy/',
	];

	for (const route of representativeRoutes) {
		const htmlPath = route === '/'
			? path.join(distDir, 'index.html')
			: path.join(distDir, route.slice(1), 'index.html');
		const html = fs.readFileSync(htmlPath, 'utf8');
		assert.doesNotMatch(html, /assets\.mailerlite\.com|ml-embedded|ljpsGB/, `Built HTML for ${route} must not include MailerLite script or markup`);
	}

	const chromePath = ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => fs.existsSync(p));
	if (!chromePath) return;

	const mime = {
		'.html': 'text/html; charset=utf-8',
		'.js': 'application/javascript',
		'.css': 'text/css',
		'.svg': 'image/svg+xml',
		'.webp': 'image/webp',
		'.jpg': 'image/jpeg',
		'.png': 'image/png',
		'.woff': 'font/woff',
		'.woff2': 'font/woff2',
		'.json': 'application/json',
	};

	const server = http.createServer((req, res) => {
		const urlPath = (req.url || '/').split('?')[0];
		let filePath = path.join(distDir, urlPath);
		if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
			filePath = path.join(filePath, 'index.html');
		}
		if (!fs.existsSync(filePath)) {
			filePath = path.join(distDir, '404.html');
		}
		res.writeHead(fs.existsSync(filePath) ? 200 : 404, {
			'Content-Type': mime[path.extname(filePath)] || 'application/octet-stream',
		});
		fs.createReadStream(filePath).pipe(res);
	});

	await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
	const base = `http://127.0.0.1:${server.address().port}`;
	const browser = await chromium.launch({
		executablePath: chromePath,
		headless: true,
		args: ['--no-sandbox'],
	});

	try {
		const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
		const page = await ctx.newPage();
		const mailerLiteRequests = [];
		const pageErrors = [];
		const failedLocalResponses = [];

		page.on('request', (req) => {
			if (req.url().includes('mailerlite.com')) mailerLiteRequests.push(req.url());
		});
		page.on('pageerror', (err) => pageErrors.push(String(err)));
		page.on('response', (res) => {
			if (res.url().startsWith(base) && res.status() >= 400) {
				failedLocalResponses.push({ url: res.url(), status: res.status() });
			}
		});

		for (const route of representativeRoutes) {
			await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
			const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
			assert.equal(overflow, 0, `Mobile 390px overflow on ${route}`);
		}

		assert.deepEqual(mailerLiteRequests, [], 'Zero requests to assets.mailerlite.com should occur on any route');
		assert.deepEqual(pageErrors, [], 'Zero uncaught page errors should occur');
		assert.deepEqual(failedLocalResponses, [], 'Zero failed first-party HTTP responses should occur');
		await ctx.close();
	} finally {
		await browser.close();
		server.close();
	}
});
