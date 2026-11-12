import type { AiDisclosureTier, StoryAuthor, StoryMeta } from './types.ts';

/**
 * Registry of real, verified human contributors.
 *
 * Current Petalwake stories are original studio works developed by Petalwake Studios
 * with generative AI assistance or based on the founder's personal testimony.
 * No fabricated authors, pseudonyms, or fictional credentials are permitted.
 * Genuine human contributors will be registered here when verified and authorized.
 */
export const STORY_AUTHORS: Record<string, StoryAuthor> = {};

export const DEFAULT_STUDIO_AUTHOR: StoryAuthor = {
	id: 'petalwake',
	name: {
		en: 'Petalwake Studios',
		ja: 'Petalwake Studios',
	},
	role: {
		en: 'Publisher',
		ja: '出版・制作',
	},
	bio: {
		en: 'Original stories published by Petalwake Studios.',
		ja: 'Petalwake Studios による物語。',
	},
};

export function getStoryAuthor(id?: string): StoryAuthor {
	if (id && STORY_AUTHORS[id]) {
		return STORY_AUTHORS[id];
	}
	return DEFAULT_STUDIO_AUTHOR;
}

export const AI_DISCLOSURE_TEXTS: Record<AiDisclosureTier, { en: string; ja: string }> = {
	'reimagined-source': {
		en: 'This story was developed by Petalwake Studios from original source material and concepts, then substantially reimagined with generative AI. Petalwake Studios guided the creative development and is responsible for its publication.',
		ja: 'この物語は、Petalwake Studiosに提供されたオリジナルの文章や着想をもとに、生成AIを活用して大幅に再構成・制作したものです。Petalwake Studiosが創作の方向性を定め、公開に責任を持っています。',
	},
	'human-testimony-edited': {
		en: 'This reflection is based on the genuine personal testimony of the studio founder. The published narrative was developed and arranged by Petalwake Studios with generative AI assistance. Petalwake Studios directed the creative development and is responsible for its publication.',
		ja: 'この手記は、スタジオ創設者の実際の信仰の証しをもとに、生成AIツールの支援を活用してPetalwake Studiosが文章を構成・執筆したものです。Petalwake Studiosが創作の方向性を定め、公開に責任を持っています。',
	},
	'human-edited': {
		en: 'This work was written by a human author and refined with the assistance of language and editorial tools. Petalwake Studios is responsible for its publication.',
		ja: 'この作品は人間の執筆者によって書かれ、言語・推敲支援ツールを活用して編集されたものです。Petalwake Studiosが公開に責任を持っています。',
	},
	'human-illustrated': {
		en: 'This narrative was written by a human author. Visual illustrations were generated using AI tools under Petalwake Studios creative direction.',
		ja: 'この文章は人間の執筆者によって書かれました。挿絵はPetalwake Studiosのクリエイティブディレクションのもと、AIツールを用いて生成されています。',
	},
	'studio-ai': {
		en: 'This story was created by Petalwake Studios with the assistance of generative AI tools. The studio directed and developed the creative work and is responsible for its publication.',
		ja: 'この物語は、生成AIツールを活用しながら、Petalwake Studiosが制作したものです。スタジオが創作の方向性を定め、作品の公開に責任を持っています。',
	},
	contributor: {
		en: 'This work was created by an invited contributor and published under Petalwake Studios editorial direction.',
		ja: 'この作品は寄稿者によって執筆され、Petalwake Studiosの編集方針のもとで公開されたものです。',
	},
};

export interface StoryPublishingInfo {
	publisherName: string;
	byline: {
		en: string;
		ja: string;
	};
	credit: {
		en: string;
		ja: string;
	};
	isStudioOriginal: boolean;
	hasHumanAuthor: boolean;
	author?: StoryAuthor;
	aiDisclosure: {
		tier: AiDisclosureTier;
		hasAiInvolvement: boolean;
		disclosureText: {
			en: string;
			ja: string;
		};
	};
}

export function getStoryPublishingInfo(story: StoryMeta): StoryPublishingInfo {
	const humanAuthor = story.attribution?.author ?? (story.authorId && STORY_AUTHORS[story.authorId] ? STORY_AUTHORS[story.authorId] : undefined);
	const hasHumanAuthor = Boolean(humanAuthor);

	const tier: AiDisclosureTier = story.aiDisclosure?.tier ?? 'studio-ai';
	const tierText = AI_DISCLOSURE_TEXTS[tier] ?? AI_DISCLOSURE_TEXTS['studio-ai'];

	const aiDisclosure = story.aiDisclosure
		? {
				tier,
				hasAiInvolvement: story.aiDisclosure.hasAiInvolvement,
				disclosureText: story.aiDisclosure.summary ?? tierText,
		  }
		: {
				tier,
				hasAiInvolvement: true,
				disclosureText: tierText,
		  };

	return {
		publisherName: 'Petalwake Studios',
		byline: {
			en: hasHumanAuthor && humanAuthor ? humanAuthor.name.en : 'Petalwake Studios',
			ja: hasHumanAuthor && humanAuthor ? humanAuthor.name.ja : 'Petalwake Studios',
		},
		credit: {
			en: hasHumanAuthor && humanAuthor ? `By ${humanAuthor.name.en}` : 'A story from Petalwake Studios',
			ja: hasHumanAuthor && humanAuthor ? `${humanAuthor.name.ja} 作` : 'Petalwake Studios による物語',
		},
		isStudioOriginal: !hasHumanAuthor,
		hasHumanAuthor,
		author: humanAuthor,
		aiDisclosure,
	};
}
