import type { ContactTopic } from '../lib/contact-contract.ts';

export const PRIVATE_EMAIL_ADDRESSES = {
	hello: 'hello@petalwakestudios.com',
	ministry: 'ministry@petalwakestudios.com',
	japan: 'japan@petalwakestudios.com',
	contact: 'contact@petalwakestudios.com',
	info: 'info@petalwakestudios.com',
	media: 'media@petalwakestudios.com',
} as const;

export const CONTACT_ROUTING: Record<ContactTopic, { label: string; category: string; recipient: string }> = {
	work: {
		label: 'Petalwake’s work / ペタルウェイクの作品',
		category: 'work',
		recipient: PRIVATE_EMAIL_ADDRESSES.hello,
	},
	life: {
		label: 'Life / 人生について',
		category: 'personal_reflection',
		recipient: PRIVATE_EMAIL_ADDRESSES.japan,
	},
	anxiety_loneliness: {
		label: 'Anxiety or loneliness / 不安や孤独について',
		category: 'personal_reflection',
		recipient: PRIVATE_EMAIL_ADDRESSES.japan,
	},
	expectations: {
		label: 'Family or social expectations / 家族や周囲からの期待',
		category: 'personal_reflection',
		recipient: PRIVATE_EMAIL_ADDRESSES.japan,
	},
	faith: {
		label: 'Faith / 信仰について',
		category: 'faith_exploration',
		recipient: PRIVATE_EMAIL_ADDRESSES.ministry,
	},
	jesus: {
		label: 'Jesus / イエスについて',
		category: 'faith_exploration',
		recipient: PRIVATE_EMAIL_ADDRESSES.ministry,
	},
	bible: {
		label: 'Bible / 聖書について',
		category: 'faith_exploration',
		recipient: PRIVATE_EMAIL_ADDRESSES.ministry,
	},
	prayer: {
		label: 'Prayer / 祈ってほしい',
		category: 'prayer',
		recipient: PRIVATE_EMAIL_ADDRESSES.ministry,
	},
	business: {
		label: 'Business or creative inquiry / ビジネス・創作のご相談',
		category: 'business',
		recipient: PRIVATE_EMAIL_ADDRESSES.media,
	},
	other: {
		label: 'Something else / その他',
		category: 'other',
		recipient: PRIVATE_EMAIL_ADDRESSES.contact,
	},
	// Legacy topic compatibility
	general: {
		label: 'General inquiry',
		category: 'work',
		recipient: PRIVATE_EMAIL_ADDRESSES.hello,
	},
	ministry: {
		label: 'Ministry and Christian faith',
		category: 'faith_exploration',
		recipient: PRIVATE_EMAIL_ADDRESSES.ministry,
	},
	japan: {
		label: 'Japan and Japanese-language inquiries',
		category: 'personal_reflection',
		recipient: PRIVATE_EMAIL_ADDRESSES.japan,
	},
	media: {
		label: 'Films, media, press, and licensing',
		category: 'business',
		recipient: PRIVATE_EMAIL_ADDRESSES.media,
	},
	collaboration: {
		label: 'Collaboration and partnerships',
		category: 'business',
		recipient: PRIVATE_EMAIL_ADDRESSES.contact,
	},
};

export function getContactDestination(topic: string) {
	return Object.hasOwn(CONTACT_ROUTING, topic)
		? CONTACT_ROUTING[topic as ContactTopic].recipient
		: undefined;
}
