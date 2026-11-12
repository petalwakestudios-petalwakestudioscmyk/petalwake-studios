export type TopicLocale = 'en' | 'ja';

export const LETTERS_TOPIC_SLUGS = [
	'loneliness',
	'belonging',
	'anxiety',
	'loss',
	'forgiveness',
	'regret',
	'hope',
	'meaning',
	'love',
	'wounds',
	'memory',
	'home',
] as const;

export type LettersTopicSlug = (typeof LETTERS_TOPIC_SLUGS)[number];

export interface LocalizedText {
	en: string;
	ja: string;
}

/** Existing Letters contact categories a topic naturally maps to (see contact-contract.ts). */
export type TopicContactCategory = 'life' | 'anxiety_loneliness' | 'faith';

/** Structural facts about a topic that do not depend on language. */
export interface LettersTopicMeta {
	slug: LettersTopicSlug;
	title: LocalizedText;
	subtitle: LocalizedText;
	/** Primary image (full size, supplied artwork). Derived -640/-960 widths live beside it. */
	image: {
		src: string;
		width: number;
		height: number;
		alt: LocalizedText;
		/** CSS object-position for the hero crop. */
		heroPosition: { desktop: string; mobile: string };
		/** CSS object-position for compact directory and related cards. */
		cardPosition: string;
	};
	related: [LettersTopicSlug, LettersTopicSlug, LettersTopicSlug];
	contactCategory: TopicContactCategory;
}

export interface TopicInterludeItem {
	label?: string;
	text: string;
}

/**
 * An optional section placed after the second reflection. It gives individual topics
 * their own pacing: a list ("what forgiveness is not"), a comparison (optimism and hope),
 * or a sequence of scenes (the story in Luke 15).
 */
export interface TopicInterlude {
	variant: 'list' | 'compare' | 'scenes';
	heading: string;
	intro?: string;
	items: TopicInterludeItem[];
	outro?: string;
}

/** Everything a visitor reads on a topic page, authored separately for each language. */
export interface TopicContent {
	/** Primary human question(s). Most topics have one; forgiveness has two. */
	questions: string[];
	openingReflection: string[];
	/** A quiet typographic pause between the two reflections. */
	pause: string;
	secondReflection: string[];
	interlude?: TopicInterlude;
	bridge: {
		heading: string;
		paragraphs: string[];
	};
	scripture: {
		/** Reference as displayed, e.g. "Psalm 139" or 「詩篇 139篇」. */
		reference: string;
		/** A careful paraphrase, never a quotation from a licensed translation. */
		paraphrase: string[];
		context: string[];
	};
	/** Optional references for deeper reading, shown as plain references only. */
	furtherReading?: string[];
	/** A single line given room before the Christ section. */
	keyLine?: string;
	christ: {
		heading: string;
		paragraphs: string[];
	};
	closingQuestion: string;
	/** Textarea placeholder used on the Letters form when this topic is selected. */
	writingPrompt: string;
	/** Short sentence leading into the invitation to write. */
	invitationLead: string;
	metaTitle: string;
	metaDescription: string;
}

export type TopicContentByLocale = Record<TopicLocale, TopicContent>;
