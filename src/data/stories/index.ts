import { abyss } from './content/abyss.ts';
import { fromFamiliarityToGrace } from './content/from-familiarity-to-grace.ts';
import { lightsAlongTheSumida } from './content/lights-along-the-sumida.ts';
import { saltAndWinterStars } from './content/salt-and-winter-stars.ts';
import { theCarpenterByTheSea } from './content/the-carpenter-by-the-sea.ts';
import { theConstellationOfEmptyCups } from './content/the-constellation-of-empty-cups.ts';
import { theKeeperOfTheGreenSprout } from './content/the-keeper-of-the-green-sprout.ts';
import { thePetalAndTheCurrent } from './content/the-petal-and-the-current.ts';
import { thePilgrimOfTheEighthStation } from './content/the-pilgrim-of-the-eighth-station.ts';
import { theShootBeneathTheFrost } from './content/the-shoot-beneath-the-frost.ts';
import { theSoundOfRainClearing } from './content/the-sound-of-rain-clearing.ts';
import { unwrittenLetters } from './content/unwritten-letters.ts';
import type { LettersTopicSlug, TopicLocale } from '../letters-topics/types.ts';
import type { Story, StoryFormat } from './types.ts';

export * from './types.ts';
export * from './authors.ts';
export * from './collections.ts';
export * from './source-archive.ts';

export const STORIES_DATA: Record<string, Story> = {
	'the-pilgrim-of-the-eighth-station': thePilgrimOfTheEighthStation,
	'the-keeper-of-the-green-sprout': theKeeperOfTheGreenSprout,
	'the-constellation-of-empty-cups': theConstellationOfEmptyCups,
	'the-shoot-beneath-the-frost': theShootBeneathTheFrost,
	'the-petal-and-the-current': thePetalAndTheCurrent,
	'from-familiarity-to-grace': fromFamiliarityToGrace,
	abyss,
};

export const STORIES_LIST: Story[] = [
	thePilgrimOfTheEighthStation,
	theKeeperOfTheGreenSprout,
	theConstellationOfEmptyCups,
	theShootBeneathTheFrost,
	thePetalAndTheCurrent,
	fromFamiliarityToGrace,
	abyss,
];

/**
 * Earlier nocturnal stories preserved in the repository for future editorial revision.
 * Per Option B, these five stories are not featured, not in public collections, and
 * not indexed as finished published works.
 */
export const ARCHIVED_STORIES_DATA: Record<string, Story> = {
	'the-sound-of-rain-clearing': theSoundOfRainClearing,
	'salt-and-winter-stars': saltAndWinterStars,
	'unwritten-letters': unwrittenLetters,
	'lights-along-the-sumida': lightsAlongTheSumida,
	'the-carpenter-by-the-sea': theCarpenterByTheSea,
};

export const ARCHIVED_STORIES_LIST: Story[] = [
	theSoundOfRainClearing,
	saltAndWinterStars,
	unwrittenLetters,
	lightsAlongTheSumida,
	theCarpenterByTheSea,
];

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
	const featured = STORIES_LIST.find((s) => s.featured);
	return featured ?? STORIES_LIST[0];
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
