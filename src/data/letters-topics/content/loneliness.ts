import type { TopicContentByLocale } from '../types.ts';

export const loneliness: TopicContentByLocale = {
	ja: {
		questions: ['あなたは、どんな時に「誰にも本当の自分を知られていない」と感じますか？'],
		openingReflection: [
			'家族がいても、友人がいても、同じ部屋に誰かがいても。ふと、自分だけが少し離れた場所に立っているように感じることがあります。',
			'孤独は、ひとりでいることとは限りません。にぎやかな席のほうが、かえって強くなる孤独もあります。笑っていたのに、本当のことは何ひとつ話していなかった。そんな夜が、あるのかもしれません。',
		],
		pause: '話しかけてもらえないことと、知ってもらえていないことは、同じではありません。',
		secondReflection: [
			'人は、嫌われないように、場に合わせて、少しずつ「ちょうどいい自分」をつくっていきます。それは悪いことではありません。ただ、長く続けるうちに、どれが本当の自分なのか、自分でも分からなくなることがあります。',
			'そして心のどこかで、こう思っています。隠している部分まで見せたら、きっと受け入れてもらえない、と。',
			'求めているのは、にぎやかさではなく、演じなくていい場所なのかもしれません。',
		],
		interlude: {
			variant: 'list',
			heading: '孤独には、いくつかの形があります',
			items: [
				{ label: 'ひとりでいる', text: 'ただ、そばに人がいない状態です。静けさとして心地よいこともあります。' },
				{ label: 'つながりが足りない', text: '人はいても、心を預けられる関係が見つからないと感じています。' },
				{ label: '見てもらえていない', text: '役割や印象ばかりが見られて、自分の中身には触れてもらえない感覚です。' },
				{ label: '見せたら受け入れられないと思っている', text: '隠している部分があるから、近づかれるのが少し怖い。そんな孤独です。' },
			],
			outro: 'どれか一つとは限りません。あなたの場合は、どれに近いでしょうか。',
		},
		bridge: {
			heading: '聖書が語る、もう一つの見方',
			paragraphs: [
				'聖書は、人間の孤独をよく知っている書物です。その中に、少し意外な前提があります。誰かに知ってもらおうとする前から、すでに知っている方がいる、という前提です。',
				'詩篇139篇の詩人は、自分が座ることも立つことも、まだ言葉になっていない思いさえも、神は知っていると書きます。それは見張られている怖さとしてではなく、どこにいても離れていない方への、驚きとして語られています。',
			],
		},
		scripture: {
			reference: '詩篇 139篇1–12節',
			paraphrase: [
				'神は、わたしを調べ、わたしを知っておられる。座るときも立つときも、口にする前の思いまでも。どこへ行っても、その手はそこにある。闇でさえ、神にとっては暗くない。',
			],
			context: [
				'これは、ダビデに帰せられる祈りの詩です。自分の内側まで知られていることへの畏れと、安堵が入りまじっています。',
				'ここでの「知られている」は、評価されているという意味ではありません。うまく話せなくても、整理できていなくても、すでに知られている。この詩は、そこから出発できると、静かに語っています。',
			],
		},
		furtherReading: ['詩篇 22篇1節', 'ヨハネの福音書 4章1–30節', 'イザヤ書 53章3節'],
		christ: {
			heading: 'イエスは、遠くから見ていた人ではありません',
			paragraphs: [
				'福音書が描くイエスは、人の孤独を高みから眺めている方ではありません。捕らえられた夜、弟子たちはイエスを置いて逃げました。数日前に歓迎した群衆は、十字架につけろと叫びました。',
				'十字架の上でイエスは、神に見捨てられたかのような叫びを上げたと、マルコの福音書は伝えています。拒まれ、見捨てられる痛みの中に、イエスは自分から入っていった。福音書はそう語ります。',
				'キリスト教が語る希望は、ただ「一人ではない」と自分に言い聞かせることではありません。完全に知られていて、それでも見捨てられていないかもしれない、という希望です。その根拠は気持ちの持ちようではなく、人の拒絶と孤立の底まで降りてきたイエス・キリストにある、とキリスト教は語ります。',
				'すぐに信じる必要はありません。ただ、そういう主張があるということを、知っておいてもらえたらと思います。',
			],
		},
		closingQuestion: '今、誰かに聞いてほしいことがありますか？',
		writingPrompt: 'この問いについて、今考えていることを書いてみてください。',
		invitationLead: 'うまくまとまっていなくても大丈夫です。',
		metaTitle: '孤独について考える | Petalwake Letters',
		metaDescription:
			'誰かと一緒にいても、ひとりだと感じるとき。「知られること」と「見捨てられないこと」について、聖書とイエスの姿から静かに考えます。',
	},
	en: {
		questions: ['When do you feel as though no one truly knows you?'],
		openingReflection: [
			'You can have family, friends, even someone in the same room, and still notice yourself standing a little apart from everyone else.',
			'Loneliness is not always about being alone. For some people it is strongest in a crowded room: laughing along, and yet never having said one true thing. Perhaps you know an evening like that.',
		],
		pause: 'Not being spoken to is different from not being known.',
		secondReflection: [
			'Most of us build a version of ourselves that fits the room. That is not dishonest, exactly. It is how we avoid being rejected. But after enough years, it can become hard to tell which version is the real one.',
			'And somewhere underneath, a quiet assumption: if they saw the parts I keep hidden, they would not stay.',
			'What we are longing for may not be company at all. It may be a place where we do not have to perform.',
		],
		interlude: {
			variant: 'list',
			heading: 'Loneliness has more than one shape',
			items: [
				{ label: 'Being alone', text: 'No one is nearby. Sometimes that is simply quiet, and even welcome.' },
				{ label: 'Lacking connection', text: 'People are around, but none of the relationships feel like somewhere you can rest.' },
				{ label: 'Feeling unseen', text: 'Others see your role or your reputation, and never quite reach you.' },
				{ label: 'Believing the hidden self would not be accepted', text: 'You keep something back, so closeness feels a little dangerous.' },
			],
			outro: 'It is rarely only one. Which of these is closest to yours?',
		},
		bridge: {
			heading: 'A different starting point',
			paragraphs: [
				'The Bible knows human loneliness well. It also begins from a surprising assumption: that before we ever try to be known, someone already knows us.',
				'The writer of Psalm 139 says God knows when he sits and when he stands, and knows his thoughts before they become words. He does not describe this as being watched. He describes it with wonder, because there is nowhere he can go where he has been left behind.',
			],
		},
		scripture: {
			reference: 'Psalm 139:1–12',
			paraphrase: [
				'God has searched me and knows me: when I sit, when I stand, even the thoughts I have not yet spoken. Wherever I go, God’s hand is already there. Even the dark is not dark to God.',
			],
			context: [
				'This is a prayer attributed to David. Awe and relief are mixed together in it, at being known all the way through.',
				'Notice that “known” here does not mean evaluated. You do not have to explain yourself well, or have it sorted out. The psalm quietly suggests that you could begin from the fact that you are already known.',
			],
		},
		furtherReading: ['Psalm 22:1', 'John 4:1–30', 'Isaiah 53:3'],
		christ: {
			heading: 'Jesus is not watching from a distance',
			paragraphs: [
				'The Jesus of the Gospels does not look down on human loneliness from above. On the night he was arrested, his closest friends fled. Within days, the crowd that had welcomed him was calling for his death.',
				'Mark’s Gospel says that on the cross Jesus cried out as one abandoned by God. According to the Gospels, he went into rejection and abandonment personally, and did not only describe them.',
				'The hope Christianity offers is not the habit of telling yourself “I’m not alone.” It is the hope of being completely known and still not discarded. And its ground is not a mood but a person: Jesus Christ, who entered the very bottom of human rejection.',
				'You do not have to believe that quickly. It may be enough to know that this is what Christians claim.',
			],
		},
		closingQuestion: 'Is there something right now that you would like someone to hear?',
		writingPrompt: 'Write whatever has been on your mind about this question.',
		invitationLead: 'It does not need to be organized.',
		metaTitle: 'Loneliness | Petalwake Letters',
		metaDescription:
			'When you feel alone even in company. A quiet reflection on being known without performing, and on how the Bible and Jesus speak to it.',
	},
};
