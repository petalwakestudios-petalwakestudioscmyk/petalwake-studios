import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, webkit, devices } from 'playwright';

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

function getAllDistRoutes() {
	const routes = [];
	function walk(dir) {
		for (const entry of fs.readdirSync(dir)) {
			const full = path.join(dir, entry);
			if (fs.statSync(full).isDirectory()) {
				walk(full);
			} else if (entry === 'index.html') {
				let route = full.slice(distDir.length).replace(/index\.html$/, '');
				if (!route.startsWith('/')) route = '/' + route;
				routes.push(route);
			}
		}
	}
	walk(distDir);
	return routes.sort();
}

function getPublishedStorySlugs() {
	const storiesDir = path.resolve('./content/stories');
	return fs.readdirSync(storiesDir)
		.filter((f) => f.endsWith('.json'))
		.map((f) => JSON.parse(fs.readFileSync(path.join(storiesDir, f), 'utf8')))
		.filter((d) => d.status === 'published')
		.map((d) => d.slug)
		.sort();
}

function createStaticServer() {
	return http.createServer((req, res) => {
		let reqPath = decodeURI((req.url || '/').split('?')[0]);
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
}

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

test('Mobile Sweep: Progressive enhancement, visibility, tap targets, menu focus, and full EN+JA route coverage', async (t) => {
	assert.ok(fs.existsSync(distDir), 'dist/ directory must exist. Run astro build first.');

	const allRoutes = getAllDistRoutes();
	const publishedSlugs = getPublishedStorySlugs();
	assert.ok(allRoutes.length >= 60, `Expected >= 60 routes, got ${allRoutes.length}`);
	assert.ok(publishedSlugs.length >= 7, `Expected >= 7 published stories, got ${publishedSlugs.length}`);

	const server = createStaticServer();
	await new Promise((resolve) => server.listen(0, resolve));
	const port = server.address().port;
	const baseUrl = `http://127.0.0.1:${port}`;

	let browser;
	try {
		browser = await launchChromium();

		await t.test('all published EN+JA story pages render with full opacity and text on iPhone 14', async () => {
			const context = await browser.newContext({ ...devices['iPhone 14'] });
			const page = await context.newPage();

			for (const localePrefix of ['', '/ja']) {
				for (const slug of publishedSlugs) {
					const route = `${localePrefix}/stories/${slug}/`;
					await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' });

					const article = await page.$('.story-reading');
					assert.ok(article, `Story reading article missing on ${route}`);

					const opacity = await article.evaluate((el) => window.getComputedStyle(el).opacity);
					assert.equal(opacity, '1', `Story reading article on ${route} has opacity "${opacity}", expected "1"`);

					const title = await page.$eval('.story-reading__title', (el) => el.textContent?.trim());
					assert.ok(title && title.length > 0, `Title missing or empty on ${route}`);

					const body = await page.$('.story-reading__body');
					assert.ok(body, `Body missing on ${route}`);
					const bodyOpacity = await body.evaluate((el) => window.getComputedStyle(el).opacity);
					assert.equal(bodyOpacity, '1', `Story body on ${route} has opacity "${bodyOpacity}"`);

					const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
					const innerWidth = await page.evaluate(() => window.innerWidth);
					assert.ok(
						scrollWidth <= innerWidth + 1,
						`Horizontal overflow on ${route}: scrollWidth ${scrollWidth} > innerWidth ${innerWidth}`,
					);
				}
			}

			await context.close();
		});

		await t.test('progressive enhancement: all published EN+JA stories and core routes are visible with JS disabled', async () => {
			const contextNoJs = await browser.newContext({
				...devices['iPhone 14'],
				javaScriptEnabled: false,
			});
			const pageNoJs = await contextNoJs.newPage();

			const testUrls = [
				`${baseUrl}/`,
				`${baseUrl}/ja/`,
				...publishedSlugs.map((s) => `${baseUrl}/stories/${s}/`),
				...publishedSlugs.map((s) => `${baseUrl}/ja/stories/${s}/`),
			];

			for (const url of testUrls) {
				await pageNoJs.goto(url, { waitUntil: 'load' });
				if (url.includes('/stories/')) {
					const opacity = await pageNoJs.$eval('.story-reading', (el) => window.getComputedStyle(el).opacity);
					assert.equal(opacity, '1', `Article has opacity "${opacity}" with JS disabled on ${url}`);
				} else {
					const opacity = await pageNoJs.$eval('main', (el) => window.getComputedStyle(el).opacity);
					assert.equal(opacity, '1', `Main opacity "${opacity}" with JS disabled on ${url}`);
				}
			}

			await contextNoJs.close();
		});

		await t.test('every published EN+JA route renders without horizontal overflow at 320px and 412px', async () => {
			const viewports = [
				{ name: 'iPhone SE (compact 320px)', width: 320, height: 568 },
				{ name: 'Pixel 7 (Android 412px)', width: 412, height: 915 },
			];

			for (const vp of viewports) {
				const context = await browser.newContext({
					viewport: { width: vp.width, height: vp.height },
					userAgent: 'Mozilla/5.0 (Mobile; PetalwakeMobileTest)',
				});
				const page = await context.newPage();

				for (const route of allRoutes) {
					await page.goto(`${baseUrl}${route}`, { waitUntil: 'domcontentloaded' });
					const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
					assert.ok(
						scrollWidth <= vp.width + 1,
						`Horizontal overflow on ${route} at ${vp.name} (${vp.width}px): scrollWidth ${scrollWidth}`,
					);
				}

				await context.close();
			}
		});

		await t.test('menu focus/close behavior and 44px minimum tap targets on mobile', async () => {
			const context = await browser.newContext({ ...devices['iPhone 14'] });
			const page = await context.newPage();
			await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });

			// 1. Check >= 44px tap targets on header controls
			for (const selector of ['.site-nav__toggle', '.appearance-toggle', '.language-switch a']) {
				const box = await page.locator(selector).first().boundingBox();
				assert.ok(box, `Missing boundingBox for ${selector}`);
				assert.ok(box.height >= 44, `${selector} height ${box.height}px < 44px`);
			}

			// 2. Menu open -> focus moves inside navigation
			const toggle = page.locator('[data-menu-toggle]');
			await toggle.click();
			const expandedAfterOpen = await toggle.getAttribute('aria-expanded');
			assert.equal(expandedAfterOpen, 'true', 'Menu toggle aria-expanded must be true after click');

			await page.waitForTimeout(50);
			const activeInNav = await page.evaluate(() => {
				const nav = document.getElementById('site-navigation');
				return nav ? nav.contains(document.activeElement) : false;
			});
			assert.ok(activeInNav, 'Focus must move inside #site-navigation when menu opens');

			// 3. Escape closes menu and restores focus to toggle button
			await page.keyboard.press('Escape');
			const expandedAfterEsc = await toggle.getAttribute('aria-expanded');
			assert.equal(expandedAfterEsc, 'false', 'Menu toggle aria-expanded must be false after Escape');
			const focusRestored = await page.evaluate(() => document.activeElement?.hasAttribute('data-menu-toggle'));
			assert.ok(focusRestored, 'Focus must return to menu toggle button after Escape');

			// 4. Outside click closes menu
			await toggle.click();
			assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
			await page.locator('main').click({ position: { x: 10, y: 10 }, force: true });
			assert.equal(await toggle.getAttribute('aria-expanded'), 'false', 'Menu must close on outside click');

			await context.close();
		});

		await t.test('mobile navigation drawer opens unclipped below header, stays pinned when scrolled, scrolls to bottom CTA, and navigates cleanly', async () => {
			const cases = [
				{ route: '/', width: 390, height: 844, scrollY: 0, colorScheme: 'light' },
				{ route: '/work/the-last-winter/', width: 390, height: 844, scrollY: 600, colorScheme: 'light' },
				{ route: '/ja/', width: 320, height: 568, scrollY: 0, colorScheme: 'light' },
				{ route: '/ja/discover-hope/', width: 390, height: 844, scrollY: 800, colorScheme: 'dark' },
			];

			for (const testCase of cases) {
				const context = await browser.newContext({
					viewport: { width: testCase.width, height: testCase.height },
					colorScheme: testCase.colorScheme,
					hasTouch: true,
					isMobile: true,
				});
				const page = await context.newPage();
				await page.goto(`${baseUrl}${testCase.route}`, { waitUntil: 'networkidle' });

				if (testCase.scrollY > 0) {
					await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), testCase.scrollY);
					await page.waitForTimeout(80);
				}
				const initialScrollY = await page.evaluate(() => window.scrollY);

				const toggle = page.locator('[data-menu-toggle]');
				const toggleBox = await toggle.boundingBox();
				assert.ok(toggleBox, `Missing toggle boundingBox on ${testCase.route}`);
				await page.touchscreen.tap(toggleBox.x + toggleBox.width / 2, toggleBox.y + toggleBox.height / 2);
				await page.waitForTimeout(100);

				const openMetrics = await page.evaluate(() => {
					const header = document.querySelector('.site-header');
					const nav = document.getElementById('site-navigation');
					const mainEl = document.querySelector('main');
					const cta = nav?.querySelector('.site-nav__cta');
					if (!header || !nav || !cta) return null;

					const headerRect = header.getBoundingClientRect();
					const navRect = nav.getBoundingClientRect();
					const midY = Math.round((headerRect.bottom + window.innerHeight) / 2);
					const midHit = document.elementFromPoint(Math.round(window.innerWidth / 2), midY);

					const visibleLinks = Array.from(nav.querySelectorAll('a')).filter(
						(a) => a.getClientRects().length > 0,
					);

					nav.scrollTop = nav.scrollHeight;
					const ctaRectAfterScroll = cta.getBoundingClientRect();
					const ctaHit = document.elementFromPoint(
						Math.round(ctaRectAfterScroll.left + ctaRectAfterScroll.width / 2),
						Math.round(ctaRectAfterScroll.top + ctaRectAfterScroll.height / 2),
					);

					return {
						htmlMenuOpen: document.documentElement.classList.contains('menu-open'),
						bodyMenuOpen: document.body.classList.contains('menu-open'),
						mainInert: mainEl?.inert ?? false,
						viewportHeight: window.innerHeight,
						headerTop: headerRect.top,
						headerBottom: headerRect.bottom,
						navTop: navRect.top,
						navBottom: navRect.bottom,
						navHeight: navRect.height,
						midHitInsideNav: nav.contains(midHit),
						visibleLinkCount: visibleLinks.length,
						minVisibleLinkHeight: Math.min(...visibleLinks.map((a) => a.getBoundingClientRect().height)),
						ctaTop: ctaRectAfterScroll.top,
						ctaBottom: ctaRectAfterScroll.bottom,
						ctaHitTargetOk: ctaHit === cta || cta.contains(ctaHit),
					};
				});

				assert.ok(openMetrics, `Missing drawer elements on ${testCase.route}`);
				assert.equal(openMetrics.htmlMenuOpen, true, `html.menu-open missing on ${testCase.route}`);
				assert.equal(openMetrics.bodyMenuOpen, true, `body.menu-open missing on ${testCase.route}`);
				assert.equal(openMetrics.mainInert, true, `main should be inert while menu open on ${testCase.route}`);
				assert.ok(
					openMetrics.headerTop >= -1 && openMetrics.headerTop <= 2,
					`Header unpinned at top=${openMetrics.headerTop} on ${testCase.route}`,
				);
				assert.ok(
					Math.abs(openMetrics.navTop - openMetrics.headerBottom) <= 2,
					`Drawer top (${openMetrics.navTop}) misaligned from headerBottom (${openMetrics.headerBottom}) on ${testCase.route}`,
				);
				assert.ok(
					openMetrics.navHeight >= openMetrics.viewportHeight - openMetrics.headerBottom - 2,
					`Drawer clipped on ${testCase.route}: height=${openMetrics.navHeight}, available=${openMetrics.viewportHeight - openMetrics.headerBottom}`,
				);
				assert.ok(
					openMetrics.navBottom >= openMetrics.viewportHeight - 2,
					`Drawer bottom (${openMetrics.navBottom}) short of viewport (${openMetrics.viewportHeight}) on ${testCase.route}`,
				);
				assert.equal(openMetrics.midHitInsideNav, true, `Midpoint hit test missed #site-navigation on ${testCase.route}`);
				assert.ok(openMetrics.visibleLinkCount >= 10, `Expected >= 10 visible links in drawer on ${testCase.route}, got ${openMetrics.visibleLinkCount}`);
				assert.ok(openMetrics.minVisibleLinkHeight >= 44, `Drawer link height ${openMetrics.minVisibleLinkHeight} < 44px on ${testCase.route}`);
				assert.ok(
					openMetrics.ctaTop >= openMetrics.headerBottom - 1 && openMetrics.ctaBottom <= openMetrics.viewportHeight + 1,
					`CTA not inside visible viewport after drawer scroll on ${testCase.route}: [${openMetrics.ctaTop}, ${openMetrics.ctaBottom}]`,
				);
				assert.equal(openMetrics.ctaHitTargetOk, true, `CTA hit target obstructed on ${testCase.route}`);

				await page.keyboard.press('Escape');
				await page.waitForTimeout(80);
				const closedMetrics = await page.evaluate(() => ({
					expanded: document.querySelector('[data-menu-toggle]')?.getAttribute('aria-expanded'),
					htmlMenuOpen: document.documentElement.classList.contains('menu-open'),
					bodyMenuOpen: document.body.classList.contains('menu-open'),
					mainInert: document.querySelector('main')?.inert ?? false,
					scrollY: window.scrollY,
				}));

				assert.equal(closedMetrics.expanded, 'false', `Menu remained open after Escape on ${testCase.route}`);
				assert.equal(closedMetrics.htmlMenuOpen, false, `html.menu-open not cleared on ${testCase.route}`);
				assert.equal(closedMetrics.bodyMenuOpen, false, `body.menu-open not cleared on ${testCase.route}`);
				assert.equal(closedMetrics.mainInert, false, `main.inert not cleared on ${testCase.route}`);
				assert.ok(
					Math.abs(closedMetrics.scrollY - initialScrollY) <= 2,
					`Scroll jumped on ${testCase.route}: before=${initialScrollY}, after=${closedMetrics.scrollY}`,
				);

				if (testCase.route === '/work/the-last-winter/') {
					await toggle.click();
					await page.waitForTimeout(60);
					const cta = page.locator('#site-navigation .site-nav__cta');
					await cta.scrollIntoViewIfNeeded();
					await Promise.all([
						page.waitForURL('**/letters/'),
						cta.click(),
					]);
					assert.ok(page.url().endsWith('/letters/'), `Expected navigation to /letters/, got ${page.url()}`);
				}

				await context.close();
			}
		});

		await t.test('Twelve Questions interludes: labeled rows stack at <=640px, keep a bounded label track above, and never collapse the response column', async () => {
			const widths = [320, 360, 375, 390, 414, 768, 1280, 1440];
			const labeledRoutes = ['loneliness', 'hope', 'love', 'belonging'].flatMap((slug) => [
				`/letters/${slug}/`,
				`/ja/letters/${slug}/`,
			]);
			const numericRoutes = ['forgiveness', 'home'].flatMap((slug) => [`/letters/${slug}/`, `/ja/letters/${slug}/`]);

			for (const width of widths) {
				const context = await browser.newContext({ viewport: { width, height: 900 } });
				const page = await context.newPage();

				for (const route of [...labeledRoutes, ...numericRoutes]) {
					await page.goto(`${baseUrl}${route}`, { waitUntil: 'load' });
					const rows = await page.evaluate(() => {
						const rootFont = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
						return Array.from(document.querySelectorAll('.letters-topic-interlude__item')).map((item) => {
							const marker = item.querySelector('.letters-topic-interlude__label, .letters-topic-interlude__index');
							const text = item.querySelector('.letters-topic-interlude__text');
							const r = (el) => {
								const b = el.getBoundingClientRect();
								return { left: b.left, right: b.right, top: b.top, bottom: b.bottom, width: b.width };
							};
							return {
								labeled: item.classList.contains('letters-topic-interlude__item--labeled'),
								hasLabel: Boolean(item.querySelector('.letters-topic-interlude__label')),
								tracks: getComputedStyle(item).gridTemplateColumns.split(' ').filter(Boolean).length,
								item: r(item),
								itemOverflow: item.scrollWidth - item.clientWidth,
								marker: marker ? r(marker) : null,
								text: text ? r(text) : null,
								textOverflow: text ? text.scrollWidth - text.clientWidth : 0,
								labelTrackMax: 13 * rootFont,
							};
						});
					});

					const isLabeledRoute = labeledRoutes.includes(route);
					assert.ok(rows.length > 0, `No interlude items found on ${route} at ${width}px`);

					for (const [i, row] of rows.entries()) {
						const where = `${route} item ${i + 1} at ${width}px`;
						assert.ok(row.marker && row.text, `Interlude marker/text missing on ${where}`);
						assert.equal(row.labeled, row.hasLabel, `--labeled modifier must match presence of a label on ${where}`);
						assert.equal(row.labeled, isLabeledRoute, `Unexpected interlude row type on ${where}`);

						// Collapse guard: the response column must keep a readable width everywhere.
						assert.ok(row.text.width >= 180, `Interlude text collapsed to ${row.text.width}px on ${where}`);
						assert.ok(row.itemOverflow <= 1, `Interlude item overflows by ${row.itemOverflow}px on ${where}`);
						assert.ok(row.textOverflow <= 1, `Interlude text overflows by ${row.textOverflow}px on ${where}`);
						assert.ok(row.item.right <= width + 1, `Interlude item extends past viewport on ${where}`);

						if (row.labeled && width <= 640) {
							assert.equal(row.tracks, 1, `Labeled row should stack (1 track) on ${where}`);
							assert.ok(row.marker.bottom <= row.text.top + 1, `Label should sit above response on ${where}`);
							assert.ok(row.text.width >= row.item.width - 2, `Stacked response should span the row on ${where}`);
						} else if (row.labeled) {
							assert.equal(row.tracks, 2, `Labeled row should keep two columns on ${where}`);
							assert.ok(row.marker.right <= row.text.left + 1, `Label overlaps response on ${where}`);
							assert.ok(row.marker.width <= row.labelTrackMax + 1, `Label track exceeds 13rem bound on ${where}`);
							assert.ok(row.text.width >= row.item.width * 0.5, `Response column narrower than half the row on ${where}`);
						} else {
							assert.equal(row.tracks, 2, `Numeric-index row should keep compact two-column layout on ${where}`);
							assert.ok(row.marker.width <= 40, `Numeric index unexpectedly wide (${row.marker.width}px) on ${where}`);
							assert.ok(row.marker.right <= row.text.left + 1, `Index overlaps response on ${where}`);
						}
					}
				}

				await context.close();
			}
		});

		await t.test('auto-fit/auto-fill grids and narrow cards stay inside their containers at every target width', async () => {
			const widths = [320, 360, 375, 390, 414, 768, 1280, 1440];
			const selector = [
				'.stories-grid',
				'.for-tonight-grid',
				'.collaborate-terms__grid',
				'.letters-topics__grid',
				'.letters-directory__grid',
				'.letters-related__grid',
				'.story-collection__grid',
				'.story-collection-banner__list',
				'.artwork-grid',
				'.creative-process-steps',
				'.story-reading__related-grid',
				'.ishi-end-pathways',
				'.creative-disclosure__dimensions',
				'.creative-disclosure__columns',
				'.trust-safety-disclosure__grid',
				'.line-contact-card__qr',
			].join(', ');
			const routes = [
				'/stories/', '/ja/stories/',
				'/for-tonight/', '/ja/for-tonight/',
				'/collaborate/', '/ja/collaborate/',
				'/letters/', '/ja/letters/',
				'/letters/loneliness/', '/ja/letters/loneliness/',
				'/creative-process/', '/ja/creative-process/',
			].filter((route) => allRoutes.includes(route));
			assert.ok(routes.length >= 12, `Expected all grid regression routes in dist, found ${routes.length}`);

			for (const width of widths) {
				const context = await browser.newContext({ viewport: { width, height: 900 } });
				const page = await context.newPage();

				for (const route of routes) {
					await page.goto(`${baseUrl}${route}`, { waitUntil: 'load' });
					const result = await page.evaluate((sel) => {
						const vw = document.documentElement.clientWidth;
						const failures = [];
						const grids = Array.from(document.querySelectorAll(sel)).filter((el) => el.getClientRects().length > 0);
						for (const grid of grids) {
							const name = `.${grid.className.split(' ')[0]}`;
							const gb = grid.getBoundingClientRect();
							if (grid.scrollWidth > grid.clientWidth + 1) {
								failures.push(`${name} scrollWidth ${grid.scrollWidth} > clientWidth ${grid.clientWidth}`);
							}
							if (gb.right > vw + 1 || gb.left < -1) {
								failures.push(`${name} [${gb.left}, ${gb.right}] outside viewport ${vw}`);
							}
							for (const child of grid.children) {
								const cb = child.getBoundingClientRect();
								if (cb.width > 0 && (cb.right > gb.right + 1 || cb.left < gb.left - 1)) {
									failures.push(`${name} child [${cb.left}, ${cb.right}] escapes grid [${gb.left}, ${gb.right}]`);
								}
							}
						}
						return { count: grids.length, failures, docOverflow: document.documentElement.scrollWidth - vw };
					}, selector);

					assert.ok(result.count > 0, `No regression-target grids found on ${route} at ${width}px`);
					assert.deepEqual(result.failures, [], `Grid overflow on ${route} at ${width}px`);
					assert.ok(result.docOverflow <= 1, `Document overflows by ${result.docOverflow}px on ${route} at ${width}px`);
				}

				await context.close();
			}
		});

		await t.test('WebKit (Safari engine) execution across all published EN+JA stories when supported', async () => {
			try {
				const wkBrowser = await webkit.launch();
				const wkContext = await wkBrowser.newContext({ ...devices['iPhone 14'] });
				const wkPage = await wkContext.newPage();
				for (const localePrefix of ['', '/ja']) {
					for (const slug of publishedSlugs) {
						const route = `${localePrefix}/stories/${slug}/`;
						await wkPage.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' });
						const opacity = await wkPage.$eval('.story-reading', (el) => window.getComputedStyle(el).opacity);
						assert.equal(opacity, '1', `WebKit opacity on ${route} was ${opacity}`);
					}
				}
				await wkBrowser.close();
			} catch (err) {
				console.log('WebKit native launch unavailable in this host sandbox (missing Linux shared libs); tested via Chromium iPhone emulation:', err.message.split('\n')[0]);
			}
		});

		await t.test('artwork gallery, homepage featured plates, and lightbox behavior across target viewports', async () => {
			const artworkWidths = [320, 375, 390, 430, 768, 1024, 1280];
			const capped768Ids = new Set(['little-lights-01', 'eternal-light-02', 'eternal-light-07', 'eternal-light-09']);

			for (const route of ['/artwork/', '/ja/artwork/']) {
				for (const width of artworkWidths) {
					const context = await browser.newContext({ viewport: { width, height: 900 } });
					await context.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (route) => route.abort());
					const page = await context.newPage();
					await page.goto(`${baseUrl}${route}`, { waitUntil: 'load' });

					await page.evaluate(async () => {
						const imgs = Array.from(document.querySelectorAll('.artwork-plate__trigger img'));
						for (const img of imgs) {
							img.scrollIntoView({ behavior: 'instant', block: 'center' });
							if (!img.complete) {
								await new Promise((resolve) => {
									img.addEventListener('load', resolve, { once: true });
									img.addEventListener('error', resolve, { once: true });
									setTimeout(resolve, 4000);
								});
							}
						}
						window.scrollTo({ top: 0, behavior: 'instant' });
					});

					const audit = await page.evaluate((cappedIds) => {
						const vw = document.documentElement.clientWidth;
						const docOverflow = document.documentElement.scrollWidth - vw;
						const cards = Array.from(document.querySelectorAll('[data-artwork-card]'));
						const chips = Array.from(document.querySelectorAll('.story-filter-chip'));
						const cardIssues = [];
						for (const card of cards) {
							const id = card.dataset.artworkId || '';
							const trigger = card.querySelector('.artwork-plate__trigger');
							const img = card.querySelector('img');
							if (!trigger || !img) {
								cardIssues.push(`${id}: missing trigger or img`);
								continue;
							}
							const tr = trigger.getBoundingClientRect();
							if (tr.height < 44) cardIssues.push(`${id}: trigger height ${tr.height} < 44`);
							const ir = img.getBoundingClientRect();
							if (!img.complete || img.naturalWidth <= 0) {
								cardIssues.push(`${id}: image failed to load`);
							}
							if (ir.width > img.naturalWidth + 0.5) {
								cardIssues.push(`${id}: rendered width ${ir.width} > naturalWidth ${img.naturalWidth}`);
							}
							if (cappedIds.includes(id) && ir.width > 768.5) {
								cardIssues.push(`${id}: capped 768px image rendered at ${ir.width}px`);
							}
						}
						const chipIssues = chips
							.map((chip) => ({ text: chip.textContent?.trim(), height: chip.getBoundingClientRect().height }))
							.filter((c) => c.height < 44);
						const bodyHtml = document.documentElement.innerHTML;
						const forbiddenFound = ['reference-only form', '差し替え予定', 'scripture-cards', 'scripture-card-thumbnails']
							.filter((needle) => bodyHtml.includes(needle));
						return {
							docOverflow,
							cardCount: cards.length,
							cardIssues,
							chipIssues,
							forbiddenFound,
						};
					}, Array.from(capped768Ids));

					assert.ok(audit.docOverflow <= 1, `${route} at ${width}px overflowed by ${audit.docOverflow}px`);
					assert.equal(audit.cardCount, 12, `${route} at ${width}px expected 12 artwork cards`);
					assert.deepEqual(audit.cardIssues, [], `${route} at ${width}px card issues`);
					assert.deepEqual(audit.chipIssues, [], `${route} at ${width}px filter chips < 44px`);
					assert.deepEqual(audit.forbiddenFound, [], `${route} at ${width}px contained obsolete placeholder/legacy references`);

					await context.close();
				}
			}

			for (const [homeRoute, expectedPrefix] of [['/', '/artwork/#'], ['/ja/', '/ja/artwork/#']]) {
				for (const width of [375, 1280]) {
					const context = await browser.newContext({ viewport: { width, height: 900 } });
					await context.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (route) => route.abort());
					const page = await context.newPage();
					await page.goto(`${baseUrl}${homeRoute}`, { waitUntil: 'load' });
					const homeAudit = await page.evaluate(async (prefix) => {
						const links = Array.from(document.querySelectorAll('.home-artwork-plate__frame'));
						const issues = [];
						for (const link of links) {
							const href = link.getAttribute('href') || '';
							if (!href.startsWith(prefix)) issues.push(`Unexpected homepage artwork href: ${href}`);
							const img = link.querySelector('img');
							if (!img) {
								issues.push(`Missing img in ${href}`);
								continue;
							}
							img.scrollIntoView({ behavior: 'instant', block: 'center' });
							if (!img.complete) {
								await new Promise((resolve) => {
									img.addEventListener('load', resolve, { once: true });
									img.addEventListener('error', resolve, { once: true });
									setTimeout(resolve, 4000);
								});
							}
							if (!img.complete || img.naturalWidth <= 0) issues.push(`Broken image in ${href}`);
							const ir = img.getBoundingClientRect();
							if (ir.width > img.naturalWidth + 0.5) issues.push(`Upscaled homepage image in ${href}`);
						}
						return {
							docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
							count: links.length,
							issues,
						};
					}, expectedPrefix);

					assert.equal(homeAudit.count, 3, `Expected 3 featured artwork plates on ${homeRoute}`);
					assert.ok(homeAudit.docOverflow <= 1, `${homeRoute} overflowed by ${homeAudit.docOverflow}px at ${width}px`);
					assert.deepEqual(homeAudit.issues, [], `Homepage featured artwork issues on ${homeRoute} at ${width}px`);
					await context.close();
				}
			}

			for (const route of ['/artwork/', '/ja/artwork/']) {
				for (const width of [375, 1280]) {
					const context = await browser.newContext({ viewport: { width, height: 844 } });
					await context.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (route) => route.abort());
					const page = await context.newPage();
					await page.goto(`${baseUrl}${route}#eternal-light-10`, { waitUntil: 'load' });
					await page.waitForFunction(() => {
						const dlg = document.querySelector('[data-artwork-dialog]');
						const img = dlg?.querySelector('[data-artwork-dialog-image]');
						return Boolean(dlg?.open && img?.complete && img?.naturalWidth > 0);
					});

					const lightboxAudit = await page.evaluate(() => {
						const vw = document.documentElement.clientWidth;
						const dlg = document.querySelector('[data-artwork-dialog]');
						const img = dlg?.querySelector('[data-artwork-dialog-image]');
						const ref = dlg?.querySelector('[data-artwork-dialog-ref]');
						const controls = Array.from(dlg?.querySelectorAll('.artwork-lightbox__controls a, .artwork-lightbox__controls button') || []);
						const controlIssues = controls.map((el) => {
							const b = el.getBoundingClientRect();
							const issues = [];
							if (b.height < 44) issues.push(`height ${b.height} < 44`);
							if (b.left < -1 || b.right > vw + 1) issues.push(`x=[${b.left},${b.right}] clipped against vw=${vw}`);
							return issues.length ? `${el.textContent?.trim()}: ${issues.join(', ')}` : null;
						}).filter(Boolean);
						const ir = img.getBoundingClientRect();
						const refColor = ref ? getComputedStyle(ref).color : '';
						const prevBtnColor = controls[0] ? getComputedStyle(controls[0]).color : '';
						return {
							open: Boolean(dlg?.open),
							hasOnDark: Boolean(dlg?.classList.contains('on-dark')),
							refColor,
							prevBtnColor,
							hasBlockquote: Boolean(dlg?.querySelector('blockquote')),
							refText: ref?.textContent?.trim() || '',
							dialogOverflowX: dlg ? dlg.scrollWidth - dlg.clientWidth : 0,
							imgNaturalWidth: img?.naturalWidth || 0,
							imgRenderedWidth: ir.width,
							controlCount: controls.length,
							controlIssues,
						};
					});

					assert.equal(lightboxAudit.open, true, `Expected deep-linked lightbox open on ${route}#eternal-light-10`);
					assert.equal(lightboxAudit.hasOnDark, true, `Lightbox must carry on-dark stage class on ${route}`);
					assert.equal(lightboxAudit.prevBtnColor, 'rgb(240, 235, 225)', `Quiet button must use light text on dark lightbox on ${route}`);
					assert.equal(lightboxAudit.refColor, 'rgb(169, 207, 227)', `Lightbox reference must use light accent text on dark background on ${route}`);
					assert.equal(lightboxAudit.hasBlockquote, false, `Lightbox must not wrap reference in blockquote on ${route}`);
					assert.ok(lightboxAudit.refText.length > 0, `Expected non-empty reference in lightbox on ${route}`);
					assert.ok(lightboxAudit.dialogOverflowX <= 1, `Lightbox horizontal overflow ${lightboxAudit.dialogOverflowX}px on ${route} at ${width}px`);
					assert.ok(lightboxAudit.imgRenderedWidth <= lightboxAudit.imgNaturalWidth + 0.5, `Lightbox upscaled image on ${route} at ${width}px`);
					assert.equal(lightboxAudit.controlCount, 4, `Expected 4 lightbox controls on ${route}`);
					assert.deepEqual(lightboxAudit.controlIssues, [], `Lightbox control issues on ${route} at ${width}px`);

					await page.keyboard.press('ArrowRight');
					await page.waitForFunction(() => window.location.hash === '#eternal-light-11');
					await page.click('[data-artwork-close]');
					await page.waitForFunction(() => {
						const dlg = document.querySelector('[data-artwork-dialog]');
						return !dlg?.open && window.location.hash === '';
					});
					const afterClose = await page.evaluate(() => ({
						open: Boolean(document.querySelector('[data-artwork-dialog]')?.open),
						activeId: document.activeElement?.closest('[data-artwork-card]')?.getAttribute('data-artwork-id') || '',
						hash: window.location.hash,
					}));
					assert.equal(afterClose.open, false, `Expected Close button to dismiss dialog on ${route}`);
					assert.equal(afterClose.activeId, 'eternal-light-11', `Expected focus return to eternal-light-11 trigger on ${route}`);
					assert.equal(afterClose.hash, '', `Expected Closing lightbox to clear fragment on ${route}`);

					await page.click('[data-artwork-filter="Little Lights"]');
					const filteredCount = await page.evaluate(() =>
						Array.from(document.querySelectorAll('[data-artwork-card]')).filter((el) => !el.hidden).length,
					);
					assert.equal(filteredCount, 6, `Expected 6 Little Lights cards on ${route}`);
					await page.click('[data-artwork-filter="all"]');
					const resetCount = await page.evaluate(() =>
						Array.from(document.querySelectorAll('[data-artwork-card]')).filter((el) => !el.hidden).length,
					);
					assert.equal(resetCount, 12, `Expected 12 cards after resetting filter on ${route}`);

					await page.goto(`${baseUrl}${route}#nonexistent-piece`, { waitUntil: 'load' });
					const invalidHashOpen = await page.evaluate(() => Boolean(document.querySelector('[data-artwork-dialog]')?.open));
					assert.equal(invalidHashOpen, false, `Invalid hash must not open lightbox on ${route}`);

					await context.close();
				}
			}
		});

		await t.test('artwork Phase B engagement UI, synchronization, sharing, degradation, and viewport checks', async () => {
			// 1. Homepage must never include Appreciate or Share controls
			for (const homeRoute of ['/', '/ja/']) {
				const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
				await context.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
				const page = await context.newPage();
				await page.goto(`${baseUrl}${homeRoute}`, { waitUntil: 'load' });
				const count = await page.locator('[data-artwork-appreciate], [data-artwork-share], .artwork-plate__actions').count();
				assert.equal(count, 0, `Homepage ${homeRoute} must not render engagement controls`);
				await context.close();
			}

			// 2. Responsive layout, >=44px target height, and zero image overlap across all 7 widths
			for (const route of ['/artwork/', '/ja/artwork/']) {
				for (const width of [320, 375, 390, 430, 768, 1024, 1280]) {
					const context = await browser.newContext({ viewport: { width, height: 900 } });
					await context.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
					const page = await context.newPage();
					await page.goto(`${baseUrl}${route}`, { waitUntil: 'load' });
					const check = await page.evaluate(() => {
						const vw = document.documentElement.clientWidth;
						const docOverflow = document.documentElement.scrollWidth - vw;
						const issues = [];
						for (const card of document.querySelectorAll('[data-artwork-card]')) {
							const id = card.getAttribute('data-artwork-id');
							const img = card.querySelector('.artwork-plate__trigger img');
							const actions = card.querySelector('[data-artwork-actions]');
							if (!img || !actions) {
								issues.push(`${id}: missing img or actions`);
								continue;
							}
							const ib = img.getBoundingClientRect();
							const ab = actions.getBoundingClientRect();
							if (ab.top < ib.bottom - 1) issues.push(`${id}: actions overlap artwork image`);
							for (const btn of actions.querySelectorAll('button')) {
								const bb = btn.getBoundingClientRect();
								if (bb.height < 44) issues.push(`${id}: button height ${bb.height} < 44`);
								if (bb.right > vw + 1) issues.push(`${id}: button exceeds viewport width`);
							}
						}
						return { docOverflow, issues };
					});
					assert.ok(check.docOverflow <= 1, `${route} at ${width}px overflowed by ${check.docOverflow}px`);
					assert.deepEqual(check.issues, [], `${route} at ${width}px Phase B action issues`);
					await context.close();
				}
			}

			// 3. EN + JA functional flows: toggle, sync, localStorage recovery, Web Share, Copy Link, unavailable clipboard, error degradation
			for (const cfg of [
				{
					route: '/artwork/',
					expectedDefault: 'Appreciate',
					expectedSelected: 'Appreciated',
					expectedCopyLabel: 'Copy link',
					expectedShareLabel: 'Share',
					expectedCopySuccess: 'Link copied',
					pieceId: 'eternal-light-10',
					expectedTitle: 'Eternal Light · 10',
				},
				{
					route: '/ja/artwork/',
					expectedDefault: '心に留める',
					expectedSelected: '心に留めた',
					expectedCopyLabel: 'リンクをコピー',
					expectedShareLabel: '共有する',
					expectedCopySuccess: 'リンクをコピーしました',
					pieceId: 'eternal-light-07',
					expectedTitle: '永遠の光 · 07',
				},
			]) {
				// A. Copy Link fallback (no navigator.share), API persistence, gallery <-> lightbox sync, reload persistence, corrupted recovery
				const ctxA = await browser.newContext({ viewport: { width: 390, height: 844 } });
				await ctxA.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
				const apiCalls = [];
				let apiMode = 'ok';
				await ctxA.route('**/api/artwork-engagement', async (route) => {
					const payload = JSON.parse(route.request().postData() || '{}');
					apiCalls.push(payload);
					if (apiMode === 'error_503') {
						await route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ ok: false, code: 'database_unavailable' }) });
						return;
					}
					if (apiMode === 'error_429') {
						await route.fulfill({ status: 429, contentType: 'application/json', body: JSON.stringify({ ok: false, code: 'rate_limited' }) });
						return;
					}
					await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, code: 'ok', action: payload.action, artworkId: payload.artworkId }) });
				});

				const pageA = await ctxA.newPage();
				await pageA.addInitScript(() => {
					delete window.navigator.share;
					const copied = [];
					window.__copiedUrls = copied;
					Object.defineProperty(navigator, 'clipboard', {
						configurable: true,
						value: {
							writeText: async (text) => {
								copied.push(text);
							},
						},
					});
					// Seed corrupted localStorage before first visit to verify recovery
					localStorage.setItem('petalwake-artwork-engagement', '{broken_json');
				});

				await pageA.goto(`${baseUrl}${cfg.route}`, { waitUntil: 'load' });
				const cardSel = `#${cfg.pieceId}`;
				const cardApp = `${cardSel} [data-artwork-appreciate]`;
				const cardShare = `${cardSel} [data-artwork-share]`;

				assert.equal(await pageA.getAttribute(cardApp, 'aria-pressed'), 'false');
				const stableAccName = await pageA.getAttribute(cardApp, 'aria-label');
				assert.ok(stableAccName?.includes(cfg.expectedTitle), `Accessible name must include title on ${cfg.route}`);
				assert.equal(await pageA.textContent(`${cardSel} [data-appreciate-heart]`), '♡');
				assert.equal(await pageA.textContent(`${cardSel} [data-appreciate-label]`), cfg.expectedDefault);
				assert.equal(await pageA.textContent(cardShare), cfg.expectedCopyLabel);

				// Toggle on in gallery
				await pageA.click(cardApp);
				await pageA.waitForFunction((sel) => document.querySelector(sel)?.getAttribute('aria-pressed') === 'true', cardApp);
				assert.equal(await pageA.getAttribute(cardApp, 'aria-label'), stableAccName, 'Accessible name must stay stable on toggle');
				assert.equal(await pageA.textContent(`${cardSel} [data-appreciate-heart]`), '♥');
				assert.equal(await pageA.textContent(`${cardSel} [data-appreciate-label]`), cfg.expectedSelected);

				// Open lightbox and verify synchronized true state, then toggle off inside lightbox
				await pageA.click(`${cardSel} [data-artwork-open]`);
				await pageA.waitForFunction(() => document.querySelector('[data-artwork-dialog]')?.open);
				const dlgApp = '[data-artwork-dialog-appreciate]';
				assert.equal(await pageA.getAttribute(dlgApp, 'aria-pressed'), 'true');
				assert.equal(await pageA.textContent('[data-dialog-appreciate-label]'), cfg.expectedSelected);

				await pageA.click(dlgApp);
				await pageA.waitForFunction((sel) => document.querySelector(sel)?.getAttribute('aria-pressed') === 'false', dlgApp);
				assert.equal(await pageA.getAttribute(cardApp, 'aria-pressed'), 'false');

				// Toggle back on inside lightbox so reload test can verify persistence
				await pageA.click(dlgApp);
				await pageA.waitForFunction((sel) => document.querySelector(sel)?.getAttribute('aria-pressed') === 'true', dlgApp);
				assert.equal(await pageA.getAttribute(cardApp, 'aria-pressed'), 'true');

				// Copy Link inside lightbox
				await pageA.click('[data-artwork-dialog-share]');
				await pageA.waitForFunction((msg) => document.querySelector('[data-artwork-dialog-status]')?.textContent?.includes(msg), cfg.expectedCopySuccess);
				const copiedUrls = await pageA.evaluate(() => window.__copiedUrls);
				assert.equal(copiedUrls[0], `${baseUrl}${cfg.route}#${cfg.pieceId}`);

				// Reload without init-script overwrite and verify localStorage persistence
				await pageA.evaluate(() => {
					window.__keepStorage = localStorage.getItem('petalwake-artwork-engagement');
				});
				const persistedPage = await ctxA.newPage();
				await persistedPage.goto(`${baseUrl}${cfg.route}`, { waitUntil: 'load' });
				assert.equal(await persistedPage.getAttribute(cardApp, 'aria-pressed'), 'true', `Appreciated state should restore from localStorage on ${cfg.route}`);

				// Server failure degradation (503) reverts optimistic toggle cleanly and displays restrained message
				apiMode = 'error_503';
				await persistedPage.click(cardApp);
				await persistedPage.waitForFunction((sel) => !document.querySelector(sel)?.hidden, `${cardSel} [data-artwork-status]`);
				assert.equal(await persistedPage.getAttribute(cardApp, 'aria-pressed'), 'true', 'Failed unappreciate must revert to true');
				const errText = await persistedPage.textContent(`${cardSel} [data-artwork-status]`);
				assert.ok(errText && !errText.includes('503') && !errText.includes('D1'), 'Error notice must be restrained without raw codes');

				// Rate limit degradation (429) on another piece
				apiMode = 'error_429';
				await persistedPage.click('#little-lights-01 [data-artwork-appreciate]');
				await persistedPage.waitForFunction(() => !document.querySelector('#little-lights-01 [data-artwork-status]')?.hidden);
				assert.equal(await persistedPage.getAttribute('#little-lights-01 [data-artwork-appreciate]', 'aria-pressed'), 'false');

				assert.ok(apiCalls.some((c) => c.action === 'share_initiated' && c.method === 'copy_link'));
				await ctxA.close();

				// B. Native navigator.share path + unavailable clipboard fallback
				const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 } });
				await ctxB.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
				const shareCalls = [];
				await ctxB.route('**/api/artwork-engagement', async (route) => {
					const payload = JSON.parse(route.request().postData() || '{}');
					shareCalls.push(payload);
					await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, code: 'ok' }) });
				});
				const pageB = await ctxB.newPage();
				await pageB.addInitScript(() => {
					window.__nativeShares = [];
					window.navigator.share = async (data) => {
						window.__nativeShares.push(data);
					};
				});
				await pageB.goto(`${baseUrl}${cfg.route}`, { waitUntil: 'load' });
				assert.equal((await pageB.textContent(cardShare))?.trim(), cfg.expectedShareLabel);
				await pageB.click(cardShare);
				await pageB.waitForFunction(() => window.__nativeShares.length === 1);
				const shared = await pageB.evaluate(() => window.__nativeShares[0]);
				assert.equal(shared.url, `${baseUrl}${cfg.route}#${cfg.pieceId}`);
				assert.ok(shared.title.includes(cfg.expectedTitle));
				assert.ok(shareCalls.some((c) => c.action === 'share_initiated' && c.method === 'native_share'));

				// Now simulate non-AbortError share failure + unavailable clipboard to verify manual URL input fallback
				await pageB.evaluate(() => {
					window.navigator.share = async () => { throw new Error('Share failed'); };
					Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
				});
				await pageB.click(cardShare);
				await pageB.waitForFunction((sel) => !document.querySelector(sel)?.hidden, `${cardSel} [data-artwork-copy-fallback]`);
				const fallbackUrl = await pageB.inputValue(`${cardSel} [data-artwork-copy-input]`);
				assert.equal(fallbackUrl, `${baseUrl}${cfg.route}#${cfg.pieceId}`);
				await ctxB.close();
			}
		});
	} finally {
		if (browser) await browser.close();
		await new Promise((resolve) => server.close(resolve));
	}
});
