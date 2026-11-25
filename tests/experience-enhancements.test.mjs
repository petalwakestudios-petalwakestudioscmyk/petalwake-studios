import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import {
	PUBLISHED_WORKS,
	getWorkById,
	getWorkByPath,
	getWorksByLocale,
	getWorkByKeyAndLocale,
	getAlternateWork,
	getPreviousNextForWork,
	getRelatedWorksForWork,
	getRecentlyAddedWorks,
	getRecentlyUpdatedWorks,
	getWorksForCollection,
} from '../src/data/works.ts';
import { EDITORIAL_COLLECTIONS, getCollectionBySlug, collectionPath } from '../src/data/collections.ts';
import { ALL_STORIES, STORIES_LIST } from '../src/data/stories/index.ts';
import {
	estimateProseReadingMinutes,
	estimateStoryReadingMinutes,
	formatReadingTimeShort,
	formatWorkMetaLine,
} from '../src/lib/reading-time.ts';
import {
	READING_PROGRESS_STORAGE_KEY,
	normalizeReadingRatio,
	readReadingProgressList,
	saveReadingProgressEntry,
	getInProgressWorksForLocale,
	clearReadingProgress,
} from '../src/lib/reading-progress.ts';
import {
	normalizeSearchText,
	buildExcerptSegments,
	searchWorks,
} from '../src/lib/search-engine.ts';
import {
	buildCanonicalShareUrl,
	buildLineShareUrl,
	buildEmailShareUrl,
	buildSharePayload,
} from '../src/lib/share.ts';
import { localizedPath } from '../src/i18n/routing.ts';

function createMemoryStorage(initial = {}) {
	const store = new Map(Object.entries(initial));
	return {
		getItem(key) {
			return store.has(key) ? store.get(key) : null;
		},
		setItem(key, value) {
			store.set(key, String(value));
		},
		removeItem(key) {
			store.delete(key);
		},
	};
}

test('content model registers all published works with unique IDs/paths, genuine dates, and excludes drafts', () => {
	const ids = new Set();
	const paths = new Set();
	const draftSlugs = ALL_STORIES.filter((s) => s.status !== 'published').map((s) => s.slug);
	assert.ok(draftSlugs.length >= 1, 'Expected draft baseline works to verify exclusion');

	for (const work of PUBLISHED_WORKS) {
		assert.equal(work.status, 'published');
		assert.ok(!draftSlugs.includes(work.slug), `Draft slug ${work.slug} must not appear in PUBLISHED_WORKS`);
		assert.ok(!ids.has(work.id), `Duplicate work ID: ${work.id}`);
		assert.ok(!paths.has(work.path), `Duplicate work path: ${work.path}`);
		ids.add(work.id);
		paths.add(work.path);

		if (work.publishedAt) {
			assert.match(work.publishedAt, /^\d{4}-\d{2}-\d{2}$/, `Invalid publishedAt on ${work.id}`);
		}
		if (work.revisedAt) {
			assert.match(work.revisedAt, /^\d{4}-\d{2}-\d{2}$/, `Invalid revisedAt on ${work.id}`);
			if (work.publishedAt) {
				assert.ok(work.revisedAt >= work.publishedAt, `revisedAt must not predate publishedAt on ${work.id}`);
			}
		}

		// Paired counterpart check
		const alt = getAlternateWork(work);
		assert.ok(alt, `Missing alternate locale work for ${work.id}`);
		assert.notEqual(alt.locale, work.locale);
		assert.equal(alt.translationKey, work.translationKey);
	}

	// Tier boundary invariant: creative works never recommend explicit-faith works automatically
	const creativeWorks = PUBLISHED_WORKS.filter((w) => w.editorialTier === 'creative');
	assert.ok(creativeWorks.length > 0);
	for (const cw of creativeWorks) {
		const related = getRelatedWorksForWork(cw, 6);
		for (const rel of related) {
			assert.notEqual(
				rel.editorialTier,
				'explicit-faith',
				`Creative work ${cw.id} must not auto-recommend explicit-faith work ${rel.id}`,
			);
		}
	}

	// Helpers check
	const winterEn = getWorkByPath('/work/the-last-winter/');
	assert.ok(winterEn);
	assert.equal(winterEn.id, 'the-last-winter--en');
	assert.equal(getWorkByKeyAndLocale('the-last-winter', 'ja')?.path, '/ja/work/the-last-winter/');

	// Previous/Next sequence across curated grace collection & 12 letters topics
	const colWorks = getWorksForCollection('the-wonder-of-grace', 'en');
	assert.ok(colWorks.length >= 2);
	const firstSeq = getPreviousNextForWork(colWorks[0]);
	assert.equal(firstSeq.previous, undefined);
	assert.ok(firstSeq.next);

	// Collections integrity
	for (const col of EDITORIAL_COLLECTIONS) {
		assert.ok(getCollectionBySlug(col.slug));
		assert.equal(collectionPath(col.slug, 'en'), `/collections/${col.slug}/`);
		assert.equal(collectionPath(col.slug, 'ja'), `/ja/collections/${col.slug}/`);
		assert.ok(getWorksForCollection(col.slug, 'en').length >= 1, `Collection ${col.slug} must have EN items`);
		assert.ok(getWorksForCollection(col.slug, 'ja').length >= 1, `Collection ${col.slug} must have JA items`);
	}

	// Recently Added vs Recently Updated genuine separation
	const added = getRecentlyAddedWorks('en', 4);
	const updated = getRecentlyUpdatedWorks('en', 4);
	assert.ok(added.length > 0 && updated.length > 0);
	for (const item of updated) {
		assert.ok(item.revisedAt && item.revisedAt !== item.publishedAt);
	}
});

test('reading-time calculations work accurately for English WPM and Japanese CPM', () => {
	const enWords = new Array(470).fill('grace').join(' ');
	assert.equal(estimateProseReadingMinutes(enWords, 'en'), 2);
	const jaChars = 'あ'.repeat(1000);
	assert.equal(estimateProseReadingMinutes(jaChars, 'ja'), 2);
	assert.equal(estimateProseReadingMinutes('short', 'en'), 1);

	for (const story of STORIES_LIST) {
		assert.ok(estimateStoryReadingMinutes(story, 'en') >= 1);
		assert.ok(estimateStoryReadingMinutes(story, 'ja') >= 1);
	}

	assert.equal(formatReadingTimeShort(4, 'en'), '4 min read');
	assert.equal(formatReadingTimeShort(4, 'ja'), '読了目安 4分');
	assert.equal(formatWorkMetaLine('Short Story', 'en', { readingMinutes: 4 }), 'Short Story · 4 min read');
	assert.equal(formatWorkMetaLine('短編映画', 'ja', { runtime: 'セリフなし・短編映像' }), '短編映画・セリフなし・短編映像');
});

test('reading-progress storage clamps bounds (5%-95%), removes completed items, isolates locales, and survives failures', () => {
	assert.equal(normalizeReadingRatio(0, 500, 1200, 800), 0);
	assert.ok(normalizeReadingRatio(600, 200, 1200, 800) > 0.5);
	assert.equal(normalizeReadingRatio(2000, 100, 1000, 800), 1);

	const storage = createMemoryStorage();
	saveReadingProgressEntry(storage, {
		id: 'abyss--en',
		locale: 'en',
		path: '/stories/abyss/',
		title: 'Abyss',
		contentType: 'Poetry',
		progress: 0.42,
		updatedAt: 1000,
	});
	saveReadingProgressEntry(storage, {
		id: 'abyss--ja',
		locale: 'ja',
		path: '/ja/stories/abyss/',
		title: '淵',
		contentType: '詩',
		progress: 0.55,
		updatedAt: 2000,
	});
	// Below threshold ignored
	saveReadingProgressEntry(storage, {
		id: 'the-petal-and-the-current--en',
		locale: 'en',
		path: '/stories/the-petal-and-the-current/',
		title: 'Petal',
		contentType: 'Story',
		progress: 0.01,
		updatedAt: 2500,
	});

	const enInProgress = getInProgressWorksForLocale(storage, 'en');
	const jaInProgress = getInProgressWorksForLocale(storage, 'ja');
	assert.equal(enInProgress.length, 1);
	assert.equal(enInProgress[0].id, 'abyss--en');
	assert.equal(jaInProgress.length, 1);
	assert.equal(jaInProgress[0].id, 'abyss--ja');

	// Completing >95% removes entry cleanly
	saveReadingProgressEntry(storage, {
		id: 'abyss--en',
		locale: 'en',
		path: '/stories/abyss/',
		title: 'Abyss',
		contentType: 'Poetry',
		progress: 0.98,
		updatedAt: 3000,
	});
	assert.equal(getInProgressWorksForLocale(storage, 'en').length, 0);
	assert.equal(getInProgressWorksForLocale(storage, 'ja').length, 1);

	clearReadingProgress(storage);
	assert.equal(readReadingProgressList(storage).length, 0);

	// Corrupted storage payload & throwing storage safety
	const corrupted = createMemoryStorage({ [READING_PROGRESS_STORAGE_KEY]: '{bad-json' });
	assert.deepEqual(readReadingProgressList(corrupted), []);

	const brokenStorage = {
		getItem() { throw new Error('SecurityError'); },
		setItem() { throw new Error('QuotaExceededError'); },
		removeItem() { throw new Error('SecurityError'); },
	};
	assert.deepEqual(readReadingProgressList(brokenStorage), []);
	assert.doesNotThrow(() => saveReadingProgressEntry(brokenStorage, {
		id: 'abyss--en',
		locale: 'en',
		path: '/stories/abyss/',
		title: 'Abyss',
		contentType: 'Poetry',
		progress: 0.5,
		updatedAt: 4000,
	}));
	assert.doesNotThrow(() => clearReadingProgress(brokenStorage));
});

test('localized search normalizes EN/JA (NFKC, kana folding), isolates locales, highlights safely, and dist JSON indexes exclude drafts', () => {
	assert.equal(normalizeSearchText('イシ・『石』？！'), 'いし 石');
	assert.equal(normalizeSearchText('Ｗｉｎｔｅｒ'), 'winter');

	const segments = buildExcerptSegments(
		{ synopsis: 'A winter story about forgiveness.', searchText: 'Long body text.' },
		'forgiveness',
	);
	assert.ok(segments.some((s) => s.highlighted && s.text.toLowerCase() === 'forgiveness'));

	const distDir = path.resolve('dist');
	assert.ok(fs.existsSync(path.join(distDir, 'search-index.en.json')), 'dist/search-index.en.json missing');
	assert.ok(fs.existsSync(path.join(distDir, 'search-index.ja.json')), 'dist/search-index.ja.json missing');

	const enIndex = JSON.parse(fs.readFileSync(path.join(distDir, 'search-index.en.json'), 'utf8'));
	const jaIndex = JSON.parse(fs.readFileSync(path.join(distDir, 'search-index.ja.json'), 'utf8'));
	assert.equal(enIndex.locale, 'en');
	assert.equal(jaIndex.locale, 'ja');
	assert.ok(enIndex.items.length >= 20);
	assert.ok(jaIndex.items.length >= 20);

	// Drafts must NEVER appear in built search indexes
	const draftTitles = ALL_STORIES.filter((s) => s.status !== 'published').map((s) => s.content.en.title);
	for (const draftTitle of draftTitles) {
		assert.equal(enIndex.items.some((i) => i.title === draftTitle), false, `Draft ${draftTitle} leaked into EN search index`);
	}

	// EN search matches title & prose, isolates from JA
	const combined = [...enIndex.items, ...jaIndex.items];
	const winterEnHits = searchWorks(combined, 'The Last Winter', { locale: 'en' });
	assert.ok(winterEnHits.length >= 1);
	assert.equal(winterEnHits[0].item.path, '/work/the-last-winter/');
	assert.ok(winterEnHits.every((r) => r.item.locale === 'en'));

	// JA search handles kana folding (hiragana matching katakana アートワーク) & kanji cleanly
	const jaArtHits = searchWorks(combined, 'あーと', { locale: 'ja' });
	assert.ok(jaArtHits.length >= 1, 'Hiragana query あーと should match Japanese アートワーク entries via kana folding');
	assert.ok(jaArtHits.every((r) => r.item.locale === 'ja'));

	const jaForgiveHits = searchWorks(combined, '赦し', { locale: 'ja' });
	assert.ok(jaForgiveHits.length >= 1, 'Kanji query 赦し should find Japanese entries');

	// Every search item path resolves to built HTML inside dist/
	for (const item of combined) {
		const htmlFile = path.join(distDir, item.path.replace(/^\//, ''), 'index.html');
		assert.ok(fs.existsSync(htmlFile), `Search index path ${item.path} missing built file ${htmlFile}`);
	}
});

test('routing pairs collections and search bidirectionally and resolves prefix fallbacks cleanly', () => {
	assert.equal(localizedPath('/collections/', 'ja'), '/ja/collections/');
	assert.equal(localizedPath('/ja/collections/', 'en'), '/collections/');
	assert.equal(localizedPath('/collections/ishi/', 'ja'), '/ja/collections/ishi/');
	assert.equal(localizedPath('/ja/collections/ishi/', 'en'), '/collections/ishi/');
	assert.equal(localizedPath('/search/', 'ja'), '/ja/search/');
	assert.equal(localizedPath('/ja/search/', 'en'), '/search/');
	assert.equal(localizedPath('/collections/unknown-series/', 'ja'), '/ja/collections/');
});

test('share helpers generate canonical, LINE, and mailto URLs cleanly and components avoid window.prompt', async () => {
	const canonical = buildCanonicalShareUrl('https://petalwakestudios.com', '/stories/abyss/');
	assert.equal(canonical, 'https://petalwakestudios.com/stories/abyss/');
	assert.equal(
		buildLineShareUrl(canonical),
		'https://social-plugins.line.me/lineit/share?url=https%3A%2F%2Fpetalwakestudios.com%2Fstories%2Fabyss%2F',
	);
	assert.match(buildEmailShareUrl('Abyss', 'A poem', canonical), /^mailto:\?subject=Abyss&body=/);
	const payload = buildSharePayload({
		origin: 'https://petalwakestudios.com',
		path: '/ja/stories/abyss/',
		title: '淵',
		description: '詩',
		locale: 'ja',
	});
	assert.equal(payload.url, 'https://petalwakestudios.com/ja/stories/abyss/');

	const [workShareSrc, ishiShareSrc] = await Promise.all([
		readFile('src/components/WorkShareControl.astro', 'utf8'),
		readFile('src/components/IshiShare.astro', 'utf8'),
	]);
	assert.doesNotMatch(workShareSrc, /window\.prompt\(/);
	assert.doesNotMatch(ishiShareSrc, /window\.prompt\(/);
	assert.match(workShareSrc, /buildLineShareUrl/);
	assert.match(ishiShareSrc, /social-plugins\.line\.me/);
});

test('RSS feeds, SearchAction JSON-LD, BreadcrumbList JSON-LD, custom 404s, Privacy docs, and gallery hardening are valid in dist/', () => {
	const distDir = path.resolve('dist');
	const enRss = fs.readFileSync(path.join(distDir, 'rss.xml'), 'utf8');
	const jaRss = fs.readFileSync(path.join(distDir, 'ja', 'rss.xml'), 'utf8');

	assert.match(enRss, /^<\?xml version="1\.0" encoding="UTF-8"\?><rss /);
	assert.match(jaRss, /^<\?xml version="1\.0" encoding="UTF-8"\?><rss /);
	assert.match(enRss, /<language>en-us<\/language>/);
	assert.match(jaRss, /<language>ja<\/language>/);
	assert.match(enRss, /<item><title>/);
	assert.match(jaRss, /<item><title>/);
	assert.doesNotMatch(enRss, /<link>https:\/\/petalwakestudios\.com\/ja\//);
	assert.match(jaRss, /<link>https:\/\/petalwakestudios\.com\/ja\//);

	const homeHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
	const jaHomeHtml = fs.readFileSync(path.join(distDir, 'ja', 'index.html'), 'utf8');
	assert.match(homeHtml, /rel="alternate" type="application\/rss\+xml"/);
	assert.match(homeHtml, /"@type":"SearchAction"/);
	assert.match(jaHomeHtml, /"@type":"SearchAction"/);

	const enStoryHtml = fs.readFileSync(path.join(distDir, 'stories', 'the-pilgrim-of-the-eighth-station', 'index.html'), 'utf8');
	assert.match(enStoryHtml, /"@type":"BreadcrumbList"/);
	assert.match(enStoryHtml, /data-reading-progress-root/);

	const en404Html = fs.readFileSync(path.join(distDir, '404.html'), 'utf8');
	const ja404Html = fs.readFileSync(path.join(distDir, 'ja', '404', 'index.html'), 'utf8');
	assert.match(en404Html, /content="noindex, follow"/);
	assert.match(en404Html, /action="\/search\/"/);
	assert.match(ja404Html, /content="noindex, follow"/);
	assert.match(ja404Html, /action="\/ja\/search\/"/);

	const enPrivacy = fs.readFileSync(path.join(distDir, 'privacy', 'index.html'), 'utf8');
	const jaPrivacy = fs.readFileSync(path.join(distDir, 'ja', 'privacy', 'index.html'), 'utf8');
	assert.match(enPrivacy, /petalwake-reading-progress/);
	assert.match(jaPrivacy, /petalwake-reading-progress/);

	// Bespoke OG images on For Tonight articles and Artwork
	const ftArticle = fs.readFileSync(path.join(distDir, 'for-tonight', 'when-you-feel-alone', 'index.html'), 'utf8');
	assert.match(ftArticle, /quiet-apartment-night-1440\.webp/);
	const artworkHtml = fs.readFileSync(path.join(distDir, 'artwork', 'index.html'), 'utf8');
	assert.match(artworkHtml, /eternal-light-08\.webp/);
});

test('refined EN/JA navigation eliminates duplicate For Tonight, exposes Collections & Search cleanly, preserves accessibility, and fits mobile viewports compactly', async () => {
	const distDir = path.resolve('dist');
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
		const expectedPaths = [
			'/work/',
			'/manga/',
			'/stories/',
			'/artwork/',
			'/collections/',
			'/for-tonight/',
			'/letters/#a-place-for-words',
			'/discover-hope/',
			'/about/',
			'/creative-process/',
			'/collaborate/',
			'/letters/',
		];

		for (const locale of ['en', 'ja']) {
			const prefix = locale === 'ja' ? '/ja' : '';
			const route = `${prefix}/`;

			for (const vp of [
				{ width: 320, height: 568 },
				{ width: 360, height: 800 },
				{ width: 390, height: 844 },
				{ width: 412, height: 915 },
			]) {
				const ctx = await browser.newContext({ viewport: vp });
				const page = await ctx.newPage();
				await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
				await page.locator('[data-menu-toggle]').click();
				await page.waitForTimeout(80);

				const metrics = await page.evaluate(() => {
					const nav = document.getElementById('site-navigation');
					const visibleLinks = Array.from(nav.querySelectorAll('a')).filter((a) => a.getClientRects().length > 0);
					const hrefs = visibleLinks.map((a) => a.getAttribute('href'));
					const dupHrefs = hrefs.filter((href, idx) => hrefs.indexOf(href) !== idx);
					const firstRowSpan = nav.querySelector('.site-nav__group-panel a span');
					const firstSmall = nav.querySelector('.site-nav__group-panel a small');
					const searchInput = nav.querySelector('.site-nav__search input[type="search"]');
					const cta = nav.querySelector('.site-nav__cta');
					const searchRect = searchInput?.getBoundingClientRect();
					return {
						overflow: document.documentElement.scrollWidth - window.innerWidth,
						hrefs,
						dupHrefs,
						scrollHeight: nav.scrollHeight,
						clientHeight: nav.clientHeight,
						linkFontSize: firstRowSpan ? parseFloat(getComputedStyle(firstRowSpan).fontSize) : 0,
						smallFontSize: firstSmall ? parseFloat(getComputedStyle(firstSmall).fontSize) : 0,
						minRowHeight: Math.min(...visibleLinks.map((a) => a.getBoundingClientRect().height)),
						searchVisible: Boolean(searchRect && searchRect.height >= 44 && searchRect.width > 120),
						ctaHeight: cta ? cta.getBoundingClientRect().height : 0,
					};
				});

				assert.equal(metrics.overflow, 0, `Overflow at ${locale} ${vp.width}x${vp.height}`);
				assert.deepEqual(metrics.dupHrefs, [], `Duplicate mobile nav hrefs in ${locale} at ${vp.width}x${vp.height}`);
				for (const suffix of expectedPaths) {
					const expectedHref = `${prefix}${suffix}`;
					const matches = metrics.hrefs.filter((h) => h === expectedHref);
					assert.equal(matches.length, 1, `Expected ${expectedHref} once in ${locale} mobile nav, got ${matches.length}`);
				}
				assert.equal(metrics.searchVisible, true, `Search bar must be visible in ${locale} mobile nav`);
				assert.ok(metrics.minRowHeight >= 44, `Interactive mobile nav rows must stay >= 44px (${metrics.minRowHeight})`);
				assert.ok(metrics.ctaHeight >= 44, `Write a Letter CTA must stay >= 44px (${metrics.ctaHeight})`);
				assert.ok(metrics.linkFontSize >= 17 && metrics.linkFontSize <= 19, `Primary label size ${metrics.linkFontSize} outside 17-19px range`);
				assert.ok(metrics.smallFontSize >= 11 && metrics.smallFontSize <= 12.5, `Descriptor size ${metrics.smallFontSize} outside 11-12.5px range`);
				assert.ok(metrics.scrollHeight <= 860, `Mobile drawer scrollHeight ${metrics.scrollHeight} should remain compact`);

				if (vp.width === 320) {
					// Short viewport remains scrollable to Write a Letter CTA and Escape restores focus
					await page.evaluate(() => {
						const nav = document.getElementById('site-navigation');
						nav.scrollTop = nav.scrollHeight;
					});
					const ctaBox = await page.locator('#site-navigation .site-nav__cta').boundingBox();
					assert.ok(ctaBox && ctaBox.y + ctaBox.height <= vp.height + 2, 'Scrolled CTA must be reachable inside 320x568 viewport');

					// Test Shift+Tab wrap inside drawer back to menu toggle
					await page.locator('#site-navigation .site-nav__cta').focus();
					await page.keyboard.press('Tab');
					const wrappedToToggle = await page.evaluate(() => document.activeElement?.hasAttribute('data-menu-toggle'));
					assert.ok(wrappedToToggle, 'Tab from last item must wrap to menu toggle button');

					await page.keyboard.press('Escape');
					assert.equal(await page.locator('[data-menu-toggle]').getAttribute('aria-expanded'), 'false');
					const restored = await page.evaluate(() => document.activeElement?.hasAttribute('data-menu-toggle'));
					assert.ok(restored, 'Escape must restore focus to menu toggle button');
				}

				await ctx.close();
			}

			// Desktop check: Creations dropdown reveals Collections, direct For Tonight link is visible, Search/Lang/Appearance work
			const dCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
			const dPage = await dCtx.newPage();
			await dPage.goto(`${base}${route}`, { waitUntil: 'networkidle' });
			const creationsTrigger = dPage.locator('[data-nav-group-trigger]').first();
			await creationsTrigger.click();
			const collectionsVisible = await dPage.locator(`.site-nav__collection-link[href="${prefix}/collections/"]`).isVisible();
			assert.equal(collectionsVisible, true, `Collections must appear in desktop Creations dropdown for ${locale}`);
			const shortcutVisible = await dPage.locator('[data-desktop-shortcut]').isVisible();
			assert.equal(shortcutVisible, true, `Desktop For Tonight shortcut must be visible for ${locale}`);

			// Language switch & Appearance toggle work cleanly
			const initialTheme = await dPage.evaluate(() => document.documentElement.dataset.theme ?? 'light');
			await dPage.locator('[data-appearance-toggle]').click();
			const toggledTheme = await dPage.evaluate(() => document.documentElement.dataset.theme);
			assert.notEqual(toggledTheme, initialTheme, `Appearance toggle must change active theme on ${locale}`);

			const targetLang = locale === 'en' ? 'ja' : 'en';
			const switchHref = await dPage.locator(`[data-language-choice="${targetLang}"]`).getAttribute('href');
			assert.equal(switchHref, locale === 'en' ? '/ja/' : '/', 'Language switch must target counterpart route');
			await dCtx.close();
		}
	} finally {
		await browser.close();
		server.close();
	}
});

test('Editorial Pass A: canonical story settings, EN/JA divergences, non-funnel homepage framing, ISHI alignment, OG/RSS/Search consistency', async () => {
	const distDir = path.resolve('dist');
	const enHomeHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
	const jaHomeHtml = fs.readFileSync(path.join(distDir, 'ja', 'index.html'), 'utf8');
	const enIshiHtml = fs.readFileSync(path.join(distDir, 'featured-work', 'ishi', 'index.html'), 'utf8');
	const jaIshiHtml = fs.readFileSync(path.join(distDir, 'ja', 'featured-work', 'ishi', 'index.html'), 'utf8');
	const enSearch = JSON.parse(fs.readFileSync(path.join(distDir, 'search-index.en.json'), 'utf8'));
	const jaSearch = JSON.parse(fs.readFileSync(path.join(distDir, 'search-index.ja.json'), 'utf8'));
	const enRss = fs.readFileSync(path.join(distDir, 'rss.xml'), 'utf8');
	const jaRss = fs.readFileSync(path.join(distDir, 'ja', 'rss.xml'), 'utf8');

	// 1. Canonical EN story settings diverge cleanly from JA settings without stale leakage
	const greenEn = getWorkById('the-keeper-of-the-green-sprout--en');
	const greenJa = getWorkById('the-keeper-of-the-green-sprout--ja');
	assert.match(greenEn?.synopsis ?? '', /Bram/);
	assert.doesNotMatch(greenEn?.synopsis ?? '', /Ou|Koro|ミズナラ/);
	assert.match(greenJa?.synopsis ?? '', /ころ|奥羽|ミズナラ/);

	const frostEn = getWorkById('the-shoot-beneath-the-frost--en');
	const frostJa = getWorkById('the-shoot-beneath-the-frost--ja');
	assert.match(frostEn?.synopsis ?? '', /Claire/);
	assert.doesNotMatch(frostEn?.synopsis ?? '', /Niigata|Uonuma|Mio/i);
	assert.match(frostJa?.synopsis ?? '', /澪|豪雪/);

	const cupsEn = getWorkById('the-constellation-of-empty-cups--en');
	const cupsJa = getWorkById('the-constellation-of-empty-cups--ja');
	assert.match(cupsEn?.synopsis ?? '', /Nathan/);
	assert.doesNotMatch(cupsEn?.synopsis ?? '', /Ochanomizu|Tokyo|Sota/i);
	assert.match(cupsJa?.synopsis ?? '', /草太|東京/);

	const petalEn = getWorkById('the-petal-and-the-current--en');
	const pilgrimEn = getWorkById('the-pilgrim-of-the-eighth-station--en');
	assert.match(petalEn?.synopsis ?? '', /Kyoto/);
	assert.match(pilgrimEn?.synopsis ?? '', /Mount Omine/);

	// 2. ISHI and Featured disclosures contain zero outdated David/Goliath or misattributed Ren copy
	const [ishiSrc, mangaSrc, disclosuresSrc] = await Promise.all([
		readFile('src/components/IshiProject.astro', 'utf8'),
		readFile('src/data/manga.ts', 'utf8'),
		readFile('src/data/disclosures.ts', 'utf8'),
	]);
	for (const text of [ishiSrc, mangaSrc, disclosuresSrc, enIshiHtml, jaIshiHtml]) {
		assert.doesNotMatch(text, /David and Goliath|ダビデとゴリアテ|biblical science-fiction/i);
	}
	assert.doesNotMatch(mangaSrc, /responds to Ren|レンに反応/);

	// 3. Homepage expresses Parallel Open Doors without sequential funnel labels, preserves Christian transparency, and links Collections
	assert.doesNotMatch(enHomeHtml, /Beyond the Work|Experience first\./);
	assert.doesNotMatch(jaHomeHtml, /まずは作品から。|作品のその先へ/);
	assert.match(enHomeHtml, /Parallel Open Doors/);
	assert.match(enHomeHtml, /CHRISTIAN FAITH &amp; Q&amp;A/);
	assert.match(enHomeHtml, /href="\/collections\/"/);
	assert.match(jaHomeHtml, /それぞれの開かれた扉/);
	assert.match(jaHomeHtml, /キリスト教の信仰とQ&amp;A/);
	assert.match(jaHomeHtml, /href="\/ja\/collections\/"/);

	// 4. Collections only reference valid published works
	for (const col of EDITORIAL_COLLECTIONS) {
		const enWorks = getWorksForCollection(col.slug, 'en');
		const jaWorks = getWorksForCollection(col.slug, 'ja');
		assert.equal(enWorks.length, col.workKeys.length);
		assert.equal(jaWorks.length, col.workKeys.length);
	}

	// 5. Search index, OG metadata, and RSS share aligned canonical work metadata
	const enFrostSearch = enSearch.items.find((i) => i.id === 'the-shoot-beneath-the-frost--en');
	assert.match(enFrostSearch?.synopsis ?? '', /Claire/);
	assert.match(enRss, /Claire/);
	assert.match(jaRss, /草太/);
	assert.ok(jaSearch.items.some((i) => i.id === 'ishi-prologue-01--ja' && /ただ一人/.test(i.synopsis)));

	const enFrostHtml = fs.readFileSync(path.join(distDir, 'stories', 'the-shoot-beneath-the-frost', 'index.html'), 'utf8');
	assert.match(enFrostHtml, /<meta property="og:description" content="[^"]*Claire/);
});
