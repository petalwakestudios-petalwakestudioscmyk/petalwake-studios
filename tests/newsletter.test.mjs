import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { readBundledStyles } from './helpers/styles.mjs';

const head = await readFile(new URL('../src/components/BaseHead.astro', import.meta.url), 'utf8');
const footer = await readFile(new URL('../src/components/SiteFooter.astro', import.meta.url), 'utf8');
const newsletter = await readFile(new URL('../src/components/NewsletterSubscription.astro', import.meta.url), 'utf8');
const notFoundEn = await readFile(new URL('../src/pages/404.astro', import.meta.url), 'utf8');
const notFoundJa = await readFile(new URL('../src/pages/ja/[...path].astro', import.meta.url), 'utf8');
const styles = await readBundledStyles();

test('MailerLite Universal script is embedded exactly once in BaseHead with account 2791324', () => {
	const scriptMatches = head.match(/https:\/\/assets\.mailerlite\.com\/js\/universal\.js/g);
	assert.equal(scriptMatches?.length, 1, 'universal.js should be included exactly once in BaseHead');
	assert.match(head, /ml\(['"]account['"],\s*['"]2791324['"]\)/, 'should register account 2791324');
	assert.match(head, /<script is:inline>[\s\S]*?universal\.js[\s\S]*?<\/script>/, 'should use script is:inline');
});

test('NewsletterSubscription component provides the canonical ljpsGB embed container', () => {
	assert.match(newsletter, /<div class="ml-embedded" data-form="ljpsGB"><\/div>/, 'must use the data-form="ljpsGB" embed container');
	assert.match(newsletter, /aria-label=\{sectionLabel\}/, 'must provide accessible landmark label');
	assert.doesNotMatch(newsletter, /48481627/, 'must not reference the legacy form id directly in template');
});

test('SiteFooter renders NewsletterSubscription before footer and respects showNewsletter prop', () => {
	assert.match(footer, /import NewsletterSubscription from '\.\/NewsletterSubscription\.astro';/, 'should import NewsletterSubscription');
	assert.match(footer, /showNewsletter\?: boolean;/, 'should declare showNewsletter in Props');
	assert.match(footer, /\{showNewsletter && <NewsletterSubscription locale=\{locale\} \/>\}/, 'should conditionally render NewsletterSubscription');
	const newsletterIndex = footer.indexOf('<NewsletterSubscription');
	const footerTagIndex = footer.indexOf('<footer class="site-footer">');
	assert.ok(newsletterIndex > 0 && footerTagIndex > 0, 'both elements should exist');
	assert.ok(newsletterIndex < footerTagIndex, 'NewsletterSubscription must appear before footer element');
	assert.match(footer, /const isNotFoundPage = pathname\.includes\('\/404'\);/, 'should identify 404 pages');
});

test('404 pages explicitly suppress the newsletter subscription', () => {
	assert.match(notFoundEn, /<SiteFooter showNewsletter=\{false\} \/>/, 'English 404 should disable newsletter');
	assert.match(notFoundJa, /<SiteFooter showNewsletter=\{false\} \/>/, 'Japanese 404 should disable newsletter');
});

test('bundled studio styles cover the newsletter section, MailerLite overrides, and dark mode', () => {
	assert.match(styles, /\.newsletter-subscription\s*\{/, 'should define .newsletter-subscription section styles');
	assert.match(styles, /\.newsletter-subscription \.ml-form-embedWrapper\s*\{/, 'should style .ml-form-embedWrapper');
	assert.match(styles, /\.newsletter-subscription \.ml-form-embedSubmit button\s*\{/, 'should style submit button');
	assert.match(styles, /html\[data-theme="dark"\] \.newsletter-subscription/, 'should include dark theme overrides');
	assert.match(styles, /html:not\(\[data-theme\]\) \.newsletter-subscription/, 'should include system dark theme fallback');
	assert.match(styles, /@media \(max-width: 480px\)\s*\{\s*\.newsletter-subscription/, 'should include mobile responsive styles');
});
