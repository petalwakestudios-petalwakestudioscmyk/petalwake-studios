import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { readBundledStyles } from './helpers/styles.mjs';

const styles = await readBundledStyles();
const head = await readFile(new URL('../src/components/BaseHead.astro', import.meta.url), 'utf8');
const header = await readFile(new URL('../src/components/SiteHeader.astro', import.meta.url), 'utf8');
const reader = await readFile(new URL('../src/components/MangaReader.astro', import.meta.url), 'utf8');

function tokenBlock(source) {
	return Object.fromEntries([...source.matchAll(/--(color-[\w-]+):\s*(#[\da-f]{3,6})\s*;/gi)].map(([, name, rawValue]) => {
		const value = rawValue.length === 4 ? `#${[...rawValue.slice(1)].map((character) => character.repeat(2)).join('')}` : rawValue;
		return [name, value];
	}));
}

function palette(selector) {
	const block = styles.match(selector);
	assert.ok(block, `palette block ${selector} should exist`);
	return tokenBlock(block[1]);
}

const light = palette(/(?:^|\n):root\s*\{([^}]+)\}/);
const dark = palette(/html\[data-theme="dark"\]\s*\{([^}]+)\}/);

function luminance(hex) {
	const channels = hex.slice(1).match(/../g).map((value) => parseInt(value, 16) / 255);
	const linear = channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
	return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrast(first, second) {
	const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
	return (values[0] + 0.05) / (values[1] + 0.05);
}

test('light and dark text and accent colors meet AA on every standard surface', () => {
	const surfaces = ['color-page', 'color-surface', 'color-surface-elevated', 'color-surface-soft', 'color-surface-tint', 'color-surface-input'];
	const text = ['color-text-primary', 'color-text-secondary', 'color-text-accent', 'color-accent'];
	for (const [name, paletteTokens] of Object.entries({ light, dark })) {
		for (const foreground of text) {
			for (const background of surfaces) {
				assert.ok(contrast(paletteTokens[foreground], paletteTokens[background]) >= 4.5,
					`${name} ${foreground} on ${background} must meet 4.5:1`);
			}
		}
	}
});

test('borders and focus indicators remain distinguishable against standard surfaces', () => {
	const surfaces = ['color-page', 'color-surface', 'color-surface-elevated', 'color-surface-soft', 'color-surface-tint', 'color-surface-input'];
	for (const [name, paletteTokens] of Object.entries({ light, dark })) {
		for (const surface of surfaces) {
			assert.ok(contrast(paletteTokens['color-border'], paletteTokens[surface]) >= 3,
				`${name} border on ${surface} must meet 3:1`);
			assert.ok(contrast(paletteTokens['color-border-ui'], paletteTokens[surface]) >= 3,
				`${name} UI border on ${surface} must meet 3:1`);
			assert.ok(contrast(paletteTokens['color-focus'], paletteTokens[surface]) >= 3,
				`${name} focus indicator on ${surface} must meet 3:1`);
		}
	}
});

test('system dark mode uses the same palette as the explicit dark theme', () => {
	const systemDarkBlock = styles.match(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*html:not\(\[data-theme\]\)\s*\{([^}]+)\}/);
	assert.ok(systemDarkBlock, 'system dark palette should exist');
	assert.deepEqual(tokenBlock(systemDarkBlock[1]), dark);
});

test('the homepage opening section uses a theme-aware surface and reduced-motion changes reveal content', () => {
	const manifestoRule = styles.match(/\.home-manifesto\s*\{([^}]*)\}/)?.[1];
	assert.ok(manifestoRule, '.home-manifesto rule should exist');
	assert.match(manifestoRule, /background:\s*var\(--color-surface\)/);
	assert.match(styles, /body\s*\{[^}]*background:\s*var\(--color-page\)[^}]*color:\s*var\(--color-text-primary\)/);
	assert.match(head, /motionPreference\.addEventListener\('change'/);
	assert.match(head, /document\.documentElement\.classList\.remove\('has-reveal'\)/);
});

test('hero artwork does not run a continuous zoom animation', () => {
	assert.doesNotMatch(styles, /hero-breathe/);
});

test('footer dark-theme and system-dark tokens keep the footer deep and readable', () => {
	const footerRule = styles.match(/(?:^|\n)\.site-footer\s*\{([^}]+)\}/)?.[1];
	assert.ok(footerRule, '.site-footer rule should exist');
	assert.match(footerRule, /background:\s*var\(--footer-background\)/);
	assert.match(footerRule, /color:\s*var\(--color-text-on-dark-muted\)/);
	assert.match(footerRule, /border-top:\s*1px solid rgb\(240 235 225 \/ 12%\)/);
	assert.doesNotMatch(footerRule, /opacity:|filter:|mix-blend-mode:|backdrop-filter:/);
	assert.match(styles, /--footer-background:\s*var\(--color-deep-surface\)/);
	assert.match(styles, /\.site-footer__name\s*\{[^}]*color:\s*var\(--color-text-on-dark\)/);
	assert.match(styles, /\.site-footer__motto\s*\{[^}]*color:\s*var\(--color-text-on-dark\)/);
	assert.match(styles, /\.site-footer__nav-col a:hover[\s\S]*?color:\s*var\(--color-text-on-dark\)/);
	assert.equal(dark['color-deep-surface'], '#090a0e');
	assert.equal(dark['color-text-on-dark'], '#f0ebe1');
});

test('locale selectors only adjust typography or theme-token accents without overriding surfaces or theme preference', () => {
	const localeBlocks = [...styles.matchAll(/(?:html\[lang="ja"\]|:lang\(ja\))[^{]*\{([^}]*)\}/g)].map(([, body]) => body);
	assert.ok(localeBlocks.length > 0, 'Japanese typographic blocks should exist');
	for (const block of localeBlocks) {
		assert.doesNotMatch(block, /(?:^|;|\s)(?:background(?:-color)?|--color-(?:page|surface[\w-]*|text-(?:primary|secondary|muted|on-[\w-]+)|border[\w-]*))\s*:/i);
	}

	assert.match(styles, /@media \(prefers-color-scheme: dark\)[\s\S]*html:not\(\[data-theme\]\) \.appearance-toggle__sun/);
	assert.match(styles, /@media \(prefers-color-scheme: dark\)[\s\S]*html:not\(\[data-theme\]\) \.appearance-toggle__moon/);
	assert.match(styles, /@media \(prefers-color-scheme: dark\)[\s\S]*html:not\(\[data-theme\]\) \.newsletter-subscription \.ml-form-embedSubmit button:hover/);

	assert.match(head, /localStorage\.getItem\('petalwake-appearance'\)/);
	assert.match(head, /localStorage\.setItem\('petalwake-appearance',\s*nextPreference\)/);
	assert.match(head, /localStorage\.removeItem\('petalwake-appearance'\)/);

	const headerLangHandler = header.match(/\[data-language-choice\][\s\S]*?\}\);/)?.[0] ?? '';
	assert.match(headerLangHandler, /petalwake-language/);
	assert.doesNotMatch(headerLangHandler, /petalwake-appearance|setPreference|data-theme/);

	const readerLangHandler = reader.match(/\[data-reader-language\][\s\S]*?link\.addEventListener\('click'[\s\S]*?\n\t\}\);/)?.[0] ?? '';
	assert.match(readerLangHandler, /petalwake-language/);
	assert.doesNotMatch(readerLangHandler, /petalwake-appearance|setPreference|data-theme/);
});
