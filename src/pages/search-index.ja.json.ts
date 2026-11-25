import type { APIRoute } from 'astro';
import { getWorksByLocale } from '../data/works';
import { buildSearchIndexItems } from '../lib/search-engine';

export const prerender = true;

export const GET: APIRoute = () => {
	const items = buildSearchIndexItems(getWorksByLocale('ja'));
	return new Response(JSON.stringify({ locale: 'ja', items }), {
		headers: {
			'Content-Type': 'application/json; charset=utf-8',
		},
	});
};
