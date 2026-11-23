import type { LettersTopicSlug, LocalizedText, TopicLocale } from '../letters-topics/types.ts';

export type StoryLocale = TopicLocale;

export const STORY_FORMATS = [
	'short-story',
	'essay',
	'poetry',
	'narrative',
	'novella',
	'childrens-fantasy',
	'reflection',
] as const;

export type StoryFormat = (typeof STORY_FORMATS)[number];

export interface StoryFormatInfo {
	id: StoryFormat;
	label: LocalizedText;
	description: LocalizedText;
}

export interface StoryAuthor {
	id?: string;
	name: LocalizedText;
	role?: LocalizedText;
	bio?: LocalizedText;
	avatar?: string;
}

export type AiDisclosureTier =
	| 'reimagined-source'
	| 'human-testimony-edited'
	| 'human-edited'
	| 'human-illustrated'
	| 'studio-ai'
	| 'contributor';

export interface StoryAiDisclosure {
	hasAiInvolvement: boolean;
	tier?: AiDisclosureTier;
	textAssisted?: boolean;
	artAssisted?: boolean;
	summary?: LocalizedText;
}

export interface StoryAttribution {
	publisher: LocalizedText;
	creator?: LocalizedText;
	author?: StoryAuthor;
	contributor?: LocalizedText;
	aiDisclosure?: StoryAiDisclosure;
}

export interface StoryCollection {
	id: string;
	title: LocalizedText;
	subtitle: LocalizedText;
	description: LocalizedText;
	leadStorySlug: string;
	storySlugs: string[];
}

export type StoryBlock =
	| { type: 'paragraph'; text: string }
	| { type: 'heading'; text: string }
	| { type: 'pullquote'; text: string; attribution?: string }
	| { type: 'scripture-reference'; reference: string; note?: string }
	| { type: 'divider' };

export interface StoryContent {
	title: string;
	subtitle?: string;
	lead: string;
	blocks: StoryBlock[];
	metaTitle: string;
	metaDescription: string;
	contemplationPrompt?: string;
}

export interface ContentImage {
	src: string;
	alt_en: string;
	alt_ja: string;
	caption_en?: string;
	caption_ja?: string;
	width: number;
	height: number;
	alt?: LocalizedText;
	caption?: LocalizedText;
}

export interface StoryMeta {
	slug: string;
	format: StoryFormat;
	status?: 'draft' | 'published';
	order?: number;
	featured?: boolean;
	collectionId?: string;
	publishedDate: string;
	readingTimeMinutes: number;
	authorId?: string;
	attribution?: StoryAttribution;
	aiDisclosure?: StoryAiDisclosure;
	topics: LettersTopicSlug[];
	letterTopic: LettersTopicSlug;
	discoverHopeId?: string;
	coverImage?: ContentImage;
}

export interface Story extends StoryMeta {
	content: {
		en: StoryContent;
		ja: StoryContent;
	};
}
