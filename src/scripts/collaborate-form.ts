import {
	COLLABORATION_INTEREST_AREAS,
	CONTACT_RESPONSE_CODES,
	PREFERRED_LANGUAGES,
	normalizeHttpUrl,
	type CollaborationInterestArea,
	type PreferredLanguage,
} from '../lib/contact-contract';
import { collaborateMessages } from '../i18n/contact-messages';
import { trackPetalwakeEvent } from '../lib/analytics';
import type { Locale } from '../i18n/routing';

interface TurnstileApi {
	render(
		container: string,
		options: {
			sitekey: string;
			theme: 'light' | 'dark';
			appearance: 'always';
			action: 'contact' | 'collaborate';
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

const form = document.querySelector<HTMLFormElement>('#collaborate-form');
const status = document.querySelector<HTMLElement>('#collaborate-form-status');
const successPanel = document.querySelector<HTMLElement>('[data-collaborate-success]');
const submitButton = form?.querySelector<HTMLButtonElement>('button[type="submit"]');
const retryButton = form?.querySelector<HTMLButtonElement>('[data-turnstile-retry]');
const nameInput = form?.querySelector<HTMLInputElement>('input[name="name"]');
const emailInput = form?.querySelector<HTMLInputElement>('input[name="email"]');
const interestSelect = form?.querySelector('select[name="interestArea"]') as HTMLSelectElement | null | undefined;
const languagesInput = form?.querySelector<HTMLInputElement>('input[name="languages"]');
const portfolioInput = form?.querySelector<HTMLInputElement>('input[name="portfolioUrl"]');
const messageInput = form?.querySelector<HTMLTextAreaElement>('textarea[name="message"]');
const acknowledgmentCheckbox = form?.querySelector<HTMLInputElement>(
	'input[name="collaborationAcknowledged"]',
);
const sourcePathInput = form?.querySelector<HTMLInputElement>('input[name="sourcePath"]');

const siteKey = form?.dataset.turnstileSiteKey ?? '';
const locale: Locale = form?.dataset.locale === 'ja' ? 'ja' : 'en';
const messages = collaborateMessages[locale];
const pageOpenedAt = Date.now();

const FIELD_ERROR_MESSAGE_KEYS: Record<string, keyof typeof messages> = {
	name: 'invalid_name',
	email: 'invalid_email',
	interestArea: 'invalid_interest_area',
	languages: 'invalid_languages',
	portfolioUrl: 'invalid_portfolio_url',
	message: 'invalid_message',
	collaborationAcknowledged: 'collaboration_acknowledgment_required',
};

let widgetId: string | null = null;
let widgetScriptLoaded = false;
let widgetScriptLoading = false;
let isSubmitting = false;
let formStartedTracked = false;
let lastSubmittedDigest = '';

function setFieldError(fieldName: string, messageText = '') {
	const errorEl = form?.querySelector<HTMLElement>(`#collaborate-error-${fieldName}`);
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

function createSubmissionId() {
	if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
		return crypto.randomUUID();
	}
	return `collab-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function renderTurnstile() {
	if (!form || !window.turnstile || !siteKey) {
		showCaptchaFailure(siteKey ? 'captcha_unavailable' : 'not_configured');
		return;
	}
	try {
		widgetId = window.turnstile.render('#collaborate-turnstile', {
			sitekey: siteKey,
			theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
			appearance: 'always',
			action: 'collaborate',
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

if (sourcePathInput && !sourcePathInput.value) {
	sourcePathInput.value = window.location.pathname;
}

form?.addEventListener('focusin', () => {
	if (formStartedTracked) return;
	formStartedTracked = true;
	trackPetalwakeEvent('collaborate_form_start', {
		locale,
		sourcePage: window.location.pathname,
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
	const interestArea = String(formData.get('interestArea') ?? '').trim();
	const languages = String(formData.get('languages') ?? '').trim();
	const portfolioUrlRaw = String(formData.get('portfolioUrl') ?? '').trim();
	const message = String(formData.get('message') ?? '').trim();
	const acknowledged = formData.get('collaborationAcknowledged') === 'yes';
	const honeypot = String(formData.get('website') ?? '').trim();

	if (honeypot) {
		setStatus('spam_detected');
		return;
	}
	if (!name || name.length > 120 || DANGEROUS_MARKUP_PATTERN.test(name)) {
		setStatus('invalid_name');
		markFieldInvalid(nameInput, 'invalid_name');
		return;
	}
	if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
		setStatus('invalid_email');
		markFieldInvalid(emailInput, 'invalid_email');
		return;
	}
	if (!PREFERRED_LANGUAGES.includes(preferredLanguage as PreferredLanguage)) {
		setStatus('invalid_language');
		return;
	}
	if (!COLLABORATION_INTEREST_AREAS.includes(interestArea as CollaborationInterestArea)) {
		setStatus('invalid_interest_area');
		markFieldInvalid(interestSelect, 'invalid_interest_area');
		return;
	}
	if (languages.length > 120 || DANGEROUS_MARKUP_PATTERN.test(languages)) {
		setStatus('invalid_languages');
		markFieldInvalid(languagesInput, 'invalid_languages');
		return;
	}
	if (portfolioUrlRaw) {
		const normalized = normalizeHttpUrl(portfolioUrlRaw);
		if (!normalized || DANGEROUS_MARKUP_PATTERN.test(portfolioUrlRaw)) {
			setStatus('invalid_portfolio_url');
			markFieldInvalid(portfolioInput, 'invalid_portfolio_url');
			return;
		}
		formData.set('portfolioUrl', normalized);
	}
	if (message.length < 20 || message.length > 2500 || DANGEROUS_MARKUP_PATTERN.test(message)) {
		setStatus('invalid_message');
		markFieldInvalid(messageInput, 'invalid_message');
		return;
	}
	if (!acknowledged) {
		setStatus('collaboration_acknowledgment_required');
		markFieldInvalid(acknowledgmentCheckbox, 'collaboration_acknowledgment_required');
		return;
	}

	const currentDigest = `${interestArea}:${message.length}:${message.slice(0, 32)}`;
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
	formData.set('submissionType', 'collaborate');
	formData.set('cf-turnstile-response', token);
	formData.set('elapsedMs', String(Math.max(600, Date.now() - pageOpenedAt)));
	formData.set('submissionId', createSubmissionId());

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
			trackPetalwakeEvent('collaborate_submit_error', {
				locale,
				sourcePage: window.location.pathname,
				interestArea: interestArea as CollaborationInterestArea,
			});
			if (widgetId) window.turnstile.reset(widgetId);
			return;
		}
		lastSubmittedDigest = currentDigest;
		setStatus(code, 'success');
		trackPetalwakeEvent('collaborate_submit_success', {
			locale,
			sourcePage: window.location.pathname,
			interestArea: interestArea as CollaborationInterestArea,
		});
		form.reset();
		if (successPanel) {
			successPanel.hidden = false;
			successPanel.focus();
		}
		if (widgetId) window.turnstile.reset(widgetId);
	} catch {
		setStatus('delivery_failed');
		trackPetalwakeEvent('collaborate_submit_error', {
			locale,
			sourcePage: window.location.pathname,
			interestArea: interestArea as CollaborationInterestArea,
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
