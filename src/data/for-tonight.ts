import type { Locale } from '../i18n/routing.ts';
import type { LetterTopic } from '../lib/contact-contract.ts';
import { ENGLISH_SCRIPTURE } from './scripture.ts';

export interface ForTonightArticleContent {
	title: string;
	subtitle: string;
	metaTitle: string;
	metaDescription: string;
	empatheticOpening: string[];
	reflectionHeading: string;
	reflection: string[];
	scriptureHeading: string;
	scriptureQuote: string;
	scriptureReference: string;
	scriptureNote: string;
	prayerHeading: string;
	prayerIntro: string;
	prayer: string;
}

export interface ForTonightEntry {
	slug:
		| 'when-you-cannot-sleep'
		| 'when-anxiety-feels-overwhelming'
		| 'when-you-feel-alone'
		| 'when-you-feel-like-you-failed'
		| 'when-expectations-feel-heavy'
		| 'when-you-feel-worthless';
	order: number;
	published: boolean;
	letterTopic: LetterTopic;
	titles: Record<Locale, string>;
	summaries: Record<Locale, string>;
	content?: Record<Locale, ForTonightArticleContent>;
}

export const FOR_TONIGHT_ENTRIES: ForTonightEntry[] = [
	{
		slug: 'when-you-feel-alone',
		order: 1,
		published: true,
		letterTopic: 'anxiety_loneliness',
		titles: {
			ja: '一人だと感じるとき',
			en: 'When You Feel Alone',
		},
		summaries: {
			ja: '周りに人がいても消えない孤独や、誰にも本音を言えない夜のための静かな言葉と聖書の箇所。',
			en: 'A quiet reflection, Scripture, and prayer for nights when loneliness lingers—even after a day surrounded by people.',
		},
		content: {
			ja: {
				title: '一人だと感じるとき',
				subtitle: '誰にも重荷をかけたくなくて、言葉を飲み込んだ夜に。',
				metaTitle: '一人だと感じるとき · 今夜のために | Petalwake Studios',
				metaDescription:
					'一人で夜を過ごしているとき、あるいは人の輪のなかで孤独を感じているときのための、静かな省察と聖書のことば、そして短い祈り。',
				empatheticOpening: [
					'部屋が静まり返った夜、あるいは一日中誰かと顔を合わせていた帰り道に、ふと「自分のことを本当に知っている人は誰もいないのではないか」と感じることがあります。',
					'誰かに連絡しようか迷って、結局画面を閉じてしまう夜。「こんなことを話したら相手を困らせてしまう」「弱いところを見せたら距離を置かれるかもしれない」——そうやって自分の心をしまい込んできたのなら、今夜ここまで歩いてきただけでも、あなたはたくさんの重さを抱えてきました。',
					'ここでは、元気に振る舞う必要も、強い自分でいる必要もありません。ただそのままで、少し息をついてください。',
				],
				reflectionHeading: '見えない場所で、あなたを見つめている方',
				reflection: [
					'孤独がもっとも深く感じられるのは、単に一人でいるときよりも、「本当の自分を見せないまま、大丈夫なふりをしているとき」かもしれません。期待に応え、役割を果たし、波風を立てないように微笑むほど、心の奥にある本当の痛みは誰の目にも触れなくなっていきます。',
					'けれど、聖書が語る創造主なる神は、あなたが人前で整えた姿だけを見ておられるのではありません。言葉にならないため息も、誰にも言えずに飲み込んだ涙も、神の前では隠されていません。',
					'神の御子イエス・キリストご自身もまた、この地上を歩まれたとき、最も親しい友人たちから理解されず、見捨てられ、深い孤独のなかを通られました。だからこそ、イエスはあなたの孤独を外側から眺めるのではなく、その痛みのただなかに寄り添うことができます。あなたの存在は、忘れられていません。',
				],
				scriptureHeading: '今夜のための聖書のことば',
				scriptureQuote:
					'「主は打ち砕かれた心の近くにおられ、たましいの砕かれた者を救われる。」',
				scriptureReference: '詩篇 34篇18節（Petalwake Studiosによる訳）',
				scriptureNote:
					'聖書の詩篇には、恐れや孤独のなかで神に正直な心を打ち明けた人々の祈りが数多く記されています。神は、強い言葉ではなく、砕かれた心に近づいてくださる方です。',
				prayerHeading: '短い祈り（心の中で、あるいは声に出して）',
				prayerIntro:
					'祈りとは、立派な言葉を並べることではありません。もしよければ、今夜このように神に語りかけてみてください。',
				prayer:
					'「私を造られた神様。今夜、私はとても一人でいるように感じています。誰にも言えなかった疲れや寂しさを、あなたはすべてご存じです。どうか今夜、私の心のそばにいて、あなたの平安を与えてください。私が一人ではないことを、静かに教えてください。イエスのお名前によって。アーメン。」',
			},
			en: {
				title: 'When You Feel Alone',
				subtitle: 'For the night when you held your words inside so you would not burden anyone.',
				metaTitle: 'When You Feel Alone · For Tonight | Petalwake Studios',
				metaDescription:
					'A quiet reflection, Scripture, and prayer from Petalwake Studios for nights when you feel unseen or alone.',
				empatheticOpening: [
					'Sometimes loneliness arrives in a silent room late at night. Other times it arrives on a crowded train or after a long day of smiling around people—when you realize that no one around you knows what you are actually carrying.',
					'Perhaps you thought about reaching out to someone tonight, then closed your phone because you did not want to be a burden. If you have been hiding your exhaustion behind a calm face, you have been carrying a heavy weight for a long time.',
					'You do not have to perform or pretend to be strong here. Take a quiet breath.',
				],
				reflectionHeading: 'Known in the place no one else sees',
				reflection: [
					'Loneliness often hurts most not when we are physically by ourselves, but when we feel we must hide our true selves in order to be accepted. The harder we work to meet expectations and keep the peace, the further our real heart can feel from everyone else.',
					'Yet the Creator described in Scripture does not only see the composed version of you that the world sees. He hears the unspoken sigh, knows the weight you have carried in silence, and does not look away.',
					'When Jesus Christ walked on this earth, He also knew what it was to be misunderstood, forsaken by His closest friends, and left alone in His deepest sorrow. Because of that, Jesus does not stand at a distance from human loneliness. You are seen, and your life matters to God.',
				],
				scriptureHeading: 'Scripture for tonight',
				scriptureQuote: `“${ENGLISH_SCRIPTURE.psalm34_18.text}”`,
				scriptureReference: ENGLISH_SCRIPTURE.psalm34_18.citation,
				scriptureNote:
					'The Psalms are filled with the honest cries of people who felt forgotten or overwhelmed in the night. God draws near not to those who pretend to have everything together, but to the brokenhearted.',
				prayerHeading: 'A brief prayer for tonight',
				prayerIntro:
					'Prayer does not require polished religious language. If you wish, you can speak to God quietly in your own words, or pray something like this:',
				prayer:
					'“Living God, tonight I feel very alone. You know the exhaustion and the unspoken thoughts I have carried through this day. Please draw near to me in the quiet of this night, remind me that I am seen and known by You, and teach my heart to rest in the love of Jesus. Amen.”',
			},
		},
	},
	{
		slug: 'when-you-cannot-sleep',
		order: 2,
		published: false,
		letterTopic: 'anxiety_loneliness',
		titles: {
			ja: '眠れない夜に',
			en: 'When You Cannot Sleep',
		},
		summaries: {
			ja: '考えごとが止まらず、夜が長く感じられるときのための静かな言葉。',
			en: 'Quiet words for nights when your thoughts will not slow down.',
		},
	},
	{
		slug: 'when-anxiety-feels-overwhelming',
		order: 3,
		published: false,
		letterTopic: 'anxiety_loneliness',
		titles: {
			ja: '不安でいっぱいのとき',
			en: 'When Anxiety Feels Overwhelming',
		},
		summaries: {
			ja: 'これからのことや言えなかった言葉に心が押しつぶされそうな夜に。',
			en: 'For nights when fear about tomorrow feels too heavy to hold.',
		},
	},
	{
		slug: 'when-you-feel-like-you-failed',
		order: 4,
		published: false,
		letterTopic: 'life',
		titles: {
			ja: '失敗したと感じるとき',
			en: 'When You Feel Like You Failed',
		},
		summaries: {
			ja: '取り返しのつかない後悔や、自分を責める思いが消えない夜に。',
			en: 'For nights when regret and self-reproach replay in your mind.',
		},
	},
	{
		slug: 'when-expectations-feel-heavy',
		order: 5,
		published: false,
		letterTopic: 'expectations',
		titles: {
			ja: '家族や周囲の期待が重いとき',
			en: 'When Expectations Feel Heavy',
		},
		summaries: {
			ja: '誰かをがっかりさせたくなくて、自分の心がすり減ってしまった夜に。',
			en: 'For nights when the pressure not to disappoint others leaves you exhausted.',
		},
	},
	{
		slug: 'when-you-feel-worthless',
		order: 6,
		published: false,
		letterTopic: 'life',
		titles: {
			ja: '自分に価値がないと感じるとき',
			en: 'When You Feel Worthless',
		},
		summaries: {
			ja: '自分の存在に意味があるのかわからなくなった夜に。',
			en: 'For nights when you wonder whether your life has any lasting worth.',
		},
	},
];

export function getPublishedForTonightEntries(): ForTonightEntry[] {
	return FOR_TONIGHT_ENTRIES.filter((entry) => entry.published && Boolean(entry.content)).sort(
		(a, b) => a.order - b.order,
	);
}

export function getForTonightEntry(slug: ForTonightEntry['slug']): ForTonightEntry | undefined {
	return FOR_TONIGHT_ENTRIES.find((entry) => entry.slug === slug && entry.published);
}
