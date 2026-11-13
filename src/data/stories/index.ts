import thePilgrimOfTheEighthStation from '../../../content/stories/the-pilgrim-of-the-eighth-station.json' with { type: 'json' };
import theKeeperOfTheGreenSprout from '../../../content/stories/the-keeper-of-the-green-sprout.json' with { type: 'json' };
import theConstellationOfEmptyCups from '../../../content/stories/the-constellation-of-empty-cups.json' with { type: 'json' };
import theShootBeneathTheFrost from '../../../content/stories/the-shoot-beneath-the-frost.json' with { type: 'json' };
import thePetalAndTheCurrent from '../../../content/stories/the-petal-and-the-current.json' with { type: 'json' };
import fromFamiliarityToGrace from '../../../content/stories/from-familiarity-to-grace.json' with { type: 'json' };
import abyss from '../../../content/stories/abyss.json' with { type: 'json' };

import theSoundOfRainClearing from '../../../content/stories/the-sound-of-rain-clearing.json' with { type: 'json' };
import saltAndWinterStars from '../../../content/stories/salt-and-winter-stars.json' with { type: 'json' };
import unwrittenLetters from '../../../content/stories/unwritten-letters.json' with { type: 'json' };
import lightsAlongTheSumida from '../../../content/stories/lights-along-the-sumida.json' with { type: 'json' };
import theCarpenterByTheSea from '../../../content/stories/the-carpenter-by-the-sea.json' with { type: 'json' };
import featuredConfig from '../featured.json' with { type: 'json' };
import type { LettersTopicSlug, TopicLocale } from '../letters-topics/types.ts';
import type { Story, StoryFormat } from './types.ts';

export * from './types.ts';
export * from './authors.ts';
export * from './collections.ts';
export * from './source-archive.ts';

function normalizeStory(raw: any): Story {
	const story = { ...raw };
	if (story.coverImage) {
		const ci = story.coverImage;
		const alt_en = ci.alt_en ?? ci.alt?.en ?? '';
		const alt_ja = ci.alt_ja ?? ci.alt?.ja ?? '';
		const caption_en = ci.caption_en ?? ci.caption?.en ?? '';
		const caption_ja = ci.caption_ja ?? ci.caption?.ja ?? '';
		story.coverImage = {
			...ci,
			alt_en,
			alt_ja,
			caption_en,
			caption_ja,
			alt: { en: alt_en, ja: alt_ja },
			caption: { en: caption_en, ja: caption_ja },
			width: Number(ci.width) || 1536,
			height: Number(ci.height) || 1024,
		};
	}
	return story as Story;
}

export const ALL_STORIES: Story[] = [
	normalizeStory(thePilgrimOfTheEighthStation),
	normalizeStory(theKeeperOfTheGreenSprout),
	normalizeStory(theConstellationOfEmptyCups),
	normalizeStory(theShootBeneathTheFrost),
	normalizeStory(thePetalAndTheCurrent),
	normalizeStory(fromFamiliarityToGrace),
	normalizeStory(abyss),
	normalizeStory(theSoundOfRainClearing),
	normalizeStory(saltAndWinterStars),
	normalizeStory(unwrittenLetters),
	normalizeStory(lightsAlongTheSumida),
	normalizeStory(theCarpenterByTheSea),
];

const publishedStories = ALL_STORIES
	.filter((s) => s.status === 'published')
	.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

const draftStories = ALL_STORIES
	.filter((s) => s.status === 'draft')
	.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

export const STORIES_DATA: Record<string, Story> = Object.fromEntries(
	publishedStories.map((story) => [story.slug, story]),
);

export const STORIES_LIST: Story[] = publishedStories;

/**
 * Earlier nocturnal stories preserved in the repository for future editorial revision.
 * Per Option B, these five stories are not featured, not in public collections, and
 * not indexed as finished published works.
 */
export const ARCHIVED_STORIES_DATA: Record<string, Story> = Object.fromEntries(
	draftStories.map((story) => [story.slug, story]),
);

export const ARCHIVED_STORIES_LIST: Story[] = draftStories;

export function getAllStorySlugs(): string[] {
	return Object.keys(STORIES_DATA);
}

export function getAllArchivedStorySlugs(): string[] {
	return Object.keys(ARCHIVED_STORIES_DATA);
}

export function getStoryBySlug(slug: string): Story | undefined {
	return STORIES_DATA[slug] ?? ARCHIVED_STORIES_DATA[slug];
}

export function getFeaturedStory(): Story {
	// 1. Check featured.json override
	const designatedSlug = (featuredConfig as { featuredStory?: string }).featuredStory;
	if (designatedSlug && STORIES_DATA[designatedSlug]) {
		return STORIES_DATA[designatedSlug];
	}
	// 2. Fallback to published item marked featured
	const featured = STORIES_LIST.find((s) => s.featured);
	if (featured) return featured;
	// 3. Fallback to first published story
	return STORIES_LIST[0];
}

export function getStoriesByFormat(format: StoryFormat): Story[] {
	return STORIES_LIST.filter((s) => s.format === format);
}

export function getStoriesByTopic(topic: LettersTopicSlug): Story[] {
	return STORIES_LIST.filter((s) => s.topics.includes(topic));
}

export function getStoriesByCollection(collectionId: string): Story[] {
	return STORIES_LIST.filter((s) => s.collectionId === collectionId);
}

export function getRelatedStories(currentSlug: string, limit = 2): Story[] {
	const current = STORIES_DATA[currentSlug];
	if (!current) return STORIES_LIST.filter((s) => s.slug !== currentSlug).slice(0, limit);

	// Score by shared topics and same collection
	const others = STORIES_LIST.filter((s) => s.slug !== currentSlug);
	const scored = others.map((other) => {
		let score = 0;
		if (current.collectionId && other.collectionId === current.collectionId) {
			score += 3;
		}
		for (const topic of other.topics) {
			if (current.topics.includes(topic)) {
				score += 2;
			}
		}
		if (other.format === current.format) {
			score += 1;
		}
		return { story: other, score };
	});

	scored.sort((a, b) => b.score - a.score);
	return scored.slice(0, limit).map((item) => item.story);
}

export function storyPath(slug: string, locale: TopicLocale): string {
	return locale === 'ja' ? `/ja/stories/${slug}/` : `/stories/${slug}/`;
}
