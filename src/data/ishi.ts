export type IshiLanguage = 'en' | 'ja';

const ISHI_PAGE_SEQUENCE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] as const;

export const ISHI_PAGE_COUNT = ISHI_PAGE_SEQUENCE.length;
export const ISHI_PATH = '/featured-work/ishi/';

export const ishiPages: Record<IshiLanguage, string[]> = {
	en: ISHI_PAGE_SEQUENCE.map((page) => `/manga/ishi/reader/v2/en/Slide${page}.jpg`),
	ja: ISHI_PAGE_SEQUENCE.map((page) => `/manga/ishi/reader/v2/ja/Slide${page}ja.jpg`),
};

export function getIshiLanguage(value: string | null | undefined): IshiLanguage {
	return value === 'ja' ? 'ja' : 'en';
}

export function getIshiPage(value: string | null | undefined): number {
	if (!value || !/^\d+$/.test(value)) return 1;
	const page = Number(value);
	return Number.isSafeInteger(page) && page >= 1 && page <= ISHI_PAGE_COUNT ? page : 1;
}

export const ishiCopy = {
	en: {
		subtitle: 'Prologue 01: Silence',
		homeDescription: 'A quiet science-fiction mystery about isolation, memory, connection, and a forgotten stone that responds to one person alone.',
		share: 'Share ISHI',
		backToFeatured: 'Back to Featured Work',
		readAccessible: 'Read ISHI: Prologue 01, Silence',
		language: 'Language',
		shareMenu: 'Share options',
		copyLink: 'Copy link',
		copySuccess: 'Link copied',
		copyFailure: 'Could not copy the link. You can select and copy it from the address bar.',
		shareTitle: 'ISHI: Prologue 01, Silence',
		shareText: 'Read ISHI: Prologue 01, Silence, a developing original manga from Petalwake Studios.',
		shareUnavailable: 'Sharing is unavailable. Choose a sharing option below.',
		shareEmail: 'Email',
	},
	ja: {
		subtitle: 'プロローグ01：静寂',
		homeDescription: '孤独、記憶、つながり、そして、ただ一人に反応する忘れられた石をめぐる静かなSFミステリー。',
		share: 'ISHIをシェア',
		backToFeatured: '注目作品に戻る',
		readAccessible: '『ISHI 石』プロローグ01「静寂」を読む',
		language: '言語',
		shareMenu: 'シェア方法',
		copyLink: 'リンクをコピー',
		copySuccess: 'リンクをコピーしました',
		copyFailure: 'リンクをコピーできませんでした。アドレスバーからコピーしてください。',
		shareTitle: '『ISHI 石』プロローグ01「静寂」',
		shareText: 'Petalwake Studiosが開発を進めるオリジナル漫画『ISHI 石』プロローグ01を読む。',
		shareUnavailable: '共有機能を利用できません。以下の方法をお選びください。',
		shareEmail: 'メール',
	},
} as const;
