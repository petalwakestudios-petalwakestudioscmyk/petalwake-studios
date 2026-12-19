import type { Locale } from '../i18n/routing.ts';
import { loadCmsCollection } from '../lib/cms-loader.ts';
import portfolioProfileData from './portfolio-profile.json' with { type: 'json' };

export type LocalizedString = Record<Locale, string>;
export type LocalizedStringList = Record<Locale, readonly string[]>;

export interface PortfolioAccomplishment {
	id: string;
	category: LocalizedString;
	title: LocalizedString;
	detail: LocalizedString;
}

export interface PortfolioWorkExperience {
	id: string;
	company: string;
	role: LocalizedString;
	dates: LocalizedString;
	responsibilities: LocalizedStringList;
	accomplishments: LocalizedStringList;
}

export interface PortfolioEducation {
	institution: LocalizedString;
	credential: LocalizedString;
	dates: LocalizedString;
}

export interface PortfolioSkillGroup {
	category: LocalizedString;
	items: LocalizedStringList;
}

export interface PortfolioCertification {
	name: LocalizedString;
	issuer: string;
	year: string;
}

export const PORTFOLIO_PROFILE = {
	name: portfolioProfileData.name,
	role: portfolioProfileData.role as LocalizedString,
	publicEmail: portfolioProfileData.publicEmail,
	resumePath: portfolioProfileData.resumePath,
	linkedinUrl: portfolioProfileData.linkedinUrl,
	githubUrl: portfolioProfileData.githubUrl,
	summary: portfolioProfileData.summary as LocalizedString,
	biography: portfolioProfileData.biography as LocalizedString,
	selectedAccomplishments: (portfolioProfileData.selectedAccomplishments ?? []) as readonly PortfolioAccomplishment[],
	workExperience: (portfolioProfileData.workExperience ?? []) as readonly PortfolioWorkExperience[],
	education: (portfolioProfileData.education ?? []) as readonly PortfolioEducation[],
	skills: (portfolioProfileData.skills ?? []) as readonly PortfolioSkillGroup[],
	certifications: (portfolioProfileData.certifications ?? []) as readonly PortfolioCertification[],
} as const;

export type ExplorationStatus =
	| 'researching'
	| 'planned-research'
	| 'early-exploration'
	| 'ongoing-research'
	| 'future-direction';

export interface PortfolioExploration {
	id: string;
	code: string;
	status: ExplorationStatus;
	area: LocalizedString;
	title: LocalizedString;
	summary: LocalizedString;
	focusNote: LocalizedString;
}

export interface PortfolioTechnology {
	name: string;
	role: LocalizedString;
}

export interface PortfolioMedia {
	image: string;
	srcset?: string;
	width: number;
	height: number;
	aspectRatio?: '16/9' | '4/3' | '1/1';
	alt: LocalizedString;
	caption?: LocalizedString;
	youtubeVideoId?: string;
	youtubeUrl?: string;
}

export interface PortfolioTechnicalNote {
	label: string;
	detail: string;
}

export interface PortfolioLiveLink {
	label: LocalizedString;
	href: LocalizedString;
	external?: boolean;
}

export interface PortfolioLandingMeta {
	label: LocalizedString;
	value: LocalizedString;
}

export interface PortfolioProject {
	id: string;
	slug: string;
	order: number;
	publicationStatus: 'published' | 'draft';
	featured?: boolean;
	year?: string;
	statusLabel: LocalizedString;
	category: LocalizedString;
	title: LocalizedString;
	subtitle?: LocalizedString;
	summary: LocalizedString;
	seoDescription: LocalizedString;
	landingMeta: readonly PortfolioLandingMeta[];
	media: PortfolioMedia;
	technologies: readonly PortfolioTechnology[];
	contributions: {
		roleSummary: LocalizedString;
		humanLabel: LocalizedString;
		humanItems: LocalizedStringList;
		aiLabel?: LocalizedString;
		aiItems?: LocalizedStringList;
		collaborationNote: LocalizedString;
		currentStatusDetail: LocalizedString;
		experimentalOrIncomplete: LocalizedString;
	};
	caseStudy: {
		overview: Record<Locale, readonly string[]>;
		challenge: Record<Locale, readonly string[]>;
		implementation: Record<Locale, readonly string[]>;
		technicalNotes: Record<Locale, readonly PortfolioTechnicalNote[]>;
		liveLinks: readonly PortfolioLiveLink[];
	};
}

export const EXPLORATION_STATUS_LABELS: Record<ExplorationStatus, LocalizedString> = {
	researching: { en: 'Researching', ja: '調査中' },
	'planned-research': { en: 'Planned Research', ja: '調査予定' },
	'early-exploration': { en: 'Early Exploration', ja: '初期探究' },
	'ongoing-research': { en: 'Ongoing Research', ja: '継続リサーチ' },
	'future-direction': { en: 'Future Direction', ja: '今後の方向性' },
};

export const CURRENT_EXPLORATIONS: readonly PortfolioExploration[] =
	(portfolioProfileData.currentExplorations ?? []) as readonly PortfolioExploration[];

async function loadProjects(): Promise<PortfolioProject[]> {
	let globModules: Record<string, unknown> | null = null;
	try {
		globModules = import.meta.glob('../../content/portfolio/projects/*.json', {
			eager: true,
			import: 'default',
		});
	} catch {
		globModules = null;
	}
	const raw = await loadCmsCollection<PortfolioProject>(
		globModules,
		'../../content/portfolio/projects/',
		import.meta.url,
	);
	return raw.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
}

export const ALL_PORTFOLIO_PROJECTS: readonly PortfolioProject[] = await loadProjects();
export const PORTFOLIO_PROJECTS: readonly PortfolioProject[] = ALL_PORTFOLIO_PROJECTS.filter(
	(project) => project.publicationStatus === 'published',
);

export function getPortfolioProjectBySlug(slug: string): PortfolioProject | undefined {
	return PORTFOLIO_PROJECTS.find((project) => project.slug === slug);
}

export function portfolioPath(locale: Locale): string {
	return locale === 'ja' ? '/ja/portfolio/' : '/portfolio/';
}

export function portfolioCaseStudyPath(slug: string, locale: Locale): string {
	return locale === 'ja' ? `/ja/portfolio/${slug}/` : `/portfolio/${slug}/`;
}

export const PROCESS_STAGES: readonly {
	number: string;
	title: LocalizedString;
	jpSub: string;
	description: LocalizedString;
	focus: LocalizedString;
}[] = (portfolioProfileData.processStages ?? []) as readonly {
	number: string;
	title: LocalizedString;
	jpSub: string;
	description: LocalizedString;
	focus: LocalizedString;
}[];
