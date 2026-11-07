import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { getIshiLanguage, getIshiPage, ISHI_PAGE_COUNT, ishiPages } from '../src/data/ishi.ts';

test('ISHI reader manifest includes 13 optimized English and Japanese pages in order', () => {
	assert.equal(ISHI_PAGE_COUNT, 13);
	assert.equal(ishiPages.en.length, 13);
	assert.equal(ishiPages.ja.length, 13);
	for (let index = 0; index < ISHI_PAGE_COUNT; index += 1) {
		const page = index + 1;
		assert.equal(ishiPages.en[index], `/manga/ishi/reader/en/Slide${page}.jpg`);
		assert.equal(ishiPages.ja[index], `/manga/ishi/reader/ja/Slide${page}ja.jpg`);
		assert.ok(existsSync(`public${ishiPages.en[index]}`), `missing English page ${page}`);
		assert.ok(existsSync(`public${ishiPages.ja[index]}`), `missing Japanese page ${page}`);
		assert.ok(existsSync(`public/manga/ishi/en/Slide${page}.png`), `missing original English artwork ${page}`);
		assert.ok(existsSync(`public/manga/ishi/ja/Slide${page}ja.png`), `missing original Japanese artwork ${page}`);
	}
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
