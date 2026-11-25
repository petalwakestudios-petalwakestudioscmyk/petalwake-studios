import type { Locale } from '../i18n/routing.ts';
import type { Story, StoryContent } from '../data/stories/types.ts';
import type { TopicContent } from '../data/letters-topics/types.ts';
import type { ForTonightArticleContent } from '../data/for-tonight.ts';

/**
 * Documented reading-speed constants for literary prose.
 * English uses whitespace-tokenized words; Japanese uses non-whitespace/non-punctuation
 * characters since Japanese prose does not separate words with spaces.
 */
export const ENGLISH_WORDS_PER_MINUTE = 235;
export const JAPANESE_CHARS_PER_MINUTE = 500;

export function countEnglishWords(text: string): number {
	const cleaned = text
		.replace(/<[^>]+>/g, ' ')
		.replace(/[\u2014\u2013—–]/g, ' ')
		.trim();
	if (!cleaned) return 0;
	const tokens = cleaned.match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu);
	return tokens ? tokens.length : 0;
}

export function countJapaneseReadableChars(text: string): number {
	const cleaned = text
		.replace(/<[^>]+>/g, '')
		.replace(/[\s\u3000、。，「」『』（）()［］\[\]・…―—–\-.,!?;:'"’”~〜・·]/g, '');
	return cleaned.length;
}

export function estimateEnglishReadingMinutes(text: string): number {
	const words = countEnglishWords(text);
	if (words <= 0) return 1;
	return Math.max(1, Math.ceil(words / ENGLISH_WORDS_PER_MINUTE));
}

export function estimateJapaneseReadingMinutes(text: string): number {
	const chars = countJapaneseReadableChars(text);
	if (chars <= 0) return 1;
	return Math.max(1, Math.ceil(chars / JAPANESE_CHARS_PER_MINUTE));
}

export function estimateProseReadingMinutes(text: string, locale: Locale): number {
	return locale === 'ja'
		? estimateJapaneseReadingMinutes(text)
		: estimateEnglishReadingMinutes(text);
}

export function extractStoryReadableText(content: StoryContent): string {
	const parts: string[] = [content.title];
	if (content.subtitle) parts.push(content.subtitle);
	if (content.lead) parts.push(content.lead);
	for (const block of content.blocks) {
		if (block.type === 'divider') continue;
		if (block.type === 'scripture-reference') {
			parts.push(block.reference);
			if (block.note) parts.push(block.note);
			continue;
		}
		parts.push(block.text);
		if (block.type === 'pullquote' && block.attribution) {
			parts.push(block.attribution);
		}
	}
	return parts.join('\n');
}

export function estimateStoryReadingMinutes(story: Story, locale: Locale): number {
	const text = extractStoryReadableText(story.content[locale]);
	return estimateProseReadingMinutes(text, locale);
}

export function extractLettersTopicReadableText(content: TopicContent): string {
	const parts: string[] = [
		...content.questions,
		...content.openingReflection,
		content.pause,
		...content.secondReflection,
		content.bridge.heading,
		...content.bridge.paragraphs,
		content.scripture.reference,
		...content.scripture.paraphrase,
		...content.scripture.context,
		content.christ.heading,
		...content.christ.paragraphs,
		content.closingQuestion,
	];
	if (content.keyLine) parts.push(content.keyLine);
	return parts.join('\n');
}

export function extractForTonightReadableText(content: ForTonightArticleContent): string {
	return [
		content.title,
		content.subtitle,
		...content.empatheticOpening,
		content.reflectionHeading,
		...content.reflection,
		content.scriptureHeading,
		content.scriptureQuote,
		content.scriptureNote,
		content.prayerHeading,
		content.prayerIntro,
		content.prayer,
	].join('\n');
}

export function formatReadingTimeShort(minutes: number, locale: Locale): string {
	return locale === 'ja' ? `読了目安 ${minutes}分` : `${minutes} min read`;
}

export function formatWorkMetaLine(
	formatLabel: string,
	locale: Locale,
	options: { readingMinutes?: number; runtime?: string } = {},
): string {
	if (typeof options.readingMinutes === 'number' && options.readingMinutes >= 1) {
		return locale === 'ja'
			? `${formatLabel}・${formatReadingTimeShort(options.readingMinutes, 'ja')}`
			: `${formatLabel} · ${formatReadingTimeShort(options.readingMinutes, 'en')}`;
	}
	if (options.runtime) {
		return locale === 'ja' ? `${formatLabel}・${options.runtime}` : `${formatLabel} · ${options.runtime}`;
	}
	return formatLabel;
}
