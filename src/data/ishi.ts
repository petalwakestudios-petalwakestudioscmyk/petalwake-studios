import { ALL_MANGA_PROJECTS, type MangaChapterPage } from './manga.ts';

export type IshiLanguage = 'en' | 'ja';

export const ISHI_PATH = '/featured-work/ishi/';

const ishiProject = ALL_MANGA_PROJECTS.find((p) => p.id === 'ishi');
const firstChapter = ishiProject?.chapters?.find((c) => c.publicationStatus !== 'draft') ?? ishiProject?.chapters?.[0];
const cmsPages: readonly MangaChapterPage[] = [...(firstChapter?.pages ?? [])].sort(
	(a, b) => a.pageNumber - b.pageNumber,
);

const FALLBACK_SEQUENCE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] as const;

export const ishiPages: Record<IshiLanguage, string[]> = {
	en: cmsPages.length > 0
		? cmsPages.map((p) => p.imageEn)
		: FALLBACK_SEQUENCE.map((page) => `/manga/ishi/reader/v2/en/Slide${page}.jpg`),
	ja: cmsPages.length > 0
		? cmsPages.map((p) => p.imageJa || p.imageEn)
		: FALLBACK_SEQUENCE.map((page) => `/manga/ishi/reader/v2/ja/Slide${page}ja.jpg`),
};

export const ishiPageAlts: Record<IshiLanguage, string[]> = {
	en: cmsPages.length > 0
		? cmsPages.map((p, i) => p.altEn || `ISHI: Prologue 01, Silence, English manga page ${i + 1}`)
		: FALLBACK_SEQUENCE.map((page) => `ISHI: Prologue 01, Silence, English manga page ${page}`),
	ja: cmsPages.length > 0
		? cmsPages.map((p, i) => p.altJa || `『ISHI 石』プロローグ01「静寂」日本語版 ${i + 1}ページ目`)
		: FALLBACK_SEQUENCE.map((page) => `『ISHI 石』プロローグ01「静寂」日本語版 ${page}ページ目`),
};

export const ISHI_READING_DIRECTION: 'ltr' | 'rtl' = ishiProject?.readingDirection ?? 'ltr';
export const ISHI_PAGE_COUNT = ishiPages.en.length;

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
		subtitle: ishiProject?.subtitle?.en || 'Prologue 01: Silence',
		homeDescription:
			ishiProject?.description?.en ||
			'A science-fiction mystery about isolation, memory, connection, and a forgotten stone that responds to one person alone.',
		share: 'Share ISHI',
		backToFeatured: 'Back to Featured Work',
		readAccessible: 'Read ISHI: Prologue 01, Silence',
		language: 'Language',
		shareMenu: 'Share options',
		copyLink: 'Copy link',
		copySuccess: 'Link copied',
		copyFailure: 'Could not copy the link. You can select and copy it from the address bar.',
		shareTitle: ishiProject?.title || 'ISHI: Prologue 01, Silence',
		shareText: 'Read ISHI: Prologue 01, Silence, a developing original manga from Petalwake Studios.',
		shareUnavailable: 'Sharing is unavailable. Choose a sharing option below.',
		shareEmail: 'Email',
	},
	ja: {
		subtitle: ishiProject?.subtitle?.ja || 'プロローグ01：静寂',
		homeDescription:
			ishiProject?.description?.ja ||
			'孤独、記憶、つながり、そして、ただ一人に反応する忘れられた石をめぐるSFミステリー。',
		share: 'ISHIをシェア',
		backToFeatured: '注目作品に戻る',
		readAccessible: '『ISHI 石』プロローグ01「静寂」を読む',
		language: '言語',
		shareMenu: 'シェア方法',
		copyLink: 'リンクをコピー',
		copySuccess: 'リンクをコピーしました',
		copyFailure: 'リンクをコピーできませんでした。アドレスバーからコピーしてください。',
		shareTitle: ishiProject?.titleJa || '『ISHI 石』プロローグ01「静寂」',
		shareText: 'Petalwake Studiosが開発を進めるオリジナル漫画『ISHI 石』プロローグ01を読む。',
		shareUnavailable: '共有機能を利用できません。以下の方法をお選びください。',
		shareEmail: 'メール',
	},
} as const;
