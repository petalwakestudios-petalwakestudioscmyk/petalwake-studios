import type { APIRoute } from 'astro';
import { getWorksByLocale } from '../data/works';
import { buildSearchIndexItems } from '../lib/search-engine';

export const prerender = true;

export const GET: APIRoute = () => {
	const items = buildSearchIndexItems(getWorksByLocale('en'));
	return new Response(JSON.stringify({ locale: 'en', items }), {
		headers: {
			'Content-Type': 'application/json; charset=utf-8',
		},
	});
};
