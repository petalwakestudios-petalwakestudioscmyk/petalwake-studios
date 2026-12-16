import {
	ALL_LETTERS_TOPIC_RECORDS,
	LETTERS_TOPIC_META,
	LETTERS_TOPIC_META_BY_SLUG,
	isLettersTopicSlug,
} from './meta.ts';
import type { LettersTopicSlug, TopicContent, TopicContentByLocale, TopicLocale } from './types.ts';

export * from './types.ts';
export { LETTERS_TOPIC_META, LETTERS_TOPIC_META_BY_SLUG, isLettersTopicSlug };

export const LETTERS_TOPIC_CONTENT = Object.fromEntries(
	ALL_LETTERS_TOPIC_RECORDS.map((record) => [record.slug, record.content]),
) as Record<LettersTopicSlug, TopicContentByLocale>;

export function getLettersTopicContent(slug: LettersTopicSlug, locale: TopicLocale): TopicContent {
	return LETTERS_TOPIC_CONTENT[slug][locale];
}

/** Public path for a topic page, following the site's `/ja/` prefix convention. */
export function lettersTopicPath(slug: LettersTopicSlug, locale: TopicLocale): string {
	return locale === 'ja' ? `/ja/letters/${slug}/` : `/letters/${slug}/`;
}

/** Derived responsive widths created by scripts/generate-letters-topic-images.mjs. */
export function lettersTopicImageSet(slug: LettersTopicSlug) {
	const base = `/images/letters/topics/letters-${slug}-hero`;
	return {
		w640: `${base}-640.webp`,
		w960: `${base}-960.webp`,
		full: LETTERS_TOPIC_META_BY_SLUG[slug].image.src,
		fullWidth: LETTERS_TOPIC_META_BY_SLUG[slug].image.width,
	};
}
