import type { StoryCollection, StoryFormat, StoryFormatInfo } from './types.ts';

export const STORY_COLLECTIONS: Record<string, StoryCollection> = {
	'the-wonder-of-grace': {
		id: 'the-wonder-of-grace',
		title: {
			en: 'The Wonder of Grace',
			ja: '特集: 恵みの驚き',
		},
		subtitle: {
			en: 'Stories of surrender, unearned rest, and new life',
			ja: '自力への執着を手放し、思いがけない恵みに出会う物語',
		},
		description: {
			en: 'From mountain pilgrim trails and Tokyo alleys to deep cedar forests, these original stories explore what happens when human striving ends and Christ’s quiet grace meets us in our weakness.',
			ja: '山深い巡礼路から東京の街角、そして静かな原生林まで。人間の力みが尽きた場所で、キリストの静かな恵みが弱さを包み込む瞬間を描く作品集。',
		},
		leadStorySlug: 'the-pilgrim-of-the-eighth-station',
		storySlugs: [
			'the-pilgrim-of-the-eighth-station',
			'the-keeper-of-the-green-sprout',
			'the-constellation-of-empty-cups',
			'the-shoot-beneath-the-frost',
			'the-petal-and-the-current',
			'from-familiarity-to-grace',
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
	'childrens-fantasy': {
		id: 'childrens-fantasy',
		label: {
			en: "Children's Fantasy",
			ja: '児童文学',
		},
		description: {
			en: 'Woodland wonders, sacrificial friendship, and adventure for young readers and families.',
			ja: '豊かな自然のなかで紡がれる、自己犠牲と友情、冒険の物語。',
		},
	},
	reflection: {
		id: 'reflection',
		label: {
			en: 'Reflection & Memoir',
			ja: '手記・証し',
		},
		description: {
			en: 'Honest personal testimonies and spiritual reflections on grace and repentance.',
			ja: '信仰と恵みの実感を率直に綴る個人的な手記と思索。',
		},
	},
};
