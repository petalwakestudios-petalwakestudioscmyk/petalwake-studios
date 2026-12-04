import {
	AVAILABILITY_OPTIONS,
	COLLABORATION_INTEREST_AREAS,
	COLLABORATION_PREFERRED_LANGUAGES,
	COLLABORATION_TYPES,
	COMMUNICATION_METHODS,
	CONTACT_RESPONSE_CODES,
	LANGUAGE_PROFICIENCY_LEVELS,
	normalizeHttpUrl,
	type AvailabilityOption,
	type CollaborationInterestArea,
	type CollaborationPreferredLanguage,
	type CollaborationType,
	type CommunicationMethod,
	type LanguageProficiency,
} from '../lib/contact-contract';
import {
	getCountryOptions,
	getLanguageOptions,
	getTimezoneOptions,
	isValidCountryCode,
	isValidLanguageCode,
	isValidTimezone,
} from '../lib/collaboration-data';
import { languageProficiencyLabels } from '../i18n/contact-topics';
import { collaborateMessages } from '../i18n/contact-messages';
import { trackPetalwakeEvent } from '../lib/analytics';
import { createSearchableSelect, type SearchableSelectInstance } from './searchable-select';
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
const errorSummary = document.querySelector<HTMLElement>('#collaborate-error-summary');
const errorSummaryList = document.querySelector<HTMLUListElement>('#collaborate-error-summary-list');
const successPanel = document.querySelector<HTMLElement>('[data-collaborate-success]');
const submitButton = form?.querySelector<HTMLButtonElement>('button[type="submit"]');
const retryButton = form?.querySelector<HTMLButtonElement>('[data-turnstile-retry]');
const nameInput = form?.querySelector<HTMLInputElement>('input[name="name"]');
const emailInput = form?.querySelector<HTMLInputElement>('input[name="email"]');
const countryHidden = form?.querySelector<HTMLInputElement>('input[name="country"]');
const countryText = form?.querySelector<HTMLInputElement>('#collaborate-country-input');
const primaryLanguageHidden = form?.querySelector<HTMLInputElement>('input[name="primaryLanguage"]');
const primaryLanguageText = form?.querySelector<HTMLInputElement>('#collaborate-primary-language-input');
const timezoneHidden = form?.querySelector<HTMLInputElement>('input[name="timezone"]');
const timezoneText = form?.querySelector<HTMLInputElement>('#collaborate-timezone-input');
const preferredLanguageSelect = form?.querySelector('select[name="preferredLanguage"]') as HTMLSelectElement | null | undefined;
const preferredLanguageOtherWrap = form?.querySelector<HTMLElement>('[data-preferred-language-other-wrap]');
const preferredLanguageOtherInput = form?.querySelector<HTMLInputElement>('input[name="preferredLanguageOther"]');
const communicationMethodSelect = form?.querySelector('select[name="communicationMethod"]') as HTMLSelectElement | null | undefined;
const collaborationTypeSelect = form?.querySelector('select[name="collaborationType"]') as HTMLSelectElement | null | undefined;
const availabilitySelect = form?.querySelector('select[name="availability"]') as HTMLSelectElement | null | undefined;
const portfolioInput = form?.querySelector<HTMLInputElement>('input[name="portfolioUrl"]');
const messageInput = form?.querySelector<HTMLTextAreaElement>('textarea[name="message"]');
const acknowledgmentCheckbox = form?.querySelector<HTMLInputElement>(
	'input[name="collaborationAcknowledged"]',
);
const privacyCheckbox = form?.querySelector<HTMLInputElement>('input[name="privacyAcknowledged"]');
const sourcePathInput = form?.querySelector<HTMLInputElement>('input[name="sourcePath"]');
const additionalLanguagesList = form?.querySelector<HTMLElement>('[data-additional-languages-list]');
const addLanguageButton = form?.querySelector<HTMLButtonElement>('[data-add-language-button]');

const siteKey = form?.dataset.turnstileSiteKey ?? '';
const locale: Locale = form?.dataset.locale === 'ja' ? 'ja' : 'en';
const messages = collaborateMessages[locale];
const pageOpenedAt = Date.now();

const countryOptions = getCountryOptions(locale);
const languageOptions = getLanguageOptions(locale);
const timezoneOptions = getTimezoneOptions();

const noResultsText = locale === 'ja' ? '該当する項目が見つかりません' : 'No matching results';

interface AdditionalLanguageRow {
	id: number;
	element: HTMLElement;
	hiddenInput: HTMLInputElement;
	textInput: HTMLInputElement;
	proficiencySelect: HTMLSelectElement;
	combobox: SearchableSelectInstance;
}

const additionalLanguageRows: AdditionalLanguageRow[] = [];
let additionalLanguageRowCounter = 0;

function getSelectedAdditionalLanguageCodes(exceptRowId?: number): Set<string> {
	const used = new Set<string>();
	if (primaryLanguageHidden?.value) {
		used.add(primaryLanguageHidden.value.toLowerCase());
	}
	for (const row of additionalLanguageRows) {
		if (row.id !== exceptRowId && row.hiddenInput.value) {
			used.add(row.hiddenInput.value.toLowerCase());
		}
	}
	return used;
}

let countryCombobox: SearchableSelectInstance | null = null;
let primaryLanguageCombobox: SearchableSelectInstance | null = null;
let timezoneCombobox: SearchableSelectInstance | null = null;

function initComboboxes() {
	const countryWrap = form?.querySelector<HTMLElement>('[data-combobox="country"]');
	const countryListbox = form?.querySelector<HTMLUListElement>('#collaborate-country-listbox');
	if (countryWrap && countryHidden && countryText && countryListbox) {
		countryCombobox = createSearchableSelect({
			container: countryWrap,
			options: countryOptions,
			hiddenInput: countryHidden,
			textInput: countryText,
			listbox: countryListbox,
			emptyText: noResultsText,
			onSelect: () => {
				countryText.removeAttribute('aria-invalid');
				setFieldError('country');
			},
		});
	}

	const primaryWrap = form?.querySelector<HTMLElement>('[data-combobox="primaryLanguage"]');
	const primaryListbox = form?.querySelector<HTMLUListElement>('#collaborate-primary-language-listbox');
	if (primaryWrap && primaryLanguageHidden && primaryLanguageText && primaryListbox) {
		primaryLanguageCombobox = createSearchableSelect({
			container: primaryWrap,
			options: languageOptions,
			hiddenInput: primaryLanguageHidden,
			textInput: primaryLanguageText,
			listbox: primaryListbox,
			emptyText: noResultsText,
			getExcludedCodes: () => {
				const used = new Set<string>();
				for (const row of additionalLanguageRows) {
					if (row.hiddenInput.value) used.add(row.hiddenInput.value.toLowerCase());
				}
				return used;
			},
			onSelect: () => {
				primaryLanguageText.removeAttribute('aria-invalid');
				setFieldError('primaryLanguage');
				for (const row of additionalLanguageRows) {
					row.combobox.refresh();
				}
			},
		});
	}

	const tzWrap = form?.querySelector<HTMLElement>('[data-combobox="timezone"]');
	const tzListbox = form?.querySelector<HTMLUListElement>('#collaborate-timezone-listbox');
	if (tzWrap && timezoneHidden && timezoneText && tzListbox) {
		timezoneCombobox = createSearchableSelect({
			container: tzWrap,
			options: timezoneOptions,
			hiddenInput: timezoneHidden,
			textInput: timezoneText,
			listbox: tzListbox,
			emptyText: noResultsText,
			onSelect: () => {
				timezoneText.removeAttribute('aria-invalid');
				setFieldError('timezone');
			},
		});
	}
}

function addAdditionalLanguageRow() {
	if (!additionalLanguagesList || additionalLanguageRows.length >= 15) return;
	const rowId = ++additionalLanguageRowCounter;
	const rowEl = document.createElement('div');
	rowEl.className = 'collaborate-lang-row';
	rowEl.dataset.langRowId = String(rowId);

	const langInputId = `collaborate-add-lang-${rowId}`;
	const listboxId = `collaborate-add-lang-listbox-${rowId}`;
	const profId = `collaborate-add-prof-${rowId}`;

	const comboboxWrap = document.createElement('div');
	comboboxWrap.className = 'collaborate-combobox';

	const hiddenInput = document.createElement('input');
	hiddenInput.type = 'hidden';

	const inputGroup = document.createElement('div');
	inputGroup.className = 'collaborate-combobox__control';

	const textInput = document.createElement('input');
	textInput.id = langInputId;
	textInput.type = 'text';
	textInput.setAttribute('role', 'combobox');
	textInput.setAttribute('aria-autocomplete', 'list');
	textInput.setAttribute('aria-expanded', 'false');
	textInput.setAttribute('aria-controls', listboxId);
	textInput.setAttribute('aria-label', locale === 'ja' ? `追加の言語 ${rowId}` : `Additional language ${rowId}`);
	textInput.placeholder = locale === 'ja' ? '言語を検索…' : 'Search language…';
	textInput.autocomplete = 'off';

	const toggleBtn = document.createElement('button');
	toggleBtn.type = 'button';
	toggleBtn.className = 'collaborate-combobox__toggle';
	toggleBtn.setAttribute('data-combobox-toggle', '');
	toggleBtn.setAttribute('aria-label', locale === 'ja' ? '言語一覧を開く' : 'Toggle language list');
	toggleBtn.textContent = '▾';

	const listbox = document.createElement('ul');
	listbox.id = listboxId;
	listbox.className = 'collaborate-combobox__listbox';
	listbox.setAttribute('role', 'listbox');
	listbox.hidden = true;

	inputGroup.appendChild(textInput);
	inputGroup.appendChild(toggleBtn);
	comboboxWrap.appendChild(hiddenInput);
	comboboxWrap.appendChild(inputGroup);
	comboboxWrap.appendChild(listbox);

	const proficiencySelect = document.createElement('select');
	proficiencySelect.id = profId;
	proficiencySelect.setAttribute('aria-label', locale === 'ja' ? `習熟度 ${rowId}` : `Proficiency level ${rowId}`);
	for (const level of LANGUAGE_PROFICIENCY_LEVELS) {
		const option = document.createElement('option');
		option.value = level;
		option.textContent = languageProficiencyLabels[locale][level];
		if (level === 'intermediate') option.selected = true;
		proficiencySelect.appendChild(option);
	}

	const removeBtn = document.createElement('button');
	removeBtn.type = 'button';
	removeBtn.className = 'collaborate-lang-row__remove';
	removeBtn.setAttribute('aria-label', locale === 'ja' ? 'この言語を削除' : 'Remove language');
	removeBtn.textContent = locale === 'ja' ? '削除' : 'Remove';

	rowEl.appendChild(comboboxWrap);
	rowEl.appendChild(proficiencySelect);
	rowEl.appendChild(removeBtn);
	additionalLanguagesList.appendChild(rowEl);

	const combobox = createSearchableSelect({
		container: comboboxWrap,
		options: languageOptions,
		hiddenInput,
		textInput,
		listbox,
		emptyText: noResultsText,
		getExcludedCodes: () => getSelectedAdditionalLanguageCodes(rowId),
		onSelect: () => {
			textInput.removeAttribute('aria-invalid');
			setFieldError('additionalLanguages');
			primaryLanguageCombobox?.refresh();
			for (const otherRow of additionalLanguageRows) {
				if (otherRow.id !== rowId) otherRow.combobox.refresh();
			}
		},
	});

	const rowEntry: AdditionalLanguageRow = {
		id: rowId,
		element: rowEl,
		hiddenInput,
		textInput,
		proficiencySelect,
		combobox,
	};
	additionalLanguageRows.push(rowEntry);

	removeBtn.addEventListener('click', () => {
		const idx = additionalLanguageRows.findIndex((item) => item.id === rowId);
		if (idx !== -1) additionalLanguageRows.splice(idx, 1);
		rowEl.remove();
		setFieldError('additionalLanguages');
		primaryLanguageCombobox?.refresh();
		for (const otherRow of additionalLanguageRows) {
			otherRow.combobox.refresh();
		}
		if (addLanguageButton) {
			addLanguageButton.disabled = additionalLanguageRows.length >= 15;
		}
	});

	if (addLanguageButton) {
		addLanguageButton.disabled = additionalLanguageRows.length >= 15;
	}
	textInput.focus();
}

function syncPreferredLanguageOtherVisibility() {
	if (!preferredLanguageSelect || !preferredLanguageOtherWrap || !preferredLanguageOtherInput) return;
	const isOther = preferredLanguageSelect.value === 'other';
	preferredLanguageOtherWrap.hidden = !isOther;
	preferredLanguageOtherInput.required = isOther;
	if (!isOther) {
		preferredLanguageOtherInput.value = '';
		preferredLanguageOtherInput.removeAttribute('aria-invalid');
		setFieldError('preferredLanguageOther');
	}
}

initComboboxes();
syncPreferredLanguageOtherVisibility();

addLanguageButton?.addEventListener('click', () => {
	addAdditionalLanguageRow();
});

preferredLanguageSelect?.addEventListener('change', () => {
	syncPreferredLanguageOtherVisibility();
});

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

function clearErrorSummary() {
	if (errorSummary) errorSummary.hidden = true;
	if (errorSummaryList) errorSummaryList.innerHTML = '';
}

function showErrorSummary(errors: Array<{ targetId: string; message: string }>) {
	if (!errorSummary || !errorSummaryList || errors.length === 0) return;
	errorSummaryList.innerHTML = '';
	for (const err of errors) {
		const li = document.createElement('li');
		const link = document.createElement('a');
		link.href = `#${err.targetId}`;
		link.textContent = err.message;
		link.addEventListener('click', (event) => {
			event.preventDefault();
			const target = document.getElementById(err.targetId);
			target?.focus();
			target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
		});
		li.appendChild(link);
		errorSummaryList.appendChild(li);
	}
	errorSummary.hidden = false;
}

function clearFieldInvalidStates() {
	form?.querySelectorAll<HTMLElement>('[aria-invalid="true"]').forEach((field) => {
		field.removeAttribute('aria-invalid');
	});
	form?.querySelectorAll<HTMLElement>('.contact-form__field-error').forEach((errorEl) => {
		errorEl.textContent = '';
		errorEl.hidden = true;
	});
	clearErrorSummary();
}

function markFieldInvalid(
	field: HTMLElement | null | undefined,
	fieldName: string,
	messageKey: keyof typeof messages,
	errors: Array<{ targetId: string; message: string }>,
) {
	if (field) {
		field.setAttribute('aria-invalid', 'true');
		if (field.id) {
			errors.push({ targetId: field.id, message: messages[messageKey] });
		}
	}
	setFieldError(fieldName, messages[messageKey]);
}

function setStatus(code: keyof typeof messages, state: 'error' | 'success' | 'info' = 'error') {
	if (!status) return;
	status.textContent = messages[code];
	status.dataset.state = state;
}

function setSubmitDisabled(disabled: boolean) {
	if (submitButton) {
		submitButton.disabled = disabled;
		if (disabled) submitButton.setAttribute('aria-busy', 'true');
		else submitButton.removeAttribute('aria-busy');
	}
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
	const country = String(formData.get('country') ?? '').trim().toUpperCase();
	const primaryLanguage = String(formData.get('primaryLanguage') ?? '').trim().toLowerCase();
	const preferredLanguage = String(formData.get('preferredLanguage') ?? 'either').trim();
	const preferredLanguageOther = String(formData.get('preferredLanguageOther') ?? '').trim();
	const timezone = String(formData.get('timezone') ?? '').trim();
	const communicationMethod = String(formData.get('communicationMethod') ?? '').trim();
	const collaborationType = String(formData.get('collaborationType') ?? '').trim();
	const availability = String(formData.get('availability') ?? '').trim();
	const portfolioUrlRaw = String(formData.get('portfolioUrl') ?? '').trim();
	const message = String(formData.get('message') ?? '').trim();
	const acknowledged = formData.get('collaborationAcknowledged') === 'yes';
	const privacyAcknowledged = formData.get('privacyAcknowledged') === 'yes';
	const honeypot = String(formData.get('website') ?? '').trim();

	if (honeypot) {
		setStatus('spam_detected');
		return;
	}

	const selectedInterestAreas = Array.from(
		form.querySelectorAll<HTMLInputElement>('input[name="interestAreaCheckbox"]:checked'),
	)
		.map((cb) => cb.value)
		.filter((val): val is CollaborationInterestArea =>
			COLLABORATION_INTEREST_AREAS.includes(val as CollaborationInterestArea),
		);

	const validationErrors: Array<{ targetId: string; message: string; focusEl?: HTMLElement | null }> = [];

	if (!name || name.length > 120 || DANGEROUS_MARKUP_PATTERN.test(name)) {
		markFieldInvalid(nameInput, 'name', 'invalid_name', validationErrors);
	}
	if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
		markFieldInvalid(emailInput, 'email', 'invalid_email', validationErrors);
	}
	if (!country || !isValidCountryCode(country)) {
		markFieldInvalid(countryText, 'country', 'invalid_country', validationErrors);
	}
	if (!primaryLanguage || !isValidLanguageCode(primaryLanguage)) {
		markFieldInvalid(primaryLanguageText, 'primaryLanguage', 'invalid_primary_language', validationErrors);
	}

	const additionalLangPayload: Array<{ language: string; proficiency: LanguageProficiency }> = [];
	const seenLangs = new Set<string>(primaryLanguage ? [primaryLanguage] : []);
	for (const row of additionalLanguageRows) {
		const lang = row.hiddenInput.value.trim().toLowerCase();
		const typedText = row.textInput.value.trim();
		const prof = row.proficiencySelect.value as LanguageProficiency;
		if (!lang && !typedText) continue;
		if (!lang || !isValidLanguageCode(lang) || !LANGUAGE_PROFICIENCY_LEVELS.includes(prof)) {
			markFieldInvalid(row.textInput, 'additionalLanguages', 'invalid_additional_languages', validationErrors);
			break;
		}
		if (seenLangs.has(lang)) {
			markFieldInvalid(row.textInput, 'additionalLanguages', 'duplicate_language_selection', validationErrors);
			break;
		}
		seenLangs.add(lang);
		additionalLangPayload.push({ language: lang, proficiency: prof });
	}

	if (!COLLABORATION_PREFERRED_LANGUAGES.includes(preferredLanguage as CollaborationPreferredLanguage)) {
		markFieldInvalid(preferredLanguageSelect as unknown as HTMLElement | null | undefined, 'preferredLanguage', 'invalid_language', validationErrors);
	}
	if (
		preferredLanguage === 'other'
		&& (!preferredLanguageOther || preferredLanguageOther.length > 80 || DANGEROUS_MARKUP_PATTERN.test(preferredLanguageOther))
	) {
		markFieldInvalid(preferredLanguageOtherInput, 'preferredLanguageOther', 'invalid_preferred_language_other', validationErrors);
	}
	if ((timezone && !isValidTimezone(timezone)) || (!timezone && timezoneText?.value.trim())) {
		markFieldInvalid(timezoneText, 'timezone', 'invalid_timezone', validationErrors);
	}
	if (communicationMethod && !COMMUNICATION_METHODS.includes(communicationMethod as CommunicationMethod)) {
		markFieldInvalid(communicationMethodSelect as unknown as HTMLElement | null | undefined, 'communicationMethod', 'invalid_communication_method', validationErrors);
	}
	if (selectedInterestAreas.length === 0) {
		const firstCheckbox = form.querySelector<HTMLInputElement>('input[name="interestAreaCheckbox"]');
		markFieldInvalid(firstCheckbox, 'interestAreas', 'invalid_interest_area', validationErrors);
	}
	if (!COLLABORATION_TYPES.includes(collaborationType as CollaborationType)) {
		markFieldInvalid(collaborationTypeSelect as unknown as HTMLElement | null | undefined, 'collaborationType', 'invalid_collaboration_type', validationErrors);
	}
	if (availability && !AVAILABILITY_OPTIONS.includes(availability as AvailabilityOption)) {
		markFieldInvalid(availabilitySelect as unknown as HTMLElement | null | undefined, 'availability', 'invalid_availability', validationErrors);
	}
	if (portfolioUrlRaw) {
		const normalized = normalizeHttpUrl(portfolioUrlRaw);
		if (!normalized || DANGEROUS_MARKUP_PATTERN.test(portfolioUrlRaw)) {
			markFieldInvalid(portfolioInput, 'portfolioUrl', 'invalid_portfolio_url', validationErrors);
		} else {
			formData.set('portfolioUrl', normalized);
		}
	}
	if (message.length < 20 || message.length > 2500 || DANGEROUS_MARKUP_PATTERN.test(message)) {
		markFieldInvalid(messageInput, 'message', 'invalid_message', validationErrors);
	}
	if (!acknowledged) {
		markFieldInvalid(acknowledgmentCheckbox, 'collaborationAcknowledged', 'collaboration_acknowledgment_required', validationErrors);
	}
	if (!privacyAcknowledged) {
		markFieldInvalid(privacyCheckbox, 'privacyAcknowledged', 'privacy_acknowledgment_required', validationErrors);
	}

	if (validationErrors.length > 0) {
		showErrorSummary(validationErrors);
		const firstMsg = validationErrors[0].message;
		if (status) {
			status.textContent = firstMsg;
			status.dataset.state = 'error';
		}
		if (errorSummary) {
			errorSummary.focus();
		}
		return;
	}

	const currentDigest = `${selectedInterestAreas.join(',')}:${collaborationType}:${message.length}:${message.slice(0, 32)}`;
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

	formData.delete('interestAreaCheckbox');
	formData.set('submissionType', 'collaborate');
	formData.set('country', country);
	formData.set('primaryLanguage', primaryLanguage);
	formData.set('additionalLanguages', additionalLangPayload.length ? JSON.stringify(additionalLangPayload) : '');
	formData.set('interestAreas', JSON.stringify(selectedInterestAreas));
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
				interestArea: selectedInterestAreas[0],
			});
			if (widgetId) window.turnstile.reset(widgetId);
			return;
		}
		lastSubmittedDigest = currentDigest;
		setStatus(code, 'success');
		trackPetalwakeEvent('collaborate_submit_success', {
			locale,
			sourcePage: window.location.pathname,
			interestArea: selectedInterestAreas[0],
		});
		form.reset();
		countryCombobox?.clear();
		primaryLanguageCombobox?.clear();
		timezoneCombobox?.clear();
		for (const row of additionalLanguageRows.splice(0)) {
			row.element.remove();
		}
		syncPreferredLanguageOtherVisibility();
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
			interestArea: selectedInterestAreas[0],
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
		if (fieldName === 'interestAreaCheckbox') {
			setFieldError('interestAreas');
		} else if (fieldName) {
			setFieldError(fieldName);
		}
	}
	if (status?.dataset.state === 'error' || status?.dataset.state === 'info') {
		status.textContent = '';
		delete status.dataset.state;
	}
}

form?.addEventListener('input', (event) => clearSingleFieldError(event.target));
form?.addEventListener('change', (event) => clearSingleFieldError(event.target));
