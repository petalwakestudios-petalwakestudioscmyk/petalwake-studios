import type { Locale } from '../i18n/routing.ts';

export type LocalizedString = Record<Locale, string>;
export type LocalizedStringList = Record<Locale, readonly string[]>;

export const PORTFOLIO_PROFILE = {
	name: 'Parker Chambliss',
	role: {
		en: 'Creative Technologist',
		ja: 'Creative Technologist · クリエイティブ・テクノロジスト',
	},
	location: {
		en: 'Birmingham, Alabama',
		ja: '米国アラバマ州バーミングハム',
	},
	resumePath: '/CT_2026.pdf',
	linkedinUrl: 'https://www.linkedin.com/in/parkerchambliss',
	githubUrl: 'https://github.com/petalwakestudios-petalwakestudioscmyk/petalwake-studios',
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

export const CURRENT_EXPLORATIONS: readonly PortfolioExploration[] = [
	{
		id: 'ai-blender-3d-workflows',
		code: 'EXP-01',
		status: 'researching',
		area: {
			en: '3D & Spatial Ideation',
			ja: '3D・空間表現の検証',
		},
		title: {
			en: 'AI + Blender / 3D Workflows',
			ja: 'AI + Blender / 3D ワークフロー',
		},
		summary: {
			en: 'Beginning to investigate Blender and study where AI may assist early 3D ideation, scene blocking, scripting, or asset exploration for cinematic work—building foundational familiarity rather than claiming completed 3D productions.',
			ja: 'Blenderの基礎を学びながら、3Dの着想、シーン構成、スクリプト補助、映像制作の前段階においてAIがどの部分を支援できるかを調査し始めています（完成した3D作品や実務レベルの熟達を示すものではありません）。',
		},
		focusNote: {
			en: 'Focus: foundational Blender learning and AI-assisted 3D pre-visualization',
			ja: '焦点：Blenderの基礎習得とAI支援プリビズ手法の調査',
		},
	},
	{
		id: 'ai-post-production-davinci-resolve',
		code: 'EXP-02',
		status: 'planned-research',
		area: {
			en: 'Editorial & Finishing',
			ja: '編集・仕上げ工程',
		},
		title: {
			en: 'AI-Assisted Post-Production / DaVinci Resolve',
			ja: 'AI支援ポストプロダクション / DaVinci Resolve',
		},
		summary: {
			en: 'Planning structured experiments on bringing AI-generated clips and audio into traditional post-production workflows for editorial pacing, color consistency, compositing, sound mixing, and delivery.',
			ja: 'AIで生成した映像や音響素材を、従来の編集・カラー・コンポジット・整音・書き出しのポストプロダクション工程へどう統合できるかを検証する計画です。',
		},
		focusNote: {
			en: 'Focus: moving from iMovie-based cuts toward structured editorial and finishing workflows',
			ja: '焦点：手作業のカット編集から体系的なポストプロダクション工程への移行検証',
		},
	},
	{
		id: 'game-animation-development',
		code: 'EXP-03',
		status: 'early-exploration',
		area: {
			en: 'Animation & Interactive Growth',
			ja: 'アニメーション・ゲーム表現の探究',
		},
		title: {
			en: 'Game Animation & Development',
			ja: 'ゲームアニメーション＆開発の探究',
		},
		summary: {
			en: 'Exploring how Blender animation, real-time environments, interactive storytelling, and game-production workflows could extend my creative practice.',
			ja: 'Blender によるアニメーション、リアルタイム空間、インタラクティブな物語表現、ゲーム制作ワークフローを、今後の創作活動にどう広げられるかを探究しています。',
		},
		focusNote: {
			en: 'Research direction only · No current game project presented',
			ja: '研究テーマのみ · 現在公開・進行中のゲーム制作はありません',
		},
	},
	{
		id: 'generative-media-pipelines',
		code: 'EXP-04',
		status: 'ongoing-research',
		area: {
			en: 'Workflow Architecture',
			ja: '制作パイプライン設計',
		},
		title: {
			en: 'Generative Media Pipelines',
			ja: 'ジェネレーティブ・メディア・パイプライン',
		},
		summary: {
			en: 'Ongoing inquiry into connecting image, video, audio, narrative scripting, code, and web delivery into repeatable, human-directed creative workflows—documenting what holds coherence across tools.',
			ja: '画像・映像・音声・物語・コード・Web配信を横断し、人間の判断を中心に据えた再現性のある制作フローをどう組み立てられるか、ツール間の検証を続けています。',
		},
		focusNote: {
			en: 'Focus: human-in-the-loop curation, continuity checks, and reproducible documentation',
			ja: '焦点：人間中心の選定・一貫性検証と再現可能な制作記録',
		},
	},
	{
		id: 'interactive-real-time-experiences',
		code: 'EXP-05',
		status: 'future-direction',
		area: {
			en: 'Longer-Term R&D',
			ja: '中長期の探究方向',
		},
		title: {
			en: 'Interactive and Real-Time Experiences',
			ja: 'インタラクティブ＆リアルタイム体験',
		},
		summary: {
			en: 'Longer-term research direction exploring interactive storytelling, real-time environments, procedural systems, and small browser or prototype studies as future learning paths.',
			ja: 'インタラクティブな物語表現、リアルタイム空間、プロシージャルな仕組み、小規模なプロトタイプ制作に向けた中長期的な探究方向です。',
		},
		focusNote: {
			en: 'Direction: evaluating interactive web graphics and real-time engines for future prototypes',
			ja: '方向性：将来の試作に向けたリアルタイム表現技術の評価（現時点では研究段階）',
		},
	},
];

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
}[] = [
	{
		number: '01',
		title: { en: 'Explore', ja: 'Explore · 探究' },
		jpSub: '探究',
		description: {
			en: 'Define the core story or technical question first—checking tone, narrative structure, and system feasibility before reaching for tools.',
			ja: 'ツールに触れる前に、物語の問いや技術的課題を定義し、トーン・構造・実現可能性を見極めます。',
		},
		focus: {
			en: 'Concept · Scoping · Systems Framing',
			ja: '構想 · 要件整理 · 全体設計',
		},
	},
	{
		number: '02',
		title: { en: 'Experiment', ja: 'Experiment · 実験' },
		jpSub: '実験',
		description: {
			en: 'Test generative tools, layouts, and interactive approaches iteratively—pruning unstable outputs and keeping only what serves the piece.',
			ja: '生成ツールやレイアウト、インタラクションを反復検証し、作品に合わない出力は却下して方向性を絞ります。',
		},
		focus: {
			en: 'Prototyping · Curation · Constraint Testing',
			ja: '試作 · 選定 · 制約の検証',
		},
	},
	{
		number: '03',
		title: { en: 'Develop', ja: 'Develop · 実装' },
		jpSub: '実装',
		description: {
			en: 'Turn selected material into working form through AI-assisted Astro, TypeScript, and CSS development, manual timeline editing, testing, and structured revision.',
			ja: '選定した素材を、AI支援による Astro・TypeScript・CSS の開発実装や手作業のタイムライン編集、検証・修正によって機能する形へ仕上げます。',
		},
		focus: {
			en: 'Directed Implementation · Editorial Assembly · QA',
			ja: '実装ディレクション · 編集構成 · 品質検証',
		},
	},
	{
		number: '04',
		title: { en: 'Present', ja: 'Present · 公開と記録' },
		jpSub: '公開と記録',
		description: {
			en: 'Deploy accessible, bilingual work to production with clear documentation separating my direction and review from AI-assisted elements.',
			ja: 'アクセシブルな日英体験として本番公開し、自身の設計・レビュー・運用判断とAI支援要素を切り分けた制作記録を残します。',
		},
		focus: {
			en: 'Deployment · Attribution · Documentation',
			ja: '公開 · 役割明記 · 技術記録',
		},
	},
];
