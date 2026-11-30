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
			en: 'I am beginning to learn Blender and test where AI can assist early 3D ideation, scene blocking, scripting, or asset exploration—building foundational familiarity rather than claiming completed 3D productions.',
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
			en: 'I am planning structured experiments on bringing AI-generated clips and audio into DaVinci Resolve for editorial pacing, color consistency, compositing, sound mixing, and delivery.',
			ja: 'AIで生成した映像や音響素材を、DaVinci Resolve を用いた編集・カラー・コンポジット・整音・書き出しのポストプロダクション工程へどう統合できるかを検証する計画です。',
		},
		focusNote: {
			en: 'Focus: moving from iMovie cuts toward structured editorial and finishing workflows',
			ja: '焦点：iMovieでのカット編集から体系的なポストプロダクション工程への移行検証',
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
			en: 'I am exploring how Blender animation, real-time environments, interactive storytelling, and game-production workflows could extend my creative practice.',
			ja: 'Blender によるアニメーション、リアルタイム空間、インタラクティブな物語表現、ゲーム制作ワークフローを、今後の私の創作活動にどう広げられるかを探究しています。',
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
			en: 'I am continuing to test how image, video, audio, narrative scripting, code, and web delivery can connect into repeatable, human-directed workflows while keeping tone and continuity intact.',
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
			en: 'A longer-term direction I am studying: interactive storytelling, real-time environments, procedural systems, and small browser prototypes as future learning paths.',
			ja: 'インタラクティブな物語表現、リアルタイム空間、プロシージャルな仕組み、小規模なブラウザ試作に向けた中長期的な学習・探究方向です。',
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
		title: { en: 'Frame & Scope', ja: '課題整理と設計' },
		jpSub: '課題整理',
		description: {
			en: 'I start with the problem or story before choosing tools—defining constraints, technical requirements, and what needs to hold together.',
			ja: 'ツールを選ぶ前に課題や物語の核を整理し、制約条件・技術要件・成立させるべき基準を明確にします。',
		},
		focus: {
			en: 'Problem Framing · Scoping · Constraints',
			ja: '課題設定 · 要件整理 · 制約定義',
		},
	},
	{
		number: '02',
		title: { en: 'Learn & Prototype', ja: '検証と試作' },
		jpSub: '検証と試作',
		description: {
			en: 'I test unfamiliar tools and layouts in small passes—auditioning outputs, pruning what feels noisy or off-tone, and keeping only what serves the goal.',
			ja: '新しいツールや構成を小さな単位で試し、目的に合わない出力や不安定な案を削ぎ落としながら方向性を絞ります。',
		},
		focus: {
			en: 'Tool Learning · Iteration · Curation',
			ja: 'ツール習得 · 反復検証 · 選定',
		},
	},
	{
		number: '03',
		title: { en: 'Direct & Assemble', ja: 'ディレクションと構築' },
		jpSub: '構築と編集',
		description: {
			en: 'I combine AI-assisted coding and media generation with hands-on editing, configuration, and troubleshooting—retaining ownership of structure and decisions.',
			ja: 'AI支援による実装や素材生成と、手作業の編集・環境設定・切り分けを組み合わせ、構造と品質判断に責任を持ちます。',
		},
		focus: {
			en: 'AI Direction · Troubleshooting · Editing',
			ja: 'AIディレクション · 切り分け · 編集構成',
		},
	},
	{
		number: '04',
		title: { en: 'Validate & Ship', ja: '検証と公開' },
		jpSub: '検証と公開',
		description: {
			en: 'I verify changes through build, SEO, accessibility, and responsive checks before deployment, then document my role separately from AI assistance.',
			ja: '公開前にビルド・SEO・アクセシビリティ・各画面幅での表示を検証し、自身の担当判断とAI支援の範囲を切り分けて記録します。',
		},
		focus: {
			en: 'QA Checks · Deployment · Documentation',
			ja: '動作検証 · 公開運用 · 技術記録',
		},
	},
];
