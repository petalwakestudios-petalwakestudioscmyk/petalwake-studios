import type { StoryCollection, StoryFormat, StoryFormatInfo } from './types.ts';

export const STORY_COLLECTIONS: Record<string, StoryCollection> = {
	'the-wonder-of-grace': {
		id: 'the-wonder-of-grace',
		title: {
			en: 'The Wonder of Grace',
			ja: '特集: 恵みの驚き',
		},
		subtitle: {
			en: 'Five stories of endurance, unmerited kindness, and letting go',
			ja: '無理を手放した先に出会う、無償の優しさと回復の物語',
		},
		description: {
			en: 'Five independent works—spanning a Yoshino mountain refuge, a winter oak wood, a rain-soaked canal, a snowbound farm, and a Kyoto river workshop—where ordinary effort meets unmerited kindness, relinquished control, or quiet restoration.',
			ja: '大峰の山道、奥羽の森、お茶の水の雨夜、魚沼の雪蔵、京都・清滝川の工房。異なる土地と季節を舞台にした独立した5編が、自力だけでは抱えきれない重荷を下ろしたときに差し込む優しさや回復の兆しを描きます。',
		},
		leadStorySlug: 'the-pilgrim-of-the-eighth-station',
		storySlugs: [
			'the-pilgrim-of-the-eighth-station',
			'the-keeper-of-the-green-sprout',
			'the-constellation-of-empty-cups',
			'the-shoot-beneath-the-frost',
			'the-petal-and-the-current',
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
			en: 'Literary fiction exploring memory, longing, endurance, and human quietness.',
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
			en: 'Reflective prose on memory, coastlines, and ordinary hours.',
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
			en: 'Verse for contemplation, unspoken grief, and quiet persistence.',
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
			en: 'Character-driven narratives of vulnerability and ordinary kindness.',
			ja: '迷いと出会いを静かに描く語りの記録。',
		},
	},
	novella: {
		id: 'novella',
		label: {
			en: 'Novella',
			ja: '中編小説',
		},
		description: {
			en: 'Longer fiction lingering with grief, moral tension, and hard-won mercy.',
			ja: '人物の歩みと再生を丁寧にたどる中編小説。',
		},
	},
	'childrens-fantasy': {
		id: 'childrens-fantasy',
		label: {
			en: "Children's Fantasy",
			ja: '児童文学',
		},
		description: {
			en: 'Woodland wonders, loyal friendship, and quiet courage for young readers and families.',
			ja: '豊かな自然のなかで紡がれる、友情と勇気、冒険の物語。',
		},
	},
	reflection: {
		id: 'reflection',
		label: {
			en: 'Personal Testimony & Reflection',
			ja: '個人の信仰の証し・手記',
		},
		description: {
			en: 'Transparent non-fiction personal testimonies and spiritual reflections.',
			ja: '実際の人生経験と信仰の歩みに基づく非フィクションの手記・随想。',
		},
	},
};
