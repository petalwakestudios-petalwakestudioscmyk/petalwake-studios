import assert from 'node:assert/strict';
import test from 'node:test';
import {
	ARCHIVED_STORIES_DATA,
	ARCHIVED_STORIES_LIST,
	FOUNDER_ORIGINAL_POEMS,
	FOUNDER_SOURCE_ALVIN,
	FOUNDER_SOURCE_FIFTH_PILLAR,
	FOUNDER_SOURCE_TESTIMONY,
	STORIES_DATA,
	STORIES_LIST,
	STORY_AUTHORS,
	STORY_COLLECTIONS,
	STORY_FORMAT_INFOS,
	STORY_FORMATS,
	getAllArchivedStorySlugs,
	getAllStorySlugs,
	getFeaturedStory,
	getRelatedStories,
	getStoriesByCollection,
	getStoriesByFormat,
	getStoriesByTopic,
	getStoryAuthor,
	getStoryBySlug,
	getStoryPublishingInfo,
	storyPath,
} from '../src/data/stories/index.ts';
import { LETTERS_TOPIC_SLUGS } from '../src/data/letters-topics/types.ts';
import { localizedPath, pairedEnglishRoutes } from '../src/i18n/routing.ts';

test('all stories have valid metadata, formats, authors, and topics', () => {
	const slugs = getAllStorySlugs();
	assert.ok(slugs.length >= 5, 'at least 5 stories should be present');

	const validSlugs = new Set(LETTERS_TOPIC_SLUGS);

	for (const story of STORIES_LIST) {
		assert.match(story.slug, /^[a-z0-9-]+$/, `slug "${story.slug}" must be kebab-case`);
		assert.ok(STORY_FORMATS.includes(story.format), `invalid format "${story.format}" in ${story.slug}`);
		assert.ok(story.readingTimeMinutes > 0, `reading time must be > 0 in ${story.slug}`);
		assert.match(story.publishedDate, /^\d{4}-\d{2}-\d{2}$/, `invalid date format in ${story.slug}`);

		const pub = getStoryPublishingInfo(story);
		assert.equal(pub.publisherName, 'Petalwake Studios');
		assert.equal(pub.byline.en, 'Petalwake Studios');
		assert.equal(pub.byline.ja, 'Petalwake Studios');

		assert.ok(story.topics.length > 0, `story ${story.slug} must have at least one topic`);
		for (const t of story.topics) {
			assert.ok(validSlugs.has(t), `topic "${t}" in ${story.slug} must be in LETTERS_TOPIC_SLUGS`);
		}

		assert.ok(validSlugs.has(story.letterTopic), `letterTopic "${story.letterTopic}" must be in LETTERS_TOPIC_SLUGS`);

		if (story.collectionId) {
			assert.ok(STORY_COLLECTIONS[story.collectionId], `collection "${story.collectionId}" must exist`);
		}
	}
});

test('all stories provide complete bilingual content with blocks and SEO metadata', () => {
	for (const story of STORIES_LIST) {
		for (const locale of /** @type {const} */ (['en', 'ja'])) {
			const content = story.content[locale];
			assert.ok(content, `missing ${locale} content for story ${story.slug}`);
			assert.ok(content.title.trim().length > 0, `empty ${locale} title for ${story.slug}`);
			assert.ok(content.lead.trim().length > 0, `empty ${locale} lead for ${story.slug}`);
			assert.ok(content.metaTitle.trim().length > 0, `empty ${locale} metaTitle for ${story.slug}`);
			assert.ok(content.metaDescription.trim().length > 0, `empty ${locale} metaDescription for ${story.slug}`);
			assert.ok(content.blocks.length >= 3, `story ${story.slug} (${locale}) must have at least 3 blocks`);

			for (const block of content.blocks) {
				if (block.type === 'paragraph' || block.type === 'heading' || block.type === 'pullquote') {
					assert.ok(block.text.trim().length > 0, `empty text block in ${story.slug} (${locale})`);
				}
			}
		}
	}
});

test('editorial collections are well-formed and reference existing stories', () => {
	const collections = Object.values(STORY_COLLECTIONS);
	assert.ok(collections.length > 0, 'at least one collection must be present');

	for (const col of collections) {
		assert.ok(col.title.en && col.title.ja, `collection ${col.id} must have bilingual title`);
		assert.ok(col.subtitle.en && col.subtitle.ja, `collection ${col.id} must have bilingual subtitle`);
		assert.ok(col.description.en && col.description.ja, `collection ${col.id} must have bilingual description`);
		assert.ok(col.storySlugs.length >= 2, `collection ${col.id} must have at least 2 stories`);

		for (const slug of col.storySlugs) {
			assert.ok(STORIES_DATA[slug], `collection ${col.id} references non-existent story ${slug}`);
		}
	}
});

test('story accessor and filtering functions work as expected', () => {
	const featured = getFeaturedStory();
	assert.ok(featured, 'featured story must be returned');
	assert.equal(featured.featured, true);

	const shortStories = getStoriesByFormat('short-story');
	assert.ok(shortStories.length > 0);
	for (const s of shortStories) {
		assert.equal(s.format, 'short-story');
	}

	const lossStories = getStoriesByTopic('loss');
	assert.ok(lossStories.length > 0);
	for (const s of lossStories) {
		assert.ok(s.topics.includes('loss'));
	}

	const related = getRelatedStories(featured.slug, 2);
	assert.equal(related.length, 2);
	for (const r of related) {
		assert.notEqual(r.slug, featured.slug, 'related stories must not contain self');
	}
});

test('story paths map bidirectionally via localizedPath', () => {
	for (const slug of getAllStorySlugs()) {
		const enPath = `/stories/${slug}/`;
		const jaPath = `/ja/stories/${slug}/`;

		assert.equal(storyPath(slug, 'en'), enPath);
		assert.equal(storyPath(slug, 'ja'), jaPath);

		assert.equal(localizedPath(enPath, 'en'), enPath);
		assert.equal(localizedPath(enPath, 'ja'), jaPath);
		assert.equal(localizedPath(jaPath, 'en'), enPath);
		assert.equal(localizedPath(jaPath, 'ja'), jaPath);

		assert.ok(pairedEnglishRoutes.includes(enPath), `pairedEnglishRoutes must include ${enPath}`);
	}

	assert.equal(localizedPath('/stories/', 'en'), '/stories/');
	assert.equal(localizedPath('/stories/', 'ja'), '/ja/stories/');
	assert.ok(pairedEnglishRoutes.includes('/stories/'));
});

test('stories attribution is studio-owned with transparent AI disclosure and no fabricated authors', () => {
	// 1. Author registry should contain zero fabricated authors
	assert.equal(Object.keys(STORY_AUTHORS).length, 0, 'STORY_AUTHORS registry should have no fabricated profiles');

	const fabricatedNames = [
		'Kenji Harada',
		'原田 健司',
		'Aoi Tachibana',
		'立花 葵',
		'Minato Sato',
		'佐藤 湊',
		'S. M.',
	];

	for (const story of STORIES_LIST) {
		const pub = getStoryPublishingInfo(story);
		assert.equal(pub.isStudioOriginal, true);
		assert.equal(pub.hasHumanAuthor, false);
		assert.equal(pub.byline.en, 'Petalwake Studios');
		assert.equal(pub.byline.ja, 'Petalwake Studios');
		assert.equal(pub.credit.en, 'A story from Petalwake Studios');
		assert.equal(pub.credit.ja, 'Petalwake Studios による物語');

		assert.equal(pub.aiDisclosure.hasAiInvolvement, true);
		if (story.slug === 'from-familiarity-to-grace') {
			assert.equal(pub.aiDisclosure.tier, 'human-testimony-edited');
		}
		assert.ok(pub.aiDisclosure.disclosureText.en.includes('Petalwake Studios'));
		assert.ok(pub.aiDisclosure.disclosureText.ja.includes('Petalwake Studios'));

		for (const name of fabricatedNames) {
			assert.ok(!pub.byline.en.includes(name), `byline must not contain fabricated name ${name}`);
			assert.ok(!pub.byline.ja.includes(name), `byline must not contain fabricated name ${name}`);
			assert.ok(!story.content.en.title.includes(name));
			assert.ok(!story.content.ja.title.includes(name));
		}
	}
});

test('publishing architecture cleanly supports future genuine human author attribution', () => {
	const mockHumanStory = {
		slug: 'future-story',
		format: 'short-story',
		publishedDate: '2025-01-01',
		readingTimeMinutes: 5,
		topics: ['hope'],
		letterTopic: 'hope',
		attribution: {
			author: {
				id: 'genuine-author',
				name: { en: 'Jane Doe', ja: 'ジェーン・ドウ' },
				role: { en: 'Guest Writer', ja: '客員作家' },
				bio: { en: 'A writer from Tokyo.', ja: '東京在住の作家。' },
			},
		},
		content: {
			en: { title: 'Test', subtitle: '', lead: 'Test', metaTitle: 'Test', metaDescription: 'Test', blocks: [] },
			ja: { title: 'テスト', subtitle: '', lead: 'テスト', metaTitle: 'テスト', metaDescription: 'テスト', blocks: [] },
		},
	};

	const pub = getStoryPublishingInfo(mockHumanStory);
	assert.equal(pub.hasHumanAuthor, true);
	assert.equal(pub.isStudioOriginal, false);
	assert.equal(pub.byline.en, 'Jane Doe');
	assert.equal(pub.byline.ja, 'ジェーン・ドウ');
	assert.equal(pub.credit.en, 'By Jane Doe');
	assert.equal(pub.credit.ja, 'ジェーン・ドウ 作');
	assert.equal(pub.author?.role?.en, 'Guest Writer');
	assert.equal(pub.author?.role?.ja, '客員作家');
});

test('source archive preserves founder poems and concept seeds verbatim', () => {
	assert.equal(FOUNDER_ORIGINAL_POEMS.length, 4, 'must preserve all 4 original poems');
	assert.ok(FOUNDER_ORIGINAL_POEMS[0].originalText.includes('A brisk wind'));
	assert.ok(FOUNDER_ORIGINAL_POEMS[1].originalText.includes('Dreaming while awake'));
	assert.ok(FOUNDER_ORIGINAL_POEMS[2].originalText.includes('A petal'));
	assert.ok(FOUNDER_ORIGINAL_POEMS[3].originalText.includes('A mountain moves'));

	assert.ok(FOUNDER_SOURCE_ALVIN.title.includes('Alvin the Acorn'));
	assert.ok(FOUNDER_SOURCE_FIFTH_PILLAR.originalText.includes('Surab'));
	assert.ok(FOUNDER_SOURCE_TESTIMONY.originalText.includes('The Church at Brook Hills'));
});

test('editorial catalog matches content/stories/*.json and preserves required published and draft baseline works', async () => {
	const fs = await import('node:fs');
	const path = await import('node:path');
	const storiesDir = path.resolve(process.cwd(), 'content', 'stories');
	const diskRecords = fs.readdirSync(storiesDir)
		.filter((file) => file.endsWith('.json'))
		.map((file) => JSON.parse(fs.readFileSync(path.join(storiesDir, file), 'utf8')));

	const diskPublishedSlugs = diskRecords.filter((item) => item.status === 'published').map((item) => item.slug).sort();
	const diskDraftSlugs = diskRecords.filter((item) => item.status === 'draft').map((item) => item.slug).sort();

	// 1. Public catalog matches published JSON files on disk and includes baseline works
	const publishedSlugs = getAllStorySlugs().sort();
	assert.ok(publishedSlugs.length >= 7, 'at least 7 published baseline stories');
	assert.equal(STORIES_LIST.length, publishedSlugs.length);
	assert.deepEqual(publishedSlugs, diskPublishedSlugs);
	for (const requiredSlug of [
		'abyss',
		'from-familiarity-to-grace',
		'the-constellation-of-empty-cups',
		'the-keeper-of-the-green-sprout',
		'the-petal-and-the-current',
		'the-pilgrim-of-the-eighth-station',
		'the-shoot-beneath-the-frost',
	]) {
		assert.ok(publishedSlugs.includes(requiredSlug), `missing required published story ${requiredSlug}`);
	}

	// 2. Archived drafts match draft JSON files on disk and preserve earlier nocturnal stories
	const archivedSlugs = getAllArchivedStorySlugs().sort();
	assert.ok(archivedSlugs.length >= 5, 'at least 5 draft stories preserved');
	assert.equal(ARCHIVED_STORIES_LIST.length, archivedSlugs.length);
	assert.deepEqual(archivedSlugs, diskDraftSlugs);
	for (const requiredDraft of [
		'lights-along-the-sumida',
		'salt-and-winter-stars',
		'the-carpenter-by-the-sea',
		'the-sound-of-rain-clearing',
		'unwritten-letters',
	]) {
		assert.ok(archivedSlugs.includes(requiredDraft), `missing required draft story ${requiredDraft}`);
	}

	// 3. Beyond the Night collection is removed from public collections
	assert.equal(STORY_COLLECTIONS['beyond-the-night'], undefined, 'beyond-the-night must not be in public collections');
	assert.ok(
		STORY_COLLECTIONS['the-wonder-of-grace'],
		'the-wonder-of-grace must be the active collection',
	);
	assert.deepEqual(
		STORY_COLLECTIONS['the-wonder-of-grace'].storySlugs,
		[
			'the-pilgrim-of-the-eighth-station',
			'the-keeper-of-the-green-sprout',
			'the-constellation-of-empty-cups',
			'the-shoot-beneath-the-frost',
			'the-petal-and-the-current',
		],
	);

	// 4. Draft/archived stories are not in STORIES_LIST or getAllStorySlugs
	for (const slug of archivedSlugs) {
		assert.equal(STORIES_DATA[slug], undefined);
		assert.ok(!publishedSlugs.includes(slug));
		assert.ok(!STORIES_LIST.some((s) => s.slug === slug));
		// But their content is preserved and readable via getStoryBySlug
		const archived = getStoryBySlug(slug);
		assert.ok(archived, `archived story ${slug} must be readable`);
		assert.ok(archived.content.en.title.length > 0);
		assert.ok(archived.content.ja.title.length > 0);
	}
});

test('Tier 1 published fiction/poetry stand independently without Discover Hope funneling or pasted CSB/新共同訳 sermon pullquotes', () => {
	for (const story of STORIES_LIST) {
		if (story.format === 'reflection') {
			assert.equal(story.collectionId, undefined, 'Non-fiction reflection must be classified outside fiction collections');
			continue;
		}
		assert.equal(story.discoverHopeId, undefined, `${story.slug} (${story.format}) must not declare discoverHopeId`);
		for (const loc of ['en', 'ja']) {
			const pullquotes = story.content[loc].blocks.filter((b) => b.type === 'pullquote');
			for (const pq of pullquotes) {
				const attr = pq.attribution ?? '';
				assert.doesNotMatch(
					attr,
					/\((?:CSB|『聖書 新共同訳』)\)/,
					`${story.slug} (${loc}) must not attach CSB/新共同訳 Bible pullquote sermon blocks`,
				);
			}
		}
	}
});

test('all published stories and site constants satisfy SEO meta-description <= 155 chars', () => {
	for (const story of STORIES_LIST) {
		const enDesc = story.content.en.metaDescription;
		assert.ok(enDesc, `story ${story.slug} must have English metaDescription`);
		assert.ok(
			enDesc.length <= 155,
			`story ${story.slug} metaDescription exceeds 155 chars (${enDesc.length}): "${enDesc}"`
		);
	}
});
