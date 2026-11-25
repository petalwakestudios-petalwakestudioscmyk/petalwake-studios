import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getWorksByLocale } from '../data/works';

export const prerender = true;

export function GET(context: APIContext) {
	const works = getWorksByLocale('en')
		.filter((work) => Boolean(work.publishedAt))
		.sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''));

	return rss({
		title: 'Petalwake Studios (English)',
		description:
			'Original short films, ISHI manga, short stories, poetry, artwork, and reflective essays from Petalwake Studios.',
		site: context.site ?? 'https://petalwakestudios.com',
		customData: '<language>en-us</language>',
		items: works.map((work) => ({
			title: work.title,
			description: work.synopsis,
			pubDate: new Date(`${work.publishedAt}T00:00:00Z`),
			link: work.path,
			categories: [work.contentType],
		})),
	});
}
