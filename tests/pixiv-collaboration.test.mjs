import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import test from 'node:test';
import { chromium } from 'playwright';
import { getConfiguredPixivUrl, PIXIV_PUBLICATIONS, resolvePixivUrl } from '../src/data/manga.ts';
import { SAFE_ANALYTICS_EVENTS, sanitizeAnalyticsPayload } from '../src/lib/analytics.ts';
import { localeFromPath, localizedPath, pairedEnglishRoutes } from '../src/i18n/routing.ts';

test('pixiv configuration uses one centralized placeholder and validates URLs strictly', () => {
	assert.equal(PIXIV_PUBLICATIONS.ishi.title, 'ishi');
	assert.equal(PIXIV_PUBLICATIONS.ishi.volume, 1);
	assert.equal(PIXIV_PUBLICATIONS.ishi.destination, 'pixiv');
	// URL must not be guessed or invented before official publication
	assert.equal(typeof PIXIV_PUBLICATIONS.ishi.volume1Url, 'string');
	assert.equal(typeof PIXIV_PUBLICATIONS.ishi.volume1UrlJa, 'string');

	// Valid HTTPS pixiv URLs normalize cleanly
	assert.equal(
		resolvePixivUrl('https://www.pixiv.net/artworks/123456789'),
		'https://www.pixiv.net/artworks/123456789',
	);
	assert.equal(
		resolvePixivUrl('https://pixiv.net/user/999/series/111'),
		'https://pixiv.net/user/999/series/111',
	);

	// Unsafe, non-pixiv, or empty values fail closed
	for (const bad of ['', '   ', 'http://www.pixiv.net/artworks/1', 'javascript:alert(1)', 'https://example.com/artworks/1', 'https://www.pixiv.net/']) {
		assert.equal(resolvePixivUrl(bad), null, `Expected ${String(bad)} to resolve to null`);
	}

	// Currently unconfigured -> resolves to null safely without inventing a URL
	if (!PIXIV_PUBLICATIONS.ishi.volume1Url) {
		assert.equal(getConfiguredPixivUrl('ishi', 'en'), null);
		assert.equal(getConfiguredPixivUrl('ishi', 'ja'), null);
	}
});

test('manga_external_read and collaborate analytics events allow aggregate context and strip PII', () => {
	assert.equal(SAFE_ANALYTICS_EVENTS.includes('manga_external_read'), true);
	assert.equal(SAFE_ANALYTICS_EVENTS.includes('collaborate_view'), true);
	assert.equal(SAFE_ANALYTICS_EVENTS.includes('collaborate_form_start'), true);
	assert.equal(SAFE_ANALYTICS_EVENTS.includes('collaborate_submit_success'), true);
	assert.equal(SAFE_ANALYTICS_EVENTS.includes('collaborate_submit_error'), true);

	const cleanMangaRead = sanitizeAnalyticsPayload('manga_external_read', {
		title: 'ishi',
		volume: 1,
		language: 'ja',
		destination: 'pixiv',
		source_page: '/ja/featured-work/ishi/',
		// PII fields that must be stripped
		name: 'Hana',
		email: 'hana@example.net',
		portfolioUrl: 'https://portfolio.site/hana',
		introduction: 'hello',
		ip: '203.0.113.10',
	});

	assert.ok(cleanMangaRead);
	assert.equal(cleanMangaRead.event, 'manga_external_read');
	assert.deepEqual(cleanMangaRead.props, {
		title: 'ishi',
		volume: '1',
		language: 'ja',
		destination: 'pixiv',
		source_page: '/ja/featured-work/ishi/',
	});

	const cleanCollab = sanitizeAnalyticsPayload('collaborate_submit_success', {
		locale: 'en',
		sourcePage: '/collaborate/',
		interestArea: 'translation_localization',
		email: 'creator@example.net',
		message: 'Secret manuscript details',
	});
	assert.ok(cleanCollab);
	assert.deepEqual(cleanCollab.props, {
		locale: 'en',
		sourcePage: '/collaborate/',
		interestArea: 'translation_localization',
	});
});

test('collaboration routing helpers map EN and JA /collaborate/ cleanly', () => {
	assert.equal(localeFromPath('/collaborate/'), 'en');
	assert.equal(localeFromPath('/ja/collaborate/'), 'ja');
	assert.equal(localizedPath('/collaborate/', 'en'), '/collaborate/');
	assert.equal(localizedPath('/collaborate/', 'ja'), '/ja/collaborate/');
	assert.equal(localizedPath('/ja/collaborate/', 'en'), '/collaborate/');
	assert.equal(pairedEnglishRoutes.includes('/collaborate/'), true);
});

test('ASHI/ISHI and Manga templates handle pixiv CTAs cleanly, safely, and without email-on-click', async () => {
	const [ishiComp, mangaComp, handlerSource] = await Promise.all([
		readFile('src/components/IshiProject.astro', 'utf8'),
		readFile('src/components/MangaExperience.astro', 'utf8'),
		readFile('src/server/contact-handler.ts', 'utf8'),
	]);

	// No email notifications on pixiv clicks
	assert.doesNotMatch(ishiComp, /\/api\/contact|api\.resend\.com/);
	assert.doesNotMatch(mangaComp, /\/api\/contact|api\.resend\.com/);
	assert.doesNotMatch(handlerSource, /manga_external_read|pixiv/);

	// Safe external link attributes and outbound click tracking attributes
	assert.match(ishiComp, /target="_blank"/);
	assert.match(ishiComp, /rel="noopener noreferrer"/);
	assert.match(ishiComp, /data-analytics-event="manga_external_read"/);
	assert.match(ishiComp, /data-manga-title="ishi"/);
	assert.match(ishiComp, /data-manga-volume="1"/);
	assert.match(ishiComp, /data-manga-destination="pixiv"/);

	assert.match(mangaComp, /target="_blank"/);
	assert.match(mangaComp, /rel="noopener noreferrer"/);
	assert.match(mangaComp, /data-analytics-event="manga_external_read"/);
});

test('built static output fulfills Reader Path, Creator Path, Privacy, and SEO requirements', async () => {
	assert.ok(existsSync('dist/collaborate/index.html'), 'Run astro build before running full tests');

	const [
		ishiEn,
		ishiJa,
		mangaEn,
		mangaJa,
		collabEn,
		collabJa,
		lettersEn,
		lettersJa,
		privacyEn,
		privacyJa,
		workEn,
		filmEn,
		artworkEn,
		storiesEn,
		aboutEn,
		processEn,
		llmsTxt,
	] = await Promise.all([
		readFile('dist/featured-work/ishi/index.html', 'utf8'),
		readFile('dist/ja/featured-work/ishi/index.html', 'utf8'),
		readFile('dist/manga/index.html', 'utf8'),
		readFile('dist/ja/manga/index.html', 'utf8'),
		readFile('dist/collaborate/index.html', 'utf8'),
		readFile('dist/ja/collaborate/index.html', 'utf8'),
		readFile('dist/letters/index.html', 'utf8'),
		readFile('dist/ja/letters/index.html', 'utf8'),
		readFile('dist/privacy/index.html', 'utf8'),
		readFile('dist/ja/privacy/index.html', 'utf8'),
		readFile('dist/work/index.html', 'utf8'),
		readFile('dist/work/the-last-winter/index.html', 'utf8'),
		readFile('dist/artwork/index.html', 'utf8'),
		readFile('dist/stories/index.html', 'utf8'),
		readFile('dist/about/index.html', 'utf8'),
		readFile('dist/creative-process/index.html', 'utf8'),
		readFile('public/llms.txt', 'utf8'),
	]);

	// Reader Path: ISHI + Manga connect gently to pixiv + Letters + Create With Petalwake
	assert.match(ishiEn, /Read Volume I|Volume I on pixiv/);
	assert.match(ishiEn, /Finished reading\?/);
	assert.match(ishiEn, /href="\/letters\/"/);
	assert.match(ishiEn, /href="\/collaborate\/"/);
	assert.match(ishiJa, /pixiv/);
	assert.match(ishiJa, /href="\/ja\/letters\/"/);
	assert.match(ishiJa, /href="\/ja\/collaborate\/"/);

	assert.match(mangaEn, /href="\/letters\/"/);
	assert.match(mangaEn, /href="\/collaborate\/"/);
	assert.match(mangaJa, /href="\/ja\/letters\/"/);
	assert.match(mangaJa, /href="\/ja\/collaborate\/"/);

	// No broken empty hrefs on ISHI / Manga when pixiv URL is still empty
	assert.doesNotMatch(ishiEn, /href=""/);
	assert.doesNotMatch(ishiJa, /href=""/);
	assert.doesNotMatch(mangaEn, /href=""/);
	assert.doesNotMatch(mangaJa, /href=""/);

	// Creator Path: EN & JA /collaborate/ pages
	assert.match(collabEn, /Create With Petalwake/);
	assert.match(collabEn, /voluntary and unpaid unless explicitly agreed otherwise/i);
	assert.match(collabEn, /retain 100% of your copyright/i);
	assert.match(collabEn, /No AI ingestion or model training/i);
	assert.match(collabEn, /Japanese ↔ English/);
	assert.match(collabEn, /name="submissionType" value="collaborate"/);
	assert.match(collabEn, /name="collaborationAcknowledged"/);
	assert.match(collabEn, /href="\/letters\/"/);

	// No corporate hiring/recruiting/job/funnel buzzwords on Collaborate
	for (const forbidden of [
		/we'?re hiring/i,
		/job opening/i,
		/apply today/i,
		/\brockstars?\b/i,
		/\bcareers?\b/i,
		/\brecruitment\b/i,
		/join our team/i,
	]) {
		assert.doesNotMatch(collabEn, forbidden, `Forbidden recruiting phrase found in /collaborate/: ${forbidden}`);
	}

	assert.match(collabJa, /Petalwakeとつくる/);
	assert.match(collabJa, /無償・任意参加/);
	assert.match(collabJa, /著作権は制作者本人に帰属/);
	assert.match(collabJa, /生成AIへの学習利用を行いません/);
	assert.match(collabJa, /name="submissionType" value="collaborate"/);
	assert.match(collabJa, /href="\/ja\/letters\/"/);

	// Letters AI & default-private protections
	assert.match(lettersEn, /never published|never.*?testimonials|without your separate explicit permission/i);
	assert.match(lettersEn, /generative AI|model training/i);
	assert.match(lettersJa, /非公開/);
	assert.match(lettersJa, /生成AI/);

	// Privacy Policy covers Letters privacy, Collaborate submissions, manga_external_read, and pixiv external boundary
	assert.match(privacyEn, /Create With Petalwake/i);
	assert.match(privacyEn, /manga_external_read/);
	assert.match(privacyEn, /pixiv/i);
	assert.match(privacyEn, /voluntary|unpaid/i);
	assert.match(privacyEn, /Cloudflare/);
	assert.match(privacyEn, /Resend/);
	assert.match(privacyJa, /Petalwakeとつくる/);
	assert.match(privacyJa, /manga_external_read/);
	assert.match(privacyJa, /pixiv/);

	// Contextual collaboration links across creative/media pages & navigation
	for (const pageHtml of [workEn, filmEn, artworkEn, storiesEn, aboutEn, processEn]) {
		assert.match(pageHtml, /href="\/collaborate\/"/, 'Expected /collaborate/ link across studio pages');
	}

	// llms.txt references Create With Petalwake & pixiv reading
	assert.match(llmsTxt, /collaborate/i);
	assert.match(llmsTxt, /pixiv/i);
});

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

function createDistServer() {
	return http.createServer((req, res) => {
		let reqPath = decodeURI((req.url || '/').split('?')[0]);
		if (reqPath.endsWith('/')) reqPath += 'index.html';
		let filePath = path.join(distDir, reqPath);
		if (existsSync(filePath) && statSync(filePath).isDirectory()) {
			filePath = path.join(filePath, 'index.html');
		}
		if (existsSync(filePath)) {
			const ext = path.extname(filePath);
			res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
			res.end(readFileSync(filePath));
		} else {
			res.writeHead(404, { 'Content-Type': 'text/plain' });
			res.end('Not found');
		}
	});
}

async function launchChromiumBrowser() {
	try {
		return await chromium.launch();
	} catch {
		const candidates = ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome'].filter((p) => existsSync(p));
		if (candidates.length === 0) throw new Error('No Chromium/Chrome executable found');
		return await chromium.launch({
			executablePath: candidates[0],
			args: ['--no-sandbox'],
		});
	}
}

test('Playwright QA: collaborate, ISHI, and manga pages render cleanly on mobile/desktop and light/dark themes', async (t) => {
	assert.ok(existsSync(distDir), 'dist/ directory must exist. Run astro build first.');
	const server = createDistServer();
	await new Promise((resolve) => server.listen(0, resolve));
	const baseUrl = `http://127.0.0.1:${server.address().port}`;
	let browser;

	try {
		browser = await launchChromiumBrowser();

		const routes = [
			'/collaborate/',
			'/ja/collaborate/',
			'/featured-work/ishi/',
			'/ja/featured-work/ishi/',
			'/manga/',
			'/ja/manga/',
		];

		for (const viewport of [
			{ label: 'mobile-390', width: 390, height: 844 },
			{ label: 'desktop-1280', width: 1280, height: 800 },
		]) {
			for (const theme of ['light', 'dark']) {
				await t.test(`${viewport.label} (${theme} theme)`, async () => {
					const context = await browser.newContext({
						viewport: { width: viewport.width, height: viewport.height },
					});
					const page = await context.newPage();
					const runtimeErrors = [];
					page.on('pageerror', (err) => runtimeErrors.push(err.message));

					for (const route of routes) {
						await page.addInitScript((preferredTheme) => {
							localStorage.setItem('petalwake-appearance', preferredTheme);
							window.__petalwakeEvents = [];
							window.addEventListener('petalwake:analytics', (event) => {
								window.__petalwakeEvents.push(event.detail);
							});
						}, theme);

						await page.goto(`${baseUrl}${route}`, { waitUntil: 'domcontentloaded' });

						const check = await page.evaluate(() => ({
							appliedTheme: document.documentElement.dataset.theme,
							h1Visible: Boolean(document.querySelector('h1')?.getBoundingClientRect().height),
							scrollWidth: document.documentElement.scrollWidth,
							innerWidth: window.innerWidth,
							events: window.__petalwakeEvents,
						}));

						assert.equal(check.appliedTheme, theme, `${route} should apply ${theme} theme`);
						assert.equal(check.h1Visible, true, `${route} should display visible H1`);
						assert.ok(
							check.scrollWidth <= check.innerWidth + 1,
							`${route} overflows horizontally on ${viewport.label}: ${check.scrollWidth} > ${check.innerWidth}`,
						);

						if (route.includes('collaborate')) {
							assert.ok(
								check.events.some((entry) => entry.event === 'collaborate_view'),
								`${route} should fire collaborate_view`,
							);
							await page.fill('#collaborate-form input[name="name"]', 'Ren');
							await page.click('#collaborate-form button[type="submit"]');
							const errorState = await page.evaluate(() => ({
								statusText: document.querySelector('#collaborate-form-status')?.textContent?.trim() || '',
								summaryVisible: !document.querySelector('#collaborate-error-summary')?.hasAttribute('hidden'),
								summaryCount: document.querySelectorAll('#collaborate-error-summary-list li').length,
								preservedName: document.querySelector('#collaborate-form input[name="name"]')?.value || '',
								invalidEmail: document.querySelector('#collaborate-form input[name="email"]')?.getAttribute('aria-invalid'),
								events: window.__petalwakeEvents,
							}));
							assert.ok(errorState.statusText.length > 0, `${route} should show localized validation feedback`);
							assert.equal(errorState.summaryVisible, true, `${route} should display accessible error summary`);
							assert.ok(errorState.summaryCount >= 2, `${route} error summary should list missing fields`);
							assert.equal(errorState.preservedName, 'Ren', `${route} should preserve entered name after error`);
							assert.equal(errorState.invalidEmail, 'true', `${route} should mark invalid email accessible state`);
							assert.ok(
								errorState.events.some((entry) => entry.event === 'collaborate_form_start'),
								`${route} should fire collaborate_form_start without PII`,
							);
							for (const ev of errorState.events) {
								assert.equal(Object.hasOwn(ev.props || {}, 'name'), false);
								assert.equal(Object.hasOwn(ev.props || {}, 'email'), false);
							}

							// Keyboard navigation on searchable country combobox & progressive disclosure
							await page.focus('#collaborate-country-input');
							await page.fill('#collaborate-country-input', 'Japan');
							await page.keyboard.press('ArrowDown');
							await page.keyboard.press('Enter');
							const selectedCountry = await page.inputValue('#collaborate-form input[name="country"]');
							assert.equal(selectedCountry, 'JP', `${route} should select JP via keyboard`);

							await page.selectOption('#collaborate-preferred-language', 'other');
							const otherVisible = await page.isVisible('#collaborate-preferred-language-other');
							assert.equal(otherVisible, true, `${route} should reveal specify input when Other is chosen`);

							await page.click('[data-add-language-button]');
							const langRowCount = await page.locator('.collaborate-lang-row').count();
							assert.equal(langRowCount, 1, `${route} should add an additional language row`);
						}
					}

					assert.deepEqual(runtimeErrors, [], `Unexpected pageerror(s) on ${viewport.label}/${theme}`);
					await context.close();
				});
			}
		}
	} finally {
		await browser?.close();
		await new Promise((resolve) => server.close(resolve));
	}
});

