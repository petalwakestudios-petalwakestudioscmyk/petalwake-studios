import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import test from 'node:test';

const headSource = await readFile(new URL('../src/components/BaseHead.astro', import.meta.url), 'utf8');
const headerSource = await readFile(new URL('../src/components/SiteHeader.astro', import.meta.url), 'utf8');
const styles = await readFile(new URL('../src/styles/studio.css', import.meta.url), 'utf8');
const contactClient = await readFile(new URL('../src/scripts/contact-form.ts', import.meta.url), 'utf8');
const englishLetters = await readFile(new URL('../src/pages/letters.astro', import.meta.url), 'utf8');
const japaneseLetters = await readFile(new URL('../src/pages/ja/letters.astro', import.meta.url), 'utf8');
const lineComponent = await readFile(new URL('../src/components/LineContactCTA.astro', import.meta.url), 'utf8');
const reflectionComponent = await readFile(new URL('../src/components/ReflectionCTA.astro', import.meta.url), 'utf8');
import { sanitizeAnalyticsPayload } from '../src/lib/analytics.ts';
import { FOR_TONIGHT_ENTRIES, getPublishedForTonightEntries } from '../src/data/for-tonight.ts';
import { LINE_QR_PATH, LINE_URL } from '../src/consts.ts';

function runAppearanceScript({ savedPreference, systemDark = false } = {}) {
	const inlineScript = headSource.match(/<script is:inline>\s*([\s\S]*?)\s*<\/script>/)?.[1];
	assert.ok(inlineScript, 'the early appearance script must be present');

	const values = new Map(savedPreference ? [['petalwake-appearance', savedPreference]] : []);
	const listeners = new Map();
	const dispatched = [];
	const media = {
		matches: systemDark,
		addEventListener(type, callback) {
			listeners.set(type, callback);
		},
	};
	const document = {
		documentElement: { dataset: {} },
		querySelector() {
			return { setAttribute() {} };
		},
		addEventListener() {},
	};
	const window = {
		matchMedia: () => media,
		addEventListener() {},
		dispatchEvent(event) {
			dispatched.push(event);
		},
	};
	const localStorage = {
		getItem: (key) => values.get(key) ?? null,
		setItem: (key, value) => values.set(key, value),
		removeItem: (key) => values.delete(key),
	};

	vm.runInNewContext(inlineScript, {
		document,
		window,
		localStorage,
		CustomEvent: class CustomEvent {
			constructor(type, init) {
				this.type = type;
				this.detail = init.detail;
			}
		},
		console,
	});

	return { document, dispatched, listeners, localStorage, media, values, window };
}

test('appearance follows the system until a visitor chooses a theme, then persists', () => {
	const systemDark = runAppearanceScript({ systemDark: true });
	assert.equal(systemDark.document.documentElement.dataset.theme, 'dark');
	assert.equal(systemDark.document.documentElement.dataset.themeChoice, 'system');

	systemDark.media.matches = false;
	systemDark.listeners.get('change')();
	assert.equal(systemDark.document.documentElement.dataset.theme, 'light');

	systemDark.window.petalwakeAppearance.setPreference('dark');
	assert.equal(systemDark.document.documentElement.dataset.theme, 'dark');
	assert.equal(systemDark.values.get('petalwake-appearance'), 'dark');
	assert.equal(systemDark.dispatched.at(-1).detail.theme, 'dark');
	assert.equal(systemDark.dispatched.at(-1).detail.choice, 'dark');

	systemDark.media.matches = false;
	systemDark.listeners.get('change')();
	assert.equal(systemDark.document.documentElement.dataset.theme, 'dark');

	systemDark.window.petalwakeAppearance.setPreference('system');
	assert.equal(systemDark.values.has('petalwake-appearance'), false);
	assert.equal(systemDark.document.documentElement.dataset.theme, 'light');
});

test('the header keeps language and theme controls outside a compact, accessible menu', () => {
	assert.match(headerSource, /class="language-switch"/);
	assert.match(headerSource, /data-appearance-toggle/);
	assert.match(headerSource, /aria-pressed="false"/);
	assert.match(headerSource, /data-menu-toggle/);
	assert.match(headerSource, /aria-expanded="false"/);
	assert.match(headerSource, /data-close-label=\{labels\.closeMenu\}/);
	assert.doesNotMatch(headerSource, /<details[^>]*open/);
	assert.doesNotMatch(headerSource, /data-appearance-select/);
	assert.match(headerSource, /event\.key === 'Escape'/);
	assert.match(headerSource, /navigationLinks\?\.querySelectorAll/);
	assert.match(headerSource, /!navigation\.contains\(event\.target\)/);
	assert.match(headerSource, /menuButton\.setAttribute\(\s*'aria-expanded', String\(open\)/);
	assert.match(styles, /\.site-nav__links\s*\{[^}]*display:\s*none/);
	assert.match(styles, /\.site-nav\[data-open="true"\] \.site-nav__links\s*\{\s*display:\s*flex/);
	assert.match(headerSource, /setNavigationOpen\(false\);/);
	assert.doesNotMatch(headerSource, /navigationBreakpoint|matchMedia/);
	assert.match(headerSource, /if \(event\.key === 'Escape' && navigation\?\.dataset\.open === 'true'\)/);
	assert.doesNotMatch(headerSource, /menuButton\.hidden\s*=/);
	assert.match(styles, /@media \(max-width: 360px\)/);
	assert.match(styles, /html\[data-theme="dark"\] \.site-nav__links/);
});

test('English and Japanese Letters pages include a localized CAPTCHA retry control and conditional email behavior', () => {
	for (const [page, label] of [[englishLetters, 'Retry security check'], [japaneseLetters, 'retryTurnstile']]) {
		assert.match(page, /data-turnstile-retry/);
		assert.match(page, new RegExp(label));
		assert.match(page, /action="\/api\/contact"/);
		assert.match(page, /LineContactCTA/);
		assert.match(page, /business-inquiries-heading/);
		assert.match(page, /data-letter-success/);
	}
	assert.match(contactClient, /function loadTurnstileScript\(\)/);
	assert.match(contactClient, /showCaptchaFailure\('captcha_script_failed'\)/);
	assert.match(contactClient, /isSubmitting/);
	assert.match(contactClient, /formData\.set\('cf-turnstile-response', token\)/);
	assert.match(contactClient, /window\.turnstile\.reset\(widgetId\)/);
	assert.match(contactClient, /setSubmitDisabled\(false\)/);
	assert.match(contactClient, /updateEmailRequirementUi/);
});

test('LINE CTA uses the verified URL and QR code asset path and ReflectionCTA builds safe Letters context', () => {
	assert.equal(LINE_URL, 'https://line.me/ti/p/T5XCLqFt88');
	assert.equal(LINE_QR_PATH, '/images/contact/petalwake-line-qr.jpg');
	assert.match(lineComponent, /LINE_URL/);
	assert.match(lineComponent, /LINE_QR_PATH/);
	assert.match(lineComponent, /target="_blank"/);
	assert.match(lineComponent, /rel="noopener noreferrer"/);
	assert.match(reflectionComponent, /buildLettersHref/);
});

test('For Tonight defines 6 themes with only completed articles published and analytics strips PII', () => {
	assert.equal(FOR_TONIGHT_ENTRIES.length, 6);
	const published = getPublishedForTonightEntries();
	assert.equal(published.length, 1);
	assert.equal(published[0].slug, 'when-you-feel-alone');

	const sanitized = sanitizeAnalyticsPayload('letter_form_submit_success', {
		locale: 'ja',
		topicCategory: 'personal_reflection',
		sourceContentType: 'manga',
		name: 'Secret Name',
		email: 'secret@example.com',
		message: 'Private personal struggle',
		prayer: 'Private prayer text',
	});
	assert.deepEqual(sanitized, {
		event: 'letter_form_submit_success',
		props: {
			locale: 'ja',
			topicCategory: 'personal_reflection',
			sourceContentType: 'manga',
		},
	});
	assert.equal(sanitizeAnalyticsPayload('unknown_event', { locale: 'ja' }), null);
});

test('For Tonight and Discover Hope include atmospheric visuals, optional non-autoplaying ambient audio, and literary Scripture text', async () => {
	const ambientAudioSource = await readFile(new URL('../src/components/AmbientNightAudio.astro', import.meta.url), 'utf8');
	const enForTonight = await readFile(new URL('../src/pages/for-tonight/index.astro', import.meta.url), 'utf8');
	const jaForTonight = await readFile(new URL('../src/pages/ja/for-tonight/index.astro', import.meta.url), 'utf8');
	const enDiscoverHope = await readFile(new URL('../src/pages/discover-hope.astro', import.meta.url), 'utf8');
	const jaDiscoverHope = await readFile(new URL('../src/pages/ja/discover-hope.astro', import.meta.url), 'utf8');

	assert.match(ambientAudioSource, /\/audio\/for-tonight\/quiet-night-rain\.mp3/);
	assert.match(ambientAudioSource, /preload="none"/);
	assert.doesNotMatch(ambientAudioSource, /\bautoplay\b/i);
	assert.match(ambientAudioSource, /aria-pressed="false"/);
	assert.match(ambientAudioSource, /今夜、少し休む/);
	assert.match(ambientAudioSource, /Rest for a while tonight/);
	assert.match(ambientAudioSource, /pagehide/);

	for (const page of [enForTonight, jaForTonight]) {
		assert.match(page, /quiet-apartment-night-960\.webp/);
		assert.match(page, /loading="eager"/);
		assert.match(page, /fetchpriority="high"/);
		assert.match(page, /AmbientNightAudio/);
	}

	for (const page of [enDiscoverHope, jaDiscoverHope]) {
		assert.match(page, /night-solitude-960\.webp/);
		assert.match(page, /blue-hour-stillness-960\.webp/);
		assert.match(page, /dawn-shoreline-960\.webp/);
		assert.match(page, /scripture-literary/);
	}
});
