import type { TopicContentByLocale } from '../types.ts';

export const love: TopicContentByLocale = {
	ja: {
		questions: ['何も返せない時でも、愛されることを信じられますか？'],
		openingReflection: [
			'「愛されている」と感じるとき、それは何に支えられているでしょうか。役に立っているから。頑張っているから。迷惑をかけていないから。',
			'そして、役に立てなくなったとき、同じ温かさが続くのだろうかと、少し考えてしまうことはありませんか。',
		],
		pause: '愛されることと、必要とされることは、似ているようで、違います。',
		secondReflection: [
			'私たちは、いろいろなものを「愛」と呼びます。胸が高鳴ること。忠実であること。注目されること。理解されること。誰にも見られないところで、与え続けること。',
			'そのどれにも、大切な部分があります。けれど、必要とされているときの安心は、必要とされなくなる不安と、いつも隣り合わせです。',
			'愛は、恋愛だけの話でもありません。家族、友人、同僚。誰かに「ここにいてほしい」と思われた経験は、誰にでもあるはずです。',
		],
		interlude: {
			variant: 'list',
			heading: '私たちが「愛」と呼んでいるもの',
			items: [
				{ label: 'ひかれること', text: '強く惹かれる気持ち。始まりの力になりますが、続くとは限りません。' },
				{ label: '役に立つこと', text: '必要とされる実感。けれど、役に立たなくなると揺らぎます。' },
				{ label: '誠実であること', text: '約束を守り続ける姿。静かで、強いものです。' },
				{ label: '受け入れられること', text: 'そのままでいいと言われること。多くの人が、いちばん欲しいものかもしれません。' },
				{ label: '理解されること', text: '説明しなくても分かってもらえる、という安心感です。' },
				{ label: '見られないまま与えること', text: '誰にも気づかれなくても、誰かのために食事を置くような愛です。' },
			],
			outro: '本当は、どの愛が、いちばん長く続くのでしょうか。',
		},
		bridge: {
			heading: '聖書が語る、愛の始まり',
			paragraphs: [
				'聖書は、愛の始まりを、人間の側に置きません。ヨハネの手紙第一4章は、愛とは、私たちが神を愛したことではなく、神が先に私たちを愛したことだ、と述べています。',
				'愛される理由を、自分が用意する必要はない。それは、少し驚きのある考え方かもしれません。',
			],
		},
		scripture: {
			reference: 'ヨハネの手紙一 4章9–10節',
			paraphrase: [
				'愛とは、私たちが神を愛したことではなく、神が私たちを愛し、ご自分の子を、私たちの罪のためのなだめの供え物として遣わしてくださったことにある。',
			],
			context: [
				'ここで「愛」は、感情の強さではなく、実際に起きた行動として語られています。しかも、その行動は、人間が愛にふさわしくなる前に、起きたことです。',
				'ローマの信徒への手紙5章8節も、同じ方向を指しています。私たちがまだ罪人であったとき、キリストが私たちのために死んでくださった、と。',
			],
		},
		furtherReading: ['ヨハネによる福音書 15章13節', 'ローマの信徒への手紙 5章6–8節', 'ヨハネの手紙一 4章19節'],
		christ: {
			heading: '返せないものを、受け取るということ',
			paragraphs: [
				'イエスは、「友のために自分の命を捨てること、これ以上に大きな愛はない。」と語りました（ヨハネによる福音書15章13節、『聖書 新共同訳』）。そして、そのことばを、十字架で実際に行ったと、キリスト教は伝えます。',
				'この愛は、見返りを期待するものではありません。返せない相手のために、与えられたものです。だから、返せなくなったときにも、終わらない、と。',
				'愛されるために、何かを差し出さなくてもいい。それは、簡単に信じられることではないかもしれません。ただ、その考えが、キリスト教の中心にあるということを、知っておいてもらえたらと思います。',
			],
		},
		closingQuestion: '何も返せない時でも、愛されることを信じられますか？',
		writingPrompt: 'この問いについて、いま考えていることを書いてみてください。',
		invitationLead: '誰かを思い浮かべながら書いてもかまいません。',
		metaTitle: '愛について考える | Petalwake Letters',
		metaDescription:
			'愛されることと、必要とされることは同じ？ 私たちが「愛」と呼ぶものを見つめ直し、聖書が語る愛の始まりをたどります。',
	},
	en: {
		questions: ['Could you believe you are loved even when you have nothing to give in return?'],
		openingReflection: [
			'When you feel loved, what is holding that feeling up? That you are helpful. That you are trying hard. That you are not a bother.',
			'And if you stopped being useful, would the same warmth continue? Perhaps you have wondered.',
		],
		pause: 'Being loved and being needed look alike, but they are not the same.',
		secondReflection: [
			'We call many things love: attraction, loyalty, attention, being understood, giving where no one sees.',
			'Each of them has something real in it. But the comfort of being needed sits right beside the fear of no longer being needed.',
			'This is not only about romance. Family, friends, colleagues. Everyone has at some point felt wanted, and wondered what it was resting on.',
		],
		interlude: {
			variant: 'list',
			heading: 'Things we call love',
			items: [
				{ label: 'Attraction', text: 'A strong pull. It can begin something, though it does not always last.' },
				{ label: 'Usefulness', text: 'The sense of being needed. It wavers when you stop being useful.' },
				{ label: 'Loyalty', text: 'Keeping your word over time. Quiet, and strong.' },
				{ label: 'Acceptance', text: 'Being told you may stay as you are. Perhaps what many people want most.' },
				{ label: 'Being understood', text: 'The relief of not having to explain.' },
				{ label: 'Giving unseen', text: 'Setting a meal down for someone, whether or not anyone ever notices.' },
			],
			outro: 'Which of these would last the longest?',
		},
		bridge: {
			heading: 'Where the Bible says love begins',
			paragraphs: [
				'The Bible does not place the beginning of love on the human side. 1 John 4 says that love is not that we loved God, but that God loved us first.',
				'You do not have to produce the reason you are loved. That may be a surprising thing to hear.',
			],
		},
		scripture: {
			reference: '1 John 4:9–10',
			paraphrase: [
				'Love consists not in our having loved God, but in God having loved us and sent his Son as the way our wrongs are dealt with.',
			],
			context: [
				'Love here is described as something that happened, and not as the strength of a feeling. And it happened before humans had become worthy of it.',
				'Romans 5:8 points the same way: while we were still sinners, Christ died for us.',
			],
		},
		furtherReading: ['John 15:13', 'Romans 5:6–8', '1 John 4:19'],
		christ: {
			heading: 'Receiving what we cannot repay',
			paragraphs: [
				'Jesus said there is no greater love than laying down one’s life for one’s friends (John 15:13). Christianity says he then did exactly that on the cross.',
				'This love expects nothing back. It was given to people who cannot repay. And so, the claim goes, it does not end when they can no longer return anything.',
				'You do not have to offer anything in order to be loved. That may not be easy to believe. We only want you to know that this idea is at the center of Christianity.',
			],
		},
		closingQuestion: 'Could you believe you are loved even when you have nothing to give in return?',
		writingPrompt: 'Write whatever has been on your mind about this question.',
		invitationLead: 'You may write with someone in mind, if you like.',
		metaTitle: 'Love | Petalwake Letters',
		metaDescription:
			'Is being loved the same as being needed? A reflection on what we call love and on where the Bible says love begins.',
	},
};
