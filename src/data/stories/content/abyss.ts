import type { Story } from '../types.ts';

export const abyss: Story = {
	slug: 'abyss',
	format: 'poetry',
	featured: false,
	publishedDate: '2025-02-18',
	readingTimeMinutes: 3,
	authorId: 'petalwake',
	aiDisclosure: {
		tier: 'human-edited',
		hasAiInvolvement: true,
		summary: {
			en: 'An original human-authored poem, developed through AI-assisted editorial refinement. The Japanese translation was generated with AI assistance and has not yet undergone independent review by a Japanese speaker. Published by Petalwake Studios.',
			ja: '人間が執筆したオリジナルの詩であり、AI支援による推敲を経て制作されました。日本語訳はAIを用いて作成されており、日本語話者による独立した校閲はまだ行われていません。Petalwake Studiosが公開しています。',
		},
	},
	topics: ['loss', 'hope', 'meaning'],
	letterTopic: 'loss',
	discoverHopeId: 'why-jesus',
	content: {
		en: {
			title: 'Abyss',
			subtitle: 'A meditation on grief, impermanence, and everlasting hope',
			lead: 'Written in a moment of reflection amid the passing of someone dearly loved. A meditation on grief, impermanence, and the hope that something beautiful remains beyond what we can hold.',
			metaTitle: 'Abyss | Poetry | Petalwake Studios',
			metaDescription: 'A meditation on grief, impermanence, fear, love, and the hope of something everlasting.',
			contemplationPrompt: 'When loss pulls at the edges of what you hold dear, where does your heart turn for a hope that cannot be shaken?',
			blocks: [
				{
					type: 'paragraph',
					text: 'Passing waves of grief\nA force beneath, pulling asunder\nAll things near and far.\n\nPassing time,\nStatic images,\nFull of meaning,\nDecaying steadily\nUntil stillness overtakes.\n\nFrom nothing, something wakes.\nA flicker.\nA blaze.\nAn explosion of life.\n\nSurely from death will rise\nSomething growing steadily,\nFilling space,\nDisplacing sadness\nWith overwhelming joy.',
				},
				{
					type: 'paragraph',
					text: 'A piece of us, a peace restored.\nLike an ember ever rising\nFrom the earthen floor,\nExtinguished not in darkness,\nBut in light, overcome with joy,\nStanding hopeful upon\nThe everlasting shore.\n\nEbbing and flowing,\nImpermanence remains,\nTruthful and a bitter friend\nAll the same.\n\nLike a metronome ticking away time,\nA song taking root,\nTaking over,\nTaking captive,\nTaking away.\n\nA symphony of pain\nIs but a drop\nIn a steady flow of soothing rain,\nA storm through which this life must wade.',
				},
				{
					type: 'paragraph',
					text: 'To fear is to feel\nA knot unraveling,\nA skein of confusion,\nThreatening to steal your heart\nAnd take freedom far away,\nTo places best forgotten,\nPlaces left forsaken.\n\nTo love is to breathe,\nEasy and deep.\nAn ocean,\nDepths unreached,\nFull and willing,\nA peaceful keep.\n\nSo sail onward and drink.\nParched lips,\nUttering words,\nCrying chapters,\nSinging volumes,\nUnending.',
				},
			],
		},
		ja: {
			title: '深淵',
			subtitle: '悲しみ、無常、そして永遠へと続く希望についての瞑想',
			lead: '愛する人との別れが近づくなか、ひとときの思索のうちに綴られた詩。悲しみと無常、そして、手の届くものを失ったその先にも、美しい何かが残されているという希望についての瞑想。',
			metaTitle: '深淵 | 詩 | Petalwake Studios',
			metaDescription: '悲しみ、無常、恐れ、愛、そして永遠へと続く希望についての詩。',
			contemplationPrompt: '手の届くものを失い、心の置き場を探すとき、あなたの魂はどこに揺るがない希望を求めますか。',
			blocks: [
				{
					type: 'paragraph',
					text: '押し寄せては去る、悲しみの波\n底知れぬ力となって\n遠く近く、すべてのものを引き裂いてゆく。\n\n過ぎゆく時、\n立ち止まったままの情景、\n意味に満ちあふれながら、\n静けさに呑み込まれるまで\n静かに朽ちてゆく。\n\n無の中から、何かが目覚める。\nかすかな瞬き。\n燃え立つ炎。\n解き放たれる命の爆発。\n\n死の中から、確かに立ち上がる\n静かに満ちてゆく何か。\n隙間を埋め尽くし、\nあふれる喜びをもって\n悲しみを押し出していく。',
				},
				{
					type: 'paragraph',
					text: '失われた私たちのかけら、ふたたび満ちる平安。\n土間から絶え間なく立ちのぼる\n残り火のように、\n暗闇に消え去るのではなく、\n歓喜に包まれた光のなかへ。\n希望を抱いて立つ、\n永遠の岸辺の上に。\n\n満ちては引き、\nとどまることのない無常は、\n真実でありながら、\n苦い友として寄り添い続ける。\n\n時を刻み続けるメトロノームのように、\n根を下ろし、\nすべてを覆い、\n心を捕らえ、\n奪い去ってゆくひとつの歌。\n\n痛みのシンフォニーさえも、\n絶え間なく降りそそぐ癒やしの雨の\nひとしずくにすぎない。\nこの人生が渡りきらねばならぬ、嵐。',
				},
				{
					type: 'paragraph',
					text: '恐れるとは、\n結び目が解けてゆくのを感じること。\nもつれあう戸惑いの糸が、\n心を奪い去り、\n自由を遥か彼方へと連れ去ろうとする。\n忘れるべき場所へ、\n見捨てられた場所へ。\n\n愛するとは、息をすること。\n穏やかに、深く。\nいまだ誰も測り知れぬ深みをもつ海、\n豊かに満ち、自らを受け容れる、\n安らぎの砦。\n\nだから、帆を上げて進み、飲み干すがいい。\n渇いた唇で、\n言葉を紡ぎ、\nいくつもの章を泣き、\n幾巻もの物語を歌う、\n終わりなく。',
				},
			],
		},
	},
};
