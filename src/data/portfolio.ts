import type { Locale } from '../i18n/routing.ts';

export type LocalizedString = Record<Locale, string>;
export type LocalizedStringList = Record<Locale, readonly string[]>;

export type ExperimentCategory =
	| 'generative-video'
	| 'interactive-environments'
	| 'procedural-worlds'
	| 'ai-workflow-experiments'
	| 'visual-systems'
	| 'emerging-media';

export type ExperimentStatus = 'concept' | 'in-progress' | 'prototype' | 'completed';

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
	media: PortfolioMedia;
	technologies: readonly PortfolioTechnology[];
	contributions: {
		humanLabel: LocalizedString;
		humanItems: LocalizedStringList;
		aiLabel?: LocalizedString;
		aiItems?: LocalizedStringList;
	};
	caseStudy: {
		overview: Record<Locale, readonly string[]>;
		challenge: Record<Locale, readonly string[]>;
		implementation: Record<Locale, readonly string[]>;
		technicalNotes: Record<Locale, readonly PortfolioTechnicalNote[]>;
		liveLinks: readonly PortfolioLiveLink[];
	};
}

export interface PortfolioExperiment {
	id: string;
	slug: string;
	code: string;
	order: number;
	publicationStatus: 'published' | 'draft';
	category: ExperimentCategory;
	status: ExperimentStatus;
	title: LocalizedString;
	summary: LocalizedString;
	question?: LocalizedString;
	tools: readonly string[];
	media?: {
		image: string;
		width: number;
		height: number;
		alt: LocalizedString;
	};
	videoUrl?: string;
	caseStudyHref?: LocalizedString;
}

export interface ExperimentTrackMeta {
	id: ExperimentCategory;
	code: string;
	label: LocalizedString;
	inquiry: LocalizedString;
}

export const EXPERIMENT_CATEGORIES: readonly ExperimentTrackMeta[] = [
	{
		id: 'generative-video',
		code: 'LAB-01',
		label: { en: 'Generative Video', ja: 'ジェネレーティブ映像' },
		inquiry: {
			en: 'Temporal continuity, pacing, and atmospheric control across AI motion pipelines.',
			ja: 'AI映像パイプラインにおける時間軸の一貫性・テンポ・空気感の制御。',
		},
	},
	{
		id: 'interactive-environments',
		code: 'LAB-02',
		label: { en: 'Interactive Environments', ja: 'インタラクティブ環境' },
		inquiry: {
			en: 'Quiet, browser-native spaces combining light, spatial audio, and responsive typography.',
			ja: '光・環境音・レスポンシブなタイポグラフィを融合したブラウザ空間。',
		},
	},
	{
		id: 'procedural-worlds',
		code: 'LAB-03',
		label: { en: 'Procedural Worlds', ja: 'プロシージャル世界' },
		inquiry: {
			en: 'Algorithmic landscapes, organic-synthetic contour fields, and lightweight canvas studies.',
			ja: '自然地形の揺らぎと計算的構造が交差する軽量キャンバス造形。',
		},
	},
	{
		id: 'ai-workflow-experiments',
		code: 'LAB-04',
		label: { en: 'AI Workflow Experiments', ja: 'AIワークフロー実験' },
		inquiry: {
			en: 'Human-in-the-loop tooling, prompt-to-edit pipelines, and bilingual editorial workflows.',
			ja: '人間の判断を中心に据えた制作パイプラインと日英編集支援の検証。',
		},
	},
	{
		id: 'visual-systems',
		code: 'LAB-05',
		label: { en: 'Visual Systems', ja: 'ビジュアルシステム' },
		inquiry: {
			en: 'Editorial layout grammars, design token architectures, and CJK-Latin typographic pairing.',
			ja: '編集的レイアウト規範、デザイントークン設計、和欧混植の組版研究。',
		},
	},
	{
		id: 'emerging-media',
		code: 'LAB-06',
		label: { en: 'Emerging Media', ja: 'エマージングメディア' },
		inquiry: {
			en: 'New hybrid formats bridging sequential narrative, web engineering, and interactive cinema.',
			ja: '連続物語・Web技術・インタラクティブ映像を横断する新しい表現形式。',
		},
	},
];

export const EXPERIMENT_STATUS_LABELS: Record<ExperimentStatus, LocalizedString> = {
	concept: { en: 'Concept', ja: '構想' },
	'in-progress': { en: 'In Progress', ja: '進行中' },
	prototype: { en: 'Prototype', ja: 'プロトタイプ' },
	completed: { en: 'Completed', ja: '完了' },
};

async function loadRawJsonDir(
	globModules: Record<string, unknown> | null,
	relativeDir: string,
): Promise<unknown[]> {
	if (globModules) {
		return Object.values(globModules);
	}
	const fsSpecifier = ['node', 'fs'].join(':');
	const { existsSync, readdirSync, readFileSync } = await import(/* @vite-ignore */ fsSpecifier);
	const dirUrl = new URL(relativeDir, import.meta.url);
	if (!existsSync(dirUrl)) return [];
	return readdirSync(dirUrl)
		.filter((file: string) => file.endsWith('.json'))
		.sort()
		.map((file: string) => JSON.parse(readFileSync(new URL(file, dirUrl), 'utf8')));
}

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
	const raw = await loadRawJsonDir(globModules, '../../content/portfolio/projects/');
	return (raw as PortfolioProject[]).sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
}

async function loadExperiments(): Promise<PortfolioExperiment[]> {
	let globModules: Record<string, unknown> | null = null;
	try {
		globModules = import.meta.glob('../../content/portfolio/experiments/*.json', {
			eager: true,
			import: 'default',
		});
	} catch {
		globModules = null;
	}
	const raw = await loadRawJsonDir(globModules, '../../content/portfolio/experiments/');
	return (raw as PortfolioExperiment[]).sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
}

export const ALL_PORTFOLIO_PROJECTS: readonly PortfolioProject[] = await loadProjects();
export const PORTFOLIO_PROJECTS: readonly PortfolioProject[] = ALL_PORTFOLIO_PROJECTS.filter(
	(project) => project.publicationStatus === 'published',
);

export const ALL_PORTFOLIO_EXPERIMENTS: readonly PortfolioExperiment[] = await loadExperiments();
export const PORTFOLIO_EXPERIMENTS: readonly PortfolioExperiment[] = ALL_PORTFOLIO_EXPERIMENTS.filter(
	(experiment) => experiment.publicationStatus === 'published',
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
}[] = [
	{
		number: '01',
		title: { en: 'Explore', ja: 'Explore · 探究' },
		jpSub: '探究',
		description: {
			en: 'Investigate an idea, technology, or creative possibility—tracing narrative questions, visual atmosphere, and technical feasibility side by side.',
			ja: 'アイデア、技術、表現の可能性をリサーチし、物語の問い・視覚的な空気感・技術的実現性を並行して掘り下げます。',
		},
		focus: {
			en: 'Research · Questioning · Technical Scoping',
			ja: '調査 · 問いの設計 · 技術要件の把握',
		},
	},
	{
		number: '02',
		title: { en: 'Experiment', ja: 'Experiment · 実験' },
		jpSub: '実験',
		description: {
			en: 'Test tools, generative workflows, visual directions, and interactive approaches rapidly—keeping what serves tone and discarding what feels synthetic or hollow.',
			ja: '生成ツールやワークフロー、視覚表現、インタラクティブな手法を素早く検証し、文脈に響く要素だけを残します。',
		},
		focus: {
			en: 'Prototyping · Tool Testing · Iteration',
			ja: '試作 · ツール検証 · 反復選別',
		},
	},
	{
		number: '03',
		title: { en: 'Develop', ja: 'Develop · 構築' },
		jpSub: '構築',
		description: {
			en: 'Refine promising ideas into working experiences through code, editing, layout architecture, and disciplined revision.',
			ja: '手応えのある着想を、コード実装、映像編集、情報設計、丁寧な推敲によって実際に機能する体験へと育てます。',
		},
		focus: {
			en: 'Engineering · Editing · Refinement',
			ja: '実装 · 編集 · 構造化',
		},
	},
	{
		number: '04',
		title: { en: 'Present', ja: 'Present · 提示' },
		jpSub: '提示',
		description: {
			en: 'Turn the results into accessible, finished creative work—documented transparently with clear credits for human direction and generative tooling.',
			ja: '完成した表現をアクセシブルな体験として公開し、人間のディレクションとAIツールの役割を透明性をもって記録します。',
		},
		focus: {
			en: 'Accessibility · Documentation · Release',
			ja: 'アクセシビリティ · 記録 · 公開',
		},
	},
];
