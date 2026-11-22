import type { Locale } from '../i18n/routing.ts';

export type DisclosureLabel =
	| 'human-authored'
	| 'ai-assisted'
	| 'ai-generated'
	| 'human-directed-ai-produced'
	| 'personal-testimony';

export const DISCLOSURE_LABEL_TEXT: Record<DisclosureLabel, { en: string; ja: string }> = {
	'human-authored': {
		en: 'Human-authored',
		ja: '人間による創作',
	},
	'ai-assisted': {
		en: 'AI-assisted',
		ja: 'AI支援による制作',
	},
	'ai-generated': {
		en: 'AI-generated',
		ja: 'AI生成',
	},
	'human-directed-ai-produced': {
		en: 'Human-directed, AI-produced',
		ja: '人間の企画・演出によるAI制作',
	},
	'personal-testimony': {
		en: 'Personal testimony',
		ja: '個人の信仰の証し',
	},
};

export interface WorkDisclosure {
	id: string;
	title: { en: string; ja: string };
	contentType: {
		en: string;
		ja: string;
	};
	labels: DisclosureLabel[];
	scope?: 'full-work' | 'artwork-only';
	summary: {
		en: string;
		ja: string;
	};
	expandedDescription?: {
		en: string;
		ja: string;
	};
	creativeOrigin?: {
		en: string;
		ja: string;
	};
	humanAuthorshipAndDirection?: {
		en: string;
		ja: string;
	};
	writingScriptProcess?: {
		en: string;
		ja: string;
	};
	visualProduction?: {
		en: string;
		ja: string;
	};
	musicAudioProduction?: {
		en: string;
		ja: string;
	};
	translationProcess?: {
		en: string;
		ja: string;
	};
	editingAndCuration?: {
		en: string;
		ja: string;
	};
	humanContributions?: {
		en: readonly string[];
		ja: readonly string[];
	};
	assistedAreas?: {
		en: readonly string[];
		ja: readonly string[];
	};
	creativeProcessHref?: {
		en?: string;
		ja?: string;
	};
}

export const WORK_DISCLOSURES: Record<string, WorkDisclosure> = {
	'the-last-winter': {
		id: 'the-last-winter',
		title: {
			en: 'The Last Winter',
			ja: 'The Last Winter',
		},
		contentType: {
			en: 'Animated Short Film',
			ja: '短編映画',
		},
		labels: ['human-directed-ai-produced', 'ai-generated'],
		summary: {
			en: 'An original human-conceived film produced through AI-generated visuals and music, with final sequencing and editing performed by the creator.',
			ja: '人間が考案した物語に基づき、AI生成による映像と音楽を用いて制作され、制作者自身が最終的な構成と編集を手がけたオリジナル映画作品。',
		},
		expandedDescription: {
			en: 'The Last Winter was developed under human creative direction by Petalwake Studios. Petalwake directed the narrative concept, emotional pacing, selection, revision, and final presentation, while generative AI tools assisted with visual and musical score elements.',
			ja: '『The Last Winter』は、Petalwake Studiosによるクリエイティブディレクションのもとで制作されました。物語のコンセプト、感情の歩み、場面の選定と修正、そして最終的な仕上げはPetalwakeが担い、ビジュアルや音楽などの制作工程に生成AIツールを使用しています。',
		},
		creativeOrigin: {
			en: 'Human-originated: The general story and visual concepts originated with the human creator.',
			ja: '人間による発案：物語の全体構想、映像コンセプト、感情の歩みは人間の制作者が生み出しました。',
		},
		humanAuthorshipAndDirection: {
			en: 'The creator imagined the shots and their composition before production.',
			ja: '制作者があらかじめ各ショットの構成や構図を構想しました。',
		},
		visualProduction: {
			en: 'AI-generated visual scenes (Google Flow) under human creative direction.',
			ja: '人間のクリエイティブディレクションのもと、Google Flowを用いてAI生成された映像シーン。',
		},
		musicAudioProduction: {
			en: 'AI-generated musical score (Suno).',
			ja: 'Sunoを用いてAI生成された音楽スコア。',
		},
		editingAndCuration: {
			en: 'Human-performed: The creator manually edited and assembled the shots together with the music in iMovie. No voice or dialogue was used.',
			ja: '人間による編集：制作者がiMovieを用いて手作業で各シーンと音楽を編集・構成。声やセリフは使用されていません。',
		},
		humanContributions: {
			en: [
				'Human-created narrative concept and story sequence (Petalwake Studios)',
				'Human creative direction and emotional pacing',
				'Human selection, arrangement, and editing in iMovie',
				'Final mastering and presentation decisions made by Petalwake',
			],
			ja: [
				'人が生み出した原案・物語のコンセプトと構成（Petalwake Studios）',
				'人によるクリエイティブディレクションと感情の歩みの設計',
				'人による選定・修正およびiMovieでの映像・音響編集',
				'Petalwakeによる最終マスタリングと最終判断',
			],
		},
		assistedAreas: {
			en: [
				'Visual scene generation (Google Flow)',
				'Musical score generation (Suno)',
			],
			ja: [
				'映像シーンの生成（Google Flow）',
				'音楽スコアの生成（Suno）',
			],
		},
	},

	ishi: {
		id: 'ishi',
		title: {
			en: 'ISHI',
			ja: 'ISHI 石',
		},
		contentType: {
			en: 'Original Manga (In Development)',
			ja: 'オリジナル漫画（開発中）',
		},
		labels: ['human-directed-ai-produced', 'ai-assisted'],
		summary: {
			en: 'An original biblical science-fiction work in development. Prologue 01 is an AI-assisted concept presentation sharing the story and visual direction, while future manga production aims to grow through collaboration with independent artists and creators.',
			ja: '聖書のモチーフとSFの世界観をもとに開発中のオリジナル作品。現在公開中のプロローグ01は、物語とビジュアルの方向性を共有するためのAI支援によるコンセプト版であり、今後の本制作では独立系のアーティストやクリエイターとの協働を目指しています。',
		},
		expandedDescription: {
			en: 'ISHI began with an original allegorical concept created by Petalwake Studios. The currently published Prologue 01 is an AI-assisted concept presentation—sharing the story, atmosphere, and visual direction—while we seek to grow future manga production in collaboration with independent artists and creators. During early development, generative AI tools were used to help explore dialogue, develop the concept into its science-fiction setting, and generate development artwork. The process was iterative rather than autonomous: Petalwake repeatedly directed the story, themes, characters, tone, continuity, and visual development through feedback, selection, rejection, and revision. AI contributed substantially to dialogue development and generated the current development artwork, while Petalwake maintained creative direction and made the final decisions about the story and its presentation.',
			ja: 'ISHIは、Petalwake Studiosが生み出したオリジナルの寓話的なコンセプトから始まりました。現在公開中のプロローグ01は、今後の本制作において独立系のアーティストやクリエイターとの協働を目指しながら、物語や空気感、ビジュアルの方向性を伝えるためのAI支援コンセプト版です。初期開発の過程では、対話表現の検討、物語をSFの世界観へ発展させる過程、そして開発ビジュアルの制作に生成AIツールを使用しています。制作はAIに任せた自動的なものではなく、物語、テーマ、登場人物、トーン、世界観の整合性、ビジュアル表現について、Petalwakeが繰り返し方向性を示し、生成された内容を選び、却下し、修正しながら進めています。AIは対話表現の発展に大きく関わり、現在の開発ビジュアルはAIによって生成されていますが、作品全体のクリエイティブディレクションと最終的な判断はPetalwakeが行っています。',
		},
		creativeOrigin: {
			en: 'Human-originated: The biblical motif (David and Goliath) and science-fiction concept originated with the human creator.',
			ja: '人間による発案：聖書のモチーフ（ダビデとゴリアテ）とSFコンセプトは人間の制作者が生み出しました。',
		},
		writingScriptProcess: {
			en: 'Substantially AI-assisted script creation during early development, subsequently modified by the creator.',
			ja: '初期開発において実質的なAI支援により脚本を作成し、その後に制作者による修正を実施。',
		},
		visualProduction: {
			en: 'Development artwork and lettering created using PowerPoint and Copilot with human creative direction, representing the project’s developing visual direction rather than final production artwork.',
			ja: 'PowerPointおよびCopilotを使用し、人間のクリエイティブディレクションのもとで制作された開発段階のコンセプト作画・レタリング（最終的な本制作作画ではなく、開発中のビジュアル方向性を示すものです）。',
		},
		translationProcess: {
			en: 'The Japanese edition was prepared with AI-assisted translation under human direction and has not yet undergone independent native Japanese editing.',
			ja: '日本語版のセリフ翻訳にはAI支援を用いており、日本語話者による独立した編集・校正はまだ経ていません。',
		},
		editingAndCuration: {
			en: 'Final decisions made by Petalwake on story, continuity, chapter direction, and presentation.',
			ja: '物語、世界観の整合性、章構成、最終的な見せ方に関するPetalwakeによる最終判断。',
		},
		humanContributions: {
			en: [
				'Human-created original allegorical concept and core themes',
				'Iterative human creative direction across story, characters, tone, and continuity',
				'Human selection, rejection, and revision throughout development',
				'Final decisions made by Petalwake on story, chapter direction, and presentation',
			],
			ja: [
				'人が生み出したオリジナルの寓話的コンセプトと中心テーマ',
				'物語・登場人物・トーン・世界観の整合性に対する反復的な人によるクリエイティブディレクション',
				'制作過程における人による選定・却下・修正',
				'物語・章構成・最終的な見せ方に関するPetalwakeによる最終判断',
			],
		},
		assistedAreas: {
			en: [
				'AI-assisted story and science-fiction setting development',
				'Substantial AI contribution to dialogue exploration and development',
				'AI-generated development artwork and concept panel imagery',
				'AI-assisted Japanese translation (awaiting independent native review)',
			],
			ja: [
				'寓話的コンセプトをSFの世界観へ発展させる過程でのAI支援',
				'対話表現（セリフ）の検討・発展への大きなAIの関与',
				'AIによって生成された開発段階のビジュアルアート・コンセプト作画',
				'AI支援による日本語翻訳（日本語話者による独立した校閲前）',
			],
		},
	},

	'the-wonder-of-grace': {
		id: 'the-wonder-of-grace',
		title: {
			en: 'The Wonder of Grace',
			ja: '特集: 恵みの驚き',
		},
		contentType: {
			en: 'Literary Collection',
			ja: '文学作品集',
		},
		labels: ['ai-assisted'],
		summary: {
			en: "Based on original stories and concepts by the studio founder, substantially adapted with generative AI to fit the collection's narrative arc; cover art and Japanese editions are also AI-assisted.",
			ja: 'スタジオ創設者の原案をもとに生成AIを用いて作品集の構成に合わせて大幅に脚色・展開した作品です（表紙イラストおよび日本語版にもAI支援を使用・日本語は独立校閲前）。',
		},
		expandedDescription: {
			en: "These literary works originated from original stories and poems written by the studio founder. The founder provided AI with the source material and requested adaptations to develop their presentation and fit the collection's broader narrative. The adaptations were not extensively supervised or individually rewritten line-by-line by hand, and the Japanese editions were prepared with AI-assisted translation awaiting independent native review.",
			ja: 'これらの文学作品は、スタジオ創設者が書き留めたオリジナルの物語や詩から始まりました。創設者が原案をAIに提供し、作品集全体の文脈に合わせて表現を発展・調和させる脚色を依頼しています。細部の表現を一行ずつ手作業で書き直したものではなく、日本語版もAI翻訳支援を用いて作成されており、日本語話者による独立した校閲はまだ経ていません。',
		},
		creativeOrigin: {
			en: 'Human-originated: Original story concepts and source material written by the studio founder.',
			ja: '人間による発案：スタジオ創設者によるオリジナルの物語構想および着想原案。',
		},
		writingScriptProcess: {
			en: "AI-assisted literary adaptation to fit Petalwake's broader collection narrative.",
			ja: '作品集全体の文脈に合わせたAI支援による脚色と展開。',
		},
		visualProduction: {
			en: 'AI-generated cover illustrations under human creative direction.',
			ja: '人のディレクションのもとAIツールで生成された表紙イラスト。',
		},
		translationProcess: {
			en: 'Japanese editions were generated with AI-assisted translation and have not yet undergone independent native Japanese review.',
			ja: '日本語版はAI翻訳支援を用いて作成されており、日本語話者による独立した校閲はまだ行われていません。',
		},
		editingAndCuration: {
			en: 'Petalwake-directed: Editorial direction, collection selection, and final publication approval.',
			ja: 'Petalwakeによる方針決定：編集方針の提示、作品集への選定、最終的な公開判断。',
		},
	},

	'from-familiarity-to-grace': {
		id: 'from-familiarity-to-grace',
		title: {
			en: 'From Familiarity to Grace',
			ja: '知識から恵みへ',
		},
		contentType: {
			en: 'Personal Testimony',
			ja: '個人の信仰の証し',
		},
		labels: ['personal-testimony', 'ai-assisted'],
		summary: {
			en: 'Personal testimony of the studio founder, developed with AI-assisted editorial drafting and AI-assisted Japanese translation.',
			ja: 'スタジオ創設者の実際の信仰の歩みに基づく手記。AI支援による文章構成および日本語翻訳（独立校閲前）を経て公開しています。',
		},
		expandedDescription: {
			en: "Personal testimony of the studio founder. The founder is the source of the testimony and its underlying lived experiences. The published narrative was developed and arranged with AI-assisted editorial refinement under the founder's direction and approval, and the Japanese edition was prepared with AI-assisted translation awaiting independent native review. It is not presented as fiction or an institutional statement of faith.",
			ja: 'スタジオ創設者による個人の信仰の証しです。創設者本人の人生経験と信仰の歩みが手記の源泉であり、本人の確認と承認のもと、AIツールの支援を受けて文章の構成・推敲を行いました。日本語版はAI翻訳支援を用いて作成されており、日本語話者による独立した校閲はまだ経ていません。架空の物語や形式的な教義の声明ではありません。',
		},
		creativeOrigin: {
			en: 'Human-originated: Personal testimony, spiritual turning point, and lived experiences of the founder.',
			ja: '人間による発案：創設者本人の人生経験、信仰の転機、実際の歩み。',
		},
		writingScriptProcess: {
			en: "Original testimony developed with AI-assisted editorial refinement under the founder's direction.",
			ja: '創設者本人の手記をもとに、AI支援を活用して文章を構成・推敲。',
		},
		translationProcess: {
			en: 'Japanese edition prepared with AI-assisted translation, awaiting independent native Japanese review.',
			ja: '日本語版はAI翻訳支援を用いて作成されており、日本語話者による独立した校閲はまだ行われていません。',
		},
		editingAndCuration: {
			en: 'Human-directed: Directed, reviewed, and approved by the founder.',
			ja: '人間による監督：創設者本人が内容を確認し、公開を承認。',
		},
	},

	abyss: {
		id: 'abyss',
		title: {
			en: 'Abyss',
			ja: '深淵',
		},
		contentType: {
			en: 'Poetry',
			ja: '詩',
		},
		labels: ['human-authored', 'ai-assisted'],
		summary: {
			en: 'An original human-authored poem, developed through AI-assisted editorial refinement. The Japanese translation was generated with AI assistance and has not yet undergone independent review by a Japanese speaker.',
			ja: '人間が執筆したオリジナルの詩であり、AI支援による推敲を経て制作されました。日本語訳はAIを用いて作成されており、日本語話者による独立した校閲はまだ行われていません。',
		},
		expandedDescription: {
			en: 'Written in a moment of reflection amid the passing of someone dearly loved. The original English poem was composed by the human creator and refined through AI-assisted editorial refinement under the creator’s direction. The Japanese translation was generated with AI assistance and has not yet undergone independent review by a Japanese speaker.',
			ja: '愛する人との別れが近づくなか、ひとときの思索のうちに綴られた詩。英語の原詩は人間の制作者によって執筆され、AI支援による推敲を経て制作されました。日本語訳はAIを用いて作成されており、日本語話者による独立した校閲はまだ行われていません。',
		},
		creativeOrigin: {
			en: 'Human-authored: The original English poem was conceived and written by the human creator.',
			ja: '人間による創作：英語の原詩は、制作者自身が深い思索のうちに綴ったオリジナルの作品です。',
		},
		writingScriptProcess: {
			en: "Original poem written by human creator, developed through AI-assisted editorial refinement under the creator's direction.",
			ja: '人間の制作者による原作の執筆と、制作者の指示に基づくAI支援による推敲。',
		},
		translationProcess: {
			en: 'The Japanese translation was generated with AI assistance and has not yet undergone independent review by a Japanese speaker.',
			ja: '日本語訳はAIを用いて作成されており、日本語話者による独立した校閲はまだ行われていません。',
		},
		editingAndCuration: {
			en: 'Human creative direction and curation: Petalwake Studios.',
			ja: 'Petalwake Studiosによるクリエイティブディレクションおよび編集監修。',
		},
	},

	artwork: {
		id: 'artwork',
		title: {
			en: 'Featured Artwork Gallery',
			ja: 'アートワーク・ギャラリー',
		},
		contentType: {
			en: 'Visual Art Collection',
			ja: 'ビジュアルアート・ギャラリー',
		},
		labels: ['human-directed-ai-produced', 'ai-generated'],
		summary: {
			en: "The visual artwork in this gallery was generated using AI tools under Petalwake's creative direction.",
			ja: 'このギャラリーのビジュアルアートは、Petalwakeのクリエイティブディレクションのもと、AIツールを使用して生成されています。',
		},
		expandedDescription: {
			en: "The visual artwork in this gallery was generated using AI tools under Petalwake's creative direction. Petalwake develops or selects the concepts, directs the visual approach, iterates on generated results, selects and revises material, curates the collection, and makes the final presentation decisions.",
			ja: 'このギャラリーのビジュアルアートは、Petalwakeのクリエイティブディレクションのもと、AIツールを使用して生成されています。コンセプトの考案・選定、ビジュアルの方向性、生成結果の検討と修正、作品の選定、ギャラリーの構成、最終的な見せ方はPetalwakeが判断しています。',
		},
		creativeOrigin: {
			en: 'Human-directed: Human-created or selected concepts, themes, and Scripture pairings.',
			ja: '人間による企画：人が生み出した（または選定した）コンセプト、テーマ、聖書箇所の組み合わせ。',
		},
		visualProduction: {
			en: "AI-generated visual artwork through image generation under Petalwake's creative direction.",
			ja: 'Petalwakeのディレクションのもと、画像生成AIツールを用いて生成されたビジュアルアート。',
		},
		editingAndCuration: {
			en: 'Human selection, rejection, revision, gallery curation, and final presentation decisions made by Petalwake.',
			ja: '人による選定、却下、修正、ギャラリー構成、および最終判断。',
		},
		humanContributions: {
			en: [
				'Human-created or selected concepts, themes, and Scripture pairings',
				'Human creative direction and iterative guidance of generated results',
				'Human selection, rejection, revision, and gallery curation',
				'Final presentation decisions made by Petalwake',
			],
			ja: [
				'人が生み出した（または選定した）コンセプト・テーマ・聖書箇所の組み合わせ',
				'人によるクリエイティブディレクションと生成結果の反復的な検討',
				'人による選定・修正およびギャラリー全体のキュレーション',
				'Petalwakeによる最終判断とプレゼンテーション構成',
			],
		},
		assistedAreas: {
			en: ['AI-generated visual artwork (image generation)'],
			ja: ['AIツールによって生成されたビジュアルアート（画像生成）'],
		},
	},

	'for-tonight-artwork': {
		id: 'for-tonight-artwork',
		title: {
			en: 'For Tonight Page Artwork',
			ja: '「今夜のために」背景アート',
		},
		contentType: {
			en: 'Page Artwork',
			ja: '背景アート',
		},
		labels: ['human-directed-ai-produced', 'ai-generated'],
		scope: 'artwork-only',
		summary: {
			en: "Artwork disclosure: The visual illustration on this page was generated using AI tools under Petalwake's creative direction. The written reflections, scripture selections, and prayers are human-directed, with Japanese text prepared using AI-assisted translation.",
			ja: '挿絵について：このページの情景イラストは、PetalwakeのディレクションのもとAIツールで生成しています。文章・聖書箇所の選定・祈りの言葉は人間が方向づけ、日本語版の作成にはAI翻訳支援を用いています（日本語話者による独立校閲前）。',
		},
		expandedDescription: {
			en: "Artwork disclosure: The nighttime illustration on this page was generated using AI tools under Petalwake's creative direction. The written reflections, scripture pairings, and prayers are directed by Petalwake, while the Japanese edition was prepared with AI-assisted translation awaiting independent native Japanese review.",
			ja: '挿絵について：このページの夜更けの情景ビジュアルは、PetalwakeのディレクションのもとAIツールで生成しています。省察、聖書箇所、祈りの言葉はPetalwakeが方向づけており、日本語版はAI翻訳支援を用いて作成しています（日本語話者による独立した校閲前）。',
		},
		visualProduction: {
			en: "AI-generated atmospheric illustration under Petalwake's creative direction.",
			ja: 'Petalwakeのクリエイティブディレクションのもと、AIツールを用いて生成された情景イラスト。',
		},
		translationProcess: {
			en: 'Japanese text was prepared with AI-assisted translation and awaits independent native Japanese review.',
			ja: '日本語の文章はAI翻訳支援を用いて作成されており、日本語話者による独立した校閲前です。',
		},
		editingAndCuration: {
			en: 'Visual curation and page integration by Petalwake Studios.',
			ja: 'Petalwake Studiosによるビジュアル選定およびページ構成。',
		},
	},

	'discover-hope-artwork': {
		id: 'discover-hope-artwork',
		title: {
			en: 'Discover Hope Page Artwork',
			ja: '「希望を見つける」情景アート',
		},
		contentType: {
			en: 'Page Artwork',
			ja: '情景アート',
		},
		labels: ['human-directed-ai-produced', 'ai-generated'],
		scope: 'artwork-only',
		summary: {
			en: "Artwork disclosure: The atmospheric shoreline and evening imagery on this page were generated using AI tools under Petalwake's creative direction. The explanations of Christian faith are human-directed, with Japanese text prepared using AI-assisted translation.",
			ja: '挿絵について：このページの情景ビジュアルは、PetalwakeのディレクションのもとAIツールで生成しています。キリスト教の解説は人間が方向づけ、日本語版の作成にはAI翻訳支援を用いています（日本語話者による独立校閲前）。',
		},
		expandedDescription: {
			en: "Artwork disclosure: The atmospheric coastal shoreline and evening visuals on this page were generated using AI tools under Petalwake's creative direction. The biblical explanations and reflections on Christian faith are human-directed, while the Japanese edition was prepared with AI-assisted translation awaiting independent native Japanese review.",
			ja: '挿絵について：このページの海岸や夕暮れの情景ビジュアルは、PetalwakeのディレクションのもとAIツールで生成しています。聖書の解説やキリスト教の希望についての文章は人間が方向づけており、日本語版はAI翻訳支援を用いて作成しています（日本語話者による独立した校閲前）。',
		},
		visualProduction: {
			en: "AI-generated shoreline and night imagery under Petalwake's creative direction.",
			ja: 'Petalwakeのクリエイティブディレクションのもと、AIツールを用いて生成された情景ビジュアル。',
		},
		translationProcess: {
			en: 'Japanese text was prepared with AI-assisted translation and awaits independent native Japanese review.',
			ja: '日本語の文章はAI翻訳支援を用いて作成されており、日本語話者による独立した校閲前です。',
		},
		editingAndCuration: {
			en: 'Visual curation, sequencing, and theological alignment by Petalwake Studios.',
			ja: 'Petalwake Studiosによる画像選定、順序構成、および内容確認。',
		},
	},

	'letters-artwork': {
		id: 'letters-artwork',
		title: {
			en: 'Letters Room Hero Artwork',
			ja: '「手紙」テーマ別ヘッダーアート',
		},
		contentType: {
			en: 'Page Artwork',
			ja: 'ヘッダーアート',
		},
		labels: ['human-directed-ai-produced', 'ai-generated'],
		scope: 'artwork-only',
		summary: {
			en: "Artwork disclosure: The hero illustrations for the Letters topics were generated using AI tools under Petalwake's creative direction. Written reflections are human-directed (Japanese prepared with AI-assisted translation), and letters are read and answered by a person.",
			ja: '挿絵について：各手紙テーマのヘッダーイラストは、PetalwakeのディレクションのもとAIツールで生成しています。文章は人間が方向づけ（日本語はAI翻訳支援を使用）、個別のお返事は人が確認してお送りします。',
		},
		expandedDescription: {
			en: "Artwork disclosure: The hero illustrations for the Letters topics were generated using AI tools under Petalwake's creative direction. Topic reflections are human-directed (with Japanese versions prepared using AI-assisted translation awaiting independent native review), and all personal correspondence is read and reviewed by a person.",
			ja: '挿絵について：手紙の各テーマのヘッダーイラストは、PetalwakeのディレクションのもとAIツールで生成しています。各テーマの文章は人間が方向づけており（日本語版はAI翻訳支援を使用・独立校閲前）、お送りいただいたお手紙や個別のお返事は人が担当しています。',
		},
		visualProduction: {
			en: "AI-generated hero illustrations under Petalwake's creative direction.",
			ja: 'Petalwakeのクリエイティブディレクションのもと、AIツールを用いて生成されたヘッダーイラスト。',
		},
		translationProcess: {
			en: 'Japanese topic essays were prepared with AI-assisted translation and await independent native Japanese review.',
			ja: '各テーマの日本語エッセイはAI翻訳支援を用いて作成されており、日本語話者による独立した校閲前です。',
		},
		editingAndCuration: {
			en: 'Art curation, theme pairing, and responsive optimization by Petalwake Studios.',
			ja: 'Petalwake Studiosによるイラスト選定、テーマとの調和、およびレスポンシブ最適化。',
		},
	},
};

// Aliases for Wonder of Grace individual stories
const WONDER_OF_GRACE_SLUGS = [
	'the-pilgrim-of-the-eighth-station',
	'the-keeper-of-the-green-sprout',
	'the-constellation-of-empty-cups',
	'the-shoot-beneath-the-frost',
	'the-petal-and-the-current',
];

for (const slug of WONDER_OF_GRACE_SLUGS) {
	WORK_DISCLOSURES[slug] = {
		...WORK_DISCLOSURES['the-wonder-of-grace'],
		id: slug,
	};
}

export function getWorkDisclosure(id: string): WorkDisclosure | undefined {
	return WORK_DISCLOSURES[id];
}
