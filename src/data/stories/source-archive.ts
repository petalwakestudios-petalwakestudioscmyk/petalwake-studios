/**
 * Petalwake Studios — Archival Source Material Repository
 *
 * This file preserves the original creative seeds, poetry, concepts, and factual
 * testimony provided by the studio founder. These texts serve as internal editorial
 * documentation and the authentic creative baseline from which the Petalwake
 * Stories literary collection was developed.
 *
 * NOTE: Do not overwrite or alter these original source records.
 */

export interface SourceArchiveItem {
	id: string;
	title: string;
	sourceType: 'poetry' | 'concept' | 'testimony' | 'narrative';
	originalText: string;
	editorialNotes: string;
	contributedThemes: string[];
}

export const FOUNDER_ORIGINAL_POEMS: SourceArchiveItem[] = [
	{
		id: 'poem-1',
		title: 'Poem 1 (A brisk wind)',
		sourceType: 'poetry',
		originalText: `A brisk wind
Chill spreads as a blanket
Life grows underneath the solid landscape
Yearning for release
A shoot rises
Breaking through to possibilities
The frost melts away
revealing what remains
A seed of hope`,
		editorialNotes:
			'Imagery of winter dormancy, life concealed beneath frozen crust, yearning for release, and the shoot breaking through the frost.',
		contributedThemes: [
			'Dormancy versus death',
			'Hope in suffering',
			'Patience in unseen seasons',
			'Resurrection life',
		],
	},
	{
		id: 'poem-2',
		title: 'Poem 2 (Dreaming while awake)',
		sourceType: 'poetry',
		originalText: `Dreaming while awake
Awoken by thoughts
Of times long past
A pin drops
And shatters my reality
There's no turning back
Serenity is but a hairbreadth away
Branching into infinity
Awake`,
		editorialNotes:
			'The moment when past illusions shatter; sudden awakening to reality; the proximity of true serenity.',
		contributedThemes: [
			'Awakening from false understandings',
			'The illusion of control',
			'The hairbreadth proximity of grace',
			'Turning toward truth',
		],
	},
	{
		id: 'poem-3',
		title: 'Poem 3 (A petal)',
		sourceType: 'poetry',
		originalText: `A petal
Drifting lazily in the wind
Departed from its home
Finding rest on the surface of the water
The current overwhelms
A peace obtains`,
		editorialNotes:
			'Departure from familiar home, drifting on the water, the overwhelming current, and finding deep peace in surrender.',
		contributedThemes: [
			'Surrender versus struggling against providence',
			'Leaving home and finding rest',
			'Peace that passes understanding',
			'God holding the overwhelmed heart',
		],
	},
	{
		id: 'poem-4',
		title: 'Poem 4 (A mountain moves)',
		sourceType: 'poetry',
		originalText: `A mountain moves
A forest falls
The quiet morning is pierced
Rain falls in waves
Undulating
Smoke rising
Clears the fog from the moor
An ant moves
A soundwave resonates`,
		editorialNotes:
			'Vast cosmic and natural movements juxtaposed with minute occurrences (an ant moving, a soundwave resonating); clearing fog; providence across scales.',
		contributedThemes: [
			'God holding both mountains and ants',
			'Profound consequences of tiny things',
			'Clearing of confusion and fog',
			'The resonance of unseen actions',
		],
	},
];

export const FOUNDER_SOURCE_ALVIN: SourceArchiveItem = {
	id: 'alvin-the-acorn-concept',
	title: 'The Adventures of Alvin the Acorn (Source Concept)',
	sourceType: 'concept',
	originalText: `A children's fantasy about a curious woodland character, friends who pursue him, an enchanted ice kingdom, a magical clover, a self-sacrificing lizard, a mischievous caterpillar who becomes an ally, an ant kingdom, a transformation, and a conflict resolved through restoration and peace.`,
	editorialNotes:
		'Reimagined as a Japanese woodland fantasy set in northern Honshu (The Keeper of the Green Sprout / 緑の芽の守り手). Replaces Western tropes with authentic Japanese flora/fauna (Mizunara oak acorn, Japanese skink, bagworm silk caterpillar, forest ant colony) while deepening biblical themes of sacrificial love, humble cooperation, and trusting the Maker of the seasons.',
	contributedThemes: [
		'Curiosity and responsibility',
		'Sacrificial love (John 15:13)',
		'Reconciliation between different communities',
		'The danger of selfish control over seasons and nature',
		'Restoration through repentance rather than force',
	],
};

export const FOUNDER_SOURCE_FIFTH_PILLAR: SourceArchiveItem = {
	id: 'the-fifth-pillar-concept',
	title: 'The Fifth Pillar (Source Concept)',
	sourceType: 'narrative',
	originalText: `A young Afghan man named Surab experiences profound loss, poverty, illness, and isolation. He attempts to complete a religious pilgrimage despite his circumstances. He encounters generosity and companionship along the way.`,
	editorialNotes:
		'Reconstructed completely as a Japanese literary drama (The Pilgrim of the Eighth Station / 八合目の巡礼). Centers on a young man on an arduous pilgrimage trail burdened with debt, grief, and unworthiness, who discovers the inadequacy of self-salvation through an unexpected encounter with Christ’s unconditional grace at a mountain rest house.',
	contributedThemes: [
		'The futility of earning spiritual acceptance through suffering',
		'Unpayable debt and the gift of grace',
		'Human dignity in physical illness and poverty',
		'The Father running to embrace the broken (Luke 15)',
		'Rest for the weary and heavy laden (Matthew 11:28)',
	],
};

export const FOUNDER_SOURCE_TESTIMONY: SourceArchiveItem = {
	id: 'founder-personal-testimony-core',
	title: 'Studio Founder Personal Testimony (Factual Core Record)',
	sourceType: 'testimony',
	originalText: `The founder grew up attending Sunday school and learned about God and biblical stories. He later realized that familiarity with Christianity was not the same as personally knowing God. During difficult periods, he turned to alcohol, drugs, relationships, science, and self-reliance in search of answers and relief. In 2018, he repented and trusted Jesus Christ as Savior. He was baptized on March 7, 2021, at The Church at Brook Hills.`,
	editorialNotes:
		'Preserved strictly as fact. The spiritual themes served as creative seeds for the fictional story "The Constellation of Empty Cups" (空の器の星座), while the literal testimony is faithfully adapted in "From Familiarity to Grace" (知識から恵みへ) without invented autobiographical events.',
	contributedThemes: [
		'Knowing about God versus personally knowing God',
		'The illusion of self-sufficiency',
		'The emptiness of seeking relief in substances, intellect, or relationships',
		'Repentance (metanoia) and trusting Jesus Christ alone',
		'Baptism as public confession of new life',
	],
};
