import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import {
	LETTERS_TOPIC_CONTENT,
	LETTERS_TOPIC_META,
	LETTERS_TOPIC_META_BY_SLUG,
	LETTERS_TOPIC_SLUGS,
	lettersTopicPath,
} from '../src/data/letters-topics/index.ts';
import { localizedPath, pairedEnglishRoutes } from '../src/i18n/routing.ts';
import { sanitizeAnalyticsPayload } from '../src/lib/analytics.ts';

test('all twelve Letters topic slugs are defined and match the editorial directory order', () => {
	const expectedSlugs = [
		'loneliness',
		'belonging',
		'anxiety',
		'loss',
		'forgiveness',
		'regret',
		'hope',
		'meaning',
		'love',
		'wounds',
		'memory',
		'home',
	];
	assert.deepEqual([...LETTERS_TOPIC_SLUGS], expectedSlugs);
	assert.equal(LETTERS_TOPIC_META.length, 12);
	assert.deepEqual(
		LETTERS_TOPIC_META.map((t) => t.slug),
		expectedSlugs,
	);
});

test('each topic has valid related-topic graph cross-links without self-references', () => {
	const expectedGraph = {
		loneliness: ['belonging', 'love', 'hope'],
		belonging: ['loneliness', 'home', 'love'],
		anxiety: ['hope', 'loneliness', 'meaning'],
		loss: ['memory', 'hope', 'love'],
		forgiveness: ['wounds', 'regret', 'hope'],
		regret: ['forgiveness', 'home', 'hope'],
		hope: ['loss', 'anxiety', 'home'],
		meaning: ['hope', 'love', 'belonging'],
		love: ['loneliness', 'belonging', 'forgiveness'],
		wounds: ['forgiveness', 'memory', 'hope'],
		memory: ['loss', 'wounds', 'home'],
		home: ['belonging', 'regret', 'hope'],
	};

	for (const [slug, expected] of Object.entries(expectedGraph)) {
		const meta = LETTERS_TOPIC_META_BY_SLUG[slug];
		assert.ok(meta, `missing meta for topic ${slug}`);
		assert.deepEqual([...meta.related], expected, `unexpected related topics for ${slug}`);
		assert.ok(!meta.related.includes(slug), `topic ${slug} cross-links to itself`);
	}
});

test('all twelve original hero images and derivative responsive widths exist on disk', async () => {
	for (const topic of LETTERS_TOPIC_META) {
		const originalPath = path.resolve(`public${topic.image.src}`);
		const w640Path = path.resolve(`public/images/letters/topics/letters-${topic.slug}-hero-640.webp`);
		const w960Path = path.resolve(`public/images/letters/topics/letters-${topic.slug}-hero-960.webp`);

		await assert.doesNotReject(() => access(originalPath), `${topic.slug} missing original image: ${originalPath}`);
		await assert.doesNotReject(() => access(w640Path), `${topic.slug} missing 640w image: ${w640Path}`);
		await assert.doesNotReject(() => access(w960Path), `${topic.slug} missing 960w image: ${w960Path}`);
	}
});

test('all twelve topics have complete, authored Japanese and English content without placeholders', () => {
	for (const slug of LETTERS_TOPIC_SLUGS) {
		const bundle = LETTERS_TOPIC_CONTENT[slug];
		assert.ok(bundle, `missing content bundle for ${slug}`);

		for (const locale of ['ja', 'en']) {
			const c = bundle[locale];
			assert.ok(c, `missing ${locale} content for ${slug}`);

			assert.ok(c.questions.length >= 1, `${slug} ${locale} missing question`);
			for (const q of c.questions) {
				assert.ok(q.trim().length > 5, `${slug} ${locale} empty question`);
			}

			assert.ok(c.openingReflection.length >= 2, `${slug} ${locale} opening reflection too short`);
			assert.ok(c.pause.trim().length > 5, `${slug} ${locale} pause missing`);
			assert.ok(c.secondReflection.length >= 2, `${slug} ${locale} second reflection too short`);

			assert.ok(c.bridge.heading.trim().length > 3, `${slug} ${locale} bridge heading missing`);
			assert.ok(c.bridge.paragraphs.length >= 1, `${slug} ${locale} bridge paragraphs missing`);

			assert.ok(c.scripture.reference.trim().length > 2, `${slug} ${locale} scripture ref missing`);
			assert.ok(c.scripture.paraphrase.length >= 1, `${slug} ${locale} scripture paraphrase missing`);
			assert.ok(c.scripture.context.length >= 1, `${slug} ${locale} scripture context missing`);

			assert.ok(c.christ.heading.trim().length > 3, `${slug} ${locale} christ heading missing`);
			assert.ok(c.christ.paragraphs.length >= 2, `${slug} ${locale} christ paragraphs too short`);

			assert.ok(c.closingQuestion.trim().length > 5, `${slug} ${locale} closing question missing`);
			assert.ok(c.writingPrompt.trim().length > 5, `${slug} ${locale} writing prompt missing`);
			assert.ok(c.invitationLead.trim().length > 3, `${slug} ${locale} invitation lead missing`);

			assert.ok(c.metaTitle.includes('Petalwake Letters'), `${slug} ${locale} metaTitle must include brand`);
			assert.ok(c.metaDescription.trim().length > 30, `${slug} ${locale} metaDescription too short`);

			// Guard against placeholders, TODOs, and template tokens
			const serialized = JSON.stringify(c);
			assert.ok(!/TODO|FIXME|Lorem|ipsum|placeholder|TBD/i.test(serialized), `${slug} ${locale} contains placeholder copy`);
		}
	}
});

test('paired routing and localizedPath support all 12 topic rooms in both languages', () => {
	for (const slug of LETTERS_TOPIC_SLUGS) {
		const enRoute = `/letters/${slug}/`;
		const jaRoute = `/ja/letters/${slug}/`;

		assert.ok(pairedEnglishRoutes.includes(enRoute), `${enRoute} must be in pairedEnglishRoutes`);
		assert.equal(localizedPath(enRoute, 'en'), enRoute);
		assert.equal(localizedPath(enRoute, 'ja'), jaRoute);
		assert.equal(localizedPath(jaRoute, 'en'), enRoute);
		assert.equal(localizedPath(jaRoute, 'ja'), jaRoute);
		assert.equal(lettersTopicPath(slug, 'en'), enRoute);
		assert.equal(lettersTopicPath(slug, 'ja'), jaRoute);
	}
});

test('safe analytics payload accepts new Letters topic events and strips forbidden fields', () => {
	const cardEvent = sanitizeAnalyticsPayload('letters_topic_card_opened', {
		locale: 'ja',
		sourcePage: '/ja/letters/',
		sourceSlug: 'loneliness',
		topicCategory: 'anxiety_loneliness',
		email: 'strip-this@example.com',
	});
	assert.deepEqual(cardEvent, {
		event: 'letters_topic_card_opened',
		props: {
			locale: 'ja',
			sourcePage: '/ja/letters/',
			sourceSlug: 'loneliness',
			topicCategory: 'anxiety_loneliness',
		},
	});

	const pageEvent = sanitizeAnalyticsPayload('letters_topic_page_viewed', {
		locale: 'en',
		sourcePage: '/letters/hope/',
		sourceSlug: 'hope',
		message: 'strip message',
	});
	assert.deepEqual(pageEvent, {
		event: 'letters_topic_page_viewed',
		props: {
			locale: 'en',
			sourcePage: '/letters/hope/',
			sourceSlug: 'hope',
		},
	});

	const intentEvent = sanitizeAnalyticsPayload('letters_write_intent_selected', {
		locale: 'ja',
		sourcePage: '/ja/letters/home/',
		ctaPlacement: 'intent-topic',
	});
	assert.deepEqual(intentEvent, {
		event: 'letters_write_intent_selected',
		props: {
			locale: 'ja',
			sourcePage: '/ja/letters/home/',
			ctaPlacement: 'intent-topic',
		},
	});
});

test('both Letters index pages render the 12-topic directory and intent fieldset', async () => {
	const [enHtml, jaHtml] = await Promise.all([
		readFile(new URL('../dist/letters/index.html', import.meta.url), 'utf8'),
		readFile(new URL('../dist/ja/letters/index.html', import.meta.url), 'utf8'),
	]);

	for (const html of [enHtml, jaHtml]) {
		assert.ok(html.includes('id="letters-topics-directory"'), 'must include topics directory container');
		assert.ok(html.includes('data-letters-topic-context'), 'must include topic context banner');
		assert.ok(html.includes('name="writingIntent"'), 'must include writing intent selection');
		for (const slug of LETTERS_TOPIC_SLUGS) {
			assert.ok(html.includes(`/letters/${slug}/`), `must include link to topic ${slug}`);
		}
	}
});

test('every topic prerendered HTML file exists, has exactly one H1, canonical, hreflang, and OG meta', async () => {
	for (const slug of LETTERS_TOPIC_SLUGS) {
		for (const locale of ['en', 'ja']) {
			const relative = locale === 'ja' ? `dist/ja/letters/${slug}/index.html` : `dist/letters/${slug}/index.html`;
			const html = await readFile(path.resolve(relative), 'utf8');

			// Semantic headings: exactly one H1
			const h1Matches = [...html.matchAll(/<h1\b[^>]*>/g)];
			assert.equal(h1Matches.length, 1, `${relative} must have exactly one H1, found ${h1Matches.length}`);

			// Canonical URL
			const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/);
			assert.ok(canonicalMatch, `${relative} missing canonical link`);
			const expectedPath = locale === 'ja' ? `/ja/letters/${slug}/` : `/letters/${slug}/`;
			assert.equal(canonicalMatch[1], `https://petalwakestudios.com${expectedPath}`);

			// Hreflang alternates
			assert.ok(html.includes(`hreflang="en" href="https://petalwakestudios.com/letters/${slug}/"`));
			assert.ok(html.includes(`hreflang="ja" href="https://petalwakestudios.com/ja/letters/${slug}/"`));
			assert.ok(html.includes(`hreflang="x-default" href="https://petalwakestudios.com/letters/${slug}/"`));

			// Open Graph meta
			assert.ok(html.includes('<meta property="og:title"'));
			assert.ok(html.includes('<meta property="og:description"'));
			assert.ok(html.includes('<meta property="og:image"'));
			assert.ok(html.includes(`letters-${slug}-hero.webp`));

			// Accessibility: every <img> must have an alt attribute
			const imgsWithoutAlt = [...html.matchAll(/<img(?![^>]*\balt=)[^>]*>/g)];
			assert.equal(imgsWithoutAlt.length, 0, `${relative} has images without alt attribute`);

			// Related topics container exists
			assert.ok(html.includes('class="letters-related'));

			// Write invitation with intents exists
			assert.ok(html.includes('class="letters-topic-intent-card"'));
		}
	}
});
