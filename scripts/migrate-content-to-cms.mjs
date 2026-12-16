#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function writeJsonIfMissing(relPath, data, { overwrite = false } = {}) {
	const fullPath = path.join(ROOT, relPath);
	fs.mkdirSync(path.dirname(fullPath), { recursive: true });
	if (!overwrite && fs.existsSync(fullPath)) {
		return false;
	}
	fs.writeFileSync(fullPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
	return true;
}

// 1. Artwork
const { ARTWORK } = await import('../src/data/artwork.ts');
let artworkCreated = 0;
for (const item of ARTWORK) {
	const record = {
		id: item.id,
		order: item.order,
		publicationStatus: 'published',
		publishedLanguages: ['en', 'ja'],
		translationStatus: 'up-to-date',
		featured: item.featured,
		collection: item.collection,
		collectionJa: item.collectionJa,
		title: item.title,
		titleJa: item.titleJa,
		image: item.image,
		imageWidth: item.imageWidth,
		imageHeight: item.imageHeight,
		alt: item.alt,
		altJa: item.altJa,
		scriptureReference: item.scriptureReference ?? '',
		scriptureReferenceJa: item.scriptureReferenceJa ?? '',
		reflection: item.reflection ?? '',
		reflectionJa: item.reflectionJa ?? '',
	};
	if (writeJsonIfMissing(`content/artwork/${item.id}.json`, record)) artworkCreated++;
}

// 2. Collections
const { EDITORIAL_COLLECTIONS } = await import('../src/data/collections.ts');
let collectionsCreated = 0;
for (let i = 0; i < EDITORIAL_COLLECTIONS.length; i++) {
	const col = EDITORIAL_COLLECTIONS[i];
	const record = {
		...col,
		order: i + 1,
		publicationStatus: 'published',
		publishedLanguages: ['en', 'ja'],
		translationStatus: 'up-to-date',
	};
	if (writeJsonIfMissing(`content/collections/${col.slug}.json`, record)) collectionsCreated++;
}

// 3. For Tonight
const { FOR_TONIGHT_ENTRIES } = await import('../src/data/for-tonight.ts');
let forTonightCreated = 0;
for (const entry of FOR_TONIGHT_ENTRIES) {
	const record = {
		...entry,
		publicationStatus: entry.published ? 'published' : 'draft',
		publishedLanguages: ['en', 'ja'],
		translationStatus: entry.content ? 'up-to-date' : 'draft',
	};
	if (writeJsonIfMissing(`content/for-tonight/${entry.slug}.json`, record)) forTonightCreated++;
}

// 4. Letters Topics
const { LETTERS_TOPIC_META, LETTERS_TOPIC_CONTENT } = await import('../src/data/letters-topics/index.ts');
let lettersCreated = 0;
for (let i = 0; i < LETTERS_TOPIC_META.length; i++) {
	const meta = LETTERS_TOPIC_META[i];
	const content = LETTERS_TOPIC_CONTENT[meta.slug];
	const record = {
		...meta,
		order: i + 1,
		publicationStatus: 'published',
		publishedLanguages: ['en', 'ja'],
		translationStatus: 'up-to-date',
		content,
	};
	if (writeJsonIfMissing(`content/letters-topics/${meta.slug}.json`, record)) lettersCreated++;
}

// 5. Manga + ISHI reader pages
const { MANGA_PROJECTS, PIXIV_PUBLICATIONS } = await import('../src/data/manga.ts');
const { ishiPages, ishiCopy } = await import('../src/data/ishi.ts');
let mangaCreated = 0;
for (let i = 0; i < MANGA_PROJECTS.length; i++) {
	const project = MANGA_PROJECTS[i];
	const isIshi = project.id === 'ishi';
	const chapters = isIshi
		? [
			{
				chapterNumber: 1,
				slug: 'prologue-01-silence',
				publicationStatus: 'published',
				title: {
					en: 'Prologue 01: Silence',
					ja: 'プロローグ01：静寂',
				},
				pages: ishiPages.en.map((enSrc, idx) => ({
					pageNumber: idx + 1,
					imageEn: enSrc,
					imageJa: ishiPages.ja[idx] ?? enSrc,
					altEn: `ISHI: Prologue 01, Silence, English manga page ${idx + 1}`,
					altJa: `『ISHI 石』プロローグ01「静寂」日本語版 ${idx + 1}ページ目`,
				})),
			},
		]
		: [];

	const record = {
		id: project.id,
		slug: project.id,
		number: project.number,
		order: i + 1,
		publicationStatus: 'published',
		publishedLanguages: ['en', 'ja'],
		translationStatus: 'up-to-date',
		title: project.title,
		titleJa: project.titleJa,
		subtitle: isIshi ? { en: ishiCopy.en.subtitle, ja: ishiCopy.ja.subtitle } : { en: '', ja: '' },
		category: project.category,
		status: project.status,
		coverStyle: project.coverStyle,
		readingDirection: 'ltr',
		coverImage: project.coverImage ?? '',
		coverWidth: project.coverWidth ?? 1254,
		coverHeight: project.coverHeight ?? 1254,
		coverAlt: project.coverAlt ?? { en: project.title, ja: project.titleJa },
		description: project.description ?? { en: '', ja: '' },
		href: project.href ?? '',
		pixivUrl: isIshi ? PIXIV_PUBLICATIONS.ishi.volume1Url : '',
		pixivUrlJa: isIshi ? PIXIV_PUBLICATIONS.ishi.volume1UrlJa : '',
		chapters,
	};
	if (writeJsonIfMissing(`content/manga/${project.id}.json`, record)) mangaCreated++;
}

// 6. Portfolio Profile & Resume singleton
const { PORTFOLIO_PROFILE, CURRENT_EXPLORATIONS, PROCESS_STAGES } = await import('../src/data/portfolio.ts');
const portfolioProfile = {
	name: PORTFOLIO_PROFILE.name,
	role: PORTFOLIO_PROFILE.role,
	location: PORTFOLIO_PROFILE.location,
	resumePath: PORTFOLIO_PROFILE.resumePath,
	linkedinUrl: PORTFOLIO_PROFILE.linkedinUrl,
	githubUrl: PORTFOLIO_PROFILE.githubUrl,
	translationStatus: 'up-to-date',
	summary: {
		en: 'My established work is in IT engineering, technical support, and project coordination; I am expanding into creative technology through independently directed projects in AI-assisted media, bilingual web publishing, and creative workflows.',
		ja: 'ITエンジニアリング・技術サポート・プロジェクト調整を本業の基盤としながら、AI支援映像制作、ジェネレーティブメディア、バイリンガルWeb実装などの自主制作を通じてクリエイティブ・テクノロジー領域へ活動の幅を広げています。',
	},
	biography: {
		en: 'My foundation is in MSP IT engineering, project coordination, and Apple technical support and Genius Bar operations. This portfolio documents a deliberate, hands-on transition from technical operations into creative technology—including work produced through Petalwake Studios, the independent studio I founded and direct.',
		ja: '私のキャリアの土台は、MSPでのITエンジニアリング・プロジェクト調整、そしてAppleでの技術サポート・Genius Bar 運営にあります。このポートフォリオは、私が創設しディレクションを担う独立系スタジオ「Petalwake Studios」での制作を含め、技術実務からクリエイティブ・テクノロジー領域へと意図的に活動を広げている取り組みの記録です。',
	},
	workExperience: [
		{
			id: 'msp-it-engineer',
			company: 'Managed Service Provider (MSP)',
			role: {
				en: 'IT Engineer & Project Coordinator',
				ja: 'ITエンジニア・プロジェクトコーディネーター',
			},
			dates: { en: 'Current', ja: '現在' },
			responsibilities: {
				en: [
					'Structured technical troubleshooting, environment provisioning, and systems documentation',
					'Workflow automation using Power Automate and Copilot',
					'Cross-team project coordination and incident resolution',
				],
				ja: [
					'課題の構造化、環境構築、原因の切り分け、技術ドキュメント整備',
					'Power Automate や Copilot を用いた業務自動化',
					'プロジェクト進行管理とチーム間調整',
				],
			},
			accomplishments: {
				en: [
					'Applied disciplined IT QA and reproducibility habits to creative web and media pipelines',
				],
				ja: [
					'IT実務で培った切り分け・検証習慣をWeb実装とクリエイティブ制作フローに応用',
				],
			},
		},
		{
			id: 'apple-lead-genius',
			company: 'Apple',
			role: {
				en: 'Lead Genius · Technical Support & Genius Bar Operations',
				ja: 'Apple Lead Genius · 技術サポート・Genius Bar 運営',
			},
			dates: { en: 'Prior', ja: '前職' },
			responsibilities: {
				en: [
					'Hardware and software diagnostics under live customer-facing SLAs',
					'Mentoring technicians and maintaining standard operating procedures (SOPs)',
				],
				ja: [
					'対面サポート環境でのハードウェア・ソフトウェア診断と切り分け',
					'技術スタッフの育成と標準作業手順（SOP）の整備',
				],
			},
			accomplishments: {
				en: [
					'Built clear technical communication habits across non-technical and engineering audiences',
				],
				ja: [
					'非技術者からエンジニアまで相手に応じた明確な技術コミュニケーションを確立',
				],
			},
		},
	],
	education: [
		{
			institution: { en: 'Continuing Technical & Creative Study', ja: '継続的な技術・創作研究' },
			credential: {
				en: 'Bilingual Web Engineering, Generative Media Direction & 3D Pre-Visualization',
				ja: 'バイリンガルWeb実装・ジェネレーティブメディア演出・3Dプリビズ基礎',
			},
			dates: { en: 'Ongoing', ja: '継続中' },
		},
	],
	skills: [
		{
			category: { en: 'Creative Technology & Media', ja: 'クリエイティブ・テクノロジー' },
			items: {
				en: ['AI-Assisted Filmmaking (Google Flow, Suno)', 'Editorial Pacing & Mastering (iMovie, DaVinci Resolve)', 'Bilingual Manga Production (ISHI)', 'Blender (Foundational Learning)'],
				ja: ['AI支援映像制作（Google Flow, Suno）', '編集・仕上げ（iMovie, DaVinci Resolve）', 'バイリンガル漫画制作（ISHI）', 'Blender（基礎習得中）'],
			},
		},
		{
			category: { en: 'Web & Systems Engineering', ja: 'Web・システム開発' },
			items: {
				en: ['Astro, TypeScript, HTML/CSS', 'Cloudflare Workers & D1', 'Git / GitHub & Pages CMS', 'Power Automate & Copilot Automation'],
				ja: ['Astro, TypeScript, HTML/CSS', 'Cloudflare Workers & D1', 'Git / GitHub & Pages CMS', 'Power Automate・Copilot 業務自動化'],
			},
		},
	],
	certifications: [
		{
			name: { en: 'Apple Certified Technical Operations (Genius Bar)', ja: 'Apple 認定技術サポート資格（Genius Bar）' },
			issuer: 'Apple',
			year: 'Prior',
		},
	],
	currentExplorations: CURRENT_EXPLORATIONS,
	processStages: PROCESS_STAGES,
};
writeJsonIfMissing('src/data/portfolio-profile.json', portfolioProfile);

// 7. Site Chrome & Social Links singleton
const { SOCIAL_LINKS, FEATURED_INSTAGRAM_POSTS } = await import('../src/data/socialLinks.ts');
const { SITE_TITLE, SITE_DESCRIPTION, YOUTUBE_CHANNEL, LINE_URL, LINE_QR_PATH } = await import('../src/consts.ts');
const siteChrome = {
	siteTitle: SITE_TITLE,
	siteDescription: {
		en: SITE_DESCRIPTION,
		ja: 'Petalwake Studiosは、英語と日本語でオリジナル漫画・短編映画・物語・アートを制作する独立系・キリスト教基盤のクリエイティブスタジオです。',
	},
	tagline: {
		en: 'Stories That Awaken Wonder.',
		ja: '心に残る物語を、ひとつずつ。',
	},
	wordmarkSub: {
		en: 'Independent Creative Studio',
		ja: '独立系クリエイティブスタジオ',
	},
	footerClosingNote: {
		en: 'Independent works. Honest questions. Christian hope.',
		ja: '独立した創作。誠実な対話。キリストにある希望。',
	},
	footerStudioIdentityNote: {
		en: 'English & Japanese editions',
		ja: '日本語版・英語版',
	},
	contact: {
		youtubeChannel: YOUTUBE_CHANNEL,
		lineUrl: LINE_URL,
		lineQrPath: LINE_QR_PATH,
	},
	socialLinks: SOCIAL_LINKS,
	featuredInstagramPosts: FEATURED_INSTAGRAM_POSTS,
	translationStatus: 'up-to-date',
};
writeJsonIfMissing('src/data/cms/site-chrome.json', siteChrome);

// 8. Homepage singleton
const homeCms = {
	translationStatus: 'up-to-date',
	seo: {
		en: {
			title: 'Petalwake Studios | Story, Film, Animation, Manga & Art',
			description: SITE_DESCRIPTION,
			image: '/images/releases/ishi/ishi-bilingual-release.png',
			imageAlt: 'Bilingual ISHI: Prologue 01, Silence release artwork, showing a city at night and the stone at the heart of the story.',
		},
		ja: {
			title: 'Petalwake Studios | 物語・映画・アニメーション・漫画・アート',
			description: 'Petalwake Studiosは、英語と日本語でオリジナル漫画・短編映画・物語・アートを制作する独立系・キリスト教基盤のクリエイティブスタジオです。',
			image: '/images/releases/ishi/ishi-bilingual-release.png',
			imageAlt: '『ISHI 石』プロローグ01「静寂」英日版リリースアートワーク。',
		},
	},
	hero: {
		image: '/images/petalwake-hero-1536.webp',
		imageAlt: {
			en: 'A mountain lake at sunset, framed by flowering branches and drifting petals.',
			ja: '花咲く枝と舞う花びらに縁取られた夕暮れの山あいの湖。',
		},
		eyebrow: {
			en: 'STORIES · FILM · MANGA · ART',
			ja: '物語 · 映像 · 漫画 · アート',
		},
		title: {
			en: 'Stories That Awaken Wonder.',
			ja: '心に残る物語を、ひとつずつ。',
		},
		lead: {
			en: 'An independent, Christian-founded creative studio making original short films, bilingual manga, stories, and visual art.',
			ja: '短編映画、英日バイリンガル漫画、小説、ビジュアルアートを制作する独立系・キリスト教基盤のクリエイティブスタジオ。',
		},
		primaryCtaLabel: {
			en: 'Explore the exhibition',
			ja: '作品展示を見る',
		},
		forTonightLabel: {
			en: 'For Tonight · 深夜の灯り',
			ja: 'For Tonight · 今夜のために',
		},
		forTonightText: {
			en: 'If tonight feels heavy or sleepless, pause here—short readings, Scripture, and a place to rest.',
			ja: '今夜、心が重いときや眠れないときに。短いことばと聖書、静かに休める場所を。',
		},
		forTonightCta: {
			en: 'Enter For Tonight',
			ja: '今夜のためにを開く',
		},
	},
	manifesto: {
		eyebrow: {
			en: 'The Studio',
			ja: 'スタジオについて',
		},
		title: {
			en: 'Made slowly, for honest questions.',
			ja: '誠実な問いに向き合うために、丁寧に創る。',
		},
		body: {
			en: 'Petalwake Studios exists to craft quiet, emotionally honest stories across film, manga, prose, and visual art—grounded in Christian hope and open to readers in both English and Japanese.',
			ja: 'Petalwake Studiosは、映像・漫画・物語・アートを通して、人生の問いや痛みに静かに寄り添う作品を届けるスタジオです。キリストにある希望を土台に、日本語と英語の両方で作品を紡いでいます。',
		},
	},
};
writeJsonIfMissing('src/data/cms/home.json', homeCms);

// 9. Studio Pages singleton (About, Creative Process, Collaborate, Discover Hope, Letters, Privacy, Search)
const studioPages = {
	translationStatus: 'up-to-date',
	about: {
		eyebrow: { en: 'About Petalwake', ja: 'Petalwake について' },
		headline: { en: 'Stories matter because people do.', ja: '物語が大切なのは、人が大切だから。' },
		lead: {
			en: 'Petalwake Studios is an independent, Christian-founded creative studio creating original stories across film, animation, manga, prose, and art for Japanese and international audiences.',
			ja: 'Petalwake Studiosは、日本と世界の読者・視聴者に向けて、映画・アニメーション・漫画・小説・アートを通じたオリジナル作品を制作する独立系・キリスト教基盤のスタジオです。',
		},
	},
	creativeProcess: {
		eyebrow: { en: 'How We Create', ja: '制作プロセス' },
		headline: { en: 'Honest tools, human direction.', ja: '誠実な道具と、人の手による導き。' },
		lead: {
			en: 'How Petalwake Studios makes its work—using modern creative tools, including AI, while growing toward collaboration with independent artists.',
			ja: 'AIを含む現代のクリエイティブツールを活用しながら、独立系アーティストとの協働を目指して作品を生み出すプロセスをご紹介します。',
		},
	},
	collaborate: {
		eyebrow: { en: 'Create With Us', ja: '創作での協働' },
		headline: { en: 'Collaborate with Petalwake Studios.', ja: 'Petalwake Studios との協働について。' },
		lead: {
			en: 'Share your art, manga, Japanese–English localization, writing, film, or audio for voluntary creative collaboration.',
			ja: 'イラスト、漫画、日英ローカライズ、執筆、映像、音楽などの分野での自主的なクリエイティブ協働を受け付けています。',
		},
	},
	discoverHope: {
		eyebrow: { en: 'Christian Faith & Q&A', ja: 'キリスト教と希望 Q&A' },
		headline: { en: 'Discover the hope behind our stories.', ja: '物語の根底にある希望を知る。' },
		lead: {
			en: 'Why your life has value, and how Jesus Christ offers forgiveness, renewal, and peace with God.',
			ja: 'なぜあなたの命に価値があるのか、そしてイエス・キリストがどのように赦しと回復、神との平安をもたらすのか。',
		},
	},
	lettersHub: {
		eyebrow: { en: 'A Place for Words', ja: 'ことばの場所' },
		headline: { en: 'Letters & Quiet Conversations', ja: '手紙と静かな対話' },
		lead: {
			en: 'Write a private letter to Petalwake Studios or message us on LINE about our stories, life, faith, prayer, or creative inquiries.',
			ja: '作品への感想、人生や信仰についての問い、祈りのリクエスト、制作のご相談などを、匿名の手紙やLINEでお送りいただけます。',
		},
	},
	privacy: {
		eyebrow: { en: 'Privacy & Trust', ja: 'プライバシーポリシー' },
		headline: { en: 'Privacy Policy', ja: 'プライバシーポリシー' },
		lead: {
			en: 'How Petalwake Studios handles private letters, collaboration inquiries, analytics, and third-party embeds.',
			ja: '匿名の手紙、協働のお問い合わせ、アクセス解析、外部埋め込みに関するPetalwake Studiosの取り扱い方針です。',
		},
	},
};
writeJsonIfMissing('src/data/cms/studio-pages.json', studioPages);

// 10. Enrich existing film record with Japanese fields (preserving all English fields)
const filmPath = path.join(ROOT, 'content/films/the-last-winter.json');
if (fs.existsSync(filmPath)) {
	const film = JSON.parse(fs.readFileSync(filmPath, 'utf8'));
	if (!film.ja) {
		film.publishedLanguages = ['en', 'ja'];
		film.translationStatus = 'up-to-date';
		film.ja = {
			title: 'The Last Winter（最後の冬）',
			type: '短編アニメーション映画',
			logline: '雪の降る日本の田舎の夕暮れ。老いた女性が、何十年も離れて暮らしてきた元夫のもとを訪れる。戦時中の徴兵、裏切り、そして二人の暮らしを終わらせた対峙の記憶が蘇る。死を目前にした今、取り消すことのできない過去に向き合い、和解と赦し、そして平安を見出していく。',
			shortDescription: '何十年もの別離を経て、老いた女性が死期を迎えた元夫を訪ねる。取り消せない過去に向き合い、和解と赦し、平安を見出す静かな短編アニメーション。',
			synopsis: '日本の田舎を冬が覆っている。老いた女性が雪道を越え、何十年も離れて暮らしてきた元夫のもとを訪ねる。\n\n共に座るうち、かつて分かち合った暮らしの記憶が蘇る。結婚、戦争へと呼び出した召集令状、その後の長い別離、そして彼が帰還して不実を告白した日。痛みを伴う対峙の末に、二人の結婚は終わった。\n\n半世紀以上の時が流れ、人生の終わりが近づくなか、女性は最後に一度だけ彼に会いに来る。壊れたものは元に戻らず、失われた歳月を取り戻すこともできない。それでも離れていた幾十年もの間、彼は結婚指輪を手放さず、いつか和解できる日が来るかもしれないという静かな望みを抱き続けていた。\n\n死の前に、二人は和解する。赦しは結婚を元に戻すものでも、裏切りがなかったことにするものでもない。けれどそれは、女性が長い間抱えてきた重荷を下ろし、平安を見出すことを可能にする。\n\n彼が世を去ったあと、墓の根元の土から小さなクロッカスが芽吹く。その花は過ぎ去った冬を消し去りはしないが、過去を越えた先を指し示し、最後の問いを残す——死そのものが、すべての終わりでなければならないのだろうか。',
			aboutStory: '『The Last Winter』は、過去を修復できないときに「赦し」が何を意味しうるのかを問いかけます。和解を単なる「元通りに戻ること」として描くのではなく、取り戻せない何十年もの重みに静かに向き合います。\n\n男性の戦争体験はその歴史の一部であり、彼が持ち帰った恐れや傷を理解する手がかりにはなります。しかし、傷の原因を理解したからといって、彼が与えた痛みが消えるわけでも、責任が免除されるわけでもありません。\n\n別離の年月を通して彼が持ち続けた結婚指輪は、悔恨と記憶、そして「いつか平和が訪れるかもしれない」という静かな願いの象徴です。赦しは過去を書き換えはしません。ただ、これから先へ何を携えて歩むかを変えるのです。',
			reflectionQuestion: 'あなた自身の物語のなかで、「取り消すことができない部分」をどのように抱えていますか？',
			heroImageAlt: '『The Last Winter』の冬の光に照らされた室内の一場面。',
			thumbnailAlt: '冬の光が差し込む部屋で向かい合う二人を描いた『The Last Winter』の一場面。',
			visualLanguage: '『The Last Winter』は、絵画的な背景と自然な人物造形による、アニメ調の静謐な映像表現を用いています。抑えた表情や動きが「間」を生み、余白そのものが物語を語ります。冷たい青灰色の冬のトーンと、室内の控えめな琥珀色の光が対比され、やがて早春の色へと移ろいます。手、雪、窓、戸口、残された結婚指輪、そして墓元のクロッカスが静かなモチーフとして反復されます。',
			themes: [
				{
					title: '理解と責任',
					description: '戦争体験やトラウマは元夫の過去を理解する助けにはなりますが、傷の背景を理解することが裏切りを正当化したり責任を取り除いたりすることはありません。',
				},
				{
					title: '指輪と隔てられた歳月',
					description: '何十年もの別離のあいだ持ち続けられた結婚指輪は、たとえ結婚生活そのものをやり直せなくても、記憶と悔恨、そして和解への望みを宿しています。',
				},
				{
					title: '墓元のクロッカス',
					description: '墓の根元から咲くクロッカスは、冬や悲しみを消し去りはしません。死の場所に芽吹くことで、死そのものが最後の言葉なのかと静かに問いかけます。',
				},
			],
			credits: [
				{ role: '制作', name: 'Petalwake Studios' },
			],
			productionSteps: [
				{ title: '物語と構成', description: '制作者が物語の原案とシーン構成を執筆・設計しました。' },
				{ title: '映像シーン', description: 'Google Flow を用いて映像シーンを生成し、制作者が選定・配列を行いました。' },
				{ title: '音楽', description: 'Suno を用いて劇伴音楽を生成しました。' },
				{ title: '編集・マスタリング', description: '制作者が iMovie で最終編集と仕上げを行いました。' },
			],
		};
		fs.writeFileSync(filmPath, `${JSON.stringify(film, null, 2)}\n`, 'utf8');
	}
}

console.log(JSON.stringify({
	artworkCreated,
	collectionsCreated,
	forTonightCreated,
	lettersCreated,
	mangaCreated,
}, null, 2));
