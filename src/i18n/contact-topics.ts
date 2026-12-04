import type {
	AvailabilityOption,
	CollaborationInterestArea,
	CollaborationPreferredLanguage,
	CollaborationType,
	CommunicationMethod,
	LanguageProficiency,
	LetterTopic,
} from '../lib/contact-contract.ts';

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
		manga_comics: 'Manga / Comics',
		writing_story: 'Writing / Story Development',
		illustration_design: 'Illustration / Character Design',
		animation: 'Animation',
		film_video: 'Film / Video',
		music_sound: 'Music / Sound Design',
		voice_acting: 'Voice Acting',
		translation_localization: 'Translation / Localization',
		editing: 'Editing',
		other: 'Other',
	},
	ja: {
		manga_comics: '漫画・コミック',
		writing_story: '執筆・ストーリー構成',
		illustration_design: 'イラスト・キャラクターデザイン',
		animation: 'アニメーション',
		film_video: '映像・映画制作',
		music_sound: '音楽・サウンドデザイン',
		voice_acting: '声優・ナレーション',
		translation_localization: '翻訳・ローカライズ',
		editing: '編集・校正',
		other: 'その他',
	},
};

export const collaborationTypeLabels: Record<'en' | 'ja', Record<CollaborationType, string>> = {
	en: {
		existing_project: 'Contributing to an existing PWS project',
		original_project: 'Proposing an original project',
		creative_services: 'Offering professional creative services',
		creative_partnership: 'Exploring a creative partnership',
		not_sure: 'Not sure yet',
	},
	ja: {
		existing_project: '進行中のPetalwake企画への参加',
		original_project: 'オリジナル企画・作品の提案',
		creative_services: '専門的な制作協力・スキルの提供',
		creative_partnership: 'クリエイティブ・パートナーシップの相談',
		not_sure: 'まだ決まっていない（まずは相談したい）',
	},
};

export const availabilityLabels: Record<'en' | 'ja', Record<AvailabilityOption, string>> = {
	en: {
		available_now: 'Available now',
		within_1_3_months: 'Available within 1–3 months',
		future_opportunities: 'Interested in future opportunities',
		just_introducing: 'Just introducing myself',
	},
	ja: {
		available_now: 'すぐに対応可能',
		within_1_3_months: '1〜3ヶ月以内に対応可能',
		future_opportunities: '今後の機会に関心がある',
		just_introducing: 'まずは自己紹介のみ',
	},
};

export const languageProficiencyLabels: Record<'en' | 'ja', Record<LanguageProficiency, string>> = {
	en: {
		native: 'Native',
		fluent: 'Fluent',
		advanced: 'Advanced',
		intermediate: 'Intermediate',
		basic: 'Basic',
		learning: 'Learning',
	},
	ja: {
		native: '母語（ネイティブ）',
		fluent: '流暢',
		advanced: '上級',
		intermediate: '中級',
		basic: '初級',
		learning: '学習中',
	},
};

export const communicationMethodLabels: Record<'en' | 'ja', Record<CommunicationMethod, string>> = {
	en: {
		email: 'Email',
		text: 'Text-based messaging',
		voice: 'Voice call',
		video: 'Video call',
		flexible: 'Flexible',
	},
	ja: {
		email: 'メール',
		text: 'テキストメッセージ',
		voice: '音声通話',
		video: 'ビデオ通話',
		flexible: 'いずれでも可',
	},
};

export const collaborationPreferredLanguageLabels: Record<'en' | 'ja', Record<CollaborationPreferredLanguage, string>> = {
	en: {
		en: 'English',
		ja: 'Japanese (日本語)',
		either: 'Either English or Japanese',
		other: 'Other (specify)',
	},
	ja: {
		ja: '日本語',
		en: '英語（English）',
		either: '英語・日本語のどちらでも',
		other: 'その他（言語を指定）',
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
