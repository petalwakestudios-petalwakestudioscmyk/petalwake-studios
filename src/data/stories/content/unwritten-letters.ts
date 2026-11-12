import type { Story } from '../types.ts';

export const unwrittenLetters: Story = {
	slug: 'unwritten-letters',
	format: 'poetry',
	featured: false,
	collectionId: 'beyond-the-night',
	publishedDate: '2025-01-20',
	readingTimeMinutes: 3,
	authorId: 'sm',
	topics: ['wounds', 'forgiveness', 'regret'],
	letterTopic: 'forgiveness',
	discoverHopeId: 'what-is-the-gospel',
	coverImage: {
		src: '/images/letters/topics/letters-wounds-hero.webp',
		alt: {
			en: 'A quiet path winding through shadows into gentle morning light',
			ja: '木々の影を通り抜け、柔らかな朝の光へと続く小道',
		},
	},
	content: {
		ja: {
			title: '書かれなかった手紙',
			subtitle: '改札の別れ、言えなかった言葉と赦しの静けさ',
			lead: '駅のホームで飲み込んだ言葉、引き出しの奥で白紙のまま黄ばんでいった便箋。言えなかったすべての思いを、静かにすくい上げる詩。',
			metaTitle: '書かれなかった手紙 | 詩 | Petalwake Studios',
			metaDescription: '伝えられなかった言葉、心の傷、そしてキリストの赦しをめぐる静かな詩篇。言葉にならなかった痛みに寄り添います。',
			contemplationPrompt: '言えなかったことや、誰かを許すことができずに握りしめてきた痛みはありますか。',
			blocks: [
				{
					type: 'paragraph',
					text: '自動改札を抜けるとき\n鳴り響く警告音に混じって\n胸の奥で小さな紙片がちぎれたような音がした\n\n「ごめんね」と言えばよかったのか\nそれとも「ありがとう」だったのか\n冷たい風が階段を吹き抜け\n言葉は喉の奥で小石のように固まっていた',
				},
				{
					type: 'paragraph',
					text: '引き出しの底に眠る便箋は\nペン先が触れることなく年を重ね\n白い余白のまま\n黄昏の光を吸い込んでいる\n\n人間が最も多く書く手紙は\n誰の郵便受けにも届かない\n胸の深みでつぶやかれ\nそのまま消えていく祈りだ',
				},
				{
					type: 'pullquote',
					text: '「言えなかったことのすべてを、あなたよりも先に知っておられる方がいる。」',
					attribution: '—— 本文より',
				},
				{
					type: 'divider',
				},
				{
					type: 'paragraph',
					text: '傷つけた記憶も\n傷つけられた痛恨も\n私たちは抱えたまま歩き続ける\n赦すことは、なかったことにすることではなく\n重すぎる荷物を\n別の御手のひらに預けることだと知るまで',
				},
				{
					type: 'paragraph',
					text: '夕映えの十字架の下で\n届かなかった手紙の封が\n音もなく静かに解かれていく\n\n神は言われる\n「わたしがあなたの沈黙を読んだ」と\n「あなたが飲み込んだ言葉のすべてを\nわたしは抱きとめた」と',
				},
				{
					type: 'pullquote',
					text: '「主は心の打ち砕かれた者を癒やし、その傷を包まれる。」',
					attribution: '—— 詩篇 147篇3節',
				},
			],
		},
		en: {
			title: 'Unwritten Letters',
			subtitle: 'Partings at ticket gates, unspoken words, and the quiet of forgiveness',
			lead: 'Words swallowed at crowded train platforms; stationery that yellowed in the bottom of a desk drawer. Verses for the prayers that never found a voice.',
			metaTitle: 'Unwritten Letters | Poetry | Petalwake Studios',
			metaDescription: 'A quiet poetic reflection on words left unspoken, unresolved sorrow, and the healing found in Christ’s forgiveness.',
			contemplationPrompt: 'Is there an apology or a wound you have held inside for years, unable to release?',
			blocks: [
				{
					type: 'paragraph',
					text: 'Passing through the ticket gate,\namidst the chime of warning bells and hurry,\na faint tearing sound echoed within the chest—\nlike paper giving way along an old fold.\n\nShould it have been "I am sorry"?\nOr simply "Thank you for walking with me"?\nThe station draft swept up the cold stairs,\nand the syllables hardened like pebbles in the throat.',
				},
				{
					type: 'paragraph',
					text: 'The stationery sleeping at the bottom of the drawer\ngrew pale amber with the passing seasons,\nuntouched by ink,\nquietly absorbing the twilight through the window.\n\nThe letters we write most often\nare never slid into a street-corner postbox;\nthey are the murmurings whispered into midnight pillows,\nprayers that evaporate before they find a shape.',
				},
				{
					type: 'pullquote',
					text: '"There is One who read every word you were never able to speak."',
					attribution: '— From the poem',
				},
				{
					type: 'divider',
				},
				{
					type: 'paragraph',
					text: 'Both the memory of wounding someone\nand the sting of being wounded\nwe carry in silence until we learn\nthat forgiveness is not pretending nothing broke,\nbut handing the crushing debt\ninto stronger, pierced hands.',
				},
				{
					type: 'paragraph',
					text: 'Beneath the shadow of the cross at evening,\nthe envelopes that never arrived\nare gently unsealed in the quiet.\n\nAnd the Father whispers:\n"I heard your silence.\nEvery sentence you swallowed in sorrow,\nI have held against my heart."',
				},
				{
					type: 'pullquote',
					text: '"He heals the brokenhearted and binds up their wounds."',
					attribution: '— Psalm 147:3',
				},
			],
		},
	},
};
