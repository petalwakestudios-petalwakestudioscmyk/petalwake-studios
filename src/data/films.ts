import featuredConfig from './featured.json' with { type: 'json' };
import { isPublishedInLocale, loadCmsCollection, type CmsLocale, type TranslationStatus } from '../lib/cms-loader.ts';

export interface FilmLocalizedFields {
	title: string;
	type?: string;
	logline: string;
	shortDescription: string;
	synopsis: string;
	aboutStory: string;
	reflectionQuestion?: string;
	heroImageAlt: string;
	thumbnailAlt: string;
	visualLanguage: string;
	themes?: readonly { title: string; description: string }[];
	credits?: readonly { role: string; name: string }[];
	productionSteps?: readonly { title: string; description: string }[];
}

export interface Film {
	title: string;
	slug: string;
	status?: 'available' | 'in-progress';
	publicationStatus?: 'published' | 'draft';
	publishedLanguages?: readonly CmsLocale[];
	translationStatus?: TranslationStatus;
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
	ja?: Partial<FilmLocalizedFields>;
}

async function loadRawFilms(): Promise<Film[]> {
	let globModules: Record<string, unknown> | null = null;
	try {
		globModules = import.meta.glob('../../content/films/*.json', {
			eager: true,
			import: 'default',
		});
	} catch {
		globModules = null;
	}
	return loadCmsCollection<Film>(globModules, '../../content/films/', import.meta.url);
}

export const ALL_FILMS: readonly Film[] = await loadRawFilms();

// Published films only, sorted by display order
export const FILMS: readonly Film[] = ALL_FILMS
	.filter((film) => film.publicationStatus !== 'draft')
	.sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.slug.localeCompare(b.slug));

export function getPublishedFilmsForLocale(locale: CmsLocale): readonly Film[] {
	return FILMS.filter((film) => isPublishedInLocale(film, locale));
}

export function getFilmBySlug(slug: string): Film | undefined {
	return ALL_FILMS.find((film) => film.slug === slug);
}

export function getLocalizedFilm(film: Film, locale: CmsLocale): Film {
	if (locale !== 'ja' || !film.ja) return film;
	return {
		...film,
		title: film.ja.title || film.title,
		type: film.ja.type || film.type,
		logline: film.ja.logline || film.logline,
		shortDescription: film.ja.shortDescription || film.shortDescription,
		synopsis: film.ja.synopsis || film.synopsis,
		aboutStory: film.ja.aboutStory || film.aboutStory,
		reflectionQuestion: film.ja.reflectionQuestion || film.reflectionQuestion,
		heroImageAlt: film.ja.heroImageAlt || film.heroImageAlt,
		thumbnailAlt: film.ja.thumbnailAlt || film.thumbnailAlt,
		visualLanguage: film.ja.visualLanguage || film.visualLanguage,
		themes: film.ja.themes && film.ja.themes.length > 0 ? film.ja.themes : film.themes,
		credits: film.ja.credits && film.ja.credits.length > 0 ? film.ja.credits : film.credits,
		productionSteps:
			film.ja.productionSteps && film.ja.productionSteps.length > 0
				? film.ja.productionSteps
				: film.productionSteps,
	};
}

export function getFeaturedFilm(): Film {
	const designatedSlug = (featuredConfig as { featuredFilm?: string }).featuredFilm;
	if (designatedSlug) {
		const match = FILMS.find((f) => f.slug === designatedSlug);
		if (match) return match;
	}
	const featured = FILMS.find((f) => f.featured);
	if (featured) return featured;
	return FILMS[0];
}
