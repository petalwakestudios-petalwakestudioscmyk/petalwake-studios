import assert from 'node:assert/strict';
import test from 'node:test';
import {
	STORIES_DATA,
	STORIES_LIST,
	STORY_AUTHORS,
	STORY_COLLECTIONS,
	STORY_FORMAT_INFOS,
	STORY_FORMATS,
	getAllStorySlugs,
	getFeaturedStory,
	getRelatedStories,
	getStoriesByCollection,
	getStoriesByFormat,
	getStoriesByTopic,
	getStoryAuthor,
	getStoryBySlug,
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

		const author = getStoryAuthor(story.authorId);
		assert.ok(author, `author "${story.authorId}" must exist`);
		assert.ok(author.name.en && author.name.ja, `author name must have en and ja in ${story.slug}`);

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
