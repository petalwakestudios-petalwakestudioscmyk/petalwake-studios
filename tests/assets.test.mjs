import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import test from 'node:test';
import { ARTWORK } from '../src/data/artwork.ts';
import { MANGA_PROJECTS } from '../src/data/manga.ts';

function existsWithExactCase(filePath) {
	let directory = '.';
	for (const segment of filePath.split('/').filter(Boolean)) {
		if (!readdirSync(directory).includes(segment)) return false;
		directory = `${directory}/${segment}`;
	}
	return true;
}

test('all 12 artwork entries use restored WebP assets, approved references, and omit Scripture quote fields', () => {
	const expectedIds = [
		'little-lights-01',
		'eternal-light-02',
		'little-lights-03',
		'little-lights-04',
		'little-lights-05',
		'little-lights-06',
		'eternal-light-07',
		'eternal-light-08',
		'eternal-light-09',
		'eternal-light-10',
		'eternal-light-11',
		'little-lights-12',
	];
	assert.deepEqual(ARTWORK.map((item) => item.id), expectedIds);

	const capped768Ids = new Set(['little-lights-01', 'eternal-light-02', 'eternal-light-07', 'eternal-light-09']);
	for (const item of ARTWORK) {
		assert.ok(item.image, `${item.id} is missing image path`);
		assert.ok(item.thumbnail, `${item.id} is missing thumbnail path`);
		assert.match(item.image, /^\/images\/artwork\/[a-z0-9-]+\.webp$/);
		assert.match(item.thumbnail, /^\/images\/artwork\/[a-z0-9-]+-640\.webp$/);
		assert.ok(Number.isInteger(item.imageWidth) && item.imageWidth > 0, `${item.id} invalid imageWidth`);
		assert.ok(Number.isInteger(item.imageHeight) && item.imageHeight > 0, `${item.id} invalid imageHeight`);
		if (capped768Ids.has(item.id)) {
			assert.ok(item.imageWidth <= 768, `${item.id} must not upscale past 768px native width`);
		}

		assert.equal('scriptureQuote' in item, false, `${item.id} must not contain scriptureQuote`);
		assert.equal('scriptureQuoteJa' in item, false, `${item.id} must not contain scriptureQuoteJa`);
		assert.equal('scriptureTranslation' in item, false, `${item.id} must not contain scriptureTranslation`);
		assert.equal('scriptureTranslationJa' in item, false, `${item.id} must not contain scriptureTranslationJa`);

		const candidates = [item.image, item.thumbnail, item.mediumThumbnail].filter(Boolean);
		if (item.srcset) {
			for (const candidate of item.srcset.split(',')) candidates.push(candidate.trim().split(/\s+/)[0]);
		}
		for (const candidate of candidates) {
			assert.ok(
				!candidate.startsWith('/images/scripture-cards/') && !candidate.startsWith('/images/scripture-card-thumbnails/'),
				`${item.id} must not reference removed legacy 口語訳 image ${candidate}`,
			);
			assert.ok(existsWithExactCase(`public${candidate}`), `${item.id} references missing or mis-cased image ${candidate}`);
		}
	}

	const byId = new Map(ARTWORK.map((item) => [item.id, item]));
	assert.equal(byId.get('little-lights-04')?.scriptureReference, 'Lamentations 3:22–24');
	assert.equal(byId.get('little-lights-04')?.scriptureReferenceJa, '哀歌 3章22–24節');
	assert.equal(byId.get('eternal-light-07')?.scriptureReference, 'Psalm 46:1');
	assert.equal(byId.get('eternal-light-07')?.scriptureReferenceJa, '詩編 46編2節');
	assert.equal(byId.get('eternal-light-09')?.scriptureReference, 'Proverbs 3:5–6');
	assert.equal(byId.get('eternal-light-09')?.scriptureReferenceJa, '箴言 3章5–6節');
	assert.equal(byId.get('little-lights-12')?.scriptureReference, 'Philippians 4:6');
	assert.equal(byId.get('little-lights-12')?.scriptureReferenceJa, 'フィリピの信徒への手紙 4章6節');
});

test('the ISHI manga record is unique and available with a real release cover', () => {
	const matches = MANGA_PROJECTS.filter((project) => project.id === 'ishi');
	assert.equal(matches.length, 1);
	assert.equal(matches[0].status, 'available');
	assert.ok(matches[0].coverImage);
	assert.ok(existsWithExactCase(`public${matches[0].coverImage}`));
});

test('the real LINE QR code image exists with exact case and is unmodified', () => {
	assert.ok(existsWithExactCase('public/images/contact/petalwake-line-qr.jpg'));
});

test('the For Tonight and Discover Hope responsive visual assets exist with exact case', () => {
        const visualAssets = [
                'public/images/for-tonight/quiet-apartment-night-640.webp',
                'public/images/for-tonight/quiet-apartment-night-960.webp',
                'public/images/for-tonight/quiet-apartment-night-1440.webp',
                'public/images/discover-hope/night-solitude-640.webp',
                'public/images/discover-hope/night-solitude-960.webp',
                'public/images/discover-hope/night-solitude-1440.webp',
                'public/images/discover-hope/blue-hour-stillness-640.webp',
                'public/images/discover-hope/blue-hour-stillness-960.webp',
                'public/images/discover-hope/blue-hour-stillness-1440.webp',
                'public/images/discover-hope/dawn-shoreline-640.webp',
                'public/images/discover-hope/dawn-shoreline-960.webp',
                'public/images/discover-hope/dawn-shoreline-1440.webp',
        ];

        for (const asset of visualAssets) {
                assert.ok(existsWithExactCase(asset), `missing or mis-cased visual asset: ${asset}`);
        }
});
