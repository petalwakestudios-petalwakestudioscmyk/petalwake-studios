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

async function loadRawStories(): Promise<unknown[]> {
	try {
		const modules = import.meta.glob('../../../content/stories/*.json', {
			eager: true,
			import: 'default',
		});
		return Object.values(modules);
	} catch {
		const fsSpecifier = ['node', 'fs'].join(':');
		const { readdirSync, readFileSync } = await import(/* @vite-ignore */ fsSpecifier);
		const storiesDirUrl = new URL('../../../content/stories/', import.meta.url);
		return readdirSync(storiesDirUrl)
			.filter((file: string) => file.endsWith('.json'))
			.sort()
			.map((file: string) => JSON.parse(readFileSync(new URL(file, storiesDirUrl), 'utf8')));
	}
}

function compareStories(a: Story, b: Story): number {
	return (a.order ?? 0) - (b.order ?? 0) || a.slug.localeCompare(b.slug);
}

export const ALL_STORIES: Story[] = (await loadRawStories())
	.map(normalizeStory)
	.sort(compareStories);

const publishedStories = ALL_STORIES
	.filter((s) => s.status === 'published')
	.sort(compareStories);

const draftStories = ALL_STORIES
	.filter((s) => s.status === 'draft')
	.sort(compareStories);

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
