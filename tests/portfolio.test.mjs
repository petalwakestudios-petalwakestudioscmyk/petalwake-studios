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

test('portfolio data layer defines Parker Chambliss profile, 3 core projects, 5 explorations, 4 stages, and bilingual paths', () => {
	assert.equal(PORTFOLIO_PROFILE.name, 'Parker Chambliss');
	assert.equal(PORTFOLIO_PROFILE.role.en, 'Creative Technologist');
	assert.equal(PORTFOLIO_PROFILE.location.en, 'Birmingham, Alabama');
	assert.equal(PORTFOLIO_PROFILE.resumePath, '/CT_2026.pdf');
	assert.equal(PORTFOLIO_PROFILE.linkedinUrl, 'https://www.linkedin.com/in/parkerchambliss');
	assert.equal(
		PORTFOLIO_PROFILE.githubUrl,
		'https://github.com/petalwakestudios-petalwakestudioscmyk/petalwake-studios',
	);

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

	const gameExp = CURRENT_EXPLORATIONS.find((exp) => exp.id === 'game-animation-development');
	assert.ok(gameExp);
	assert.equal(gameExp.title.en, 'Game Animation & Development');
	assert.match(gameExp.summary.en, /I am exploring how Blender animation, real-time environments, interactive storytelling, and game-production workflows could extend my creative practice\./);
	assert.equal(gameExp.focusNote.en, 'Research direction only · No current game project presented');
	assert.doesNotMatch(gameExp.summary.en, /\bAI\b|friend|team|group|invited|collaborat|founded|shipped/i);
	assert.doesNotMatch(gameExp.summary.ja, /友人|グループ|チーム|招かれ|協働/);

	assert.equal(PROCESS_STAGES.length, 4);
});

test('public résumé PDF exists at /CT_2026.pdf with verified links and built Portfolio pages preserve identity, generalized explorations, attribution, and privacy', () => {
	const publicPdfs = fs.readdirSync(path.resolve('public')).filter((file) => file.toLowerCase().endsWith('.pdf'));
	assert.deepEqual(publicPdfs, ['CT_2026.pdf'], 'public/CT_2026.pdf must be the only PDF in public/');

	const publicResumePath = path.resolve('public', 'CT_2026.pdf');
	assert.ok(fs.existsSync(publicResumePath), 'Expected public/CT_2026.pdf');
	const pdfBuffer = fs.readFileSync(publicResumePath);
	assert.equal(pdfBuffer.subarray(0, 4).toString('utf8'), '%PDF');
	const pdfLatin1 = pdfBuffer.toString('latin1');
	assert.doesNotMatch(pdfLatin1, /862-9626/, 'Public PDF must not contain phone number');
	assert.match(pdfLatin1, /\/URI\s*\(https:\/\/petalwakestudios\.com\/portfolio\/\)/, 'PDF missing exact Portfolio URI');
	assert.match(
		pdfLatin1,
		/\/URI\s*\(https:\/\/github\.com\/petalwakestudios-petalwakestudioscmyk\/petalwake-studios\)/,
		'PDF missing exact GitHub URI',
	);
	assert.match(
		pdfLatin1,
		/\/URI\s*\(https:\/\/www\.linkedin\.com\/in\/parkerchambliss\)/,
		'PDF missing exact LinkedIn URI',
	);

	const distDir = path.resolve('dist');
	if (!fs.existsSync(distDir)) return;

	const distPdfs = fs.readdirSync(distDir).filter((file) => file.toLowerCase().endsWith('.pdf'));
	assert.deepEqual(distPdfs, ['CT_2026.pdf'], 'CT_2026.pdf must be the only root PDF in dist/');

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
		assert.doesNotMatch(html, /mailto:|@petalwakestudios\.com|kpcham@icloud\.com|862-9626/i, `${route} must not expose private email or phone details`);
		assert.doesNotMatch(html, /Creative-Technologist-Resume\.pdf/i, `${route} must not reference old résumé path`);
		const mainHtml = html.match(/<main[\s\S]*?<\/main>/i)?.[0] ?? '';
		assert.doesNotMatch(
			mainHtml,
			/Parker’s|Parker&#39;s|by Parker Chambliss|under Parker|Parker Chambliss による|Parker Chambliss が|Parker の貢献|私（Parker）|Parker Chambliss 個人の/,
			`${route} main narrative must consistently use first person`,
		);
	}

	const enPortfolio = fs.readFileSync(path.join(distDir, 'portfolio', 'index.html'), 'utf8');
	assert.match(enPortfolio, /Parker Chambliss/);
	assert.match(enPortfolio, /Creative Technologist/);
	assert.match(enPortfolio, /BIRMINGHAM, ALABAMA/);
	assert.match(
		enPortfolio,
		/My established work is in IT engineering, technical support, and project coordination; I am expanding into creative technology/,
	);
	assert.match(enPortfolio, /Founder, Petalwake Studios/);
	assert.doesNotMatch(enPortfolio, /Founder &amp; Director, Petalwake Studios/);
	assert.match(enPortfolio, /https:\/\/www\.linkedin\.com\/in\/parkerchambliss/);
	assert.doesNotMatch(enPortfolio, /https:\/\/linkedin\.com\/in\/parkerchambliss/);
	assert.match(enPortfolio, /"sameAs":\["https:\/\/www\.linkedin\.com\/in\/parkerchambliss","https:\/\/github\.com\/petalwakestudios-petalwakestudioscmyk\/petalwake-studios"\]/);
	assert.match(enPortfolio, /https:\/\/github\.com\/petalwakestudios-petalwakestudioscmyk\/petalwake-studios/);
	assert.equal((enPortfolio.match(/\/CT_2026\.pdf/g) ?? []).length, 2, 'Expected two /CT_2026.pdf résumé links (hero and about)');
	assert.match(enPortfolio, /Current Explorations/);
	assert.match(enPortfolio, /Game Animation &amp; Development/);
	assert.match(enPortfolio, /Research direction only · No current game project presented/);
	assert.doesNotMatch(enPortfolio, /Collaborative Game Development|friend|small group|human-made collaboration/i);
	assert.doesNotMatch(enPortfolio, /Awaiting first documented lab experiments|Placeholder · Open Slot/);
	assert.doesNotMatch(enPortfolio, /class="portfolio-project__details"/, 'Landing cards must stay concise without inline case-study drawers');
	assert.match(enPortfolio, /\/letters\/\?topic=business(?:&amp;|&#38;|&)from=portfolio(?:&amp;|&#38;|&)type=work/);
	assert.match(enPortfolio, /https:\/\/line\.me\/ti\/p\/T5XCLqFt88/);

	const jaPortfolio = fs.readFileSync(path.join(distDir, 'ja', 'portfolio', 'index.html'), 'utf8');
	assert.match(jaPortfolio, /Parker Chambliss/);
	assert.match(jaPortfolio, /英語PDF/);
	assert.equal((jaPortfolio.match(/\/CT_2026\.pdf/g) ?? []).length, 2, 'Expected two /CT_2026.pdf résumé links on JA portfolio');
	assert.match(jaPortfolio, /ゲームアニメーション＆開発の探究/);
	assert.doesNotMatch(jaPortfolio, /共同ゲーム開発|友人|小規模グループ|初期段階の協働/);
	assert.match(jaPortfolio, /https:\/\/www\.linkedin\.com\/in\/parkerchambliss/);
	assert.doesNotMatch(jaPortfolio, /https:\/\/linkedin\.com\/in\/parkerchambliss/);
	assert.match(jaPortfolio, /"sameAs":\["https:\/\/www\.linkedin\.com\/in\/parkerchambliss","https:\/\/github\.com\/petalwakestudios-petalwakestudioscmyk\/petalwake-studios"\]/);
	assert.match(jaPortfolio, /https:\/\/github\.com\/petalwakestudios-petalwakestudioscmyk\/petalwake-studios/);

	const enCaseStudy = fs.readFileSync(path.join(distDir, 'portfolio', 'the-last-winter', 'index.html'), 'utf8');
	assert.match(enCaseStudy, /My Role/);
	assert.match(enCaseStudy, /What I Personally Directed, Authored &amp; Edited/);
	assert.match(enCaseStudy, /What AI &amp; External Tools Contributed/);
	assert.match(enCaseStudy, /Result &amp; Current Status/);
	assert.match(enCaseStudy, /What Remains Experimental or Incomplete/);

	const enPlatformStudy = fs.readFileSync(path.join(distDir, 'portfolio', 'petalwake-digital-experience', 'index.html'), 'utf8');
	assert.match(enPlatformStudy, /AI-assisted development workflows/);
	assert.doesNotMatch(enPlatformStudy, /Sole architect|hand-coded|engineered by Parker/i);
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
