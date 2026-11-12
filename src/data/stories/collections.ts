import type { StoryCollection, StoryFormat, StoryFormatInfo } from './types.ts';

export const STORY_COLLECTIONS: Record<string, StoryCollection> = {
	'beyond-the-night': {
		id: 'beyond-the-night',
		title: {
			en: 'Beyond the Night',
			ja: '特集: 夜の向こう',
		},
		subtitle: {
			en: 'Stories for those awake in the stillness',
			ja: '誰もが眠りに就いたあとの、静かな時間の物語',
		},
		description: {
			en: 'When the world grows quiet and thoughts carry unexpected weight, these stories offer patience, warmth, and steady companionship.',
			ja: '街が寝静まり、心に抱えたものがふと重く感じられる夜のために。急がず、押しつけず、静かに寄り添う言葉を集めました。',
		},
		leadStorySlug: 'the-sound-of-rain-clearing',
		storySlugs: [
			'the-sound-of-rain-clearing',
			'salt-and-winter-stars',
			'unwritten-letters',
		],
	},
};

export const STORY_FORMAT_INFOS: Record<StoryFormat, StoryFormatInfo> = {
	'short-story': {
		id: 'short-story',
		label: {
			en: 'Short Story',
			ja: '短編小説',
		},
		description: {
			en: 'Imaginative literary fiction exploring human hearts and quiet grace.',
			ja: '心の機微と日常の情景を描く短編小説。',
		},
	},
	essay: {
		id: 'essay',
		label: {
			en: 'Essay',
			ja: '随筆',
		},
		description: {
			en: 'Reflective prose on memory, coastlines, and faith in ordinary hours.',
			ja: '記憶や場所、日々の思索を綴るエッセイ。',
		},
	},
	poetry: {
		id: 'poetry',
		label: {
			en: 'Poetry',
			ja: '詩',
		},
		description: {
			en: 'Quiet verse for contemplation, unspoken grief, and rest.',
			ja: '沈黙と祈りのあいだにある言葉。',
		},
	},
	narrative: {
		id: 'narrative',
		label: {
			en: 'Narrative',
			ja: '語り',
		},
		description: {
			en: 'Personal recollections of vulnerability, ordinary mercy, and hope.',
			ja: '迷いと出会いを率直に分かち合う個人的な記録。',
		},
	},
	novella: {
		id: 'novella',
		label: {
			en: 'Historical Fiction',
			ja: '歴史物語',
		},
		description: {
			en: 'Reimagined encounters exploring the warmth and gravity of Jesus.',
			ja: '歴史の情景とイエスの温もりに迫る物語。',
		},
	},
};
