import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const stylesEntry = fileURLToPath(new URL('../../src/styles/studio.css', import.meta.url));

async function resolveCssImports(filePath, seen = new Set()) {
	const normalized = path.resolve(filePath);
	if (seen.has(normalized)) return '';
	seen.add(normalized);

	const source = await readFile(normalized, 'utf8');
	const directory = path.dirname(normalized);
	const importPattern = /@import\s+["']([^"']+)["']\s*;/g;

	let result = '';
	let lastIndex = 0;
	for (const match of source.matchAll(importPattern)) {
		result += source.slice(lastIndex, match.index);
		const targetPath = path.resolve(directory, match[1]);
		result += `${await resolveCssImports(targetPath, seen)}\n`;
		lastIndex = match.index + match[0].length;
	}
	result += source.slice(lastIndex);
	return result;
}

export async function readBundledStyles() {
	return resolveCssImports(stylesEntry);
}
