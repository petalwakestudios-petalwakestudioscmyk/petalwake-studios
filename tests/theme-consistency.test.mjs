import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import test from 'node:test';
import { chromium } from 'playwright';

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
		const candidates = ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome'].filter((p) => fs.existsSync(p));
		if (candidates.length === 0) throw new Error('No Chromium/Chrome executable found');
		return await chromium.launch({
			executablePath: candidates[0],
			args: ['--no-sandbox'],
		});
	}
}

const ROUTE_PAIRS = [
	['/', '/ja/'],
	['/manga/', '/ja/manga/'],
	['/featured-work/ishi/', '/ja/featured-work/ishi/'],
	['/stories/', '/ja/stories/'],
	['/work/', '/ja/work/'],
	['/work/the-last-winter/', '/ja/work/the-last-winter/'],
	['/artwork/', '/ja/artwork/'],
	['/letters/', '/ja/letters/'],
	['/collaborate/', '/ja/collaborate/'],
	['/about/', '/ja/about/'],
	['/creative-process/', '/ja/creative-process/'],
	['/portfolio/', '/ja/portfolio/'],
	['/portfolio/the-last-winter/', '/ja/portfolio/the-last-winter/'],
	['/portfolio/ishi/', '/ja/portfolio/ishi/'],
	['/portfolio/petalwake-digital-experience/', '/ja/portfolio/petalwake-digital-experience/'],
	['/privacy/', '/ja/privacy/'],
	['/for-tonight/', '/ja/for-tonight/'],
	['/discover-hope/', '/ja/discover-hope/'],
];

test('EN/JA theme consistency: global appearance persists across language switches and both locales share identical theme surfaces', async (t) => {
	assert.ok(fs.existsSync(distDir), 'dist/ directory must exist. Run astro build first.');

	const server = createStaticServer();
	await new Promise((resolve) => server.listen(0, resolve));
	const baseUrl = `http://127.0.0.1:${server.address().port}`;
	const browser = await launchChromium();

	try {
		await t.test('theme persistence matrix preserves light, dark, and system across EN <-> JA switches and reloads', async () => {
			const matrix = [
				{ start: '/', colorScheme: 'light', explicit: 'light', targetLang: 'ja', expectedTheme: 'light', expectedChoice: 'light', expectedPath: '/ja/' },
				{ start: '/ja/', colorScheme: 'light', explicit: 'light', targetLang: 'en', expectedTheme: 'light', expectedChoice: 'light', expectedPath: '/' },
				{ start: '/', colorScheme: 'light', explicit: 'dark', targetLang: 'ja', expectedTheme: 'dark', expectedChoice: 'dark', expectedPath: '/ja/' },
				{ start: '/ja/', colorScheme: 'light', explicit: 'dark', targetLang: 'en', expectedTheme: 'dark', expectedChoice: 'dark', expectedPath: '/' },
				{ start: '/', colorScheme: 'light', explicit: null, targetLang: 'ja', expectedTheme: 'light', expectedChoice: 'system', expectedPath: '/ja/' },
				{ start: '/', colorScheme: 'dark', explicit: null, targetLang: 'ja', expectedTheme: 'dark', expectedChoice: 'system', expectedPath: '/ja/' },
				{ start: '/ja/', colorScheme: 'light', explicit: null, targetLang: 'en', expectedTheme: 'light', expectedChoice: 'system', expectedPath: '/' },
				{ start: '/ja/', colorScheme: 'dark', explicit: null, targetLang: 'en', expectedTheme: 'dark', expectedChoice: 'system', expectedPath: '/' },
			];

			for (const row of matrix) {
				const context = await browser.newContext({
					viewport: { width: 1280, height: 900 },
					colorScheme: row.colorScheme,
				});
				const page = await context.newPage();
            await preparePageWithMockTurnstile(page);
				await page.goto(`${baseUrl}${row.start}`, { waitUntil: 'networkidle' });

				if (row.explicit) {
					const currentTheme = await page.evaluate(() => document.documentElement.dataset.theme);
					if (currentTheme !== row.explicit) {
						await page.click('[data-appearance-toggle]');
					} else {
						await page.click('[data-appearance-toggle]');
						await page.click('[data-appearance-toggle]');
					}
				}

				await Promise.all([
					page.waitForURL(`**${row.expectedPath}`),
					page.click(`.language-switch a[lang="${row.targetLang}"]`),
				]);
				await page.waitForLoadState('networkidle');

				const readState = () => page.evaluate(() => ({
					pathname: location.pathname,
					lang: document.documentElement.lang,
					theme: document.documentElement.dataset.theme,
					choice: document.documentElement.dataset.themeChoice,
					appearanceKey: localStorage.getItem('petalwake-appearance'),
				}));

				const switched = await readState();
				assert.equal(switched.pathname, row.expectedPath);
				assert.equal(switched.lang, row.targetLang);
				assert.equal(switched.theme, row.expectedTheme);
				assert.equal(switched.choice, row.expectedChoice);
				assert.equal(switched.appearanceKey, row.explicit);

				await page.reload({ waitUntil: 'networkidle' });
				const reloaded = await readState();
				assert.deepEqual(reloaded, switched, 'Theme state must survive reload after switching language');

				await context.close();
			}
		});

		await t.test('EN and JA routes share identical theme backgrounds, section surfaces, text colors, and controls in light and dark modes', async () => {
			for (const mode of ['light', 'dark']) {
				const context = await browser.newContext({
					viewport: { width: 1280, height: 900 },
					colorScheme: mode,
				});
				const page = await context.newPage();
            await preparePageWithMockTurnstile(page);

				async function inspectRoute(route) {
					await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' });
					await page.evaluate((m) => window.petalwakeAppearance?.setPreference(m), mode);
					return page.evaluate(() => {
						const cs = (el) => (el ? getComputedStyle(el) : null);
						const header = document.querySelector('.site-header');
						const footer = document.querySelector('.site-footer');
						const toggle = document.querySelector('[data-appearance-toggle]');
						const langSwitch = document.querySelector('.language-switch');
						const sections = [...document.querySelectorAll('main > section, main > header')].map((el) => ({
							className: el.className,
							backgroundColor: getComputedStyle(el).backgroundColor,
							color: getComputedStyle(el).color,
							borderTopColor: getComputedStyle(el).borderTopColor,
							borderBottomColor: getComputedStyle(el).borderBottomColor,
						}));
						const manifesto = document.querySelector('.home-manifesto');
						return {
							theme: document.documentElement.dataset.theme,
							htmlBg: cs(document.documentElement)?.backgroundColor,
							bodyBg: cs(document.body)?.backgroundColor,
							bodyColor: cs(document.body)?.color,
							headerColor: cs(header)?.color,
							toggleBg: cs(toggle)?.backgroundColor,
							toggleColor: cs(toggle)?.color,
							langSwitchBorder: cs(langSwitch)?.borderTopColor,
							footerBg: cs(footer)?.backgroundColor,
							footerColor: cs(footer)?.color,
							manifestoBg: manifesto ? cs(manifesto).backgroundColor : null,
							manifestoColor: manifesto ? cs(manifesto).color : null,
							sections,
						};
					});
				}

				for (const [enRoute, jaRoute] of ROUTE_PAIRS) {
					const en = await inspectRoute(enRoute);
					const ja = await inspectRoute(jaRoute);
					assert.equal(ja.theme, mode);
					assert.equal(en.theme, mode);
					assert.equal(ja.htmlBg, en.htmlBg, `${jaRoute} html background mismatch in ${mode}`);
					assert.equal(ja.bodyBg, en.bodyBg, `${jaRoute} body background mismatch in ${mode}`);
					assert.equal(ja.bodyColor, en.bodyColor, `${jaRoute} body color mismatch in ${mode}`);
					assert.equal(ja.headerColor, en.headerColor, `${jaRoute} header color mismatch in ${mode}`);
					assert.equal(ja.toggleBg, en.toggleBg, `${jaRoute} toggle background mismatch in ${mode}`);
					assert.equal(ja.toggleColor, en.toggleColor, `${jaRoute} toggle color mismatch in ${mode}`);
					assert.equal(ja.langSwitchBorder, en.langSwitchBorder, `${jaRoute} language switch border mismatch in ${mode}`);
					assert.equal(ja.footerBg, en.footerBg, `${jaRoute} footer background mismatch in ${mode}`);
					assert.equal(ja.footerColor, en.footerColor, `${jaRoute} footer color mismatch in ${mode}`);
					assert.equal(ja.manifestoBg, en.manifestoBg, `${jaRoute} .home-manifesto background mismatch in ${mode}`);
					assert.equal(ja.manifestoColor, en.manifestoColor, `${jaRoute} .home-manifesto color mismatch in ${mode}`);
					assert.deepEqual(ja.sections, en.sections, `${jaRoute} section surfaces mismatch vs ${enRoute} in ${mode}`);
				}

				await context.close();
			}
		});

		await t.test('system dark mode without JS renders matching dark surfaces and sun/moon icon state on EN and JA', async () => {
			const context = await browser.newContext({
				viewport: { width: 1280, height: 900 },
				colorScheme: 'dark',
				javaScriptEnabled: false,
			});
			const page = await context.newPage();
            await preparePageWithMockTurnstile(page);

			async function inspectNoJs(route) {
				await page.goto(`${baseUrl}${route}`, { waitUntil: 'load' });
				return page.evaluate(() => ({
					bodyBg: getComputedStyle(document.body).backgroundColor,
					manifestoBg: getComputedStyle(document.querySelector('.home-manifesto')).backgroundColor,
					sunDisplay: getComputedStyle(document.querySelector('.appearance-toggle__sun')).display,
					moonDisplay: getComputedStyle(document.querySelector('.appearance-toggle__moon')).display,
				}));
			}

			const en = await inspectNoJs('/');
			const ja = await inspectNoJs('/ja/');
			assert.deepEqual(ja, en);
			assert.equal(ja.bodyBg, 'rgb(13, 14, 19)');
			assert.equal(ja.manifestoBg, 'rgb(21, 23, 31)');
			assert.equal(ja.sunDisplay, 'block');
			assert.equal(ja.moonDisplay, 'none');

			await context.close();
		});
	} finally {
		await browser.close();
		server.close();
	}
});
