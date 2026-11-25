import type { TopicContentByLocale } from '../types.ts';

export const belonging: TopicContentByLocale = {
	ja: {
		questions: ['あなたには、ありのままの自分でいられる場所がありますか？'],
		openingReflection: [
			'学校、職場、家族、友人のグループ。どこにも「所属」はあるのに、そこが居場所かと聞かれると、すぐには答えられない。そんなことはないでしょうか。',
			'玄関に靴が並んでいる家を、思い浮かべてみてください。誰かが帰ってきて、また誰かが帰ってくる。居場所とは、そこにいる理由を説明しなくてもいい場所のことかもしれません。',
		],
		pause: '所属していることと、迎えられていることは、違います。',
		secondReflection: [
			'役に立てば、歓迎される。空気を読めば、居させてもらえる。そうやって場所ごとに自分を調整しているうちに、「何もしていない自分」がどこにも置き場所を持たなくなることがあります。',
			'メンバーであることは、条件を満たせば得られます。けれど「ここにいてもいい」という感覚は、条件では手に入りません。迎えられるかどうかは、自分の努力の外にあるからです。',
			'だからこそ、人は大人になっても、飾らずにいられる場所をどこかで探し続けるのかもしれません。',
		],
		interlude: {
			variant: 'list',
			heading: '「居場所」と、よく似たもの',
			items: [
				{ label: 'メンバーであること', text: '名前があり、役割があること。条件を満たしていれば続きます。' },
				{ label: '役に立つこと', text: '必要とされている間は、そこにいられる。けれど役に立てなくなったとき、不安になります。' },
				{ label: '迎えられること', text: '何かを差し出す前から、「いてもいい」と言われていること。居場所に近いのは、これです。' },
			],
		},
		bridge: {
			heading: '聖書の中の、ひとつの帰宅',
			paragraphs: [
				'イエスが語った有名なたとえ話に、家を出た息子の物語があります。彼は父親の財産を受け取って遠くへ行き、すべてを使い果たしました。',
				'お腹をすかせた彼は、帰ることを決めます。けれど「息子として」ではなく、「雇い人のひとりとして」置いてもらおうと考え、謝罪の言葉まで練習しながら歩いていきます。息子としての居場所は、もう失ったと思っていたからです。',
			],
		},
		scripture: {
			reference: 'ルカによる福音書 15章17–24節',
			paraphrase: [
				'父親は、帰ってくる息子を見つけると、駆け寄って抱きしめた。息子は用意してきた言葉を口にしかけた。けれど父親は、しもべたちに言った。いちばん良い服を持ってきて着せなさい。指輪をはめ、履物をはかせなさい。この子は死んでいたのに生き返り、いなくなっていたのに見つかったのだ。',
			],
			context: [
				'着せられた服、指輪、履物は、しもべのものではなく、息子のしるしでした。父親は、息子が条件を満たす前に、息子として迎え直したのです。',
				'この物語で息子は、何も取り戻していません。お金も、評判も、胸を張れる理由もないままです。それでも居場所は、すでに用意されていました。',
			],
		},
		furtherReading: ['エフェソの信徒への手紙 2章19節', 'ヨハネによる福音書 1章12節'],
		christ: {
			heading: 'このたとえ話を語った方',
			paragraphs: [
				'イエスは、この話を、社会から外れた人々と食事をしていると非難されたときに語りました。罪人と食卓を囲むイエスの姿そのものが、「あなたの席はここにある」という神の迎え方を示す出来事だった、と福音書は描いています。',
				'キリスト教が語る居場所は、立派さの先にあるご褒美ではありません。神の家族に迎え入れられるという、与えられるものです。それはイエス・キリストを通して開かれた、とされています。',
				'もちろん、これはひとつの主張です。ただ、「役に立つから」でも「頑張ったから」でもなく迎えられる場所がある、という考え方に、少し耳を傾けてみる価値はあるかもしれません。',
			],
		},
		closingQuestion: 'あなたが今、飾らずにいられるのは、誰の前、どんな場所ですか？',
		writingPrompt: 'この問いについて、今考えていることを書いてみてください。',
		invitationLead: '居場所の話は、うまく言葉にならないことも多いものです。',
		metaTitle: '居場所について考える | Petalwake Letters',
		metaDescription:
			'「ここにいてもいい」と思える場所とは。所属することと迎えられることの違いを、イエスのたとえ話から考えます。',
	},
	en: {
		questions: ['Is there somewhere you can simply be yourself?'],
		openingReflection: [
			'School, work, family, a circle of friends. You belong to all of them on paper, and yet if someone asked whether any of them feels like home, you might hesitate.',
			'Think of a house where shoes are lined up at the door. Someone comes home, then someone else. A place to belong may simply be a place where you do not have to explain why you are there.',
		],
		pause: 'Belonging to a group is different from being welcomed.',
		secondReflection: [
			'When we are useful, we are welcome. When we read the room well, we are allowed to stay. So we adjust ourselves from place to place, until the version of us that is doing nothing at all has nowhere to sit.',
			'Membership can be earned by meeting the conditions. The feeling of “it’s okay for me to be here” cannot, because being welcomed was never something we could produce ourselves.',
			'Perhaps that is why even adults keep quietly looking for a place where they can stop maintaining an image.',
		],
		interlude: {
			variant: 'list',
			heading: 'Things that resemble belonging',
			items: [
				{ label: 'Being a member', text: 'You have a name and a role. It lasts as long as the conditions are met.' },
				{ label: 'Being useful', text: 'You are welcome while you are needed, and anxious about the day you are not.' },
				{ label: 'Being welcomed', text: 'You are told you may stay before you have offered anything. This is closest to belonging.' },
			],
		},
		bridge: {
			heading: 'A homecoming in the Bible',
			paragraphs: [
				'Among the best-known stories Jesus told is that of a son who leaves home. He takes his share of his father’s wealth, travels far away, and spends all of it.',
				'Hungry, he decides to go back. But not as a son. He plans to ask to be hired as one of the servants, and rehearses his apology as he walks, because he assumes his place as a son is gone.',
			],
		},
		scripture: {
			reference: 'Luke 15:17–24',
			paraphrase: [
				'The father sees his son coming and runs to embrace him. The son begins the speech he prepared, but the father turns to his servants: bring the best robe and put it on him, put a ring on his hand and sandals on his feet. This son of mine was dead and is alive; he was lost and is found.',
			],
			context: [
				'The robe, the ring and the sandals were not a servant’s clothing. They were signs of a son. The father restored him as a son before he had met any condition.',
				'The son in this story recovers nothing. No money, no reputation, no reason to hold his head up. And still the place was already waiting for him.',
			],
		},
		furtherReading: ['Ephesians 2:19', 'John 1:12'],
		christ: {
			heading: 'Who told this story',
			paragraphs: [
				'Jesus told it when he was criticized for sharing meals with people the respectable avoided. In the Gospels, his sitting at a table with them is itself a demonstration of how God welcomes: there is a seat for you here.',
				'Christianity does not describe belonging as a reward at the end of being good enough. It describes being received into God’s family, as something given, and opened through Jesus Christ.',
				'That is a claim, and you are free to weigh it. But the idea that there is a place where people are welcomed, not for being useful or for trying hard, may be worth listening to for a moment.',
			],
		},
		closingQuestion: 'In whose company, or in what place, are you able to stop pretending right now?',
		writingPrompt: 'Write whatever has been on your mind about this question.',
		invitationLead: 'Belonging is often hard to put into words.',
		metaTitle: 'Belonging | Petalwake Letters',
		metaDescription:
			'What does it mean to feel it is okay to be here? A reflection on membership versus welcome, drawn from a story Jesus told.',
	},
};
