import type { LetterTopic } from '../lib/contact-contract.ts';

export const contactTopicLabels: Record<'en' | 'ja', Record<LetterTopic, string>> = {
	en: {
		work: 'Petalwake’s work',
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
		work: 'ペタルウェイクの作品',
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
