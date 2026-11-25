import type { TopicContentByLocale } from '../types.ts';

export const hope: TopicContentByLocale = {
	ja: {
		questions: ['状況が変わらなくても、希望を持つことはできるのでしょうか？'],
		openingReflection: [
			'「きっとうまくいくよ」と言われて、ありがたいと思いながら、どこかで少し疲れてしまうことがあります。',
			'本当に、うまくいくかどうかは分からない。それでも、その場に立ち続けなければならない日がある。そんなとき、希望という言葉は、少し遠く感じられるかもしれません。',
		],
		pause: '希望と楽観は、似ていますが、同じではありません。',
		secondReflection: [
			'楽観は、状況の見通しについての言葉です。「たぶん、良くなる」。見通しが明るいうちは、支えになります。けれど、状況が変わらなかったとき、楽観は静かに消えていきます。',
			'では、状況が変わらないまま、なお持てる希望とは、何でしょうか。',
		],
		interlude: {
			variant: 'compare',
			heading: '楽観と、キリスト教の希望',
			items: [
				{ label: '楽観は言う', text: 'たぶん、状況は良くなるだろう。' },
				{ label: 'キリスト教の希望は言う', text: '苦しみも、悪も、死も、すべてを終わらせる最後の力ではない。' },
			],
			outro: '前者は、見通しについて語ります。後者は、状況が良くなるかどうかとは別のところで、最後に何があるのかについて語ります。',
		},
		bridge: {
			heading: '苦しみの中で語られる希望',
			paragraphs: [
				'ローマの信徒への手紙5章は、苦しみを軽く扱いません。苦難が忍耐を生み、忍耐が練られた品性を生み、品性が希望を生む、と、パウロは順を追って書いています。苦しみが、それ自体で良いものだと言っているのではありません。',
				'その希望は、「あなたを失望させない」と、パウロは言います。それは、神の愛が心に注がれているからだ、と。希望の根拠が、自分の前向きさではなく、外から与えられた愛にある、という点が大切です。',
			],
		},
		scripture: {
			reference: 'ローマの信徒への手紙 5章1–5節',
			paraphrase: [
				'私たちは、信仰によって神との平和を得ている。苦難さえも、誇りにすることができる。苦難は忍耐を生み、忍耐は品性を、品性は希望を生むからだ。そして、この希望は、決して人を失望させない。神の愛が、聖霊によって、私たちの心に注がれているからである。',
			],
			context: [
				'パウロは、苦しみのない人生の約束をしていません。苦しみの中にいる人に向けて、苦しみの先にある希望について語っています。',
				'ここでの希望は、気分や性格によるものではありません。次に見るように、ある出来事に根ざしています。',
			],
		},
		furtherReading: ['ヨハネの黙示録 21章1–5節', 'コリントの信徒への手紙一 15章3–8節', 'ペトロの手紙一 1章3節'],
		keyLine: 'キリスト教の希望は、ひとりの人と、ひとつの出来事に結びついています。',
		christ: {
			heading: 'イエス・キリストと、復活',
			paragraphs: [
				'キリスト教の希望は、結局のところ、ひとりの人と、ひとつの出来事に結びついています。イエス・キリストと、その復活です。イエスが十字架で死に、三日目に復活した。これが事実なら、死はすべてを終わらせる力ではない、とキリスト教は語ります。',
				'ヨハネの黙示録の終わりには、神が人と共に住み、すべての涙をぬぐい、もはや死も悲しみもなくなる、という約束が描かれています。それは、世界が根本から新しくされるという希望です。',
				'もちろん、これは信じるか、信じないかを問われる主張です。信じてほしい、と急かすつもりはありません。ただ、希望という言葉が、気分ではなく、ひとつの出来事を指しているということは、知っておいてほしいと思います。',
				'イエスとは誰なのか。復活とは何なのか。もっと知りたくなったら、手紙で尋ねてください。',
			],
		},
		closingQuestion: '今のあなたにとって、希望という言葉は、何を指していますか？',
		writingPrompt: 'この問いについて、いま考えていることを書いてみてください。',
		invitationLead: '疑いや反論も、そのまま書いて大丈夫です。',
		metaTitle: '希望について考える | Petalwake Letters',
		metaDescription:
			'希望とは、「きっとうまくいく」と思うこと？ 楽観とキリスト教の希望の違いを、イエスの復活と聖書の約束からたどります。',
	},
	en: {
		questions: ['Can hope still exist when the situation does not change?'],
		openingReflection: [
			'Someone says “it’ll be fine,” and you are grateful, and also a little tired.',
			'You do not actually know that it will. Yet there are days you simply have to keep standing there. On such days the word hope can feel distant.',
		],
		pause: 'Hope and optimism look alike, but they are not the same.',
		secondReflection: [
			'Optimism is a statement about the outlook: things will probably improve. It is a real support while the outlook is bright. When the situation does not change, it quietly fades.',
			'So what kind of hope is left when nothing changes?',
		],
		interlude: {
			variant: 'compare',
			heading: 'Optimism, and Christian hope',
			items: [
				{ label: 'Optimism says', text: 'Things will probably get better.' },
				{ label: 'Christian hope says', text: 'Suffering, evil and death will not ultimately have the final word.' },
			],
			outro: 'The first speaks about the outlook. The second speaks about how things end, apart from whether circumstances improve.',
		},
		bridge: {
			heading: 'Hope spoken from inside suffering',
			paragraphs: [
				'Romans 5 does not treat suffering lightly. Paul traces a path: suffering produces endurance, endurance produces character, character produces hope. He is not calling suffering good in itself.',
				'This hope, he says, does not disappoint, because God’s love has been poured into our hearts. The ground of hope here is not a positive attitude, but love given from outside us.',
			],
		},
		scripture: {
			reference: 'Romans 5:1–5',
			paraphrase: [
				'Through faith we have peace with God. We can even take heart in our troubles, because trouble produces endurance, endurance produces character, and character produces hope. And this hope does not disappoint, because God’s love has been poured into our hearts through the Spirit.',
			],
			context: [
				'Paul does not promise a life without suffering. He speaks to people in the middle of it, about what lies beyond.',
				'This hope does not depend on mood or temperament. As we will see, it is tied to an event.',
			],
		},
		furtherReading: ['Revelation 21:1–5', '1 Corinthians 15:3–8', '1 Peter 1:3'],
		keyLine: 'Christian hope is tied to a person and an event.',
		christ: {
			heading: 'Jesus Christ, and the resurrection',
			paragraphs: [
				'Christian hope is ultimately connected to a person and an event: Jesus Christ and the resurrection. If Jesus died on a cross and rose on the third day, Christians say, then death is not the last word.',
				'The end of Revelation pictures God dwelling with human beings, wiping every tear, with death and mourning no more. It is the hope of a world renewed from its roots.',
				'This is a claim that asks to be weighed, not rushed. We do not want to hurry you into believing it. We only want it to be clear that when Christians say hope, they mean something that happened, and not a mood.',
				'Who is Jesus? What is the resurrection? If you want to know more, you can ask us in a letter.',
			],
		},
		closingQuestion: 'What does the word hope point to for you today?',
		writingPrompt: 'Write whatever has been on your mind about this question.',
		invitationLead: 'Doubts and objections are welcome, exactly as they are.',
		metaTitle: 'Hope | Petalwake Letters',
		metaDescription:
			'Is hope simply believing things will work out? On optimism versus Christian hope, through the resurrection of Jesus and the promises of the Bible.',
	},
};
