import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getWorksByLocale } from '../../data/works';

export const prerender = true;

export function GET(context: APIContext) {
	const works = getWorksByLocale('ja')
		.filter((work) => Boolean(work.publishedAt))
		.sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''));

	return rss({
		title: 'Petalwake Studios（日本語版）',
		description:
			'Petalwake Studiosによるオリジナルの短編アニメーション映画、漫画『ISHI』、短編小説、詩、アートワーク、手紙・思索のエッセイの配信フィード。',
		site: context.site ?? 'https://petalwakestudios.com',
		customData: '<language>ja</language>',
		items: works.map((work) => ({
			title: work.title,
			description: work.synopsis,
			pubDate: new Date(`${work.publishedAt}T00:00:00Z`),
			link: work.path,
			categories: [work.contentType],
		})),
	});
}
