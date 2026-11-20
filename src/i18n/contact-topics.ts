import type { CollaborationInterestArea, LetterTopic } from '../lib/contact-contract.ts';

export const contactTopicLabels: Record<'en' | 'ja', Record<LetterTopic, string>> = {
	en: {
		work: 'Petalwake’s work or phrasing',
		life: 'Life',
		anxiety_loneliness: 'Anxiety or loneliness',
		expectations: 'Family or social expectations',
		faith: 'Faith',
		jesus: 'Jesus',
		bible: 'Bible',
		prayer: 'Prayer',
		business: 'Business or creative inquiry',
		other: 'Something else',
	},
	ja: {
		work: 'Petalwakeの作品・日本語について',
		life: '人生について',
		anxiety_loneliness: '不安や孤独について',
		expectations: '家族や周囲からの期待',
		faith: '信仰について',
		jesus: 'イエスについて',
		bible: '聖書について',
		prayer: '祈ってほしい',
		business: 'ビジネス・創作のご相談',
		other: 'その他',
	},
};

export const collaborationInterestLabels: Record<'en' | 'ja', Record<CollaborationInterestArea, string>> = {
	en: {
		illustration: 'Art / Illustration',
		manga: 'Manga / Lettering / Production',
		translation: 'Translation / Cultural Localization (Japanese ↔ English)',
		writing_editing: 'Writing / Editing',
		film_animation: 'Film / Animation',
		music_audio: 'Composers / Musicians / Audio',
		original_work: 'Original Work / Future Publication',
		other: 'Other',
	},
	ja: {
		illustration: 'イラスト・ビジュアルアート',
		manga: '漫画・写植・制作補助',
		translation: '翻訳・日英ローカライズ（日本語 ↔ 英語）',
		writing_editing: '執筆・編集・構成',
		film_animation: '映像・アニメーション',
		music_audio: '音楽・サウンド制作',
		original_work: 'オリジナル作品の相談・発表',
		other: 'その他',
	},
};

export const preferredLanguageLabels = {
	en: {
		ja: '日本語 (Japanese)',
		en: 'English',
		either: 'Either / どちらでも',
	},
	ja: {
		ja: '日本語',
		en: 'English',
		either: 'どちらでも',
	},
} as const;
