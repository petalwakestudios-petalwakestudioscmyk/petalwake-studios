import { anxiety } from './content/anxiety.ts';
import { belonging } from './content/belonging.ts';
import { forgiveness } from './content/forgiveness.ts';
import { home } from './content/home.ts';
import { hope } from './content/hope.ts';
import { loneliness } from './content/loneliness.ts';
import { loss } from './content/loss.ts';
import { love } from './content/love.ts';
import { meaning } from './content/meaning.ts';
import { memory } from './content/memory.ts';
import { regret } from './content/regret.ts';
import { wounds } from './content/wounds.ts';
import { LETTERS_TOPIC_META, LETTERS_TOPIC_META_BY_SLUG } from './meta.ts';
import type { LettersTopicSlug, TopicContent, TopicContentByLocale, TopicLocale } from './types.ts';

export * from './meta.ts';
export * from './types.ts';

export const LETTERS_TOPIC_CONTENT: Record<LettersTopicSlug, TopicContentByLocale> = {
	loneliness,
	belonging,
	anxiety,
	loss,
	forgiveness,
	regret,
	hope,
	meaning,
	love,
	wounds,
	memory,
	home,
};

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

export { LETTERS_TOPIC_META, LETTERS_TOPIC_META_BY_SLUG };
