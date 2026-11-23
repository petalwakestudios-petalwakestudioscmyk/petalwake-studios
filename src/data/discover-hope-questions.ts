import type { ContactTopic } from '../lib/contact-contract';

export interface DiscoverHopeQuestion {
	id: string;
	topic: ContactTopic;
	ja: {
		question: string;
		shortAnswer: string;
		detail: string;
		scripture?: string;
	};
	en: {
		question: string;
		shortAnswer: string;
		detail: string;
		scripture?: string;
	};
}

export const DISCOVER_HOPE_QUESTIONS: readonly DiscoverHopeQuestion[] = [
	{
		id: 'is-god-real',
		topic: 'faith',
		ja: {
			question: '神様は本当にいる？',
			shortAnswer:
				'キリスト教が語る「神（創造主）」は、自然界の八百万の神々や人間の願望が作り出した概念ではなく、宇宙とすべての命を造り、あなた一人を人格的に知っておられるお方です。',
			detail:
				'世界の秩序や美しさ、そして私たちの心の奥にある「愛されたい」「本当に意味のある生を生きたい」「正しいことと悪の区別がある」という感覚は、偶然の物質だけでは説明しきれない手がかりです。聖書は、その創造主が遠い抽象的な存在にとどまらず、歴史のなかにイエス・キリストとして現れてくださったと語ります。',
			scripture: '詩編 19編2節・使徒言行録 17章24–28節',
		},
		en: {
			question: 'Is God really there?',
			shortAnswer:
				'In Christian faith, God is not a vague force or one spirit among many in nature, but the personal Creator who made the universe and knows you by name.',
			detail:
				'The beauty and order of the world, alongside our deep longing for love, meaning, justice, and forgiveness, point beyond blind chance. Scripture teaches that our Creator did not remain distant or unknowable, but stepped into human history in the person of Jesus Christ.',
			scripture: 'Psalm 19:1 · Acts 17:24–28',
		},
	},
	{
		id: 'why-jesus',
		topic: 'jesus',
		ja: {
			question: 'なぜイエス？',
			shortAnswer:
				'イエスは「私たちが自分の力で神の基準に到達する道」を示しただけではなく、届かない私たちのところへ神ご自身の側から来てくださった方だからです。',
			detail:
				'多くの教えは「こうすれば救われる・高められる」という人間の努力を説きます。しかしイエス・キリストは、私たちが弱さや罪を抱えたままのときに、私たちの身代わりとして十字架で痛みと裁きを引き受け、死から復活されました。自分の点数や頑張りで神に認められるのではなく、イエスの愛と恵みによって無償で受け入れられる道を開かれたのがイエスです。',
			scripture: 'ローマの信徒への手紙 5章8節・ヨハネによる福音書 14章6節',
		},
		en: {
			question: 'Why Jesus?',
			shortAnswer:
				'Because Jesus did not merely give moral advice for climbing up to God; in Him, God came down to meet us where we could not rescue ourselves.',
			detail:
				'While human systems often ask us to prove our worth through performance, Jesus lived the sinless life we could not live, bore our guilt and shame on the cross, and rose bodily from the dead so that forgiveness and new life could be given as a gift of grace.',
			scripture: 'Romans 5:8 · John 14:6',
		},
	},
	{
		id: 'what-is-christianity',
		topic: 'faith',
		ja: {
			question: 'キリスト教って何？',
			shortAnswer:
				'キリスト教の中心は、特定の国の文化や厳しい規則のリストではなく、創造主である神と、イエス・キリストを通して回復される「生きた関係」です。',
			detail:
				'日本では「西洋の宗教」「真面目で完璧な人が入るもの」という印象を持たれることがありますが、聖書の出発点は中東の歴史であり、そのメッセージはすべての文化・すべての人に開かれています。不完全で傷ついた人間が、イエス・キリストによる赦しと新しい命を受け取り、神と隣人を愛しながら歩んでいく道です。',
			scripture: 'エフェソの信徒への手紙 2章8–9節',
		},
		en: {
			question: 'What is Christianity at its heart?',
			shortAnswer:
				'At its heart, Christianity is not Western culture or a checklist of rules, but a restored relationship with our Creator through Jesus Christ.',
			detail:
				'It is the good news that imperfect, hurting people do not have to earn God’s favor through moral perfection. Through Jesus’ death and resurrection, we are forgiven by grace and invited into a life of truth, love, and lasting hope.',
			scripture: 'Ephesians 2:8–9',
		},
	},
	{
		id: 'what-is-the-bible',
		topic: 'bible',
		ja: {
			question: '聖書って何？',
			shortAnswer:
				'聖書は、約1500年以上にわたり多様な背景を持つ著者たちを通して記された、66巻（旧約39巻・新約27巻）からなる一冊の大きな物語です。',
			detail:
				'世界の創造、人間の誇りと破れ、苦しみや疑問を抱える人々の祈り（詩編など）、そして約束された救い主イエス・キリストの生涯・十字架・復活から、やがてすべての涙が拭われる新しい創造の希望までが一貫して描かれています。初めて読む方には、イエスの生涯を記した「マルコによる福音書」や「ルカによる福音書」から読むことをおすすめしています。',
			scripture: 'テモテへの手紙二 3章16–17節',
		},
		en: {
			question: 'What is the Bible?',
			shortAnswer:
				'The Bible is a library of 66 books written over centuries that together tell one unified story of creation, human brokenness, and redemption through Jesus.',
			detail:
				'It includes history, honest poetry of grief and hope (the Psalms), wisdom, prophecy, and eyewitness accounts of Jesus’ life, death, and resurrection. If you are reading for the first time, the Gospel of Mark or the Gospel of Luke is a gentle place to start.',
			scripture: '2 Timothy 3:16–17',
		},
	},
	{
		id: 'hurt-by-religion',
		topic: 'faith',
		ja: {
			question: '宗教で傷ついたことがある',
			shortAnswer:
				'宗教的な団体や指導者、強い同調圧力や金銭要求、心ない言葉によって傷ついた経験があるなら、警戒されるのは当然のことです。',
			detail:
				'日本でも、宗教の名を借りた支配や搾取、恐怖による縛りが多くの痛みを生んできました。聖書のなかのイエスご自身も、人々の肩に重い荷物を載せながら助けようとしない偽善的な宗教指導者たちを誰よりも厳しく批判し、傷ついた人々に優しく寄り添われました。Petalwake Studiosは特定の教団への勧誘や献金の要求、個人の自由を奪うような関わりを一切行いません。',
			scripture: 'マタイによる福音書 23章4節・マタイによる福音書 11章28–30節',
		},
		en: {
			question: 'What if I have been hurt by religion?',
			shortAnswer:
				'If you have experienced manipulation, financial exploitation, spiritual pressure, or hypocrisy in the name of religion, your caution makes complete sense.',
			detail:
				'In the Gospels, Jesus reserved His strongest rebuke for religious leaders who weighed people down or used faith for control, while treating the wounded and excluded with deep tenderness. Petalwake never asks for money, membership, or blind compliance.',
			scripture: 'Matthew 23:4 · Matthew 11:28–30',
		},
	},
	{
		id: 'cannot-believe',
		topic: 'faith',
		ja: {
			question: '神様を信じられない',
			shortAnswer:
				'今すぐ信じることができなくても、責められることはありません。信仰は、無理に自分を納得させて作るものではないからです。',
			detail:
				'苦しみや理不尽な出来事を見るとき、あるいは目に見えないものを前にしたとき、「信じられない」と感じるのは自然な反応です。イエスの弟子であったトマスも、復活したイエスを自分の目で見るまでは信じられないと正直に語りました。疑問を持ったまま考え続けることも、誠実な歩みのひとつです。',
			scripture: 'ヨハネによる福音書 20章24–29節',
		},
		en: {
			question: 'What if I cannot believe right now?',
			shortAnswer:
				'You are not scolded here for finding it hard to believe. Genuine faith is never built by forcing yourself to pretend.',
			detail:
				'Even one of Jesus’ closest disciples, Thomas, openly said he could not believe in the resurrection until he saw for himself—and the risen Jesus met him with patience rather than rejection. Taking time to think, question, and observe is welcome.',
			scripture: 'John 20:24–29',
		},
	},
	{
		id: 'what-is-prayer',
		topic: 'prayer',
		ja: {
			question: '祈りって何？',
			shortAnswer:
				'祈りとは、特別な宗教用語や正しい作法を並べることではなく、あなたを造られた神にそのままの心で語りかけることです。',
			detail:
				'「助けてください」「寂しいです」「あなたが本当にいるなら教えてください」という一言も、立派な祈りです。言葉が出てこない夜は、ただため息をつくだけでも、神はその心の声を知っておられると聖書は語っています。',
			scripture: '詩編 62編9節・ローマの信徒への手紙 8章26節',
		},
		en: {
			question: 'What is prayer?',
			shortAnswer:
				'Prayer is not performing religious formulas or polished words; it is speaking honestly to the God who made you.',
			detail:
				'A simple “help me,” “I feel alone tonight,” or “if You are there, show me” is a real prayer. Scripture even says that when we do not know what words to pray, God understands the unspoken groaning of the heart.',
			scripture: 'Psalm 62:8 · Romans 8:26',
		},
	},
	{
		id: 'can-i-talk-without-believing',
		topic: 'life',
		ja: {
			question: '信じていなくても話していい？',
			shortAnswer:
				'はい、もちろんです。クリスチャンでなくても、これから信じるつもりがなくても、手紙やLINEをお送りいただけます。',
			detail:
				'作品の感想だけでも、日々の孤独や疲れについてでも、素朴な疑問でも構いません。対話のなかで信仰を押しつけたり、教会へ行くよう迫ったりすることはなく、いつでもやり取りを終えることができます。',
		},
		en: {
			question: 'Is it okay to reach out even if I do not believe?',
			shortAnswer:
				'Yes, completely. You do not need to be a Christian or plan to become one in order to write a Letter or message us on LINE.',
			detail:
				'Whether you want to share a thought about a film or manga, talk about a heavy season of life, or ask a question without commitment, we will listen with respect and never pressure you.',
		},
	},
];
