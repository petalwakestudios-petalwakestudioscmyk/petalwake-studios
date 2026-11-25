import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import test from 'node:test';

import { readBundledStyles } from './helpers/styles.mjs';

const headSource = await readFile(new URL('../src/components/BaseHead.astro', import.meta.url), 'utf8');
const headerSource = await readFile(new URL('../src/components/SiteHeader.astro', import.meta.url), 'utf8');
const styles = await readBundledStyles();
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
	assert.match(headerSource, /!navigation\?\.contains\(event\.target\)/);
	assert.match(headerSource, /menuButton\.setAttribute\(\s*'aria-expanded',\s*String\(open\)/);
	assert.match(styles, /\.site-nav__links\s*\{[^}]*display:\s*none/);
	assert.match(styles, /\.site-nav\[data-open="true"\] \.site-nav__links\s*\{[^}]*display:\s*flex/);
	assert.match(headerSource, /setNavigationOpen\(false\);/);
	assert.match(headerSource, /const mobileMediaQuery = window\.matchMedia\('\(max-width: 1020px\)'\)/);
	assert.match(headerSource, /if \(navigation\?\.dataset\.open !== 'true'\) return;/);
	assert.match(headerSource, /if \(event\.key === 'Tab' && navigationLinks && menuButton\)/);
	assert.doesNotMatch(headerSource, /menuButton\.hidden\s*=/);
	assert.match(styles, /@media \(max-width: 360px\)/);
	assert.match(styles, /\.site-nav\[data-open="true"\] \.site-nav__links\s*\{[^}]*background:\s*var\(--color-page\);[^}]*color:\s*var\(--color-text-primary\);/);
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

test('Discover Hope locale integrity: /discover-hope/ is English-only and /ja/discover-hope/ preserves Japanese content', async () => {
	const fs = await import('node:fs');
	const path = await import('node:path');
	const [enDiscoverHope, jaDiscoverHope] = await Promise.all([
		readFile(new URL('../src/pages/discover-hope.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/pages/ja/discover-hope.astro', import.meta.url), 'utf8'),
	]);

	const japaneseCharRegex = /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]/;

	// English Discover Hope source must not contain Japanese characters or bilingual echo markup
	assert.doesNotMatch(enDiscoverHope, japaneseCharRegex);
	assert.doesNotMatch(enDiscoverHope, /discover-hope__jp-echo|discover-hope-faq__jp|scripture-literary__subtext/);
	assert.doesNotMatch(enDiscoverHope, /item\.ja\./);
	assert.match(enDiscoverHope, /Psalm 139:1–2 \(CSB\)/);
	assert.match(enDiscoverHope, /Romans 5:8 \(CSB\)/);
	assert.match(enDiscoverHope, /1 Peter 1:3 \(CSB\)/);

	// Japanese Discover Hope source must preserve Japanese copy and Scripture
	assert.match(jaDiscoverHope, /あなたは、一人ではありません。/);
	assert.match(jaDiscoverHope, /イエスは、あなたの痛みや恥から目をそらしません。/);
	assert.match(jaDiscoverHope, /イエスと共に、新しく歩み始めることができます。/);
	assert.match(jaDiscoverHope, /詩編 139編1–2節（『聖書 新共同訳』）/);
	assert.match(jaDiscoverHope, /ローマの信徒への手紙 5章8節（『聖書 新共同訳』）/);
	assert.match(jaDiscoverHope, /ペトロの手紙一 1章3節（『聖書 新共同訳』）/);

	// Built HTML verification when dist/ exists
	const enDistPath = path.resolve(process.cwd(), 'dist', 'discover-hope', 'index.html');
	const jaDistPath = path.resolve(process.cwd(), 'dist', 'ja', 'discover-hope', 'index.html');
	if (fs.existsSync(enDistPath) && fs.existsSync(jaDistPath)) {
		const enHtml = fs.readFileSync(enDistPath, 'utf8');
		const enMain = enHtml.match(/<main[\s\S]*?<\/main>/i)?.[0] ?? '';
		const enMainText = enMain.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' ');
		assert.doesNotMatch(enMainText, japaneseCharRegex, 'Rendered /discover-hope/ main content must contain no Japanese characters');

		const jaHtml = fs.readFileSync(jaDistPath, 'utf8');
		const jaMain = jaHtml.match(/<main[\s\S]*?<\/main>/i)?.[0] ?? '';
		assert.match(jaMain, /詩編 139編1–2節（『聖書 新共同訳』）/);
		assert.match(jaMain, /ローマの信徒への手紙 5章8節（『聖書 新共同訳』）/);
		assert.match(jaMain, /ペトロの手紙一 1章3節（『聖書 新共同訳』）/);
	}
});

test('CreativeProcessDisclosure, TrustSafetyDisclosure, and /creative-process/ routes provide accurate AI, production history, and trust disclosures without a creator submission portal', async () => {
	const [
		creativeDisclosure,
		trustDisclosure,
		enCreativeProcess,
		jaCreativeProcess,
		enAbout,
		jaAbout,
		jaI18n,
		enPrivacy,
		jaPrivacy,
		enLastWinter,
		jaLastWinter,
		ishiProject,
		mangaExperience,
		artworkExperience,
	] = await Promise.all([
		readFile(new URL('../src/components/CreativeProcessDisclosure.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/components/TrustSafetyDisclosure.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/pages/creative-process.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/pages/ja/creative-process.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/pages/about.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/pages/ja/about.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/i18n/ja.ts', import.meta.url), 'utf8'),
		readFile(new URL('../src/pages/privacy.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/pages/ja/privacy.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/pages/work/the-last-winter.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/pages/ja/work/the-last-winter.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/components/IshiProject.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/components/MangaExperience.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/components/ArtworkExperience.astro', import.meta.url), 'utf8'),
	]);

	assert.match(creativeDisclosure, /data-creative-process-disclosure/);
	assert.match(creativeDisclosure, /data-analytics-toggle="ai_disclosure_expanded"/);
	assert.match(creativeDisclosure, /制作について/);
	assert.match(trustDisclosure, /お便りを送る前にお伝えしたいこと/);
	assert.match(trustDisclosure, /Before you write/);

	for (const workFile of [enLastWinter, jaLastWinter, ishiProject, mangaExperience, artworkExperience]) {
		assert.match(workFile, /CreativeProcessDisclosure/);
	}

	// 1. Human review + AI-assisted translation/responses
	assert.match(trustDisclosure, /Translation and AI-assisted language tools may be used to understand messages across languages or prepare a response/);
	assert.match(trustDisclosure, /Personal replies are always reviewed by a person before they are sent/);
	assert.match(englishLetters, /<TrustSafetyDisclosure/);
	for (const doc of [lineComponent, enPrivacy, enCreativeProcess]) {
		assert.match(doc, /Translation and AI-assisted language tools may help/);
		assert.match(doc, /Personal replies are reviewed by a person before|personal replies are reviewed by a person before/);
	}
	assert.match(trustDisclosure, /言語の違いを越えて内容を理解したり、お返事を整えたりするために、翻訳ツールやAIによる言語支援を使用する場合があります/);
	assert.match(trustDisclosure, /個別にお返事をお送りする際は、必ず人が内容を確認しています/);
	assert.match(japaneseLetters, /<TrustSafetyDisclosure/);
	for (const doc of [lineComponent, jaPrivacy, jaCreativeProcess]) {
		assert.match(doc, /言語の違いを越えてメッセージを理解したり.*翻訳ツールやAIによる言語支援を使用する場合があります/);
		assert.match(doc, /お返事は人が内容を確認してからお送りします|Petalwakeから個別にお返事する際は、人が内容を確認してからお送りします/);
	}

	// 2. Warm response time expectations and no rigid reply-time promises
	assert.match(trustDisclosure, /Replies are handled personally rather than automatically, so a response may take a few days depending on volume and time differences\./);
	assert.match(trustDisclosure, /自動返信ではなく、一通ずつお読みしてお返事しています。時期や時差により、お返事まで数日ほどお時間をいただく場合があります。/);
	for (const doc of [trustDisclosure, englishLetters, japaneseLetters, lineComponent]) {
		assert.doesNotMatch(doc, /within three days|within 24 hours|within 48 hours|we always reply within a few days|3日以内|24時間以内|48時間以内/i);
	}

	// 3. LINE identity language: low-pressure greeting and no real-name or LINE anonymity claims
	assert.match(lineComponent, /詳しい自己紹介は必要ありません。「こんにちは」の一言だけでも大丈夫です。/);
	assert.match(lineComponent, /You do not need to introduce yourself in detail\. Even just saying “hello” is enough\./);
	assert.doesNotMatch(lineComponent, /no real name required|real name|anonymity|anonymous|本名不要|本名は不要|匿名/i);

	// 4. Crisis / professional support language: short, location-neutral, no specific numbers or hotline names
	assert.match(trustDisclosure, /Petalwake offers personal creative and spiritual correspondence, not emergency or professional mental-health care\./);
	assert.match(trustDisclosure, /Petalwakeは、創作や日々の思い、信仰に関する個人的な対話の場であり、緊急対応や専門的な医療・心理支援を行うサービスではありません。/);
	for (const doc of [trustDisclosure, englishLetters, japaneseLetters, enPrivacy, jaPrivacy]) {
		assert.doesNotMatch(doc, /よりそいホットライン|いのちの電話|988|110|119|0120-|0570-/);
	}

	// 5. ISHI disclosure explicitly acknowledges all 5 elements
	assert.match(ishiProject, /ISHI began with an original allegorical concept created by Petalwake Studios/);
	assert.match(ishiProject, /AI contributed substantially to dialogue development and generated the visual artwork/);
	assert.match(ishiProject, /The process was iterative rather than autonomous/);
	assert.match(ishiProject, /maintained creative direction and made the final decisions/);
	assert.match(ishiProject, /ISHIは、Petalwake Studiosが生み出したオリジナルの寓話的なコンセプトから始まりました/);
	assert.match(ishiProject, /AIは対話表現の発展に大きく関わり、ビジュアルアートはAIによって生成されていますが、作品全体のクリエイティブディレクションと最終的な判断はPetalwakeが行っています/);

	// 6. Artwork disclosure clearly identifies the gallery visuals as AI-generated under Petalwake's creative direction
	assert.match(artworkExperience, /The visual artwork in this gallery was generated using AI tools under Petalwake's creative direction\./);
	assert.match(artworkExperience, /このギャラリーのビジュアルアートは、Petalwakeのクリエイティブディレクションのもと、AIツールを使用して生成されています。/);

	// 7. Creative Process philosophy and varying AI roles across projects
	assert.match(enCreativeProcess, /AI plays different roles across Petalwake projects\./);
	assert.match(enCreativeProcess, /What remains consistent is Petalwake&rsquo;s responsibility for creative direction/);
	assert.match(jaCreativeProcess, /AIが担う役割は、作品ごとに異なります。/);
	assert.match(jaCreativeProcess, /どの作品でも変わらないのは、Petalwakeがクリエイティブディレクションに責任を持つということです。/);

	// 8. Future human collaboration aspiration wording & no submission portal / portfolio CTA
	assert.match(enCreativeProcess, /We hope future Petalwake projects will increasingly include the perspectives and craft of other artists and creators, particularly people who understand Japanese language and culture\./);
	assert.match(enCreativeProcess, /The studio is still small and at an early stage, so we cannot promise commissions or roles/);
	assert.match(enCreativeProcess, /Create With Petalwake is open for voluntary introductions from creators who connect with this vision\./);
	assert.match(jaCreativeProcess, /これからのPetalwakeの作品には、特に日本の言葉や文化を深く理解する方々を含め、さまざまなアーティストやクリエイターの感性と技術を取り入れていきたいと考えています。/);
	assert.match(jaCreativeProcess, /まだ小さく、歩み始めたばかりのスタジオのため、依頼や役割をお約束することはできません/);
	assert.match(jaCreativeProcess, /「Petalwakeとつくる」では、このビジョンに共感してくださる方からの任意のご連絡を受け付けています。/);

	for (const page of [enCreativeProcess, jaCreativeProcess, enAbout, jaAbout, jaI18n, englishLetters, japaneseLetters]) {
		assert.doesNotMatch(page, /type=["']file["']/i);
		assert.doesNotMatch(page, /send us your work|submit your portfolio|apply now|ポートフォリオを送る|作品を応募する/i);
		assert.doesNotMatch(page, /human authorship establishes copyright/i);
	}
});

test('For Tonight feeling states, Discover Hope questions, Letters starters, and new privacy-safe analytics events are configured', async () => {
	const { FOR_TONIGHT_FEELINGS } = await import('../src/data/for-tonight-feelings.ts');
	const { DISCOVER_HOPE_QUESTIONS } = await import('../src/data/discover-hope-questions.ts');

	assert.equal(FOR_TONIGHT_FEELINGS.length, 7);
	assert.equal(DISCOVER_HOPE_QUESTIONS.length, 8);

	assert.match(englishLetters, /data-letter-starter/);
	assert.match(japaneseLetters, /data-letter-starter/);
	assert.match(japaneseLetters, /うまく書けなくても、大丈夫です。/);
	assert.doesNotMatch(japaneseLetters, /空欄で匿名送信できます/);

	const stateSelected = sanitizeAnalyticsPayload('for_tonight_state_selected', {
		locale: 'ja',
		sourcePage: '/ja/for-tonight/',
		feelingState: 'cannot-sleep',
		message: 'must be stripped',
	});
	assert.deepEqual(stateSelected, {
		event: 'for_tonight_state_selected',
		props: {
			locale: 'ja',
			sourcePage: '/ja/for-tonight/',
			feelingState: 'cannot-sleep',
		},
	});

	const questionOpened = sanitizeAnalyticsPayload('discover_hope_question_opened', {
		locale: 'ja',
		sourcePage: '/ja/discover-hope/',
		questionId: 'is-god-real',
		email: 'strip@example.com',
	});
	assert.deepEqual(questionOpened, {
		event: 'discover_hope_question_opened',
		props: {
			locale: 'ja',
			sourcePage: '/ja/discover-hope/',
			questionId: 'is-god-real',
		},
	});
});

test('Letters desktop layout uses a ~36%/64% grid, vertical LINE editorial stack, single-language pill CTA, 2-column starter chips, and Write-a-Letter-first single-column ordering', () => {
	assert.match(styles, /\.letters-grid\s*\{[^}]*grid-template-columns:\s*minmax\(290px,\s*0\.36fr\)\s*minmax\(0,\s*0\.64fr\)/);
	assert.match(styles, /\.line-contact-card__connect\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/);
	assert.doesNotMatch(lineComponent, /button--line__ja/);
	assert.match(lineComponent, /class="line-contact-card__connect"/);
	assert.match(styles, /\.letters-starters__chips\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
	assert.match(styles, /\.contact-form__radio-group\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
	assert.match(styles, /@media \(max-width: 920px\)\s*\{[\s\S]*?\.letters-desk-form\s*\{\s*order:\s*1;\s*\}[\s\S]*?\.letters-sidebar\s*\{\s*order:\s*2;/);
	assert.doesNotMatch(englishLetters, /data-letter-context|Writing after experiencing:/);
	assert.doesNotMatch(japaneseLetters, /data-letter-context|きっかけとなった作品・ページ：/);
	assert.match(englishLetters, /Your letter arrives privately in a Petalwake inbox and is read carefully by a person\./);
	assert.match(japaneseLetters, /送られた手紙はPetalwakeの非公開メールボックスに届き、人の目で大切に読まれます。/);
	assert.doesNotMatch(englishLetters, /parker|chambliss/i);
	assert.doesNotMatch(japaneseLetters, /parker|chambliss/i);
});

test('The Last Winter (EN/JA) and ISHI implement the Story -> Reflection -> Christian Hope progression without defensive disclaimers', async () => {
	const { FILMS } = await import('../src/data/films.ts');
	const { ja } = await import('../src/i18n/ja.ts');
	const [enLastWinter, jaLastWinter, ishiProject] = await Promise.all([
		readFile(new URL('../src/pages/work/the-last-winter.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/pages/ja/work/the-last-winter.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/components/IshiProject.astro', import.meta.url), 'utf8'),
	]);

	const film = FILMS.find((item) => item.slug === 'the-last-winter');
	assert.ok(film);

	// English narrative chronology & themes
	assert.match(film.logline, /wartime conscription, an act of betrayal, and the confrontation that ended the life they once shared/);
	assert.match(film.synopsis, /military conscription letter that called him to war/);
	assert.match(film.synopsis, /kept their wedding ring—holding onto the quiet hope that reconciliation might someday still be possible/);
	assert.match(film.synopsis, /a small crocus rises from the earth at the base of his grave/);
	assert.match(film.synopsis, /does death itself have to be the end\?/);
	assert.doesNotMatch(film.logline, /new wife/i);
	assert.doesNotMatch(film.synopsis, /new wife/i);
	assert.match(film.aboutStory, /Forgiveness does not undo the past\. It changes what we carry forward from it\./);
	assert.equal(film.reflectionQuestion, 'What do you do with the parts of your own story that cannot be undone?');

	// English section ordering: Visual -> Behind the film -> Reflection -> Continue exploring -> ReflectionCTA
	const enVisualIndex = enLastWinter.indexOf('class="film-chapter project-visual"');
	const enProductionIndex = enLastWinter.indexOf('class="film-chapter project-production"');
	const enReflectionIndex = enLastWinter.indexOf('class="film-chapter project-reflection"');
	const enContinueIndex = enLastWinter.indexOf('class="film-chapter film-continue"');
	const enCtaIndex = enLastWinter.indexOf('<ReflectionCTA');
	assert.ok(
		enVisualIndex > 0 &&
			enVisualIndex < enProductionIndex &&
			enProductionIndex < enReflectionIndex &&
			enReflectionIndex < enContinueIndex &&
			enContinueIndex < enCtaIndex,
		'Expected English The Last Winter sections to follow Visual -> Behind the film -> Reflection -> Continue exploring -> ReflectionCTA',
	);
	assert.equal(enLastWinter.includes('class="film-chapter project-christian"'), false, 'EN film page must not render post-film Christian exposition sermon');
	assert.match(enLastWinter, /includeDiscoverHope=\{false\}/);
	assert.match(enLastWinter, /Did something in this film stay with you\?/);

	// Japanese narrative chronology and clean section ordering
	assert.match(ja.film.logline, /召集令状が引き裂いた日々、裏切りの告白/);
	assert.doesNotMatch(ja.film.logline, /新しい妻/);
	assert.equal(ja.film.synopsis.length, 5);
	assert.match(ja.film.synopsis.join('\n'), /結婚指輪を手元に残し/);
	assert.match(ja.film.synopsis.join('\n'), /墓の足元の土から、小さなクロッカスの花が芽吹きます/);
	assert.equal('faithHeading' in ja.film, false, 'Archived Beyond the story copy must not remain active on ja.film');

	const jaVisualIndex = jaLastWinter.indexOf('class="film-chapter project-visual"');
	const jaProductionIndex = jaLastWinter.indexOf('class="film-chapter project-production"');
	const jaReflectionIndex = jaLastWinter.indexOf('class="film-chapter project-reflection"');
	const jaContinueIndex = jaLastWinter.indexOf('class="film-chapter film-continue"');
	const jaCtaIndex = jaLastWinter.indexOf('<ReflectionCTA');
	assert.ok(
		jaVisualIndex > 0 &&
			jaVisualIndex < jaProductionIndex &&
			jaProductionIndex < jaReflectionIndex &&
			jaReflectionIndex < jaContinueIndex &&
			jaContinueIndex < jaCtaIndex,
		'Expected Japanese The Last Winter sections to follow Visual -> Behind the film -> Reflection -> Continue exploring -> ReflectionCTA',
	);
	assert.equal(jaLastWinter.includes('class="film-chapter project-christian"'), false, 'JA film page must not render post-film Christian exposition sermon');
	assert.match(jaLastWinter, /includeDiscoverHope=\{false\}/);

	// Removed post-film reflection essay is safely archived off public film routes
	const filmArchive = await readFile(new URL('../src/data/film-reflections-archive.ts', import.meta.url), 'utf8');
	assert.match(filmArchive, /Forgiveness, responsibility, and grace/);
	assert.match(filmArchive, /Romans 5:8 \(CSB\)/);
	assert.match(filmArchive, /ローマの信徒への手紙 5章8節/);

	// ISHI creative navigation + optional collapsed Creative Notes (no preachy David & Goliath bridge)
	const ishiEndIndex = ishiProject.search(/class="ishi-project__end\b/);
	const ishiExploreIndex = ishiProject.search(/class="ishi-explore\b/);
	const ishiDisclosureIndex = ishiProject.indexOf('<CreativeProcessDisclosure');
	assert.ok(
		ishiEndIndex > 0 && ishiEndIndex < ishiExploreIndex && ishiExploreIndex < ishiDisclosureIndex,
		'Expected ISHI creative exploration section to appear after the manga end section and before disclosures',
	);
	assert.equal(ishiProject.includes('class="ishi-project__bridge'), false, 'ISHI must not render the post-manga David & Goliath sermonette');
	assert.match(ishiProject, /class="ishi-notes-disclosure"/);
	assert.match(ishiProject, /includeDiscoverHope=\{false\}/);
});

test('full-site dev sweep: zero broken internal links, exact single H1, valid hreflang, and safe 404 across dist', async () => {
	const fs = await import('node:fs');
	const path = await import('node:path');
	const distDir = path.resolve(process.cwd(), 'dist');

	if (!fs.existsSync(distDir)) {
		return; // Build not yet run
	}

	function getHtmlFiles(dir) {
		let results = [];
		const list = fs.readdirSync(dir);
		for (const file of list) {
			const fullPath = path.join(dir, file);
			const stat = fs.statSync(fullPath);
			if (stat && stat.isDirectory()) {
				results = results.concat(getHtmlFiles(fullPath));
			} else if (file.endsWith('.html')) {
				results.push(fullPath);
			}
		}
		return results;
	}

	const htmlFiles = getHtmlFiles(distDir);
	assert.ok(htmlFiles.length >= 60, 'Expected at least 60 prerendered HTML files');

	const existingPaths = new Set();
	for (const file of htmlFiles) {
		let route = file.replace(distDir, '').replace(/index\.html$/, '');
		if (!route.startsWith('/')) route = '/' + route;
		existingPaths.add(route);
		if (route.endsWith('/') && route.length > 1) {
			existingPaths.add(route.slice(0, -1));
		}
	}

	function addAssets(dir) {
		const list = fs.readdirSync(dir);
		for (const file of list) {
			const fullPath = path.join(dir, file);
			const stat = fs.statSync(fullPath);
			if (stat && stat.isDirectory()) {
				addAssets(fullPath);
			} else {
				let route = fullPath.replace(distDir, '');
				if (!route.startsWith('/')) route = '/' + route;
				existingPaths.add(route);
			}
		}
	}
	addAssets(distDir);

	assert.ok(existingPaths.has('/ja/featured-work/ishi/'), 'Expected prerendered /ja/featured-work/ishi/ route in dist/');

	for (const file of htmlFiles) {
		const content = fs.readFileSync(file, 'utf8');

		// 1. Exactly one H1 per page
		const h1Matches = content.match(/<h1[\s>]/g) || [];
		assert.equal(h1Matches.length, 1, `Page ${file} must have exactly one <h1>, found ${h1Matches.length}`);

		const isNotFound = /(?:^|[\\/])404(?:\.html|[\\/]index\.html)$/.test(file);

		// 2. hreflang alternates (skip 404)
		if (!isNotFound) {
			const enAlternate = content.match(/<link[^>]*rel="alternate"[^>]*hreflang="en"[^>]*href="([^"]+)"/);
			const jaAlternate = content.match(/<link[^>]*rel="alternate"[^>]*hreflang="ja"[^>]*href="([^"]+)"/);
			assert.ok(enAlternate, `Page ${file} missing en hreflang`);
			assert.ok(jaAlternate, `Page ${file} missing ja hreflang`);
		}

		// 3. Zero broken internal links
		const hrefMatches = content.matchAll(/href="([^"#\s][^"]*)"/g);
		for (const match of hrefMatches) {
			let href = match[1];
			if (/^(https?:|\/\/|mailto:|tel:|javascript:)/.test(href)) continue;
			let cleanHref = href.split('?')[0].split('#')[0];
			if (!cleanHref) continue;
			assert.ok(
				existingPaths.has(cleanHref),
				`Page ${file} contains broken link: ${href} -> ${cleanHref}`
			);
		}

		// 4. OG image present and points to existing local asset (skip 404)
		if (!isNotFound) {
			const ogImageMatch = content.match(/<meta[^>]*property="og:image"[^>]*content="([^"]+)"/);
			assert.ok(ogImageMatch, `Page ${file} missing og:image meta tag`);
			const ogUrlPath = ogImageMatch[1].replace(/^https?:\/\/[^/]+/, '');
			assert.ok(
				existingPaths.has(ogUrlPath),
				`Page ${file} og:image "${ogUrlPath}" does not exist in dist/`
			);
		}
	}

	// 5. 404 must not load MailerLite newsletter script or trigger language-preference redirect
	const notFoundHtml = fs.readFileSync(path.join(distDir, '404.html'), 'utf8');
	assert.doesNotMatch(notFoundHtml, /assets\.mailerlite\.com\/js\/universal\.js/);
	assert.match(notFoundHtml, /pathname === '\/404\.html'/);

	// 6. YouTube embed facade & watch link verified on The Last Winter EN + JA
	for (const lwPath of [
		path.join(distDir, 'work', 'the-last-winter', 'index.html'),
		path.join(distDir, 'ja', 'work', 'the-last-winter', 'index.html'),
	]) {
		const lwHtml = fs.readFileSync(lwPath, 'utf8');
		assert.match(lwHtml, /jdS6HNKDxRI/, `Missing YouTube video ID jdS6HNKDxRI on ${lwPath}`);
		assert.match(lwHtml, /data-youtube-player[^>]*data-video-id="jdS6HNKDxRI"|data-video-id="jdS6HNKDxRI"[^>]*data-youtube-player/, `Missing YouTube facade player for jdS6HNKDxRI on ${lwPath}`);
		assert.match(lwHtml, /youtube-nocookie\.com\/embed\//, `Missing youtube-nocookie.com/embed/ player script on ${lwPath}`);
	}
});

test('unified QA & declutter integration: grouped navigation, visible crisis info, one-line story byline, and SITE_SETTINGS toggles', async () => {
	const [footerSource, storyViewSource, shareControlSource, creativeNavSource, trustDisclosureSource, settingsJson] = await Promise.all([
		readFile(new URL('../src/components/SiteFooter.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/components/StoryReadingView.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/components/WorkShareControl.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/components/CreativeNavigation.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/components/TrustSafetyDisclosure.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/data/site-settings.json', import.meta.url), 'utf8'),
	]);

	// 1. Primary header wordmark serves as Home; dropdown contains 3 groups (11 links including Collections) + desktop-only For Tonight shortcut + Write a Letter CTA = 13 links
	assert.match(headerSource, /class="site-header__wordmark" href=\{homeHref\}/);
	const navBlock = headerSource.match(/<div id="site-navigation" class="site-nav__links">([\s\S]*?)<\/div>\s*<\/nav>/)?.[1] ?? '';
	const groups = navBlock.match(/class="site-nav__group"/g) ?? [];
	const navLinks = navBlock.match(/<a\b/g) ?? [];
	assert.equal(groups.length, 3, 'Header navigation must organize destinations into 3 groups');
	assert.equal(navLinks.length, 13, 'Header navigation must expose 11 grouped links (incl. Collections) + 1 desktop-only For Tonight shortcut + 1 Write a Letter CTA (13 total)');
	assert.match(navBlock, /href=\{collectionsHref\}/, 'Collections must be discoverable inside Creative Work navigation');
	assert.match(navBlock, /class="site-nav__direct-link"[^>]*data-desktop-shortcut/s, 'Direct For Tonight shortcut must be explicitly desktop-only');
	const forTonightMentionsInGroups = (navBlock.match(/href=\{forTonightHref\}/g) ?? []).length;
	assert.equal(forTonightMentionsInGroups, 2, 'For Tonight appears once inside Reflection & Hope and once as desktop-only shortcut hidden on mobile');
	assert.match(styles, /@media\s*\(max-width:\s*1020px\)[\s\S]*?\.site-nav__direct-link\s*\{\s*display:\s*none;/, 'Mobile layout must hide .site-nav__direct-link to eliminate duplicate For Tonight');
	assert.doesNotMatch(navBlock, /href=\{homeHref\}/, 'Home must live on the wordmark rather than duplicating inside the dropdown');
	assert.match(navBlock, /class="site-nav__cta"/);

	// 2. Footer retains secondary nav links including For Tonight and Privacy
	assert.match(footerSource, /\/for-tonight\//);
	assert.match(footerSource, /\/privacy\//);
	assert.match(footerSource, /\/creative-process\//);

	// 3. Crisis/support info in TrustSafetyDisclosure is rendered outside <details> and styled for dark closing sections
	const detailsIndex = trustDisclosureSource.indexOf('<details');
	const crisisIndex = trustDisclosureSource.indexOf('trust-safety-disclosure__crisis');
	assert.ok(crisisIndex > 0 && crisisIndex < detailsIndex, 'Crisis notice must appear outside and before <details>');
	assert.match(styles, /html\[data-theme="dark"\] \.about-page__section--closing \.eyebrow/);
	assert.match(styles, /html\[data-theme="dark"\] \.about-page__section--closing \.trust-safety-disclosure__card/);
	assert.match(styles, /html\[data-theme="dark"\] \.about-page__section--closing \.trust-safety-disclosure__summary/);

	// 4. StoryReadingView uses one-line byline, inline copy fallback via WorkShareControl, creative continuation first, and optional conversation CTA (Discover Hope gated on reflection)
	assert.match(storyViewSource, /story-reading__byline/);
	assert.doesNotMatch(storyViewSource, /story-reading__imprint-kicker/);
	assert.doesNotMatch(storyViewSource, /window\.prompt\(/);
	assert.doesNotMatch(shareControlSource, /window\.prompt\(/);
	assert.match(storyViewSource, /<WorkShareControl/);
	assert.match(shareControlSource, /data-copy-fallback/);
	assert.match(storyViewSource, /story-reading__continue/);
	assert.match(storyViewSource, /<CreativeNavigation/);
	assert.match(creativeNavSource, /creative-nav__directories/);
	assert.match(storyViewSource, /story-reading__bridge-card/);
	assert.ok(
		storyViewSource.indexOf('story-reading__continue') < storyViewSource.indexOf('story-reading__bridge-card'),
		'Creative continuation must precede the optional conversation card on StoryReadingView',
	);
	assert.match(storyViewSource, /story\.format === 'reflection'/);

	// 5. SITE_SETTINGS defaults match approved toggles
	const settings = JSON.parse(settingsJson);
	assert.deepEqual(settings, {
		showInstagramSpotlight: false,
		showRelatedStories: true,
		showStoryShareBar: true,
		showNewsletter: true,
		showHomeArtworkStrip: true,
	});
});

test('P0-P2 regressions: header contrast selectors, valid CSS tokens, Letters validation/context, YouTube autoplay, and dynamic story filters', async () => {
	const [
		enLastWinter,
		jaLastWinter,
		enDiscoverHope,
		enStoriesIndex,
		jaStoriesIndex,
		topicPage,
		artworkExp,
		enForTonight,
		jaForTonight,
	] = await Promise.all([
		readFile(new URL('../src/pages/work/the-last-winter.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/pages/ja/work/the-last-winter.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/pages/discover-hope.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/pages/stories/index.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/pages/ja/stories/index.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/components/LettersTopicPage.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/components/ArtworkExperience.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/pages/for-tonight/index.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/pages/ja/for-tonight/index.astro', import.meta.url), 'utf8'),
	]);

	// Site header defaults to theme tokens (covering stories, story-detail, and letters-topic pages) and inverts on dark stages
	assert.match(styles, /\.site-header\s*\{[^}]*color:\s*var\(--color-text-primary\)/);
	assert.match(styles, /\.home-page \.site-header:not\(\[data-header-over="light"\]\),\s*\.for-tonight-page \.site-header,/);

	// Zero undefined CSS custom property references (--accent / --accent-deep)
	assert.doesNotMatch(styles, /var\(--accent(?:-deep)?\)/);
	assert.match(styles, /\.site-nav__cta:hover,\s*\.site-nav__cta\[aria-current="page"\]\s*\{[^}]*background:\s*var\(--color-accent\);[^}]*color:\s*var\(--color-text-on-accent\);/);

	// Letters EN/JA share OG image, symmetrical hero CTA order, and inline error containers
	for (const lettersPage of [englishLetters, japaneseLetters]) {
		assert.match(lettersPage, /image="\/images\/letters\/topics\/letters-loneliness-hero\.webp"/);
		assert.match(lettersPage, /data-source-titles=\{JSON\.stringify\(sourceTitles\)\}/);
		assert.match(lettersPage, /id="contact-error-message"/);
		assert.match(lettersPage, /aria-describedby="contact-error-message"/);
		const writeIdx = lettersPage.indexOf('href="#write-a-letter"');
		const topicsIdx = lettersPage.indexOf('href="#letters-topics-directory"');
		const lineIdx = lettersPage.indexOf('href="#line-conversation"');
		assert.ok(writeIdx > 0 && writeIdx < topicsIdx && topicsIdx < lineIdx, 'Letters hero jump buttons must follow Write -> Topics -> LINE order');
	}
	assert.match(contactClient, /Object\.hasOwn\(sourceTitles,\s*rawFrom\)/);
	assert.match(contactClient, /let userChangedResponse = false/);

	// EN & JA YouTube embeds use autoplay + focus handoff
	for (const filmPage of [enLastWinter, jaLastWinter]) {
		assert.match(filmPage, /autoplay=1&rel=0/);
		assert.match(filmPage, /iframe\.focus\(\)/);
	}

	// Copy & accessibility fixes
	assert.doesNotMatch(enDiscoverHope, /dejarising/i);
	assert.match(topicPage, /<CreativeDisclosure[^>]*headingLevel="h2"/);
	assert.match(artworkExp, /headingLevel="h2"/);
	assert.match(enForTonight, /<CreativeDisclosure[^>]*headingLevel="h2"/);
	assert.match(jaForTonight, /<CreativeDisclosure[^>]*headingLevel="h2"/);
	assert.match(enStoriesIndex, /data-stories-reset/);
	assert.match(jaStoriesIndex, /data-stories-reset/);
});
