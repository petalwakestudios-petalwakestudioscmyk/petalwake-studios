import type { Story } from '../types.ts';

export const lightsAlongTheSumida: Story = {
	slug: 'lights-along-the-sumida',
	format: 'narrative',
	featured: false,
	publishedDate: '2025-01-10',
	readingTimeMinutes: 7,
	authorId: 'petalwake',
	topics: ['anxiety', 'home', 'hope'],
	letterTopic: 'anxiety',
	discoverHopeId: 'why-jesus',
	coverImage: {
		src: '/images/letters/topics/letters-anxiety-hero.webp',
		alt: {
			en: 'Misty water reflections under the amber glow of distant bridge lamps',
			ja: '遠い橋の灯りが水面に滲む、夜霧に包まれた川の情景',
		},
	},
	content: {
		ja: {
			title: '隅田川の灯り',
			subtitle: '上京した春の不安、川沿いの夜歩きと温かい麦茶',
			lead: '十九歳の春、地方から東京のアパートに引っ越してきた。窓の外を絶え間なく流れる首都高の音に圧倒され、夜になると心臓が理由もなく激しく鼓動する日々が続いた。',
			metaTitle: '隅田川の灯り | 語り | Petalwake Studios',
			metaDescription: '青年期に経験した不安発作と、隅田川沿いの夜歩き、そして静かな信仰者の隣人との出会いを綴る個人的な記録。',
			contemplationPrompt: '新しい環境や先行きの見えない日々に、胸が締め付けられるような不安を覚えたことはありませんか。',
			blocks: [
				{
					type: 'paragraph',
					text: '六畳一間のアパートの薄い壁越しに、隣人のテレビの音や上の階の足音が響いてくる。東京という街は、何百万もの人間が隣り合って暮らしているのに、なぜこれほどまでに誰もいない荒野のように感じられるのか。引っ越して二週間が過ぎた頃、私は夜になると呼吸が浅くなり、天井を見つめながら夜明けを待つようになった。',
				},
				{
					type: 'paragraph',
					text: 'じっとしていられず、深夜一時を回った頃にサンダルを突っかけて外へ出た。下町のアパートを出て、清澄白河の住宅街を抜け、隅田川テラスへと続くコンクリートの階段を下りる。水面には永代橋の青いイルミネーションと、対岸の高層ビルの白い光が長く尾を引いて揺れていた。',
				},
				{
					type: 'pullquote',
					text: '「急がなくていい。息を吸って、吐いて、それだけで今夜は十分だから。」',
					attribution: '—— 本文より',
				},
				{
					type: 'paragraph',
					text: '川沿いのベンチでうずくまっていると、背後から足音がした。犬の散歩をしていた同じアパートの一階に住む初老の男性だった。会えば会釈をする程度の関係だったが、青ざめた私の顔を見て、彼は何も詮索せず、ただ持っていた水筒から紙コップに湯気の立つ麦茶を注いでくれた。',
				},
				{
					type: 'paragraph',
					text: '「川はね、東京湾までただ流れているだけに見えるけれど、ちゃんと潮の満ち引きがあって、止まっている時なんて一度もないんだよ」と、彼は手すりに手をかけながら穏やかに言った。「不安なときは、心の中で無理に踏ん張らなくていい。ただ、流れていく水のように、今あるものを全部誰かに任せてしまえばいいんだ。」',
				},
				{
					type: 'divider',
				},
				{
					type: 'heading',
					text: '重荷を預けるということ',
				},
				{
					type: 'paragraph',
					text: '後になって知ったのだが、その男性は近所の小さなキリスト教会に通っているクリスチャンだった。彼は私に教会に来るよう強要することも、宗教的な教訓を説くこともなかった。ただ、私が苦しそうにしている夜に、一杯の温かいお茶と、静かな言葉を置いていってくれただけだった。',
				},
				{
					type: 'paragraph',
					text: 'それから何年も経った今、新約聖書のこの言葉を読むたび、あの夜の川風と紙コップの温もりを思い出す。「すべて疲れた人、重荷を負っている人はわたしのもとに来なさい。わたしがあなたがたを休ませてあげます。」',
				},
				{
					type: 'pullquote',
					text: '「すべて疲れた人、重荷を負っている人はわたしのもとに来なさい。わたしがあなたがたを休ませてあげます。」',
					attribution: '—— マタイの福音書 11章28節',
				},
				{
					type: 'paragraph',
					text: '不安が人生から完全に消え去ることはないかもしれない。明日への恐れが胸をかすめる夜は、今でも訪れる。けれど私は知っている。真っ暗な夜の川辺でも、見知らぬ誰かの差し出した麦茶の温もりを通して、神の慈しみは確かに届くのだということを。',
				},
			],
		},
		en: {
			title: 'Lights Along the Sumida',
			subtitle: 'The panic of an unfamiliar spring, river walks, and warm barley tea',
			lead: 'In the spring I turned nineteen, I relocated from the countryside into a rented apartment in eastern Tokyo. Overwhelmed by the constant drone of expressways, my heart would pound uncontrollably in the dark.',
			metaTitle: 'Lights Along the Sumida | Narrative | Petalwake Studios',
			metaDescription: 'A personal narrative on youthful panic, nighttime walks along the Sumida River, and finding unexpected grace through an elderly neighbor’s quiet presence.',
			contemplationPrompt: 'Have you ever found yourself in an unfamiliar place where anxiety caught your breath in the dark?',
			blocks: [
				{
					type: 'paragraph',
					text: 'Through the thin drywall of my small six-mat apartment, the murmur of strangers’ televisions and floorboards creaking overhead was constant. How could a metropolis of fourteen million souls standing shoulder to shoulder feel like such a desolating wilderness? Two weeks after arriving, my chest constricted whenever night fell, and I spent hours staring at the ceiling waiting for the sun.',
				},
				{
					type: 'paragraph',
					text: 'Unable to remain indoors, I slipped on worn sandals past one in the morning. Leaving the apartment behind, I hurried through quiet backstreets in Kiyosumi-Shirakawa down to the stone promenade of the Sumida River. Across the black water, the blue suspension cables of Eitai Bridge and distant skyscrapers cast shivering ribbons of amber light.',
				},
				{
					type: 'pullquote',
					text: '"You do not have to rush. Inhale, exhale. That is enough for tonight."',
					attribution: '— From the narrative',
				},
				{
					type: 'paragraph',
					text: 'As I sat trembling on a wooden bench, footsteps approached from behind. It was an elderly gentleman from the ground-floor corner unit of my building walking his retriever. We had exchanged nothing more than polite nods in the stairwell, but seeing my pale face, he asked no probing questions. Instead, he unscrewed a thermos and poured steaming barley tea into a paper cup.',
				},
				{
					type: 'paragraph',
					text: '"The river looks like it merely rushes out to the bay," he remarked quietly, resting both hands on the railing. "Yet it follows the ocean tide twice a day without haste. When panic comes, you do not have to conquer it by force of will. Like running water, you are allowed to release the whole weight into someone else’s care."',
				},
				{
					type: 'divider',
				},
				{
					type: 'heading',
					text: 'The Freedom of Releasing the Weight',
				},
				{
					type: 'paragraph',
					text: 'Only months later did I discover that this neighbor was a quiet Christian attending a modest neighborhood church nearby. He never handed me a pamphlet or pressured me with doctrine. On the night when I could barely draw breath, he simply offered hot tea and a presence free of judgment.',
				},
				{
					type: 'paragraph',
					text: 'Years later, whenever I encounter these words in the Gospel of Matthew, the river breeze and the heat of that paper cup return vividly to memory: "Come to me, all who labor and are heavy laden, and I will give you rest."',
				},
				{
					type: 'pullquote',
					text: '"Come to me, all who labor and are heavy laden, and I will give you rest."',
					attribution: '— Matthew 11:28',
				},
				{
					type: 'paragraph',
					text: 'Anxiety may not vanish from human life once and for all; nights when the future feels uncertain still visit my doorstep. But I carry this quiet knowledge: even by a dark and unfamiliar river, through the unhurried warmth of an ordinary neighbor, God’s tender mercy finds a way to reach us.',
				},
			],
		},
	},
};
