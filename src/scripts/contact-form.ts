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
import { isLettersTopicSlug, LETTERS_TOPIC_META_BY_SLUG } from '../data/letters-topics/meta';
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

const form = document.querySelector<HTMLFormElement>('#contact-form');
const status = document.querySelector<HTMLElement>('#contact-form-status');
const successPanel = document.querySelector<HTMLElement>('[data-letter-success]');
const submitButton = form?.querySelector<HTMLButtonElement>('button[type="submit"]');
const retryButton = form?.querySelector<HTMLButtonElement>('[data-turnstile-retry]');
const emailInput = form?.querySelector<HTMLInputElement>('input[name="email"]');
const nameInput = form?.querySelector<HTMLInputElement>('input[name="name"]');
const topicSelect = form?.querySelector('select[name="topic"]') as HTMLSelectElement | null | undefined;
const preferredLanguageSelect = form?.querySelector('select[name="preferredLanguage"]') as HTMLSelectElement | null | undefined;
const messageInput = form?.querySelector<HTMLTextAreaElement>('textarea[name="message"]');
const emailRequiredBadge = form?.querySelector<HTMLElement>('[data-email-required-badge]');
const emailOptionalBadge = form?.querySelector<HTMLElement>('[data-email-optional-badge]');
const sourceWorkInput = form?.querySelector<HTMLInputElement>('input[name="sourceWork"]');
const sourceTypeInput = form?.querySelector<HTMLInputElement>('input[name="sourceType"]');
const sourcePathInput = form?.querySelector<HTMLInputElement>('input[name="sourcePath"]');
const siteKey = form?.dataset.turnstileSiteKey ?? '';
const locale: Locale = form?.dataset.locale === 'ja' ? 'ja' : 'en';
const messages = contactMessages[locale];
const pageOpenedAt = Date.now();
const defaultMessagePlaceholder = messageInput?.getAttribute('placeholder') ?? '';

type SourceTitleEntry = { title: string; kind: 'topic' | 'work' };
const sourceTitles: Record<string, SourceTitleEntry> = (() => {
	try {
		const raw = form?.dataset.sourceTitles;
		return raw ? (JSON.parse(raw) as Record<string, SourceTitleEntry>) : {};
	} catch {
		return {};
	}
})();

const FIELD_ERROR_MESSAGE_KEYS: Record<string, keyof typeof messages> = {
	name: 'invalid_name',
	email: 'invalid_email',
	topic: 'invalid_topic',
	message: 'invalid_message',
};

let widgetId: string | null = null;
let widgetScriptLoaded = false;
let widgetScriptLoading = false;
let isSubmitting = false;
let formStartedTracked = false;
let lastSubmittedDigest = '';
let userChangedResponse = false;

function setFieldError(fieldName: string, messageText = '') {
	const errorEl = form?.querySelector<HTMLElement>(`#contact-error-${fieldName}`);
	if (!errorEl) return;
	errorEl.textContent = messageText;
	errorEl.hidden = !messageText;
}

function clearFieldInvalidStates() {
	form?.querySelectorAll<HTMLElement>('[aria-invalid="true"]').forEach((field) => {
		field.removeAttribute('aria-invalid');
	});
	form?.querySelectorAll<HTMLElement>('.contact-form__field-error').forEach((errorEl) => {
		errorEl.textContent = '';
		errorEl.hidden = true;
	});
}

function markFieldInvalid(
	field: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null | undefined,
	messageKey?: keyof typeof messages,
) {
	if (!field) return;
	field.setAttribute('aria-invalid', 'true');
	const fieldName = field.getAttribute('name') ?? '';
	const resolvedKey = messageKey ?? FIELD_ERROR_MESSAGE_KEYS[fieldName];
	if (resolvedKey && fieldName) {
		setFieldError(fieldName, messages[resolvedKey]);
	}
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
		if (!wantsReply) {
			emailInput.removeAttribute('aria-invalid');
			setFieldError('email');
		}
	}
	if (emailRequiredBadge) emailRequiredBadge.hidden = !wantsReply;
	if (emailOptionalBadge) emailOptionalBadge.hidden = wantsReply;
}

const contextBanner = document.querySelector<HTMLElement>('[data-letters-topic-context]');
const clearTopicButton = document.querySelector<HTMLButtonElement>('[data-clear-topic-context]');

const SAFE_INTENT_VALUES = ['topic', 'faith', 'listen', 'anonymous'] as const;
type SafeIntent = (typeof SAFE_INTENT_VALUES)[number];

const intentStarters: Record<Locale, Record<SafeIntent, string>> = {
	ja: {
		topic: 'このテーマについて、今考えていることを書いてみたいと思いました。\n\n',
		faith: 'キリスト教や聖書について、ひとつ聞いてみたいことがあります。\n\n',
		listen: '返信はなくても大丈夫ですが、誰かに静かに読んでほしくて書いています。\n\n',
		anonymous: '誰にも話せなかったことですが、匿名で少しだけ書いてみます。\n\n',
	},
	en: {
		topic: 'I wanted to share what has been on my mind about this topic:\n\n',
		faith: 'I have an honest question about Christianity or the Bible:\n\n',
		listen: 'I do not need a reply, but I wanted someone to quietly read this:\n\n',
		anonymous: 'Something I haven’t been able to say out loud, written anonymously:\n\n',
	},
};

const starterButtons = Array.from(
	document.querySelectorAll<HTMLButtonElement>('[data-letter-starter]'),
);
const starterTexts = new Set(
	starterButtons.map((btn) => (btn.dataset.starterText ?? '').trim()).filter(Boolean),
);

function clearStarterSelection() {
	starterButtons.forEach((btn) => {
		btn.setAttribute('aria-pressed', 'false');
		delete btn.dataset.selected;
	});
}

function applyIntent(intent: SafeIntent) {
	trackPetalwakeEvent('letters_write_intent_selected', {
		locale,
		sourcePage: window.location.pathname,
		topicCategory: topicSelect?.value || undefined,
		ctaPlacement: intent,
	});

	if (intent === 'anonymous' || intent === 'listen') {
		const noRadio = form?.querySelector<HTMLInputElement>('input[name="wantsResponse"][value="no"]');
		if (noRadio) {
			noRadio.checked = true;
			updateEmailRequirementUi();
		}
	} else if ((intent === 'topic' || intent === 'faith') && !userChangedResponse) {
		const yesRadio = form?.querySelector<HTMLInputElement>('input[name="wantsResponse"][value="yes"]');
		if (yesRadio) {
			yesRadio.checked = true;
			updateEmailRequirementUi();
		}
	}

	if (intent === 'faith' && topicSelect && !topicSelect.value) {
		topicSelect.value = 'faith';
		topicSelect.removeAttribute('aria-invalid');
		setFieldError('topic');
	}

	const intentRadios = document.querySelectorAll<HTMLInputElement>('input[name="writingIntent"]');
	intentRadios.forEach((radio) => {
		radio.checked = radio.value === intent;
	});

	clearStarterSelection();

	const starter = intentStarters[locale][intent];
	if (messageInput && starter) {
		const current = messageInput.value.trim();
		const allStarters = Object.values(intentStarters[locale]);
		if (!current || allStarters.some((s) => s.trim() === current)) {
			messageInput.value = starter;
			messageInput.removeAttribute('aria-invalid');
			setFieldError('message');
			messageInput.focus();
			messageInput.setSelectionRange(messageInput.value.length, messageInput.value.length);
		}
	}
}

function applySafeQueryContext() {
	if (!form) return;
	const params = new URLSearchParams(window.location.search);
	const rawTopic = params.get('topic')?.trim() ?? '';
	const rawFrom = params.get('from')?.trim() ?? '';
	const rawType = params.get('type')?.trim() ?? '';
	const rawIntent = params.get('intent')?.trim() ?? '';

	if (rawTopic && topicSelect) {
		if (CONTACT_TOPICS.includes(rawTopic as (typeof CONTACT_TOPICS)[number])) {
			topicSelect.value = rawTopic;
		} else if (isLettersTopicSlug(rawTopic)) {
			topicSelect.value = LETTERS_TOPIC_META_BY_SLUG[rawTopic].contactCategory;
		}
	}

	if (rawFrom && SAFE_SLUG_PATTERN.test(rawFrom)) {
		if (sourceWorkInput) sourceWorkInput.value = rawFrom;
		if (topicSelect && !topicSelect.value) {
			topicSelect.value = 'work';
		}
	}

	if (rawType && SAFE_SLUG_PATTERN.test(rawType) && sourceTypeInput) {
		sourceTypeInput.value = rawType;
	}

	if (sourcePathInput && !sourcePathInput.value) {
		sourcePathInput.value = window.location.pathname;
	}

	if (rawIntent && SAFE_INTENT_VALUES.includes(rawIntent as SafeIntent)) {
		applyIntent(rawIntent as SafeIntent);
	}

	if (contextBanner) {
		const matched = rawFrom && Object.hasOwn(sourceTitles, rawFrom) ? sourceTitles[rawFrom] : undefined;
		if (matched) {
			const prefixEl = contextBanner.querySelector<HTMLElement>('[data-letters-topic-prefix]');
			const titleEl = contextBanner.querySelector<HTMLElement>('[data-letters-topic-title]');
			if (prefixEl) {
				prefixEl.textContent = matched.kind === 'work'
					? (prefixEl.dataset.prefixWork ?? prefixEl.textContent ?? '')
					: (prefixEl.dataset.prefixTopic ?? prefixEl.textContent ?? '');
			}
			if (titleEl) {
				titleEl.textContent = matched.title;
			}
			if (messageInput) {
				const prompt = matched.kind === 'work'
					? (locale === 'ja'
						? `「${matched.title}」に触れて心に浮かんだことを書いてみてください。`
						: `Share whatever stayed with you from ${matched.title}.`)
					: (locale === 'ja'
						? `「${matched.title}」の問いについて、今考えていることを書いてみてください。`
						: `Write whatever has been on your mind about this question of ${matched.title}.`);
				messageInput.setAttribute('placeholder', prompt);
			}
			contextBanner.hidden = false;
		} else {
			contextBanner.hidden = true;
		}
	}
}

clearTopicButton?.addEventListener('click', () => {
	if (sourceWorkInput) sourceWorkInput.value = '';
	if (sourceTypeInput) sourceTypeInput.value = '';
	if (contextBanner) contextBanner.hidden = true;
	if (topicSelect) {
		topicSelect.value = '';
		topicSelect.removeAttribute('aria-invalid');
		setFieldError('topic');
	}
	if (messageInput) {
		messageInput.setAttribute('placeholder', defaultMessagePlaceholder);
	}
	clearStarterSelection();
	userChangedResponse = false;
	const url = new URL(window.location.href);
	url.searchParams.delete('from');
	url.searchParams.delete('type');
	url.searchParams.delete('topic');
	url.searchParams.delete('intent');
	window.history.replaceState({}, '', url.toString());
});

document.querySelectorAll<HTMLInputElement>('input[name="writingIntent"]').forEach((radio) => {
	radio.addEventListener('change', () => {
		const val = radio.value;
		if (SAFE_INTENT_VALUES.includes(val as SafeIntent)) {
			applyIntent(val as SafeIntent);
		}
	});
});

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
	radio.addEventListener('change', () => {
		userChangedResponse = true;
		updateEmailRequirementUi();
	});
});

starterButtons.forEach((button) => {
	button.setAttribute('aria-pressed', 'false');
	button.addEventListener('click', () => {
		const topic = (button.dataset.starterTopic ?? '').trim();
		const starterLanguage = (button.dataset.starterLanguage ?? '').trim();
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
			setFieldError('topic');
		}

		if (
			starterLanguage &&
			preferredLanguageSelect &&
			PREFERRED_LANGUAGES.includes(starterLanguage as PreferredLanguage)
		) {
			preferredLanguageSelect.value = starterLanguage;
		}

		if (text && messageInput) {
			const current = messageInput.value.trim();
			if (!current || starterTexts.has(current)) {
				messageInput.value = `${text}\n\n`;
			}
			messageInput.removeAttribute('aria-invalid');
			setFieldError('message');
			messageInput.focus();
			messageInput.setSelectionRange(messageInput.value.length, messageInput.value.length);
		}

		trackPetalwakeEvent('letter_starter_selected', {
			locale,
			sourcePage: window.location.pathname,
			topicCategory: topic || undefined,
			ctaPlacement: starterLanguage || topic || undefined,
		});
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
		markFieldInvalid(nameInput, 'invalid_name');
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
		markFieldInvalid(emailInput, 'invalid_email');
		return;
	}
	if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
		setStatus('invalid_email');
		markFieldInvalid(emailInput, 'invalid_email');
		return;
	}
	if (!CONTACT_TOPICS.includes(topic as (typeof CONTACT_TOPICS)[number])) {
		setStatus('invalid_topic');
		markFieldInvalid(topicSelect, 'invalid_topic');
		return;
	}
	if (message.length < 10 || message.length > 2500 || DANGEROUS_MARKUP_PATTERN.test(message)) {
		setStatus('invalid_message');
		markFieldInvalid(messageInput, 'invalid_message');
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
		userChangedResponse = false;
		clearStarterSelection();
		if (messageInput) {
			messageInput.setAttribute('placeholder', defaultMessagePlaceholder);
		}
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

function clearSingleFieldError(target: EventTarget | null) {
	if (target instanceof HTMLElement) {
		target.removeAttribute('aria-invalid');
		const fieldName = target.getAttribute('name');
		if (fieldName) setFieldError(fieldName);
	}
	if (status?.dataset.state === 'error' || status?.dataset.state === 'info') {
		status.textContent = '';
		delete status.dataset.state;
	}
}

form?.addEventListener('input', (event) => clearSingleFieldError(event.target));
form?.addEventListener('change', (event) => clearSingleFieldError(event.target));
