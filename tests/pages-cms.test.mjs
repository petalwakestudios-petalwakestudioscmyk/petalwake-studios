import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

const PROJECT_ROOT = process.cwd();
import {
	STORIES_DATA,
	STORIES_LIST,
	ARCHIVED_STORIES_DATA,
	ARCHIVED_STORIES_LIST,
	getAllStorySlugs,
	getAllArchivedStorySlugs,
	getFeaturedStory,
	getStoryBySlug,
	getRelatedStories,
} from '../src/data/stories/index.ts';
import { FILMS, ALL_FILMS, getFeaturedFilm, getFilmBySlug } from '../src/data/films.ts';
import { ARTWORK, FEATURED_ARTWORK, getFeaturedArtwork } from '../src/data/artwork.ts';

test('.pages.yml configuration exists and defines valid media, collections, and settings', async () => {
	const ymlContent = await readFile('.pages.yml', 'utf8');
	assert.ok(ymlContent.length > 0, '.pages.yml must not be empty');

	// Media manager verification
	assert.match(ymlContent, /input:\s*public\/images/);
	assert.match(ymlContent, /output:\s*\/images/);

	// Films collection
	assert.match(ymlContent, /name:\s*films/);
	assert.match(ymlContent, /path:\s*content\/films/);
	assert.match(ymlContent, /format:\s*json/);
	assert.match(ymlContent, /publicationStatus/);

	// Stories collection & unified coverImage schema
	assert.match(ymlContent, /name:\s*stories/);
	assert.match(ymlContent, /path:\s*content\/stories/);
	assert.match(ymlContent, /format:\s*json/);
	assert.match(ymlContent, /name:\s*coverImage/);
	assert.match(ymlContent, /name:\s*alt_en[\s\S]*?required:\s*true/);
	assert.match(ymlContent, /name:\s*alt_ja[\s\S]*?required:\s*true/);
	assert.match(ymlContent, /name:\s*caption_en/);
	assert.match(ymlContent, /name:\s*caption_ja/);

	// Featured singleton file
	assert.match(ymlContent, /name:\s*featured/);
	assert.match(ymlContent, /path:\s*src\/data\/featured\.json/);
	assert.match(ymlContent, /featuredFilm/);
	assert.match(ymlContent, /featuredStory/);
	assert.match(ymlContent, /featuredArtwork/);
});

test('film catalog is properly migrated to content/films JSON records', async () => {
	const filmFiles = await readdir('content/films');
	assert.ok(filmFiles.includes('the-last-winter.json'), 'the-last-winter.json must exist');

	const raw = await readFile('content/films/the-last-winter.json', 'utf8');
	const data = JSON.parse(raw);

	assert.equal(data.slug, 'the-last-winter');
	assert.equal(data.title, 'The Last Winter');
	assert.equal(data.publicationStatus, 'published');
	assert.equal(data.status, 'available');
	assert.equal(data.featured, true);
	assert.ok(data.logline.length > 0);
	assert.ok(data.synopsis.length > 0);
	assert.ok(data.aboutStory.length > 0);
	assert.ok(data.themes.length >= 3);
	assert.ok(data.productionSteps.length >= 4);
	assert.equal(data.youtubeVideoId, 'jdS6HNKDxRI');
	assert.equal(data.heroImage, '/images/the-last-winter-thumbnail.webp');
});

test('literary catalog is migrated into content/stories with exact bilingual content and publishing metadata', async () => {
	const storyFiles = (await readdir('content/stories')).filter((file) => file.endsWith('.json'));
	assert.ok(storyFiles.length >= 12, 'must have at least 12 baseline story records');

	// Verify Abyss specifically
	assert.ok(storyFiles.includes('abyss.json'));
	const abyssRaw = await readFile('content/stories/abyss.json', 'utf8');
	const abyssData = JSON.parse(abyssRaw);

	assert.equal(abyssData.slug, 'abyss');
	assert.equal(abyssData.status, 'published');
	assert.equal(abyssData.format, 'poetry');
	assert.equal(abyssData.content.en.title, 'Abyss');
	assert.equal(abyssData.content.ja.title, '深淵');
	assert.ok(abyssData.content.en.lead.includes('Written in a moment of reflection'));
	assert.ok(abyssData.content.ja.lead.includes('愛する人との別れが近づくなか'));
	assert.equal(abyssData.content.en.blocks.length, 3);
	assert.equal(abyssData.content.ja.blocks.length, 3);

	// Verify published vs draft count in files matches loaded catalog
	let publishedCount = 0;
	let draftCount = 0;
	for (const file of storyFiles) {
		const raw = await readFile(path.join('content/stories', file), 'utf8');
		const story = JSON.parse(raw);
		assert.match(story.slug, /^[a-z0-9-]+$/);
		assert.ok(story.status === 'published' || story.status === 'draft');
		if (story.status === 'published') publishedCount++;
		if (story.status === 'draft') draftCount++;
	}

	assert.ok(publishedCount >= 7, 'at least 7 baseline stories must have status: published');
	assert.ok(draftCount >= 5, 'at least 5 baseline stories must have status: draft');
	assert.equal(STORIES_LIST.length, publishedCount, 'loaded published stories must match disk JSON files');
	assert.equal(ARCHIVED_STORIES_LIST.length, draftCount, 'loaded draft stories must match disk JSON files');
});

test('publishing controls enforce draft exclusion from public lists, search, and navigation', () => {
	const diskRecords = fs.readdirSync(path.join(PROJECT_ROOT, 'content', 'stories'))
		.filter((file) => file.endsWith('.json'))
		.map((file) => JSON.parse(fs.readFileSync(path.join(PROJECT_ROOT, 'content', 'stories', file), 'utf8')));
	const expectedPublishedCount = diskRecords.filter((item) => item.status === 'published').length;
	const expectedDraftCount = diskRecords.filter((item) => item.status === 'draft').length;

	// 1. STORIES_LIST and STORIES_DATA only include published
	assert.equal(STORIES_LIST.length, expectedPublishedCount);
	assert.equal(Object.keys(STORIES_DATA).length, expectedPublishedCount);
	for (const story of STORIES_LIST) {
		assert.equal(story.status, 'published');
	}

	// 2. Drafts are in ARCHIVED collections
	assert.equal(ARCHIVED_STORIES_LIST.length, expectedDraftCount);
	assert.equal(Object.keys(ARCHIVED_STORIES_DATA).length, expectedDraftCount);
	for (const story of ARCHIVED_STORIES_LIST) {
		assert.equal(story.status, 'draft');
	}

	// 3. getAllStorySlugs never returns drafts
	const publicSlugs = getAllStorySlugs();
	const archivedSlugs = getAllArchivedStorySlugs();
	for (const draftSlug of archivedSlugs) {
		assert.ok(!publicSlugs.includes(draftSlug), `draft slug ${draftSlug} must not be in public slugs`);
		assert.equal(STORIES_DATA[draftSlug], undefined);
	}

	// 4. Related stories only returns published stories
	const related = getRelatedStories(publicSlugs[0], 10);
	for (const r of related) {
		assert.equal(r.status, 'published');
		assert.ok(!archivedSlugs.includes(r.slug));
	}

	// 5. Derive draft slugs directly from content/stories/*.json and verify build output and sitemap exclude them
	const storiesDir = path.join(PROJECT_ROOT, 'content', 'stories');
	const diskDraftSlugs = fs.readdirSync(storiesDir)
		.filter((f) => f.endsWith('.json'))
		.map((f) => JSON.parse(fs.readFileSync(path.join(storiesDir, f), 'utf8')))
		.filter((data) => data.status === 'draft')
		.map((data) => data.slug);

	assert.ok(diskDraftSlugs.length > 0, 'Expected at least one draft story in content/stories/*.json');
	assert.deepEqual([...diskDraftSlugs].sort(), [...archivedSlugs].sort(), 'Disk draft slugs must match ARCHIVED_STORIES_LIST');

	const distDir = path.join(PROJECT_ROOT, 'dist');
	if (fs.existsSync(distDir)) {
		const sitemapPath = path.join(distDir, 'sitemap-0.xml');
		if (fs.existsSync(sitemapPath)) {
			const sitemapContent = fs.readFileSync(sitemapPath, 'utf8');
			for (const draftSlug of diskDraftSlugs) {
				assert.ok(
					!sitemapContent.includes(`/stories/${draftSlug}/`),
					`sitemap must not include draft slug ${draftSlug}`
				);
			}
		}

		for (const draftSlug of diskDraftSlugs) {
			assert.ok(
				!fs.existsSync(path.join(distDir, 'stories', draftSlug)),
				`prerendered routes must not include English draft ${draftSlug}`
			);
			assert.ok(
				!fs.existsSync(path.join(distDir, 'ja', 'stories', draftSlug)),
				`prerendered routes must not include Japanese draft ${draftSlug}`
			);
		}
	}
});

test('homepage featured controls and graceful fallback behavior', () => {
	// 1. Featured film
	const film = getFeaturedFilm();
	assert.ok(film, 'getFeaturedFilm must return a film');
	assert.equal(film.publicationStatus, 'published');
	assert.equal(film.slug, 'the-last-winter');

	// 2. Featured story
	const story = getFeaturedStory();
	assert.ok(story, 'getFeaturedStory must return a story');
	assert.equal(story.status, 'published');

	// 3. Featured artwork
	const artwork = getFeaturedArtwork();
	assert.ok(Array.isArray(artwork));
	assert.equal(artwork.length, 3);
	for (const item of artwork) {
		assert.ok(item.id.length > 0);
	}
});

test('expanded bilingual Pages CMS collections and singletons are configured and populated', async () => {
	const ymlContent = await readFile('.pages.yml', 'utf8');
	const expectedSections = [
		'name: manga',
		'name: artwork',
		'name: collections',
		'name: forTonight',
		'name: lettersTopics',
		'name: portfolioProjects',
		'name: portfolioProfile',
		'name: homePage',
		'name: siteChrome',
		'name: studioPages',
	];
	for (const section of expectedSections) {
		assert.ok(ymlContent.includes(section), `.pages.yml must include ${section}`);
	}

	assert.equal((await readdir('content/artwork')).filter((f) => f.endsWith('.json')).length, 12);
	assert.equal((await readdir('content/collections')).filter((f) => f.endsWith('.json')).length, 4);
	assert.equal((await readdir('content/for-tonight')).filter((f) => f.endsWith('.json')).length, 6);
	assert.equal((await readdir('content/letters-topics')).filter((f) => f.endsWith('.json')).length, 12);
	assert.equal((await readdir('content/manga')).filter((f) => f.endsWith('.json')).length, 7);

	const ishi = JSON.parse(await readFile('content/manga/ishi.json', 'utf8'));
	assert.equal(ishi.chapters[0].pages.length, 13, 'ISHI Prologue 01 must have 13 bilingual pages');

	const film = JSON.parse(await readFile('content/films/the-last-winter.json', 'utf8'));
	assert.ok(film.ja?.title, 'the-last-winter.json must include Japanese localization');
});
