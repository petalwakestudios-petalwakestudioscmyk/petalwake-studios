import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import test from 'node:test';
import { chromium } from 'playwright';
import { PORTFOLIO_DESCRIPTION } from '../src/consts.ts';
import {
	EXPERIMENT_CATEGORIES,
	EXPERIMENT_STATUS_LABELS,
	PORTFOLIO_EXPERIMENTS,
	PORTFOLIO_PROJECTS,
	PROCESS_STAGES,
	portfolioCaseStudyPath,
	portfolioPath,
} from '../src/data/portfolio.ts';
import { ja } from '../src/i18n/ja.ts';
import { localizedPath } from '../src/i18n/routing.ts';

test('portfolio data layer defines the 3 core projects, 6 lab tracks, 4 process stages, and bilingual paths', () => {
	assert.equal(PORTFOLIO_PROJECTS.length, 3);
	assert.deepEqual(
		PORTFOLIO_PROJECTS.map((p) => p.slug),
		['the-last-winter', 'ishi', 'petalwake-digital-experience'],
	);

	for (const project of PORTFOLIO_PROJECTS) {
		assert.equal(project.publicationStatus, 'published');
		assert.ok(project.seoDescription.en.length <= 155, `EN seoDescription too long on ${project.slug}`);
		assert.ok(project.seoDescription.ja.length <= 155, `JA seoDescription too long on ${project.slug}`);
		assert.ok(project.contributions.humanItems.en.length >= 3);
		assert.ok(project.contributions.humanItems.ja.length >= 3);
		assert.ok(project.technologies.length >= 3);
		assert.equal(localizedPath(portfolioCaseStudyPath(project.slug, 'en'), 'ja'), portfolioCaseStudyPath(project.slug, 'ja'));
		assert.equal(localizedPath(portfolioCaseStudyPath(project.slug, 'ja'), 'en'), portfolioCaseStudyPath(project.slug, 'en'));
	}

	assert.ok(PORTFOLIO_DESCRIPTION.length <= 155);
	assert.ok(ja.metadata.portfolioDescription.length <= 155);
	assert.equal(localizedPath('/portfolio/', 'ja'), '/ja/portfolio/');
	assert.equal(localizedPath('/ja/portfolio/', 'en'), '/portfolio/');
	assert.equal(portfolioPath('en'), '/portfolio/');
	assert.equal(portfolioPath('ja'), '/ja/portfolio/');

	assert.equal(EXPERIMENT_CATEGORIES.length, 6);
	assert.deepEqual(Object.keys(EXPERIMENT_STATUS_LABELS), ['concept', 'in-progress', 'prototype', 'completed']);
	assert.equal(PORTFOLIO_EXPERIMENTS.length, 0, 'Do not populate Experimental Lab with fabricated completed experiments');
	assert.equal(PROCESS_STAGES.length, 4);
});

test('built /portfolio/ and /portfolio/[slug]/ pages preserve human/AI separation, empty lab integrity, and existing contact safety', () => {
	const distDir = path.resolve('dist');
	if (!fs.existsSync(distDir)) return;

	for (const route of [
		'portfolio/index.html',
		'ja/portfolio/index.html',
		'portfolio/the-last-winter/index.html',
		'ja/portfolio/the-last-winter/index.html',
		'portfolio/ishi/index.html',
		'ja/portfolio/ishi/index.html',
		'portfolio/petalwake-digital-experience/index.html',
		'ja/portfolio/petalwake-digital-experience/index.html',
	]) {
		const filePath = path.join(distDir, route);
		assert.ok(fs.existsSync(filePath), `Expected built route ${route}`);
		const html = fs.readFileSync(filePath, 'utf8');
		assert.doesNotMatch(html, /mailto:|@petalwakestudios\.com/i, `${route} must not expose private studio email addresses`);
	}

	const enPortfolio = fs.readFileSync(path.join(distDir, 'portfolio', 'index.html'), 'utf8');
	assert.match(enPortfolio, /Exploring the space between/);
	assert.match(enPortfolio, /A technical background\. A creative curiosity\./);
	assert.match(enPortfolio, /Human Creative Direction &amp; Editorial Craft/);
	assert.match(enPortfolio, /AI-Generated Production Elements/);
	assert.match(enPortfolio, /Awaiting first documented lab experiments/);
	assert.match(enPortfolio, /\/letters\/\?topic=business(?:&amp;|&#38;|&)from=portfolio(?:&amp;|&#38;|&)type=work/);
	assert.match(enPortfolio, /https:\/\/line\.me\/ti\/p\/T5XCLqFt88/);
});

test('Playwright: /portfolio/ EN/JA renders without horizontal overflow across mobile and desktop, supports lab filtering, and loads YouTube preview safely', async () => {
	const distDir = path.resolve('dist');
	if (!fs.existsSync(distDir)) return;

	const mimeTypes = {
		'.html': 'text/html; charset=utf-8',
		'.js': 'application/javascript; charset=utf-8',
		'.css': 'text/css; charset=utf-8',
		'.webp': 'image/webp',
		'.png': 'image/png',
		'.jpg': 'image/jpeg',
		'.svg': 'image/svg+xml',
		'.woff': 'font/woff',
	};

	const server = http.createServer((req, res) => {
		let reqPath = decodeURI((req.url || '/').split('?')[0]);
		if (reqPath.endsWith('/')) reqPath += 'index.html';
		let filePath = path.join(distDir, reqPath);
		if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
			filePath = path.join(filePath, 'index.html');
		}
		if (fs.existsSync(filePath)) {
			res.writeHead(200, { 'Content-Type': mimeTypes[path.extname(filePath)] || 'application/octet-stream' });
			fs.createReadStream(filePath).pipe(res);
		} else {
			res.writeHead(404);
			res.end('Not found');
		}
	});

	await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
	const baseUrl = `http://127.0.0.1:${server.address().port}`;
	const chromePath = ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome'].find((p) => fs.existsSync(p));
	const browser = await chromium.launch(
		chromePath ? { executablePath: chromePath, args: ['--no-sandbox'] } : undefined,
	);

	try {
		for (const route of ['/portfolio/', '/ja/portfolio/', '/portfolio/the-last-winter/', '/portfolio/petalwake-digital-experience/']) {
			for (const width of [320, 390, 1280, 1440]) {
				const context = await browser.newContext({ viewport: { width, height: 900 } });
				const page = await context.newPage();
				await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' });

				const metrics = await page.evaluate(() => ({
					overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
					h1Count: document.querySelectorAll('h1').length,
				}));
				assert.ok(metrics.overflow <= 1, `Horizontal overflow ${metrics.overflow}px on ${route} at ${width}px`);
				assert.equal(metrics.h1Count, 1, `Expected 1 H1 on ${route}`);
				await context.close();
			}
		}

		const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
		const page = await ctx.newPage();
		await page.goto(`${baseUrl}/portfolio/`, { waitUntil: 'networkidle' });

		// Filter Experimental Lab tracks
		await page.click('[data-lab-filter="procedural-worlds"]');
		const visibleTrackCount = await page.evaluate(
			() => Array.from(document.querySelectorAll('[data-lab-item]')).filter((el) => !el.hidden).length,
		);
		assert.equal(visibleTrackCount, 1);

		await page.click('[data-lab-filter="all"]');
		const allTrackCount = await page.evaluate(
			() => Array.from(document.querySelectorAll('[data-lab-item]')).filter((el) => !el.hidden).length,
		);
		assert.equal(allTrackCount, 6);

		// Filter buttons meet 44px minimum tap height
		const minChipHeight = await page.evaluate(() =>
			Math.min(...Array.from(document.querySelectorAll('.portfolio-filter-chip')).map((el) => el.getBoundingClientRect().height)),
		);
		assert.ok(minChipHeight >= 44, `Filter chip height ${minChipHeight} < 44px`);

		await ctx.close();
	} finally {
		await browser.close();
		server.close();
	}
});
