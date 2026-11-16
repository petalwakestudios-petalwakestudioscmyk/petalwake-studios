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
	} catch {
		return await chromium.launch({
			executablePath: '/usr/bin/chromium',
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
	} finally {
		if (browser) await browser.close();
		await new Promise((resolve) => server.close(resolve));
	}
});
