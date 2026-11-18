import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { getIshiLanguage, getIshiPage, ISHI_PAGE_COUNT, ishiPages } from '../src/data/ishi.ts';
import { readBundledStyles } from './helpers/styles.mjs';

function existsWithExactCase(filePath) {
	let directory = '.';
	for (const segment of filePath.split('/').filter(Boolean)) {
		if (!readdirSync(directory).includes(segment)) return false;
		directory = `${directory}/${segment}`;
	}
	return true;
}

test('ISHI reader manifest includes 13 optimized English and Japanese pages in order', () => {
	assert.equal(ISHI_PAGE_COUNT, 13);
	assert.equal(ishiPages.en.length, 13);
	assert.equal(ishiPages.ja.length, 13);
	for (let index = 0; index < ISHI_PAGE_COUNT; index += 1) {
		const page = index + 1;
		assert.equal(ishiPages.en[index], `/manga/ishi/reader/v2/en/Slide${page}.jpg`);
		assert.equal(ishiPages.ja[index], `/manga/ishi/reader/v2/ja/Slide${page}ja.jpg`);
		assert.ok(existsWithExactCase(`public${ishiPages.en[index]}`), `missing or mis-cased English page ${page}`);
		assert.ok(existsWithExactCase(`public${ishiPages.ja[index]}`), `missing or mis-cased Japanese page ${page}`);
		assert.ok(existsWithExactCase(`public/manga/ishi/en/Slide${page}.png`), `missing or mis-cased original English artwork ${page}`);
		assert.ok(existsWithExactCase(`public/manga/ishi/ja/Slide${page}ja.png`), `missing or mis-cased original Japanese artwork ${page}`);
	}
});

test('ISHI reading is a scrollable HTML page list without JavaScript', async () => {
	const reader = await readFile('src/components/MangaReader.astro', 'utf8');
	const styles = await readBundledStyles();
	assert.match(reader, /<ol class="manga-reader__pages(?:\s+ishi-reader__pages)?">/);
	assert.match(reader, /pages\.map\(/);
	assert.match(reader, /loading=\{page <= 2 \? 'eager' : 'lazy'\}/);
	assert.match(reader, /width="720"\s+height="1080"/);
	assert.match(reader, /data-pages=\{JSON\.stringify\(ishiPages\)\}/);
	assert.match(reader, /history\.pushState\(\{ language \}, '', url\)/);
	assert.match(reader, /window\.addEventListener\('popstate'/);
	assert.doesNotMatch(reader, /hidden[^>]*data-manga-page|data-manga-page[^>]*hidden/);
	assert.match(styles, /\.(?:manga|ishi)-reader__pages\s*\{[^}]*display:\s*flex;\s*flex-direction:\s*column/);
	assert.doesNotMatch(styles, /\.(?:manga|ishi)-reader(?:__pages)?\s*\{[^}]*overflow(?:-y)?:\s*(?:auto|scroll|hidden)/);
	assert.doesNotMatch(styles, /\.(?:manga|ishi)-reader(?:__pages)?\s*\{[^}]*height:\s*(?:100d?vh|\d)/);

	const project = await readFile('src/components/IshiProject.astro', 'utf8');
	assert.match(project, /data-reader-language="en"/);
	assert.match(project, /data-reader-language="ja"/);
	assert.match(project, /aria-current=\{language === 'ja' \? 'page' : undefined\}/);

	const legacyRoute = await readFile('src/pages/featured-work/ishi/read.astro', 'utf8');
	assert.match(legacyRoute, /Astro\.redirect\(/);
	assert.match(legacyRoute, /#page-\$\{page\}/);
});

test('Featured Work renders one available ISHI exhibition plate in each language', async () => {
	const project = await readFile('src/components/IshiProject.astro', 'utf8');
	assert.match(project, /project\.status !== 'available'/);
	assert.doesNotMatch(project, /Coming Soon|近日公開/);

	const enIndex = await readFile('src/pages/index.astro', 'utf8');
	assert.equal((enIndex.match(/href=\{ISHI_PATH\}/g) ?? []).length >= 1, true);
	assert.match(enIndex, /Available Now/);
	assert.doesNotMatch(enIndex, /Coming Soon|近日公開/);

	const jaIndex = await readFile('src/pages/ja/index.astro', 'utf8');
	assert.match(jaIndex, /href="\/ja\/featured-work\/ishi\/"/);
	assert.match(jaIndex, /公開中/);
	assert.doesNotMatch(jaIndex, /Coming Soon|近日公開/);
});

test('ISHI language and page query values resolve safely', () => {
	assert.equal(getIshiLanguage('ja'), 'ja');
	assert.equal(getIshiLanguage('en'), 'en');
	assert.equal(getIshiLanguage('fr'), 'en');
	assert.equal(getIshiLanguage(null), 'en');
	assert.equal(getIshiPage('1'), 1);
	assert.equal(getIshiPage('13'), 13);
	for (const invalid of [null, '', '0', '14', '-1', '2.5', '1x', '999999999999999999999']) {
		assert.equal(getIshiPage(invalid), 1, `expected ${String(invalid)} to resolve to page 1`);
	}
});

test('the Ishi routes provide static EN and JA pages plus legacy query fallback', async () => {
	const enRoute = await readFile('src/pages/featured-work/ishi/index.astro', 'utf8');
	const jaRoute = await readFile('src/pages/ja/featured-work/ishi/index.astro', 'utf8');
	const project = await readFile('src/components/IshiProject.astro', 'utf8');
	assert.match(enRoute, /<IshiProject language=\{language\}/);
	assert.match(enRoute, /lang=ja/);
	assert.match(jaRoute, /const language = 'ja'/);
	assert.match(jaRoute, /<IshiProject language=\{language\}/);
	assert.match(project, /<MangaReader language=\{language\}/);
	assert.match(project, /data-reader-title-en=\{titles\.en\}/);
	assert.match(project, /data-reader-title-ja=\{titles\.ja\}/);
});
