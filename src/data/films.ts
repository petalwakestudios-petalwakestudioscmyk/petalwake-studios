export interface Film {
	title: string;
	slug: string;
	status?: 'available' | 'in-progress';
	publicationStatus?: 'published' | 'draft';
	order?: number;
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

import theLastWinter from '../../content/films/the-last-winter.json' with { type: 'json' };
import featuredConfig from './featured.json' with { type: 'json' };

export const ALL_FILMS: readonly Film[] = [
	theLastWinter as unknown as Film,
];

// Published films only, sorted by display order
export const FILMS: readonly Film[] = ALL_FILMS
	.filter((film) => film.publicationStatus !== 'draft')
	.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

export function getFilmBySlug(slug: string): Film | undefined {
	return ALL_FILMS.find((film) => film.slug === slug);
}

export function getFeaturedFilm(): Film {
	// 1. Check featured.json override
	const designatedSlug = (featuredConfig as { featuredFilm?: string }).featuredFilm;
	if (designatedSlug) {
		const match = FILMS.find((f) => f.slug === designatedSlug);
		if (match) return match;
	}
	// 2. Fallback to published item marked featured
	const featured = FILMS.find((f) => f.featured);
	if (featured) return featured;
	// 3. Fallback to first published film
	return FILMS[0];
}

