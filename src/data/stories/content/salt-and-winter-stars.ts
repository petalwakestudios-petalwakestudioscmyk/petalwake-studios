import type { Story } from '../types.ts';

export const saltAndWinterStars: Story = {
	slug: 'salt-and-winter-stars',
	format: 'essay',
	featured: false,
	collectionId: 'beyond-the-night',
	publishedDate: '2025-02-01',
	readingTimeMinutes: 5,
	authorId: 'tachibana',
	topics: ['loneliness', 'belonging', 'meaning'],
	letterTopic: 'loneliness',
	discoverHopeId: 'is-god-real',
	coverImage: {
		src: '/images/letters/topics/letters-loneliness-hero.webp',
		alt: {
			en: 'A lone light by the water edge under an expansive night sky',
			ja: '広大な夜空の下、水辺に小さく灯るひと筋の光',
		},
	},
	content: {
		ja: {
			title: '塩と冬の星',
			subtitle: '三陸の海辺、孤独の深さと数えられた髪の毛',
			lead: '十二月の冷え込む夜、三陸の小さな漁港を歩いた。風はかすかに潮の香りを運び、頭上には言葉を失うほど無数の星々が凍りついたように瞬いていた。',
			metaTitle: '塩と冬の星 | 物語 | Petalwake Studios',
			metaDescription: '冬の海辺で感じる孤独と、広大な宇宙のなかで一人ひとりを知っておられる神の優しさを綴る随筆。',
			contemplationPrompt: '大勢のなかにいても、あるいは一人でいる夜、ふと自分が誰からも忘れられているように感じたことはありませんか。',
			blocks: [
				{
					type: 'paragraph',
					text: '東京の満員電車に揺られているときよりも、海辺の暗闇にひとりで立っているときのほうが、不思議と孤独の輪郭が柔らかく感じられることがある。都会の雑踏で覚える孤立感は針のように肌を刺すが、波の音と冬の星空が包む沈黙は、どこか深い器のように私を受け止めてくれるからかもしれない。',
				},
				{
					type: 'paragraph',
					text: '見上げれば、アンドロメダのあたりまで星屑が帯のように連なっている。何億もの光年を隔てた光の粒。その途方もない広がりを前にするとき、人間の存在はあまりにも小さく、一瞬の塵のように思えてしまう。「私という存在が消えても、この世界は何事もなかったように巡り続けるのではないか」という不安は、現代を生きる私たちが幾度となく通り過ぎる影だ。',
				},
				{
					type: 'pullquote',
					text: '「星の数を数え、そのすべてに名をつけるお方が、なぜ私の名前を忘れるだろうか。」',
					attribution: '—— 本文より',
				},
				{
					type: 'paragraph',
					text: 'しかし、聖書を開くとき、そこには冷淡な天文学の数字とはまったく異なる言葉が待っている。神は天の星を一つひとつ呼び出し、そのすべてに名を与えられた（詩篇 147:4）。そしてその同じ創造主が、地上の名もない人間の一人ひとりに向かって「あなたの髪の毛までも、一本残らず数えられている」と語りかける。',
				},
				{
					type: 'divider',
				},
				{
					type: 'heading',
					text: '砂粒ほどの命を見つめる眼差し',
				},
				{
					type: 'paragraph',
					text: '冬の浜辺で足元に目を落とすと、砕けた貝殻と黒い小石が、冷たい波打ち際に濡れて光っている。波が引くたび、小さな砂粒がサラサラと音を立てて位置を変える。人間にとって砂の一粒は数える価値のないものだ。だが、神にとって価値のない人間はひとりもいない。',
				},
				{
					type: 'paragraph',
					text: '孤独とは、自分が誰からも求められていないという痛みのことだ。しかしキリストの十字架が語っているのは、その孤独の底に、神ご自身が降り立ってくださったという事実だ。「わが神、わが神、どうしてわたしをお見捨てになったのですか」と叫ばれたイエスは、私たちが味わうあらゆる拒絶と孤立のどん底を、身をもって知っておられる。',
				},
				{
					type: 'pullquote',
					text: '「あなたがたの髪の毛さえも、すべて数えられています。恐れることはありません。」',
					attribution: '—— ルカの福音書 12章7節',
				},
				{
					type: 'paragraph',
					text: '防波堤の先端に腰を下ろし、冷えた指先をポケットに入れた。遠くで船のエンジンの低い唸りが聞こえる。誰も私の名前を呼んでいなくても、この冷たい夜気の中で、私が息をしていることを確かに知っている方がいる。それだけで、今夜を歩き通すための小さな火種が、胸の奥に灯るような気がした。',
				},
			],
		},
		en: {
			title: 'Salt and Winter Stars',
			subtitle: 'A Sanriku shoreline, the depth of solitude, and the counted hairs of our head',
			lead: 'On a freezing December night, I walked along a small fishing harbor on the Sanriku coast. The sea breeze carried the faint trace of salt, and above, stars sparkled as if frozen into the dark velvet sky.',
			metaTitle: 'Salt and Winter Stars | Stories | Petalwake Studios',
			metaDescription: 'A reflective essay on coastal solitude, feeling small beneath winter constellations, and the God who knows every solitary life by name.',
			contemplationPrompt: 'Have you ever felt unseen or forgotten, even when standing in a crowded room?',
			blocks: [
				{
					type: 'paragraph',
					text: 'Strangely enough, standing alone in the darkness beside the ocean feels gentler than being jostled on a crowded morning train in Tokyo. The loneliness of city crowds pricks like needles; but the quiet expanse framed by rhythmic breakers and winter constellations receives a person like a deep, patient vessel.',
				},
				{
					type: 'paragraph',
					text: 'Looking upward, countless stars drift in a frosty band toward Andromeda—light that crossed millions of years to touch this shore. In the presence of such scale, human existence can feel devastatingly minor, a momentary breath of dust. The fear that our disappearance would leave no mark on the world is a shadow almost every modern person knows.',
				},
				{
					type: 'pullquote',
					text: '"Could the One who counts the stars and calls each by name ever lose track of yours?"',
					attribution: '— From the essay',
				},
				{
					type: 'paragraph',
					text: 'Yet when opening Scripture, one finds a voice entirely different from the cold statistics of astrophysics. The Creator who numbers the stars and summons each by name (Psalm 147:4) is the very same Father who whispers to ordinary mortals: "Even the hairs of your head are all numbered."',
				},
				{
					type: 'divider',
				},
				{
					type: 'heading',
					text: 'A Gaze That Reaches the Dust',
				},
				{
					type: 'paragraph',
					text: 'Casting my eyes to the gravel, shards of seashells and dark volcanic pebbles glistened in the foam. With every retreating wave, tiny grains of sand shifted with a soft hiss. To us, an individual grain of sand holds no consequence. To God, no human soul is insignificant.',
				},
				{
					type: 'paragraph',
					text: 'Solitude is the ache of believing that no one is truly looking for you. But what the cross of Christ reveals is that into the absolute bottom of human abandonment, God Himself stepped down. When Jesus cried out, "My God, my God, why have you forsaken me?", He entered the deepest cellar of rejection so that we would never have to be alone in our darkness.',
				},
				{
					type: 'pullquote',
					text: '"Even the hairs of your head are all numbered. Fear not, therefore; you are of more value than many sparrows."',
					attribution: '— Luke 12:7',
				},
				{
					type: 'paragraph',
					text: 'I sat at the end of the breakwater, burying cold hands into my coat pockets. Far across the bay, the low drone of a trawler engine hummed in the dark. Even if no earthly voice called my name tonight, there is One who knows every breath I take in this freezing air. And that quiet certainty was enough to light a small flame against the night.',
				},
			],
		},
	},
};
