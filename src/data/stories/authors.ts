import type { StoryAuthor } from './types.ts';

export const STORY_AUTHORS: Record<string, StoryAuthor> = {
	harada: {
		id: 'harada',
		name: {
			en: 'Kenji Harada',
			ja: '原田 健司',
		},
		role: {
			en: 'Fiction',
			ja: '小説',
		},
		bio: {
			en: 'Writes quiet fiction exploring memory, craft, and urban solitude in Tokyo.',
			ja: '東京の下町を舞台に、記憶や職人の手仕事、都市の孤独を静かに描く。',
		},
	},
	tachibana: {
		id: 'tachibana',
		name: {
			en: 'Aoi Tachibana',
			ja: '立花 葵',
		},
		role: {
			en: 'Essays',
			ja: '随筆',
		},
		bio: {
			en: 'Reflects on coastlines, quiet seasons, and faith in everyday moments.',
			ja: '海辺の風景や季節の移ろい、日々の暮らしのなかの信仰について言葉を綴る。',
		},
	},
	sm: {
		id: 'sm',
		name: {
			en: 'S. M.',
			ja: 'S. M.',
		},
		role: {
			en: 'Poetry',
			ja: '詩',
		},
		bio: {
			en: 'Contemplative poetry on unspoken grief, wounds, and quiet grace.',
			ja: '言葉にならなかった痛みと、静かに寄り添う恵みを詩として書きとめる。',
		},
	},
	sato: {
		id: 'sato',
		name: {
			en: 'Minato Sato',
			ja: '佐藤 湊',
		},
		role: {
			en: 'Narrative',
			ja: '語り',
		},
		bio: {
			en: 'Personal narratives on anxiety, ordinary encounters, and unexpected peace.',
			ja: '青年期の不安と挫折、そして日常の思いがけない出会いがもたらした平安を語る。',
		},
	},
	petalwake: {
		id: 'petalwake',
		name: {
			en: 'Petalwake Editorial',
			ja: 'ペタルウェイク編集室',
		},
		role: {
			en: 'Editorial',
			ja: '編集部',
		},
		bio: {
			en: 'Collaborative storytelling and reflections from the Petalwake Studios creative team.',
			ja: 'ペタルウェイク・スタジオの制作陣による、思索と物語の試み。',
		},
	},
};

export function getStoryAuthor(id: string): StoryAuthor {
	return (
		STORY_AUTHORS[id] ?? {
			id,
			name: { en: 'Petalwake Studios', ja: 'Petalwake Studios' },
			role: { en: 'Studio', ja: 'スタジオ' },
			bio: {
				en: 'Original storytelling from Petalwake Studios.',
				ja: 'ペタルウェイク・スタジオによる物語。',
			},
		}
	);
}
