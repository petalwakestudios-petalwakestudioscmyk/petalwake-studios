import {
	CONTACT_RESPONSE_CODES,
	CONTACT_TOPICS,
	PREFERRED_LANGUAGES,
	RESPONSE_PREFERENCES,
	type ContactTopic,
	type PreferredLanguage,
	type ResponsePreference,
} from '../lib/contact-contract';
import { contactMessages } from '../i18n/contact-messages';
import { trackPetalwakeEvent } from '../lib/analytics';
import type { Locale } from '../i18n/routing';

interface TurnstileApi {
	render(
		container: string,
		options: {
			sitekey: string;
			theme: 'light' | 'dark';
			appearance: 'always';
			action: 'contact';
			language: Locale;
			callback: () => void;
			'expired-callback': () => void;
			'error-callback': () => void;
		},
	): string;
	getResponse(widgetId: string): string;
	reset(widgetId: string): void;
	remove(widgetId: string): void;
}

declare global {
	interface Window {
		turnstile?: TurnstileApi;
	}
}

const DANGEROUS_MARKUP_PATTERN =
	/<\s*\/?\s*(?:script|iframe|object|embed|svg|img|style|link|meta|form|input|button)\b|javascript\s*:|data\s*:\s*text\/html|\bon(?:error|load|click|mouseover|focus|blur|submit)\s*=/i;
const SAFE_SLUG_PATTERN = /^[a-z0-9_-]{1,64}$/i;

const WORK_TITLES: Record<Locale, Record<string, string>> = {
	ja: {
		ishi: '『ISHI 石』プロローグ01「静寂」',
		'the-last-winter': '短編映画『The Last Winter』',
		'when-you-feel-alone': '今夜のために：「一人だと感じるとき」',
		'for-tonight': '今夜のために',
		'discover-hope': '希望を見つける',
		artwork: 'アートワーク・コレクション',
		manga: 'オリジナル漫画',
		films: '映像作品',
	},
	en: {
		ishi: 'ISHI: Prologue 01, Silence',
		'the-last-winter': 'The Last Winter (Short Film)',
		'when-you-feel-alone': 'For Tonight: When You Feel Alone',
		'for-tonight': 'For Tonight',
		'discover-hope': 'Discover Hope',
		artwork: 'Artwork Collection',
		manga: 'Original Manga',
		films: 'Films & Visual Stories',
	},
};

const form = document.querySelector<HTMLFormElement>('#contact-form');
const status = document.querySelector<HTMLElement>('#contact-form-status');
const successPanel = document.querySelector<HTMLElement>('[data-letter-success]');
const submitButton = form?.querySelector<HTMLButtonElement>('button[type="submit"]');
const retryButton = form?.querySelector<HTMLButtonElement>('[data-turnstile-retry]');
const emailInput = form?.querySelector<HTMLInputElement>('input[name="email"]');
const nameInput = form?.querySelector<HTMLInputElement>('input[name="name"]');
const topicSelect = form?.querySelector('select[name="topic"]') as HTMLSelectElement | null | undefined;
const messageInput = form?.querySelector<HTMLTextAreaElement>('textarea[name="message"]');
const emailRequiredBadge = form?.querySelector<HTMLElement>('[data-email-required-badge]');
const emailOptionalBadge = form?.querySelector<HTMLElement>('[data-email-optional-badge]');
const contextBanner = document.querySelector<HTMLElement>('[data-letter-context]');
const contextTitle = document.querySelector<HTMLElement>('[data-letter-context-title]');
const sourceWorkInput = form?.querySelector<HTMLInputElement>('input[name="sourceWork"]');
const sourceTypeInput = form?.querySelector<HTMLInputElement>('input[name="sourceType"]');
const sourcePathInput = form?.querySelector<HTMLInputElement>('input[name="sourcePath"]');
const siteKey = form?.dataset.turnstileSiteKey ?? '';
const locale: Locale = form?.dataset.locale === 'ja' ? 'ja' : 'en';
const messages = contactMessages[locale];
const pageOpenedAt = Date.now();

let widgetId: string | null = null;
let widgetScriptLoaded = false;
let widgetScriptLoading = false;
let isSubmitting = false;
let formStartedTracked = false;
let lastSubmittedDigest = '';

function clearFieldInvalidStates() {
	form?.querySelectorAll<HTMLElement>('[aria-invalid="true"]').forEach((field) => {
		field.removeAttribute('aria-invalid');
	});
}

function markFieldInvalid(
	field: { setAttribute(name: string, value: string): void; focus(): void } | null | undefined,
) {
	if (!field) return;
	field.setAttribute('aria-invalid', 'true');
	field.focus();
}

function setStatus(code: keyof typeof messages, state: 'error' | 'success' | 'info' = 'error') {
	if (!status) return;
	status.textContent = messages[code];
	status.dataset.state = state;
}

function setSubmitDisabled(disabled: boolean) {
	if (submitButton) submitButton.disabled = disabled;
}

function showRetry(visible: boolean) {
	if (retryButton) retryButton.hidden = !visible;
}

function showCaptchaFailure(
	code: 'captcha_unavailable' | 'captcha_script_failed' | 'not_configured',
) {
	setStatus(code);
	showRetry(code !== 'not_configured');
	setSubmitDisabled(false);
}

function currentResponsePreference(): ResponsePreference {
	const checked = form?.querySelector<HTMLInputElement>('input[name="wantsResponse"]:checked');
	return checked?.value === 'no' ? 'no' : 'yes';
}

function updateEmailRequirementUi() {
	const wantsReply = currentResponsePreference() === 'yes';
	if (emailInput) {
		emailInput.required = wantsReply;
		if (!wantsReply) emailInput.removeAttribute('aria-invalid');
	}
	if (emailRequiredBadge) emailRequiredBadge.hidden = !wantsReply;
	if (emailOptionalBadge) emailOptionalBadge.hidden = wantsReply;
}

function applySafeQueryContext() {
	if (!form) return;
	const params = new URLSearchParams(window.location.search);
	const rawTopic = params.get('topic')?.trim() ?? '';
	const rawFrom = params.get('from')?.trim() ?? '';
	const rawType = params.get('type')?.trim() ?? '';

	if (rawTopic && CONTACT_TOPICS.includes(rawTopic as (typeof CONTACT_TOPICS)[number]) && topicSelect) {
		topicSelect.value = rawTopic;
	}

	if (rawFrom && SAFE_SLUG_PATTERN.test(rawFrom)) {
		if (sourceWorkInput) sourceWorkInput.value = rawFrom;
		const displayTitle = WORK_TITLES[locale][rawFrom] ?? rawFrom;
		if (contextBanner && contextTitle) {
			contextTitle.textContent = displayTitle;
			contextBanner.hidden = false;
		}
		if (!rawTopic && topicSelect && !topicSelect.value) {
			topicSelect.value = 'work';
		}
	}

	if (rawType && SAFE_SLUG_PATTERN.test(rawType) && sourceTypeInput) {
		sourceTypeInput.value = rawType;
	}

	if (sourcePathInput && !sourcePathInput.value) {
		sourcePathInput.value = window.location.pathname;
	}
}

function renderTurnstile() {
	if (!form || !window.turnstile || !siteKey) {
		showCaptchaFailure(siteKey ? 'captcha_unavailable' : 'not_configured');
		return;
	}
	try {
		widgetId = window.turnstile.render('#contact-turnstile', {
			sitekey: siteKey,
			theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
			appearance: 'always',
			action: 'contact',
			language: locale,
			callback: () => {
				showRetry(false);
				if (status?.dataset.state === 'error' || status?.dataset.state === 'info') {
					status.textContent = '';
					delete status.dataset.state;
				}
			},
			'expired-callback': () => setStatus('captcha_invalid'),
			'error-callback': () => showCaptchaFailure('captcha_unavailable'),
		});
		showRetry(false);
	} catch {
		widgetId = null;
		showCaptchaFailure('captcha_unavailable');
	}
}

function loadTurnstileScript() {
	if (!siteKey) {
		setStatus('not_configured');
		showRetry(false);
		return;
	}
	if (widgetScriptLoading) return;
	if (window.turnstile) {
		widgetScriptLoaded = true;
		renderTurnstile();
		return;
	}

	widgetScriptLoading = true;
	const script = document.createElement('script');
	script.src = `https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&language=${locale}`;
	script.async = true;
	script.defer = true;
	script.onload = () => {
		widgetScriptLoading = false;
		widgetScriptLoaded = true;
		renderTurnstile();
	};
	script.onerror = () => {
		widgetScriptLoading = false;
		script.remove();
		showCaptchaFailure('captcha_script_failed');
	};
	document.head.appendChild(script);
}

applySafeQueryContext();
updateEmailRequirementUi();

form?.querySelectorAll<HTMLInputElement>('input[name="wantsResponse"]').forEach((radio) => {
	radio.addEventListener('change', updateEmailRequirementUi);
});

const starterButtons = Array.from(
	document.querySelectorAll<HTMLButtonElement>('[data-letter-starter]'),
);
const starterTexts = new Set(
	starterButtons.map((btn) => (btn.dataset.starterText ?? '').trim()).filter(Boolean),
);

starterButtons.forEach((button) => {
	button.setAttribute('aria-pressed', 'false');
	button.addEventListener('click', () => {
		const topic = (button.dataset.starterTopic ?? '').trim();
		const text = (button.dataset.starterText ?? '').trim();

		starterButtons.forEach((item) => {
			const isCurrent = item === button;
			item.setAttribute('aria-pressed', String(isCurrent));
			if (isCurrent) item.dataset.selected = 'true';
			else delete item.dataset.selected;
		});

		if (topic && topicSelect && CONTACT_TOPICS.includes(topic as (typeof CONTACT_TOPICS)[number])) {
			topicSelect.value = topic;
			topicSelect.removeAttribute('aria-invalid');
		}

		if (text && messageInput) {
			const current = messageInput.value.trim();
			if (!current || starterTexts.has(current)) {
				messageInput.value = `${text}\n\n`;
			}
			messageInput.removeAttribute('aria-invalid');
			messageInput.focus();
			messageInput.setSelectionRange(messageInput.value.length, messageInput.value.length);
		}
	});
});

form?.addEventListener('focusin', () => {
	if (formStartedTracked) return;
	formStartedTracked = true;
	trackPetalwakeEvent('letter_form_start', {
		locale,
		sourcePage: window.location.pathname,
		sourceSlug: sourceWorkInput?.value || undefined,
		sourceContentType: sourceTypeInput?.value || undefined,
	});
});

retryButton?.addEventListener('click', () => {
	showRetry(false);
	setStatus('captcha_retrying', 'info');
	if (widgetId && window.turnstile) {
		window.turnstile.remove(widgetId);
		widgetId = null;
	}
	loadTurnstileScript();
});

if (siteKey) loadTurnstileScript();
else setStatus('not_configured');

window.addEventListener('petalwake:themechange', () => {
	if (!widgetScriptLoaded || !window.turnstile) return;
	if (widgetId) window.turnstile.remove(widgetId);
	widgetId = null;
	renderTurnstile();
});

form?.addEventListener('submit', async (event) => {
	event.preventDefault();
	if (!form || isSubmitting) return;

	clearFieldInvalidStates();

	const formData = new FormData(form);
	const name = String(formData.get('name') ?? '').trim();
	const email = String(formData.get('email') ?? '').trim();
	const preferredLanguage = String(formData.get('preferredLanguage') ?? 'either').trim();
	const wantsResponse = currentResponsePreference();
	const topic = String(formData.get('topic') ?? '').trim();
	const message = String(formData.get('message') ?? '').trim();
	const honeypot = String(formData.get('website') ?? '').trim();

	if (honeypot) {
		setStatus('spam_detected');
		return;
	}
	if (name.length > 120 || DANGEROUS_MARKUP_PATTERN.test(name)) {
		setStatus('invalid_name');
		markFieldInvalid(nameInput);
		return;
	}
	if (!PREFERRED_LANGUAGES.includes(preferredLanguage as PreferredLanguage)) {
		setStatus('invalid_language');
		return;
	}
	if (!RESPONSE_PREFERENCES.includes(wantsResponse)) {
		setStatus('invalid_response_preference');
		return;
	}
	if (wantsResponse === 'yes' && !email) {
		setStatus('invalid_email');
		markFieldInvalid(emailInput);
		return;
	}
	if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
		setStatus('invalid_email');
		markFieldInvalid(emailInput);
		return;
	}
	if (!CONTACT_TOPICS.includes(topic as (typeof CONTACT_TOPICS)[number])) {
		setStatus('invalid_topic');
		markFieldInvalid(topicSelect);
		return;
	}
	if (message.length < 10 || message.length > 2500 || DANGEROUS_MARKUP_PATTERN.test(message)) {
		setStatus('invalid_message');
		markFieldInvalid(messageInput);
		return;
	}

	const currentDigest = `${topic}:${wantsResponse}:${message.length}:${message.slice(0, 32)}`;
	if (lastSubmittedDigest && lastSubmittedDigest === currentDigest) {
		setStatus('duplicate_submission');
		return;
	}

	if (!widgetId || !window.turnstile) {
		setStatus(siteKey ? 'captcha_unavailable' : 'not_configured');
		return;
	}
	let token: string;
	try {
		token = window.turnstile.getResponse(widgetId);
	} catch {
		showCaptchaFailure('captcha_unavailable');
		return;
	}
	if (!token) {
		setStatus('captcha_missing');
		return;
	}

	isSubmitting = true;
	setSubmitDisabled(true);
	setStatus('sending', 'info');
	formData.set('cf-turnstile-response', token);
	formData.set('elapsedMs', String(Math.max(600, Date.now() - pageOpenedAt)));

	try {
		const response = await fetch(form.action, {
			method: 'POST',
			body: formData,
			headers: { Accept: 'application/json' },
		});
		const result: { code?: string } = await response.json();
		const code = CONTACT_RESPONSE_CODES.find((candidate) => candidate === result.code);
		if (!response.ok || !code) {
			setStatus(code ?? 'delivery_failed');
			trackPetalwakeEvent('letter_form_submit_error', {
				locale,
				sourcePage: window.location.pathname,
				topicCategory: topic as ContactTopic,
			});
			if (widgetId) window.turnstile.reset(widgetId);
			return;
		}
		lastSubmittedDigest = currentDigest;
		setStatus(code, 'success');
		const successPayload = {
			locale,
			sourcePage: window.location.pathname,
			topicCategory: topic as ContactTopic,
			sourceSlug: sourceWorkInput?.value || undefined,
			sourceContentType: sourceTypeInput?.value || undefined,
		};
		trackPetalwakeEvent('letter_form_submit_success', successPayload);
		trackPetalwakeEvent('letter_form_submitted', successPayload);
		form.reset();
		updateEmailRequirementUi();
		if (successPanel) {
			successPanel.hidden = false;
			successPanel.focus();
		}
		if (widgetId) window.turnstile.reset(widgetId);
	} catch {
		setStatus('delivery_failed');
		trackPetalwakeEvent('letter_form_submit_error', {
			locale,
			sourcePage: window.location.pathname,
			topicCategory: topic as ContactTopic,
		});
		if (widgetId) window.turnstile.reset(widgetId);
	} finally {
		isSubmitting = false;
		setSubmitDisabled(false);
	}
});

form?.addEventListener('input', (event) => {
	if (event.target instanceof HTMLElement) {
		event.target.removeAttribute('aria-invalid');
	}
	if (status?.dataset.state === 'error' || status?.dataset.state === 'info') {
		status.textContent = '';
		delete status.dataset.state;
	}
});
