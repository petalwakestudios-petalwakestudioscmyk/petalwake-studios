import { readFile, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

/**
 * Creates smaller derivative widths (640 / 960) beside the supplied Letters topic artwork,
 * following the -640 / -960 naming already used elsewhere in public/images.
 * The supplied originals are only read, never modified.
 *
 *   node scripts/generate-letters-topic-images.mjs
 */
const directory = path.resolve('public/images/letters/topics');
const slugs = [
	'loneliness', 'belonging', 'anxiety', 'loss', 'forgiveness', 'regret',
	'hope', 'meaning', 'love', 'wounds', 'memory', 'home',
];
const widths = [640, 960];

for (const slug of slugs) {
	const source = path.join(directory, `letters-${slug}-hero.webp`);
	await access(source);
	const input = await readFile(source);
	for (const width of widths) {
		const target = path.join(directory, `letters-${slug}-hero-${width}.webp`);
		const output = await sharp(input).resize({ width, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
		await writeFile(target, output);
		console.log(`${path.basename(target)} ${Math.round(output.length / 1024)}KB`);
	}
}
