import type { LettersTopicMeta, LettersTopicSlug } from './types.ts';

const IMAGE_BASE = '/images/letters/topics';

const topic = (meta: Omit<LettersTopicMeta, 'image'> & {
	image: Omit<LettersTopicMeta['image'], 'src'>;
}): LettersTopicMeta => ({
	...meta,
	image: { ...meta.image, src: `${IMAGE_BASE}/letters-${meta.slug}-hero.webp` },
});

/**
 * Language-independent facts for the twelve Letters topics, in directory order.
 * Titles, subtitles and alt text follow the editorial brief; long-form copy lives in ./content.
 */
export const LETTERS_TOPIC_META: LettersTopicMeta[] = [
	topic({
		slug: 'loneliness',
		title: { ja: '孤独', en: 'Loneliness' },
		subtitle: {
			ja: '誰かと一緒にいても、ひとりだと感じるとき。',
			en: 'When you feel alone, even when you’re not by yourself.',
		},
		image: {
			width: 1672,
			height: 941,
			alt: {
				ja: '夜の静かな住宅街に並ぶ、明かりの灯った集合住宅の窓。',
				en: 'Illuminated apartment windows across a quiet Japanese neighborhood at night.',
			},
			heroPosition: { desktop: '70% 50%', mobile: '78% 50%' },
			cardPosition: '72% 50%',
		},
		related: ['belonging', 'love', 'hope'],
		contactCategory: 'anxiety_loneliness',
	}),
	topic({
		slug: 'belonging',
		title: { ja: '居場所', en: 'Belonging' },
		subtitle: {
			ja: '「ここにいてもいい」と思える場所。',
			en: 'A place where you feel it’s okay for you to be here.',
		},
		image: {
			width: 1536,
			height: 1024,
			alt: {
				ja: '夕暮れの住宅で、暖かな明かりが灯る玄関と並べられた靴。',
				en: 'A warmly illuminated entryway with several pairs of shoes at dusk.',
			},
			heroPosition: { desktop: '42% 55%', mobile: '45% 60%' },
			cardPosition: '45% 55%',
		},
		related: ['loneliness', 'home', 'love'],
		contactCategory: 'life',
	}),
	topic({
		slug: 'anxiety',
		title: { ja: '不安', en: 'Anxiety' },
		subtitle: {
			ja: 'まだ起きていない明日が怖いとき。',
			en: 'When tomorrow frightens you before it even arrives.',
		},
		image: {
			width: 1672,
			height: 941,
			alt: {
				ja: '雨に濡れた夜の駅で、屋根の下に立つ一人の乗客。',
				en: 'A passenger waiting beneath the roof of a rain-soaked station at night.',
			},
			heroPosition: { desktop: '30% 50%', mobile: '27% 50%' },
			cardPosition: '30% 50%',
		},
		related: ['hope', 'loneliness', 'meaning'],
		contactCategory: 'anxiety_loneliness',
	}),
	topic({
		slug: 'loss',
		title: { ja: '喪失', en: 'Loss' },
		subtitle: {
			ja: '大切なものを失ったあとに残るもの。',
			en: 'What remains after we lose something precious.',
		},
		image: {
			width: 1672,
			height: 941,
			alt: {
				ja: '静かな部屋の低いテーブルに置かれた二つの湯のみと、空いた座布団。',
				en: 'Two tea cups and an empty floor cushion in a quiet room.',
			},
			heroPosition: { desktop: '55% 65%', mobile: '62% 70%' },
			cardPosition: '58% 65%',
		},
		related: ['memory', 'hope', 'love'],
		contactCategory: 'life',
	}),
	topic({
		slug: 'forgiveness',
		title: { ja: '赦し', en: 'Forgiveness' },
		subtitle: {
			ja: '傷つけられたことを、忘れられないとき。',
			en: 'When you cannot forget what someone did to you.',
		},
		image: {
			width: 1536,
			height: 1024,
			alt: {
				ja: '窓辺のテーブルに置かれた、修復の跡が残る器と二つの席。',
				en: 'A visibly repaired cup between two places at a table beside a window.',
			},
			heroPosition: { desktop: '45% 62%', mobile: '48% 68%' },
			cardPosition: '48% 62%',
		},
		related: ['wounds', 'regret', 'hope'],
		contactCategory: 'life',
	}),
	topic({
		slug: 'regret',
		title: { ja: '後悔', en: 'Regret' },
		subtitle: {
			ja: '過去を変えられないなら、どう生きればいい？',
			en: 'If you cannot change the past, how do you live with it?',
		},
		image: {
			width: 1536,
			height: 1024,
			alt: {
				ja: '列車が去ったあとの駅のベンチに残された封筒。',
				en: 'A sealed envelope resting on a station bench after a train has departed.',
			},
			heroPosition: { desktop: '50% 78%', mobile: '55% 82%' },
			cardPosition: '52% 78%',
		},
		related: ['forgiveness', 'home', 'hope'],
		contactCategory: 'life',
	}),
	topic({
		slug: 'hope',
		title: { ja: '希望', en: 'Hope' },
		subtitle: {
			ja: '希望とは、「きっとうまくいく」と思うこと？',
			en: 'Is hope simply believing things will work out?',
		},
		image: {
			width: 1536,
			height: 1024,
			alt: {
				ja: '夜明けの光が差し始めた住宅街を歩く一人の人物。',
				en: 'A person walking through a neighborhood as the first light of dawn arrives.',
			},
			heroPosition: { desktop: '50% 70%', mobile: '52% 72%' },
			cardPosition: '50% 68%',
		},
		related: ['loss', 'anxiety', 'home'],
		contactCategory: 'faith',
	}),
	topic({
		slug: 'meaning',
		title: { ja: '生きる意味', en: 'Meaning' },
		subtitle: {
			ja: '「何のために生きているんだろう」と思うとき。',
			en: 'When you wonder what you’re living for.',
		},
		image: {
			width: 1536,
			height: 1024,
			alt: {
				ja: '行き交う人々のそばで、歩道に立つ一人の人物。',
				en: 'A person standing on the sidewalk beside a flow of city pedestrians.',
			},
			heroPosition: { desktop: '32% 62%', mobile: '33% 62%' },
			cardPosition: '32% 62%',
		},
		related: ['hope', 'love', 'belonging'],
		contactCategory: 'life',
	}),
	topic({
		slug: 'love',
		title: { ja: '愛', en: 'Love' },
		subtitle: {
			ja: '愛されることと、必要とされることは同じ？',
			en: 'Is being loved the same as being needed?',
		},
		image: {
			width: 1536,
			height: 1024,
			alt: {
				ja: '誰かのために食事と温かい飲み物をそっと置く手。',
				en: 'Hands gently placing a meal and warm drink for someone else.',
			},
			heroPosition: { desktop: '32% 68%', mobile: '30% 70%' },
			cardPosition: '32% 68%',
		},
		related: ['loneliness', 'belonging', 'forgiveness'],
		contactCategory: 'life',
	}),
	topic({
		slug: 'wounds',
		title: { ja: '傷', en: 'Wounds' },
		subtitle: {
			ja: '見えない傷にも、意味があるのでしょうか。',
			en: 'What do we do with wounds no one else can see?',
		},
		image: {
			width: 1536,
			height: 1024,
			alt: {
				ja: '朝の光を受ける、修復の跡が残った陶器。',
				en: 'A repaired ceramic vessel illuminated by soft morning light.',
			},
			heroPosition: { desktop: '58% 62%', mobile: '60% 64%' },
			cardPosition: '58% 62%',
		},
		related: ['forgiveness', 'memory', 'hope'],
		contactCategory: 'life',
	}),
	topic({
		slug: 'memory',
		title: { ja: '記憶', en: 'Memory' },
		subtitle: {
			ja: '忘れたくないもの。忘れたいもの。',
			en: 'Things we never want to forget. Things we wish we could.',
		},
		image: {
			width: 1536,
			height: 1024,
			alt: {
				ja: '夏の光が入る部屋の低いテーブルに置かれた古い写真。',
				en: 'Old photographs on a low table in a room filled with summer light.',
			},
			heroPosition: { desktop: '55% 76%', mobile: '58% 80%' },
			cardPosition: '56% 74%',
		},
		related: ['loss', 'wounds', 'home'],
		contactCategory: 'life',
	}),
	topic({
		slug: 'home',
		title: { ja: '帰る場所', en: 'A Place to Return' },
		subtitle: {
			ja: '遠くまで来てしまったと思うとき。',
			en: 'When you feel you’ve gone too far to come back.',
		},
		image: {
			width: 1536,
			height: 1024,
			alt: {
				ja: '雨上がりの夕暮れ、玄関の明かりが灯る家へ続く住宅街。',
				en: 'A residential street leading toward a home with its entry light on after rain.',
			},
			heroPosition: { desktop: '40% 66%', mobile: '42% 68%' },
			cardPosition: '42% 66%',
		},
		related: ['belonging', 'regret', 'hope'],
		contactCategory: 'life',
	}),
];

export const LETTERS_TOPIC_META_BY_SLUG = Object.fromEntries(
	LETTERS_TOPIC_META.map((meta) => [meta.slug, meta]),
) as Record<LettersTopicSlug, LettersTopicMeta>;

export function isLettersTopicSlug(value: unknown): value is LettersTopicSlug {
	return typeof value === 'string' && Object.hasOwn(LETTERS_TOPIC_META_BY_SLUG, value);
}
