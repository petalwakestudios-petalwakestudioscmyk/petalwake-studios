import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const workerDirectory = 'dist/_worker.js';
const routeManifest = JSON.parse(await readFile('dist/_routes.json', 'utf8'));
const apiRouteModule = await readFile(
	join(workerDirectory, 'pages/api/contact.astro.mjs'),
	'utf8',
);

function matchesRoute(pattern, route) {
	const expression = new RegExp(
		`^${pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replaceAll('*', '.*')}/?$`,
	);
	return expression.test(route);
}

async function loadClientModuleGraph(modulePath, visited = new Set()) {
	if (visited.has(modulePath)) return '';
	visited.add(modulePath);
	const source = await readFile(modulePath, 'utf8');
	const imports = [...source.matchAll(/(?:from\s*|import\s*)["']([^"']+)["']/g)]
		.map((match) => match[1])
		.filter((specifier) => specifier.startsWith('.'));
	const dependencies = await Promise.all(imports.map((specifier) =>
		loadClientModuleGraph(join(dirname(modulePath), specifier), visited),
	));
	return [source, ...dependencies].join('\n');
}

assert.ok(
	routeManifest.include.some((pattern) => matchesRoute(pattern, '/api/contact')),
	'Cloudflare routes must include /api/contact',
);
assert.ok(
	!routeManifest.exclude.some((pattern) => matchesRoute(pattern, '/api/contact')),
	'Cloudflare routes must not exclude /api/contact',
);
assert.ok(
	apiRouteModule.length > 100 && !apiRouteModule.includes('Contents removed by Astro'),
	'Astro must emit an on-demand API route module instead of a prerender placeholder',
);

async function listWorkerModules(directory) {
	const entries = await readdir(directory, { withFileTypes: true });
	const nested = await Promise.all(entries.map(async (entry) => {
		const path = join(directory, entry.name);
		return entry.isDirectory()
			? listWorkerModules(path)
			: path.endsWith('.mjs') ? [path] : [];
	}));
	return nested.flat();
}

const workerModules = await listWorkerModules(workerDirectory);
const workerSource = (await Promise.all(workerModules.map((path) => readFile(path, 'utf8')))).join('\n');
for (const marker of ['invalid_content_type', 'captcha_missing', 'siteverify', 'api.resend.com/emails']) {
	assert.ok(workerSource.includes(marker), `Generated Worker is missing contact-handler marker: ${marker}`);
}

for (const legacyRoute of ['/contact', '/ja/contact', '/gospel', '/ja/gospel']) {
	assert.ok(
		routeManifest.include.some((pattern) => matchesRoute(pattern, legacyRoute)),
		`Cloudflare routes must include legacy redirect route ${legacyRoute}`,
	);
}

for (const route of ['letters', 'ja/letters', 'collaborate', 'ja/collaborate']) {
	await readFile(join('dist', route, 'index.html'), 'utf8');
}
for (const route of ['letters', 'ja/letters', 'collaborate', 'ja/collaborate']) {
	const html = await readFile(join('dist', route, 'index.html'), 'utf8');
	assert.ok(html.includes('action="/api/contact"'), `${route} form must submit to /api/contact`);
	const siteKey = html.match(/data-turnstile-site-key="([^"]+)"/);
	assert.ok(siteKey?.[1].trim(), `${route} must include the public Turnstile site key at build time`);
	const clientScripts = [...html.matchAll(/<script type="module" src="([^"]+)"><\/script>/g)];
	assert.ok(clientScripts.length > 0, `${route} must load its contact-form client script`);
	const clientSources = await Promise.all(
		clientScripts.map((match) => loadClientModuleGraph(join('dist', match[1].replace(/^\//, '')))),
	);
	const clientSource = clientSources.join('\n');
	for (const marker of ['challenges.cloudflare.com/turnstile/v0/api.js', 'cf-turnstile-response']) {
		assert.ok(clientSource.includes(marker), `${route} client module is missing contact-form marker: ${marker}`);
	}
}

console.log('Cloudflare Worker contact route validation passed.');
