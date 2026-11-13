import assert from 'node:assert/strict';
import test from 'node:test';
import { FEATURED_INSTAGRAM_POSTS, publicInstagramPosts, SOCIAL_LINKS, validSocialLinks } from '../src/data/socialLinks.ts';

test('Instagram spotlight starts with the verified studio profile and no invented post embeds', () => {
	assert.deepEqual(FEATURED_INSTAGRAM_POSTS, []);
	assert.equal(validSocialLinks().find((link) => link.platform === 'instagram')?.url, 'https://www.instagram.com/petalwakestudios/');
});

import { readFile } from 'node:fs/promises';

test('curated Instagram posts accept only secure post permalinks with local previews and cap at three', () => {
	const post = (id, permalink, previewImage = `/images/instagram/${id}.jpg`) => ({ id, permalink, previewImage, previewAlt: {} });
	const validPosts = [1, 2, 3, 4].map((number) => post(`${number}`, `https://www.instagram.com/p/abc${number}/`));
	const unsafePosts = [
		post('http', 'http://www.instagram.com/p/abc/'),
		post('foreign-host', 'https://instagram.example/p/abc/'),
		post('profile', 'https://www.instagram.com/petalwakestudios/'),
		post('external-image', 'https://example.com/preview.jpg'),
		post('protocol-relative', 'https://www.instagram.com/p/abc/', '//example.com/image.jpg'),
	];

	assert.equal(publicInstagramPosts([...validPosts, ...unsafePosts]).length, 3);
	assert.deepEqual(publicInstagramPosts(unsafePosts), []);
	assert.deepEqual(validSocialLinks(SOCIAL_LINKS).map((link) => link.platform), ['instagram', 'note', 'line', 'youtube']);
});

test('shared SocialLinks includes Instagram, note, LINE, and YouTube with exact URLs, labels, and safe external attributes', async () => {
	const links = validSocialLinks(SOCIAL_LINKS);
	assert.deepEqual(links.map((link) => link.name), ['Instagram', 'note', 'LINE', 'YouTube']);

	const note = links.find((link) => link.platform === 'note');
	assert.equal(note?.url, 'https://note.com/petalwakestudios');
	assert.equal(note?.accessibleLabelByLocale?.en, 'Petalwake Studios on note');
	assert.equal(note?.accessibleLabelByLocale?.ja, 'Petalwake Studiosのnote');

	const line = links.find((link) => link.platform === 'line');
	assert.equal(line?.url, 'https://line.me/ti/p/T5XCLqFt88');
	assert.equal(line?.accessibleLabelByLocale?.en, 'Petalwake Studios on LINE');
	assert.equal(line?.accessibleLabelByLocale?.ja, 'Petalwake StudiosのLINE');

	assert.equal(links.find((link) => link.platform === 'youtube')?.url, 'https://www.youtube.com/@PetalwakeStudios');

	const [socialComponent, headerComponent] = await Promise.all([
		readFile(new URL('../src/components/SocialLinks.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/components/SiteHeader.astro', import.meta.url), 'utf8'),
	]);
	assert.match(socialComponent, /target="_blank"/);
	assert.match(socialComponent, /rel="noopener noreferrer"/);
	assert.doesNotMatch(headerComponent, /note\.com\/petalwakestudios|line\.me\/ti\/p\//);
});
