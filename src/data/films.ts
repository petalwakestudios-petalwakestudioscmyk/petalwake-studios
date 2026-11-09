export interface Film {
	title: string;
	slug: string;
	status?: 'available' | 'in-progress';
	logline: string;
	shortDescription: string;
	synopsis: string;
	aboutStory: string;
	themes: readonly { title: string; description: string }[];
	reflectionQuestion?: string;
	youtubeUrl: string;
	youtubeVideoId: string;
	heroImage: string;
	heroImageAlt: string;
	thumbnail: string;
	thumbnailAlt: string;
	imageWidth: number;
	imageHeight: number;
	gallery?: readonly { src: string; alt: string }[];
	visualLanguage: string;
	credits?: readonly { role: string; name: string }[];
	productionSteps?: readonly { title: string; description: string }[];
	featured?: boolean;
	year?: string;
	type?: string;
}

export const FILMS = [
	{
		title: 'The Last Winter',
		slug: 'the-last-winter',
		status: 'available',
		type: 'Animated short film',
		logline:
			'On a snowy evening in rural Japan, an elderly woman visits the former husband from whom she has been separated for decades. Memories return of wartime conscription, an act of betrayal, and the confrontation that ended the life they once shared. Now, as he approaches death, the two face what cannot be undone and find a final measure of reconciliation, forgiveness, and peace.',
		shortDescription:
			'After decades apart, an elderly woman visits her former husband near the end of his life, facing what cannot be undone and finding a final measure of reconciliation, forgiveness, and peace.',
		synopsis:
			'Winter has settled over rural Japan. An elderly woman travels through the snow to visit the former husband from whom she has been separated for decades.\n\nAs they sit together, memories return of the life they once shared: their marriage, the military conscription letter that called him to war, the long separation that followed, and the day he returned and confessed that he had been unfaithful. In the painful confrontation that followed, the marriage ended.\n\nMore than half a century passes. Near the end of his life, the woman comes to see him one final time. What was broken cannot be undone, and the years they lost cannot be recovered. Yet across the decades apart, he has kept their wedding ring—holding onto the quiet hope that reconciliation might someday still be possible.\n\nBefore his death, they are able to reconcile. Forgiveness does not restore the marriage or pretend the betrayal never happened, but it allows the woman to release what she has carried for so long and find peace.\n\nAfter he passes away, a small crocus rises from the earth at the base of his grave. The flower does not erase the winter that came before it, yet it points beyond the past—leaving one final question: does death itself have to be the end?',
		aboutStory:
			'The Last Winter asks what forgiveness can mean when the past cannot be repaired. Rather than treating reconciliation as a simple return to the way things were, the film sits with the weight of decades that cannot be given back.\n\nThe man’s wartime experience is part of that history. It helps us understand something of the fear and fracture he carried home, yet understanding where harm came from does not make the harm disappear or remove his responsibility for it. A person may be shaped by what happened to them and still remain accountable for the wound they caused someone else.\n\nAcross the decades of separation, the wedding ring he kept becomes a quiet emblem of remorse and remembrance. He could not undo his betrayal or demand that the marriage be restored, yet he held onto the hope that peace between them might someday still be possible.\n\nWhen forgiveness comes before his death, it is not a resumption of their marriage or a claim that the betrayal no longer matters. The lost years remain lost, and the consequences remain real. What changes is what the woman carries forward—and the peace both are able to find before the end. Forgiveness does not undo the past. It changes what we carry forward from it.',
		themes: [
			{
				title: 'Understanding and responsibility',
				description:
					'Wartime experience and trauma help explain part of the former husband’s history, yet understanding where harm came from does not excuse betrayal or remove responsibility.',
			},
			{
				title: 'The ring and the years between',
				description:
					'Kept across decades of separation, the wedding ring holds remembrance, regret, and the quiet hope of reconciliation—even when a marriage itself cannot be resumed.',
			},
			{
				title: 'The crocus at the grave',
				description:
					'Rising from the earth at the base of his grave, the crocus does not erase winter or grief; appearing at the place of death, it asks whether death itself has to be the final word.',
			},
		],
		reflectionQuestion: 'What do you do with the parts of your own story that cannot be undone?',
		youtubeVideoId: 'jdS6HNKDxRI',
		youtubeUrl: 'https://www.youtube.com/watch?v=jdS6HNKDxRI',
		heroImage: '/images/the-last-winter-thumbnail.webp',
		heroImageAlt: 'A winter-lit scene from The Last Winter.',
		thumbnail: '/images/the-last-winter-thumbnail.webp',
		thumbnailAlt: 'A scene from The Last Winter, showing two characters in a winter-lit room.',
		imageWidth: 1280,
		imageHeight: 720,
		visualLanguage:
			'The Last Winter uses cinematic, anime-influenced visual storytelling, with painterly environments and naturalistic character proportions. Restrained facial animation and controlled movement leave room for pauses; deliberate compositions use negative space as part of the telling. Blue-gray winter tones sit against restrained amber interior light, gradually giving way to early spring color. Hands, snow, windows, doorways, the kept wedding ring, and the crocus at the base of the grave recur as quiet details in the frame. The crocus does not erase the winter. It grows through what remains of it. These choices keep attention on the distance between people as well as their expressions, letting a room, a threshold, or a small gesture carry part of the scene. The visual world stays composed and quiet, giving the film’s silences and changing seasons space to register.',
		credits: [{ role: 'Film', name: 'Petalwake Studios' }],
		productionSteps: [
			{
				title: 'Story and sequence',
				description: 'The creator conceived the story and developed its narrative sequence.',
			},
			{
				title: 'Visual scenes',
				description:
					'Google Flow was used to generate the visual scenes. The creator selected and arranged the scenes for the film.',
			},
			{
				title: 'Music',
				description: 'The film’s music was generated with Suno.',
			},
			{
				title: 'Edit and master',
				description:
					'The creator edited the assembled film in iMovie and mastered the final result.',
			},
		],
		featured: true,
	},
] as const satisfies readonly Film[];
