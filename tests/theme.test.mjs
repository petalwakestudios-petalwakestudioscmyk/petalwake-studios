import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const styles = await readFile(new URL('../src/styles/studio.css', import.meta.url), 'utf8');
const head = await readFile(new URL('../src/components/BaseHead.astro', import.meta.url), 'utf8');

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
	for (const [name, paletteTokens] of Object.entries({ light, dark })) {
		const surfaces = ['color-page', 'color-surface', 'color-surface-soft', 'color-surface-lavender', 'color-surface-input'];
		const text = ['color-text-primary', 'color-text-secondary', 'color-text-accent', 'color-accent'];
		for (const foreground of text) {
			for (const background of surfaces) {
				assert.ok(contrast(paletteTokens[foreground], paletteTokens[background]) >= 4.5,
					`${name} ${foreground} on ${background} must meet 4.5:1`);
			}
		}
	}
});

test('borders and focus indicators remain distinguishable against standard surfaces', () => {
	for (const [name, paletteTokens] of Object.entries({ light, dark })) {
		for (const surface of ['color-page', 'color-surface', 'color-surface-soft', 'color-surface-lavender', 'color-surface-input']) {
			assert.ok(contrast(paletteTokens['color-border'], paletteTokens[surface]) >= 3,
				`${name} border on ${surface} must meet 3:1`);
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

test('the studio introduction uses a theme-aware surface and reduced-motion changes reveal content', () => {
	const introRules = [...styles.matchAll(/\.studio-intro\s*\{[^}]*\}/g)].map(([rule]) => rule);
	assert.match(introRules.at(-1), /background:[\s\S]*var\(--color-surface\)/);
	assert.match(introRules.at(-1), /color:\s*var\(--color-text-primary\)/);
	assert.match(head, /motionPreference\.addEventListener\('change'/);
	assert.match(head, /document\.documentElement\.classList\.remove\('has-reveal'\)/);
});

test('hero artwork does not run a continuous zoom animation', () => {
	assert.doesNotMatch(styles, /hero-breathe/);
});

test('footer dark-theme overrides keep the footer deep, readable, and limited to dark mode', () => {
	const explicitDark = styles.match(/html\[data-theme="dark"\] \.site-footer\s*\{([^}]+)\}/)?.[1];
	const systemDark = styles.match(/html:not\(\[data-theme\]\) \.site-footer\s*\{([^}]+)\}/)?.[1];
	assert.ok(explicitDark, 'explicit dark theme should style the footer');
	assert.ok(systemDark, 'system dark theme should style the footer');
	for (const rule of [explicitDark, systemDark]) {
		assert.match(rule, /background:\s*linear-gradient\(135deg, #211b31 0%, #15131d 100%\)/);
		assert.match(rule, /border-top:\s*1px solid rgb\(247 241 232 \/ 14%\)/);
		assert.match(rule, /color:\s*#f7f1e8/);
		assert.doesNotMatch(rule, /opacity:|filter:|mix-blend-mode:|backdrop-filter:/);
	}
	assert.match(styles, /html\[data-theme="dark"\] \.site-footer small[\s\S]*?color:\s*rgb\(247 241 232 \/ 68%\)/);
	assert.match(styles, /html\[data-theme="dark"\] \.site-footer a:hover[\s\S]*?color:\s*var\(--color-accent-warm\)/);
	assert.match(styles, /@media \(prefers-color-scheme: dark\)\s*\{\s*html:not\(\[data-theme\]\) \.site-footer/);
	assert.match(styles, /\.site-footer\s*\{[^}]*background:\s*var\(--ink\)/);
});
