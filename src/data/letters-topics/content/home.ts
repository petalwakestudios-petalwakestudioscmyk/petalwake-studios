import type { TopicContentByLocale } from '../types.ts';

export const home: TopicContentByLocale = {
	ja: {
		questions: ['「今さら戻れない」と思ったことがありますか？'],
		openingReflection: [
			'連絡しそびれたまま、時間だけがたった。言いすぎて、そのままになった。選んだ道が、思っていた場所と違った。',
			'戻りたい気持ちはある。けれど、どんな顔をして戻ればいいのか分からない。「今さら」という言葉が、足を止めてしまう。',
		],
		pause: '遠くまで来てしまったと思うとき、帰り道は、いちばん長く見えます。',
		secondReflection: [
			'「居場所」の問いが、「私はどこに属しているのか」だとすれば、この問いは少し違います。いちど離れてしまった人にとって、戻ることはまだ許されているのか。',
			'人は、戻る前に、頭の中で、謝る言葉を何度も練習します。受け入れてもらえないかもしれない。もし受け入れられるとしても、前と同じ立場ではないだろう、と。',
			'その物語を、ひとつ、じっくり読んでみたいと思います。',
		],
		interlude: {
			variant: 'scenes',
			heading: '放蕩息子の物語',
			intro: 'イエスが語った、よく知られたたとえ話です。ルカによる福音書15章に記されています。',
			items: [
				{ text: 'ある日、弟の息子は、父親に財産の分け前を求めます。' },
				{ text: '彼は家を出て、遠い国へ行き、持っていたものをすべて使い果たします。' },
				{ text: 'ちょうどそのとき、その国に飢饉が起こります。彼は、豚の世話をして、その餌を食べたいと思うほどになります。' },
				{ text: 'そのとき、彼は我に返ります。父の家では、雇い人でさえ、パンに困っていない、と。' },
				{ text: '彼は決めます。帰ろう。そして言おう。もう息子と呼ばれる資格はありません。雇い人のひとりにしてください、と。' },
				{ text: 'そして、彼は立ち上がり、父のもとへ向かいます。' },
			],
		},
		bridge: {
			heading: '物語の、もうひとつの場面',
			paragraphs: [
				'ここまで読んで、多くの人は、物語の次を、こう想像するかもしれません。叱られる。条件をつけられる。時間をかけて、信頼を取り戻すことを求められる。',
				'けれど、イエスの語る物語は、その予想とは違う方向へ進みます。',
			],
		},
		scripture: {
			reference: 'ルカによる福音書 15章11–24節',
			paraphrase: [
				'父親は、彼を遠くから見つけました。かわいそうに思い、走り寄って、首を抱き、口づけした。息子は、用意した言葉を言いかけた。けれど父親は、しもべたちに言った。いちばん良い服を着せ、指輪をはめ、履物をはかせなさい。祝宴をしよう。この息子は、死んでいたのに生き返り、いなくなっていたのに見つかったのだから。',
			],
			context: [
				'息子が家を出てから、戻るまでの間、父親が何をしていたのか、物語は語りません。けれど、父親が、まだ遠くにいる息子を見つけた、ということは、彼がその道を、見ていたことを示しています。',
				'走る、という行動も、印象的です。当時の社会で、父親が走ることは、ふつう考えられなかったと言われます。それほどまでに、父親は、息子のところへ急いだ。',
				'息子は、謝罪の言葉を最後まで言わせてもらえません。受け入れられる条件として悔い改めがあるのではなく、受け入れが先にあって、悔い改めがそれに応えている、とも読めます。',
			],
		},
		furtherReading: ['ルカによる福音書 15章1–10節', 'ルカによる福音書 15章25–32節', 'ホセア書 11章8節'],
		keyLine: '父親は、彼を遠くから見つけました。',
		christ: {
			heading: 'イエスは、この物語を通して何を伝えたかったのか',
			paragraphs: [
				'イエスは、この話を、「罪人を迎え入れて食事をしている」と非難されたときに語りました。つまり、この父親の姿は、神の姿だ、とイエスは言っているのです。',
				'ここでの悔い改めは、自分を憎むことではありません。向きを変えて、帰ること。自分で自分を罰し続けることでも、立場を取り戻す努力でもありません。受け入れてくれる方のほうへ、足を向けることです。',
				'キリスト教は、神が人を迎え入れようとしている、その働きを、イエスの使命だと語ります。イエスが十字架へ向かったのは、遠くまで来てしまった人のために、帰り道を開くためだった、と。',
				'それは、信じるか信じないかを問われる主張です。ただ、「今さら」という言葉の向こうに、ひとつ、別の見方があるということは、知っておいてほしいと思います。',
			],
		},
		closingQuestion: 'イエスはこの物語を通して、神について何を伝えようとしたのでしょうか。',
		writingPrompt: '戻れないと感じていることを、書ける範囲で書いてみてください。',
		invitationLead: '「今さら」と思っている話ほど、聞かせてもらえたらと思います。',
		metaTitle: '帰る場所について考える | Petalwake Letters',
		metaDescription:
			'遠くまで来てしまったと思うとき。放蕩息子のたとえ話から、「今さら戻れない」という気持ちと、帰ることのできる場所を見つめます。',
	},
	en: {
		questions: ['Have you ever thought, “It’s too late for me to go back now”?'],
		openingReflection: [
			'You did not get in touch, and time went by. You said too much, and it was left that way. The road you chose led somewhere other than where you hoped.',
			'Part of you wants to go back, but you do not know what face to bring. The thought “it’s too late now” keeps stopping your feet.',
		],
		pause: 'When you feel you have gone too far, the road back looks longest.',
		secondReflection: [
			'If the question of belonging is “where do I belong?”, this is a different one. For someone who has left, is returning still allowed?',
			'Before going back, we rehearse the apology many times. They may not take me in. And if they do, it will not be as before.',
			'There is a story I would like us to read slowly.',
		],
		interlude: {
			variant: 'scenes',
			heading: 'The story of the son who left',
			intro: 'A well-known story told by Jesus, recorded in Luke 15.',
			items: [
				{ text: 'The younger of two sons asks his father for his share of the inheritance.' },
				{ text: 'He leaves home, travels to a distant country, and spends everything he has.' },
				{ text: 'Then a famine strikes. He ends up looking after pigs, and wishing he could eat what they eat.' },
				{ text: 'He comes to himself. Back at his father’s house, even the hired workers have enough bread.' },
				{ text: 'He decides: I will go back and say, I am no longer worthy to be called your son. Make me one of your hired workers.' },
				{ text: 'And he gets up, and starts toward his father.' },
			],
		},
		bridge: {
			heading: 'The next scene',
			paragraphs: [
				'At this point many of us guess how it will go. A scolding. Conditions. Being asked to earn back trust slowly.',
				'But the story Jesus tells moves in a different direction.',
			],
		},
		scripture: {
			reference: 'Luke 15:11–24',
			paraphrase: [
				'His father saw him while he was still far away. Filled with compassion, he ran to him, threw his arms around him and kissed him. The son began the speech he had prepared, but the father told his servants: bring the best robe, put a ring on his finger and sandals on his feet; let us celebrate, because this son of mine was dead and is alive, was lost and is found.',
			],
			context: [
				'The story does not say what the father was doing while his son was away. But that he saw him while he was still far off suggests that he had been watching the road.',
				'The running is striking too. It is often noted that in that culture a father running was unthinkable. That is how quickly he went to meet him.',
				'The son is not even allowed to finish his apology. Repentance is not a condition for being received; the welcome comes first, and repentance answers it.',
			],
		},
		furtherReading: ['Luke 15:1–10', 'Luke 15:25–32', 'Hosea 11:8'],
		keyLine: 'His father saw him while he was still far away.',
		christ: {
			heading: 'What was Jesus trying to tell us about God?',
			paragraphs: [
				'Jesus told this story when he was criticized for welcoming sinners and eating with them. In other words, he is saying that this father is what God is like.',
				'Repentance here is not self-hatred. It is turning around and going home. It is not continuing to punish yourself, nor an effort to win back a position. It is pointing your feet toward the one who will receive you.',
				'Christianity says that God’s willingness to receive people is the mission of Jesus: that he went to the cross to open the way home for people who have gone far.',
				'That is a claim you are free to weigh. But we would like you to know that beyond the words “it’s too late now,” there is another way of seeing it.',
			],
		},
		closingQuestion: 'What was Jesus trying to tell us about God through this story?',
		writingPrompt: 'Write about what feels impossible to go back to, as much as you wish.',
		invitationLead: 'We would especially like to hear the stories that feel too late to tell.',
		metaTitle: 'A Place to Return | Petalwake Letters',
		metaDescription:
			'When you feel you have gone too far to come back. Reading the story of the son who left home, and a father who ran to meet him.',
	},
};
