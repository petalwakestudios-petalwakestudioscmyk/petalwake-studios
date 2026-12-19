import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import test from 'node:test';
import { chromium } from 'playwright';
import { PORTFOLIO_DESCRIPTION } from '../src/consts.ts';
import {
	CURRENT_EXPLORATIONS,
	EXPLORATION_STATUS_LABELS,
	PORTFOLIO_PROFILE,
	PORTFOLIO_PROJECTS,
	PROCESS_STAGES,
	portfolioCaseStudyPath,
	portfolioPath,
} from '../src/data/portfolio.ts';
import { ja } from '../src/i18n/ja.ts';
import { localizedPath } from '../src/i18n/routing.ts';

test('portfolio data layer defines Parker Chambliss online résumé profile, 3 core projects, 5 explorations, and 4 stages', () => {
	assert.equal(PORTFOLIO_PROFILE.name, 'Parker Chambliss');
	assert.equal(
		PORTFOLIO_PROFILE.role.en,
		'IT Engineer | Technical Project Coordinator | Service Operations & AI-Assisted Development',
	);
	assert.equal(PORTFOLIO_PROFILE.publicEmail, 'parker@petalwakestudios.com');
	assert.equal(PORTFOLIO_PROFILE.resumePath, '/Parker_Chambliss_Resume.pdf');
	assert.equal(PORTFOLIO_PROFILE.linkedinUrl, 'https://www.linkedin.com/in/parkerchambliss');
	assert.equal(
		PORTFOLIO_PROFILE.githubUrl,
		'https://github.com/petalwakestudios-petalwakestudioscmyk/petalwake-studios',
	);
	assert.ok(PORTFOLIO_PROFILE.selectedAccomplishments.length >= 4);
	assert.ok(PORTFOLIO_PROFILE.workExperience.length >= 6);
	assert.equal(PORTFOLIO_PROFILE.certifications.length, 6);

	assert.equal(PORTFOLIO_PROJECTS.length, 3);
	assert.deepEqual(
		PORTFOLIO_PROJECTS.map((p) => p.slug),
		['the-last-winter', 'ishi', 'petalwake-digital-experience'],
	);

	for (const project of PORTFOLIO_PROJECTS) {
		assert.equal(project.publicationStatus, 'published');
		assert.ok(project.seoDescription.en.length <= 155, `EN seoDescription too long on ${project.slug}`);
		assert.ok(project.seoDescription.ja.length <= 155, `JA seoDescription too long on ${project.slug}`);
		assert.ok(project.landingMeta.length >= 2 && project.landingMeta.length <= 3, `Expected 2-3 landingMeta items on ${project.slug}`);
		assert.ok(project.contributions.roleSummary.en.length > 0);
		assert.ok(project.contributions.roleSummary.ja.length > 0);
		assert.ok(project.contributions.humanItems.en.length >= 3);
		assert.ok(project.contributions.humanItems.ja.length >= 3);
		assert.ok(project.contributions.collaborationNote.en.length > 0);
		assert.ok(project.contributions.currentStatusDetail.en.length > 0);
		assert.ok(project.contributions.experimentalOrIncomplete.en.length > 0);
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

	assert.equal(CURRENT_EXPLORATIONS.length, 5);
	assert.deepEqual(
		CURRENT_EXPLORATIONS.map((exp) => [exp.id, exp.status]),
		[
			['ai-blender-3d-workflows', 'researching'],
			['ai-post-production-davinci-resolve', 'planned-research'],
			['game-animation-development', 'early-exploration'],
			['generative-media-pipelines', 'ongoing-research'],
			['interactive-real-time-experiences', 'future-direction'],
		],
	);
	assert.deepEqual(Object.keys(EXPLORATION_STATUS_LABELS), [
		'researching',
		'planned-research',
		'early-exploration',
		'ongoing-research',
		'future-direction',
	]);

	assert.equal(PROCESS_STAGES.length, 4);
});

test('privacy-safe public résumé PDF exists and built Portfolio pages preserve identity, chronology, and zero private PII', () => {
	const publicPdfs = fs.readdirSync(path.resolve('public')).filter((file) => file.toLowerCase().endsWith('.pdf'));
	assert.deepEqual(publicPdfs, ['Parker_Chambliss_Resume.pdf'], 'public/Parker_Chambliss_Resume.pdf must be the only PDF in public/');

	const publicResumePath = path.resolve('public', 'Parker_Chambliss_Resume.pdf');
	assert.ok(fs.existsSync(publicResumePath), 'Expected public/Parker_Chambliss_Resume.pdf');
	const pdfBuffer = fs.readFileSync(publicResumePath);
	assert.equal(pdfBuffer.subarray(0, 4).toString('utf8'), '%PDF');
	const pdfLatin1 = pdfBuffer.toString('latin1');
	assert.doesNotMatch(pdfLatin1, /862-9626|kpcham@icloud\.com|Birmingham|Leeds/i, 'Public PDF must not contain phone, personal email, or residential city');
	assert.match(pdfLatin1, /parker@petalwakestudios\.com/, 'Public PDF must include parker@petalwakestudios.com');

	const distDir = path.resolve('dist');
	if (!fs.existsSync(distDir)) return;

	const distPdfs = fs.readdirSync(distDir).filter((file) => file.toLowerCase().endsWith('.pdf'));
	assert.deepEqual(distPdfs, ['Parker_Chambliss_Resume.pdf'], 'Parker_Chambliss_Resume.pdf must be the only root PDF in dist/');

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
		assert.doesNotMatch(html, /kpcham@icloud\.com|862-9626|Birmingham|Leeds|homeLocation/i, `${route} must not expose private email, phone, or residential location`);
		assert.doesNotMatch(html, /CT_2026\.pdf/i, `${route} must not reference legacy CT_2026.pdf path`);
	}

	const enPortfolio = fs.readFileSync(path.join(distDir, 'portfolio', 'index.html'), 'utf8');
	assert.match(enPortfolio, /Parker Chambliss/);
	assert.match(enPortfolio, /IT Engineer &amp; Project Coordinator/);
	assert.match(enPortfolio, /American Computer Consultants, Inc\. \(ACCi\)/);
	assert.match(enPortfolio, /Promoted April 2025/);
	assert.match(enPortfolio, /CompTIA Project\+ ce/);
	assert.match(enPortfolio, /Cambridge CELTA/);
	assert.match(enPortfolio, /parker@petalwakestudios\.com/);
	assert.match(enPortfolio, /https:\/\/www\.linkedin\.com\/in\/parkerchambliss/);
	assert.match(enPortfolio, /https:\/\/github\.com\/petalwakestudios-petalwakestudioscmyk\/petalwake-studios/);
	assert.equal((enPortfolio.match(/\/Parker_Chambliss_Resume\.pdf/g) ?? []).length, 2, 'Expected two /Parker_Chambliss_Resume.pdf résumé links');

	const jaPortfolio = fs.readFileSync(path.join(distDir, 'ja', 'portfolio', 'index.html'), 'utf8');
	assert.match(jaPortfolio, /Parker Chambliss/);
	assert.match(jaPortfolio, /英語PDF/);
	assert.equal((jaPortfolio.match(/\/Parker_Chambliss_Resume\.pdf/g) ?? []).length, 2, 'Expected two /Parker_Chambliss_Resume.pdf résumé links on JA portfolio');
	assert.match(jaPortfolio, /parker@petalwakestudios\.com/);
});

test('Playwright: /portfolio/ EN/JA & case studies render cleanly across 320px–1440px, support reduced motion, and expose >=44px hero links', async () => {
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
		'.pdf': 'application/pdf',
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
		for (const route of [
			'/portfolio/',
			'/ja/portfolio/',
			'/portfolio/the-last-winter/',
			'/ja/portfolio/the-last-winter/',
			'/portfolio/ishi/',
			'/ja/portfolio/ishi/',
			'/portfolio/petalwake-digital-experience/',
			'/ja/portfolio/petalwake-digital-experience/',
		]) {
			for (const width of [320, 390, 768, 1280, 1440]) {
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

		const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
		const page = await ctx.newPage();
		await page.goto(`${baseUrl}/portfolio/`, { waitUntil: 'networkidle' });

		const minHeroActionHeight = await page.evaluate(() =>
			Math.min(...Array.from(document.querySelectorAll('.portfolio-hero__actions a')).map((el) => el.getBoundingClientRect().height)),
		);
		assert.ok(minHeroActionHeight >= 44, `Hero action link height ${minHeroActionHeight} < 44px`);

		const toggleHidden = await page.evaluate(() => {
			const btn = document.querySelector('[data-portfolio-field-toggle]');
			return btn ? btn.hidden && btn.disabled : false;
		});
		assert.equal(toggleHidden, true, 'Motion toggle should be hidden and disabled when prefers-reduced-motion is reduce');

		await ctx.close();
	} finally {
		await browser.close();
		server.close();
	}
});
