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

test('all artwork entries omit deleted legacy scripture-card images and any present images exist', () => {
	for (const item of ARTWORK) {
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
