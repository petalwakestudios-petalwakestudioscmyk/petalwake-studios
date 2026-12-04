import type { ContactTopic } from '../lib/contact-contract';

export interface ForTonightFeelingState {
	id: string;
	topic: ContactTopic;
	ja: {
		label: string;
		reflection: string;
		scriptureQuote: string;
		scriptureReference: string;
		scriptureNote: string;
		prayer: string;
	};
	en: {
		label: string;
		reflection: string;
		scriptureQuote: string;
		scriptureReference: string;
		scriptureNote: string;
		prayer: string;
	};
}

export const FOR_TONIGHT_FEELINGS: readonly ForTonightFeelingState[] = [
	{
		id: 'cannot-sleep',
		topic: 'anxiety_loneliness',
		ja: {
			label: '眠れない',
			reflection:
				'夜が深まるほど、昼間は押し込めていた考えや不安が大きく見えることがあります。今夜、無理に頭を空っぽにしようとしなくても大丈夫です。眠れない夜も、あなたはここにいていいのです。',
			scriptureQuote: "平安のうちに、私は身を横たえ、眠ります。／主よ、あなただけが、私を／安らかに住まわせてくださいます。",
			scriptureReference: '『聖書 聖書協会共同訳』詩編 4編9節',
			scriptureNote: '夜の不安のなかで、自分の力ではなく神の守りに身を委ねた古い詩人の言葉です。',
			prayer: '「神様、頭が休まらず眠れない夜です。今夜抱えている気がかりを、少しのあいだあなたの手に預けます。私の心に静けさを与えてください。」',
		},
		en: {
			label: 'I cannot sleep',
			reflection:
				'The deeper the night becomes, the louder daytime worries can feel. You do not have to force your mind to go blank right now. Even in a sleepless hour, you are allowed to simply rest here.',
			scriptureQuote: '“I will both lie down and sleep in peace, for you alone, LORD, make me live in safety.”',
			scriptureReference: 'Psalm 4:8 (CSB)',
			scriptureNote: 'An ancient nighttime psalm spoken when safety and rest felt out of reach.',
			prayer: '“God, my mind will not settle down tonight. Help me set down what I cannot solve before morning, and give my heart a place to rest.”',
		},
	},
	{
		id: 'exhausted',
		topic: 'expectations',
		ja: {
			label: '疲れた',
			reflection:
				'誰かの期待に応え続け、ちゃんとしているふりを続けるのは、目に見えないほど心をすり減らします。今夜は「もっと頑張る」ことを一度脇に置いて、ただ息をつく時間にしてください。',
			scriptureQuote: "すべて重荷を負って苦労している者は、私のもとに来なさい。あなたがたを休ませてあげよう。",
			scriptureReference: '『聖書 聖書協会共同訳』マタイによる福音書 11章28節',
			scriptureNote: 'イエスは「もっと強くなりなさい」ではなく、「疲れたままここへ来なさい」と招かれました。',
			prayer: '「神様、もう頑張る力が残っていません。強く見せようとするのをやめられるよう、今の私の疲れをそのまま受け止めてください。」',
		},
		en: {
			label: 'I am exhausted',
			reflection:
				'Meeting everyone’s expectations and holding yourself together all day takes an invisible toll. Tonight, you do not have to try harder. Let yourself stop and breathe.',
			scriptureQuote: '“Come to me, all of you who are weary and burdened, and I will give you rest.”',
			scriptureReference: 'Matthew 11:28 (CSB)',
			scriptureNote: 'Jesus did not ask weary people to become stronger first; He invited them to come while still tired.',
			prayer: '“God, I have very little strength left tonight. Meet me in this exhaustion without asking me to pretend I am strong.”',
		},
	},
	{
		id: 'want-someone-to-listen',
		topic: 'life',
		ja: {
			label: '誰かに聞いてほしい',
			reflection:
				'アドバイスや正解が欲しいわけではなく、ただ「そうだったんだね」と誰かに受け止めてほしい夜があります。うまくまとまらない言葉でも、その痛みや思いには大切な重みがあります。',
			scriptureQuote: "主は心の打ち砕かれた者に寄り添い／霊の砕かれた者を救い出す。",
			scriptureReference: '『聖書 聖書協会共同訳』詩編 34編19節',
			scriptureNote: '聖書が語る神は、遠くから採点する方ではなく、痛む心のすぐそばに近づかれる方です。',
			prayer: '「神様、誰にも言えずにいるこの思いを、どうかあなたが聞いてください。言葉にならない部分も、あなたが知っていてくださいますように。」',
		},
		en: {
			label: 'I want someone to listen',
			reflection:
				'Sometimes we do not need advice or a quick fix—only someone to hear what has been sitting in our chest. Even unfinished thoughts matter.',
			scriptureQuote: '“The LORD is near the brokenhearted; he saves those crushed in spirit.”',
			scriptureReference: 'Psalm 34:18 (CSB)',
			scriptureNote: 'Scripture describes God not as a distant judge keeping score from afar, but as One who draws near to the hurting.',
			prayer: '“God, please hear what I have not been able to say out loud. Even the parts I cannot explain, You already know.”',
		},
	},
	{
		id: 'do-not-want-to-see-anyone',
		topic: 'anxiety_loneliness',
		ja: {
			label: '誰にも会いたくない',
			reflection:
				'人と関わること自体がつらく、すべての連絡や視線から離れてしまいたい夜もあります。ここで誰かと無理につながる必要はありません。一人で過ごす時間も守られていいのです。',
			scriptureQuote: "私の魂はただ神に向かって沈黙する。／私の救いは神から。",
			scriptureReference: '『聖書 聖書協会共同訳』詩編 62編2節',
			scriptureNote: '無理に言葉を紡がなくても、沈黙のままで神の前にいることができます。',
			prayer: '「神様、今は人と話す元気がありません。誰の目も気にしなくていい場所で、私の心を守ってください。」',
		},
		en: {
			label: 'I do not want to see anyone',
			reflection:
				'There are nights when even kind interaction feels overwhelming and you want to step away from every expectation and gaze. You do not have to talk to anyone here tonight.',
			scriptureQuote: '“I am at rest in God alone; my salvation comes from him.”',
			scriptureReference: 'Psalm 62:1 (CSB)',
			scriptureNote: 'In the Hebrew text, “at rest” carries the sense of quiet stillness before God—no forced words required.',
			prayer: '“God, I do not have the energy for people tonight. Let this silence be a safe place to rest without hiding.”',
		},
	},
	{
		id: 'blaming-myself',
		topic: 'life',
		ja: {
			label: '自分を責めてしまう',
			reflection:
				'「あのとき別の選択をしていれば」「自分がダメだからだ」と、夜になるほど自分を責める声が強くなることがあります。過ちへの後悔と、自分自身の存在価値を否定することは同じではありません。',
			scriptureQuote: "主は憐れみ深く、恵みに満ち／怒るに遅く、慈しみに富む。",
			scriptureReference: '『聖書 聖書協会共同訳』詩編 103編8節',
			scriptureNote: 'イエス・キリストにある赦しは、「自分を罰し続けること」ではなく、神のあわれみを受け取ることから始まります。',
			prayer: '「神様、自分への厳しい責めから今夜私を休ませてください。私の弱さも失敗も知ったうえで注がれる、あなたのあわれみを教えてください。」',
		},
		en: {
			label: 'I keep blaming myself',
			reflection:
				'Late at night, self-accusation can replay every mistake on a loop. Honest regret over what went wrong is different from condemning your entire existence.',
			scriptureQuote: '“The LORD is compassionate and gracious, slow to anger and abounding in faithful love.”',
			scriptureReference: 'Psalm 103:8 (CSB)',
			scriptureNote: 'Christian hope is not grounded in punishing ourselves enough to deserve peace, but in receiving God’s mercy.',
			prayer: '“God, silence the voice that keeps condemning me tonight. Help me bring my regrets to Your mercy instead of carrying them alone.”',
		},
	},
	{
		id: 'cannot-forgive',
		topic: 'life',
		ja: {
			label: '誰かを赦せない',
			reflection:
				'深く傷つけられたとき、「すぐに赦さなければ」と自分を追い詰める必要はありません。受けた傷の痛みを認めることは悪いことではなく、赦しとは傷をなかったことにすることでも、危険な関係に戻ることでもありません。',
			scriptureQuote: "主よ、あなたは苦しむ人の願いを／聞いてくださいました。／彼らの心を確かなものとし／耳を傾けてくださいます。\nみなしごと虐げられた人のために裁き／この地の人が／二度と脅かされることがありませんように。",
			scriptureReference: '詩編 10編17–18節（『聖書 聖書協会共同訳』）',
			scriptureNote: '神は不正や傷を軽く扱われません。赦せないほどの痛みも、そのまま神の前に打ち明けることができます。',
			prayer: '「神様、私にはまだ赦せない傷があります。無理にきれいな心を作れません。どうかこの痛みと怒りを、あなたの正しい御手のうちに受け止めてください。」',
		},
		en: {
			label: 'I cannot forgive someone',
			reflection:
				'When you have been deeply wronged, forcing yourself to pretend it did not hurt is not healing. Acknowledging real harm is honest, and forgiveness never means excusing abuse or returning to danger.',
			scriptureQuote: '“LORD, you have heard the desire of the humble; you will strengthen their hearts. You will listen carefully…”',
			scriptureReference: 'Psalm 10:17 (CSB)',
			scriptureNote: 'God does not treat injustice lightly; you can bring raw, unresolved hurt honestly before Him.',
			prayer: '“God, this wound still hurts, and I cannot pretend otherwise. Hold both my pain and what was done to me in Your hands tonight.”',
		},
	},
	{
		id: 'unsure-about-god',
		topic: 'faith',
		ja: {
			label: '神様がいるのかわからない',
			reflection:
				'「神様が本当にいるのかわからない」「信じたい気持ちと疑う気持ちの両方がある」——そう感じるのは、とても自然で誠実なことです。確信がなければここにいてはいけない、ということは決してありません。',
			scriptureQuote: "その子の父親はすぐに叫んだ。「信じます。信仰のない私をお助けください。」",
			scriptureReference: '『聖書 聖書協会共同訳』マルコによる福音書 9章24節',
			scriptureNote: '聖書のなかでも、イエスの前に進み出た父親が「信じきれない自分」を正直に打ち明け、イエスはその人を受け止められました。',
			prayer: '「もし神様、あなたが本当におられるなら、どうか私の心にも分かるように、あなたのことを教えてください。」',
		},
		en: {
			label: 'I do not know if God is there',
			reflection:
				'Wondering whether God is real—or feeling both curiosity and doubt at the same time—is honest. You do not need certainty before you are allowed to pause here.',
			scriptureQuote: '“Immediately the father of the boy cried out, ‘I do believe; help my unbelief!’”',
			scriptureReference: 'Mark 9:24 (CSB)',
			scriptureNote: 'Even in the Gospels, Jesus welcomed a father who admitted his doubt in the very middle of his prayer.',
			prayer: '“God, if You are truly there and if You know me, help me see what is true.”',
		},
	},
];
