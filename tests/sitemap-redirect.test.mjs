import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { GET, prerender } from '../src/pages/sitemap.xml.ts';

function invokeSitemapRedirect(urlString) {
	const url = new URL(urlString);
	return GET({
		url,
		redirect: (location, status = 302) => new Response(null, { status, headers: { Location: location } }),
	});
}

test('/sitemap.xml route is rendered on demand so the Cloudflare Worker handles redirects', () => {
	assert.equal(prerender, false);
});

test('/sitemap.xml permanently redirects to /sitemap-index.xml with HTTP 301', () => {
	const response = invokeSitemapRedirect('https://petalwakestudios.com/sitemap.xml');
	assert.equal(response.status, 301);
	assert.equal(response.headers.get('location'), '/sitemap-index.xml');
});

test('/sitemap.xml preserves query strings on redirect', () => {
	const response = invokeSitemapRedirect('https://petalwakestudios.com/sitemap.xml?utm_source=test&ref=1');
	assert.equal(response.status, 301);
	assert.equal(response.headers.get('location'), '/sitemap-index.xml?utm_source=test&ref=1');
});

test('public/robots.txt declares the canonical absolute sitemap-index.xml URL exactly once', async () => {
	const robots = await readFile(new URL('../public/robots.txt', import.meta.url), 'utf8');
	const sitemapLines = robots
		.split(/\r?\n/)
		.map((line) => line.trim())
		.filter((line) => /^sitemap:/i.test(line));
	assert.deepEqual(sitemapLines, ['Sitemap: https://petalwakestudios.com/sitemap-index.xml']);
});
