import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

function getWebPDimensions(buffer) {
	if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') {
		return null;
	}
	const chunk = buffer.toString('ascii', 12, 16);
	if (chunk === 'VP8 ') {
		const width = buffer.readUInt16LE(26) & 0x3fff;
		const height = buffer.readUInt16LE(28) & 0x3fff;
		return { width, height };
	} else if (chunk === 'VP8L') {
		const b1 = buffer[21];
		const b2 = buffer[22];
		const b3 = buffer[23];
		const b4 = buffer[24];
		const width = 1 + (((b2 & 0x3f) << 8) | b1);
		const height = 1 + (((b4 & 0xf) << 10) | (b3 << 2) | ((b2 & 0xc0) >> 6));
		return { width, height };
	} else if (chunk === 'VP8X') {
		const width = 1 + buffer.readUIntLE(24, 3);
		const height = 1 + buffer.readUIntLE(27, 3);
		return { width, height };
	}
	return null;
}

test('every image referenced in content/ exists on disk', async () => {
	const contentDirs = ['content/films', 'content/stories'];
	for (const dir of contentDirs) {
		const files = readdirSync(dir).filter((f) => f.endsWith('.json'));
		for (const file of files) {
			const data = JSON.parse(readFileSync(join(dir, file), 'utf8'));
			if (data.coverImage?.src) {
				const diskPath = join('public', data.coverImage.src.replace(/^\//, ''));
				assert.ok(
					existsSync(diskPath),
					`Image for ${file} does not exist at ${diskPath}`,
				);
			}
			if (data.heroImage) {
				const diskPath = join('public', data.heroImage.replace(/^\//, ''));
				assert.ok(
					existsSync(diskPath),
					`Hero image for ${file} does not exist at ${diskPath}`,
				);
			}
			if (data.thumbnail) {
				const diskPath = join('public', data.thumbnail.replace(/^\//, ''));
				assert.ok(
					existsSync(diskPath),
					`Thumbnail for ${file} does not exist at ${diskPath}`,
				);
			}
		}
	}
});

test('no content image has empty alt_en or alt_ja', async () => {
	const storiesDir = 'content/stories';
	const files = readdirSync(storiesDir).filter((f) => f.endsWith('.json'));
	for (const file of files) {
		const data = JSON.parse(readFileSync(join(storiesDir, file), 'utf8'));
		if (data.coverImage) {
			assert.ok(
				typeof data.coverImage.alt_en === 'string' && data.coverImage.alt_en.trim().length > 5,
				`Story ${file} missing non-empty alt_en`,
			);
			assert.ok(
				typeof data.coverImage.alt_ja === 'string' && data.coverImage.alt_ja.trim().length > 5,
				`Story ${file} missing non-empty alt_ja`,
			);
		}
	}
});

test('no two distinct images share identical captions unless intentional (flagged)', async () => {
	const storiesDir = 'content/stories';
	const files = readdirSync(storiesDir).filter((f) => f.endsWith('.json'));
	const seenEn = new Map();
	const seenJa = new Map();

	for (const file of files) {
		const data = JSON.parse(readFileSync(join(storiesDir, file), 'utf8'));
		if (data.coverImage?.caption_en) {
			const capEn = data.coverImage.caption_en.trim();
			if (seenEn.has(capEn)) {
				assert.fail(
					`Duplicate English caption "${capEn}" found in ${file} and ${seenEn.get(capEn)}`,
				);
			}
			seenEn.set(capEn, file);
		}
		if (data.coverImage?.caption_ja) {
			const capJa = data.coverImage.caption_ja.trim();
			if (seenJa.has(capJa)) {
				assert.fail(
					`Duplicate Japanese caption "${capJa}" found in ${file} and ${seenJa.get(capJa)}`,
				);
			}
			seenJa.set(capJa, file);
		}
	}
});

test('image dimensions match actual file dimensions', async () => {
	const storiesDir = 'content/stories';
	const files = readdirSync(storiesDir).filter((f) => f.endsWith('.json'));
	for (const file of files) {
		const data = JSON.parse(readFileSync(join(storiesDir, file), 'utf8'));
		if (data.coverImage?.src && data.coverImage.src.endsWith('.webp')) {
			const diskPath = join('public', data.coverImage.src.replace(/^\//, ''));
			const buf = readFileSync(diskPath);
			const dims = getWebPDimensions(buf);
			assert.ok(dims, `Could not parse dimensions for ${diskPath}`);
			assert.equal(
				data.coverImage.width,
				dims.width,
				`Width mismatch for ${file}: JSON ${data.coverImage.width} vs actual ${dims.width}`,
			);
			assert.equal(
				data.coverImage.height,
				dims.height,
				`Height mismatch for ${file}: JSON ${data.coverImage.height} vs actual ${dims.height}`,
			);
		}
	}
});

test('no two stories share a coverImage.src unless intentionalReuse is explicitly allowed', async () => {
	const manifestPath = 'src/data/captions-manifest.json';
	const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
	const storiesDir = 'content/stories';
	const files = readdirSync(storiesDir).filter((f) => f.endsWith('.json'));
	const bySrc = new Map();

	for (const file of files) {
		const data = JSON.parse(readFileSync(join(storiesDir, file), 'utf8'));
		const src = data.coverImage?.src;
		if (!src) continue;
		if (!bySrc.has(src)) bySrc.set(src, []);
		bySrc.get(src).push(data.slug);
	}

	for (const [src, slugs] of bySrc.entries()) {
		if (slugs.length > 1) {
			// Primary owner is the first/published story; any secondary story sharing src must have intentionalReuse: true
			const secondaryWithFlag = slugs.filter((slug) => {
				const entry = manifest.manifest.find((m) => m.slug === slug);
				return entry?.intentionalReuse === true;
			});
			assert.ok(
				secondaryWithFlag.length >= slugs.length - 1,
				`Image "${src}" is shared by [${slugs.join(', ')}] without intentionalReuse: true in src/data/captions-manifest.json`,
			);
		}
	}

	// Verify carpenter-by-the-sea and lights-along-the-sumida are explicitly flagged for new images
	for (const flaggedSlug of ['the-carpenter-by-the-sea', 'lights-along-the-sumida']) {
		const entry = manifest.manifest.find((m) => m.slug === flaggedSlug);
		assert.ok(entry, `Manifest missing ${flaggedSlug}`);
		assert.equal(entry.intentionalReuse, true, `${flaggedSlug} must have intentionalReuse: true`);
		assert.equal(entry.needsNewImage, true, `${flaggedSlug} must have needsNewImage: true`);
	}
});

test('the captions manifest stays in sync with content files', async () => {
	const manifestPath = 'src/data/captions-manifest.json';
	assert.ok(existsSync(manifestPath), 'src/data/captions-manifest.json must exist');
	const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
	assert.ok(Array.isArray(manifest.manifest), 'Manifest must contain manifest array');

	const storiesDir = 'content/stories';
	const storyFiles = readdirSync(storiesDir).filter((f) => f.endsWith('.json'));

	for (const file of storyFiles) {
		const data = JSON.parse(readFileSync(join(storiesDir, file), 'utf8'));
		if (!data.coverImage) continue;

		const entry = manifest.manifest.find((m) => m.slug === data.slug);
		assert.ok(entry, `Manifest is missing entry for story slug "${data.slug}"`);
		assert.equal(entry.src, data.coverImage.src, `src mismatch for ${data.slug}`);
		assert.equal(entry.alt_en, data.coverImage.alt_en, `alt_en mismatch for ${data.slug}`);
		assert.equal(entry.alt_ja, data.coverImage.alt_ja, `alt_ja mismatch for ${data.slug}`);
		assert.equal(entry.caption_en, data.coverImage.caption_en, `caption_en mismatch for ${data.slug}`);
		assert.equal(entry.caption_ja, data.coverImage.caption_ja, `caption_ja mismatch for ${data.slug}`);
		assert.equal(entry.width, data.coverImage.width, `width mismatch for ${data.slug}`);
		assert.equal(entry.height, data.coverImage.height, `height mismatch for ${data.slug}`);
	}
});
