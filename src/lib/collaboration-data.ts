import type { Locale } from '../i18n/routing.ts';

/**
 * Canonical ISO 3166-1 alpha-2 country/territory codes.
 * Localized names are resolved via Intl.DisplayNames so the list stays
 * accurate in both English and Japanese without duplicating manual tables.
 */
export const ISO_COUNTRY_CODES = [
	'AD', 'AE', 'AF', 'AG', 'AI', 'AL', 'AM', 'AO', 'AQ', 'AR', 'AS', 'AT', 'AU', 'AW', 'AX', 'AZ',
	'BA', 'BB', 'BD', 'BE', 'BF', 'BG', 'BH', 'BI', 'BJ', 'BL', 'BM', 'BN', 'BO', 'BQ', 'BR', 'BS',
	'BT', 'BV', 'BW', 'BY', 'BZ', 'CA', 'CC', 'CD', 'CF', 'CG', 'CH', 'CI', 'CK', 'CL', 'CM', 'CN',
	'CO', 'CR', 'CU', 'CV', 'CW', 'CX', 'CY', 'CZ', 'DE', 'DJ', 'DK', 'DM', 'DO', 'DZ', 'EC', 'EE',
	'EG', 'EH', 'ER', 'ES', 'ET', 'FI', 'FJ', 'FK', 'FM', 'FO', 'FR', 'GA', 'GB', 'GD', 'GE', 'GF',
	'GG', 'GH', 'GI', 'GL', 'GM', 'GN', 'GP', 'GQ', 'GR', 'GS', 'GT', 'GU', 'GW', 'GY', 'HK', 'HM',
	'HN', 'HR', 'HT', 'HU', 'ID', 'IE', 'IL', 'IM', 'IN', 'IO', 'IQ', 'IR', 'IS', 'IT', 'JE', 'JM',
	'JO', 'JP', 'KE', 'KG', 'KH', 'KI', 'KM', 'KN', 'KP', 'KR', 'KW', 'KY', 'KZ', 'LA', 'LB', 'LC',
	'LI', 'LK', 'LR', 'LS', 'LT', 'LU', 'LV', 'LY', 'MA', 'MC', 'MD', 'ME', 'MF', 'MG', 'MH', 'MK',
	'ML', 'MM', 'MN', 'MO', 'MP', 'MQ', 'MR', 'MS', 'MT', 'MU', 'MV', 'MW', 'MX', 'MY', 'MZ', 'NA',
	'NC', 'NE', 'NF', 'NG', 'NI', 'NL', 'NO', 'NP', 'NR', 'NU', 'NZ', 'OM', 'PA', 'PE', 'PF', 'PG',
	'PH', 'PK', 'PL', 'PM', 'PN', 'PR', 'PS', 'PT', 'PW', 'PY', 'QA', 'RE', 'RO', 'RS', 'RU', 'RW',
	'SA', 'SB', 'SC', 'SD', 'SE', 'SG', 'SH', 'SI', 'SJ', 'SK', 'SL', 'SM', 'SN', 'SO', 'SR', 'SS',
	'ST', 'SV', 'SX', 'SY', 'SZ', 'TC', 'TD', 'TF', 'TG', 'TH', 'TJ', 'TK', 'TL', 'TM', 'TN', 'TO',
	'TR', 'TT', 'TV', 'TW', 'TZ', 'UA', 'UG', 'UM', 'US', 'UY', 'UZ', 'VA', 'VC', 'VE', 'VG', 'VI',
	'VN', 'VU', 'WF', 'WS', 'YE', 'YT', 'ZA', 'ZM', 'ZW',
] as const;

export type CountryCode = (typeof ISO_COUNTRY_CODES)[number];
const COUNTRY_CODE_SET = new Set<string>(ISO_COUNTRY_CODES);

/**
 * ISO 639-1 language codes plus 'other' for languages outside the standard 2-letter set.
 */
export const ISO_LANGUAGE_CODES = [
	'en', 'ja', 'af', 'ak', 'am', 'ar', 'as', 'az', 'be', 'bg', 'bn', 'bo', 'bs', 'ca', 'cs', 'cy',
	'da', 'de', 'el', 'eo', 'es', 'et', 'eu', 'fa', 'fi', 'fo', 'fr', 'fy', 'ga', 'gd', 'gl', 'gu',
	'ha', 'he', 'hi', 'hr', 'ht', 'hu', 'hy', 'id', 'ig', 'is', 'it', 'jv', 'ka', 'kk', 'km', 'kn',
	'ko', 'ku', 'ky', 'la', 'lb', 'lo', 'lt', 'lv', 'mg', 'mi', 'mk', 'ml', 'mn', 'mr', 'ms', 'mt',
	'my', 'nb', 'ne', 'nl', 'nn', 'no', 'ny', 'or', 'pa', 'pl', 'ps', 'pt', 'qu', 'ro', 'ru', 'rw',
	'sa', 'sd', 'si', 'sk', 'sl', 'sm', 'sn', 'so', 'sq', 'sr', 'st', 'su', 'sv', 'sw', 'ta', 'te',
	'tg', 'th', 'ti', 'tk', 'tl', 'tn', 'to', 'tr', 'tt', 'ug', 'uk', 'ur', 'uz', 'vi', 'wo', 'xh',
	'yi', 'yo', 'zh', 'zu', 'other',
] as const;

export type LanguageCode = (typeof ISO_LANGUAGE_CODES)[number];
const LANGUAGE_CODE_SET = new Set<string>(ISO_LANGUAGE_CODES);

export interface SelectOption {
	code: string;
	label: string;
	searchText: string;
}

export function isValidCountryCode(code: string): code is CountryCode {
	return COUNTRY_CODE_SET.has(code.trim().toUpperCase());
}

export function isValidLanguageCode(code: string): code is LanguageCode {
	return LANGUAGE_CODE_SET.has(code.trim().toLowerCase());
}

let cachedTimezoneSet: Set<string> | null = null;
function getTimezoneSet(): Set<string> {
	if (cachedTimezoneSet) return cachedTimezoneSet;
	const supported = typeof Intl.supportedValuesOf === 'function'
		? Intl.supportedValuesOf('timeZone')
		: ['UTC'];
	cachedTimezoneSet = new Set(['UTC', ...supported]);
	return cachedTimezoneSet;
}

export function isValidTimezone(tz: string): boolean {
	const trimmed = tz.trim();
	if (!trimmed || trimmed.length > 64) return false;
	return getTimezoneSet().has(trimmed);
}

export function getCountryDisplayName(code: string, locale: Locale): string {
	const upper = code.trim().toUpperCase();
	try {
		const dn = new Intl.DisplayNames([locale], { type: 'region' });
		return dn.of(upper) || upper;
	} catch {
		return upper;
	}
}

export function getLanguageDisplayName(code: string, locale: Locale): string {
	const lower = code.trim().toLowerCase();
	if (lower === 'other') {
		return locale === 'ja' ? 'その他の言語' : 'Other language';
	}
	try {
		const dn = new Intl.DisplayNames([locale], { type: 'language' });
		return dn.of(lower) || lower;
	} catch {
		return lower;
	}
}

export function getCountryOptions(locale: Locale): SelectOption[] {
	const enNames = new Intl.DisplayNames(['en'], { type: 'region' });
	const locNames = new Intl.DisplayNames([locale], { type: 'region' });
	const options = ISO_COUNTRY_CODES.map((code) => {
		const label = locNames.of(code) || code;
		const enLabel = enNames.of(code) || code;
		return {
			code,
			label,
			searchText: `${label} ${enLabel} ${code}`.toLowerCase(),
		};
	});
	options.sort((a, b) => a.label.localeCompare(b.label, locale));
	return options;
}

export function getLanguageOptions(locale: Locale): SelectOption[] {
	const enNames = new Intl.DisplayNames(['en'], { type: 'language' });
	const locNames = new Intl.DisplayNames([locale], { type: 'language' });

	const priority = locale === 'ja' ? ['ja', 'en'] : ['en', 'ja'];
	const options = ISO_LANGUAGE_CODES.map((code) => {
		if (code === 'other') {
			return {
				code,
				label: locale === 'ja' ? 'その他の言語' : 'Other language',
				searchText: 'other language その他の言語',
			};
		}
		const label = locNames.of(code) || code;
		const enLabel = enNames.of(code) || code;
		return {
			code,
			label,
			searchText: `${label} ${enLabel} ${code}`.toLowerCase(),
		};
	});

	options.sort((a, b) => {
		const aPri = priority.indexOf(a.code);
		const bPri = priority.indexOf(b.code);
		if (aPri !== -1 && bPri !== -1) return aPri - bPri;
		if (aPri !== -1) return -1;
		if (bPri !== -1) return 1;
		if (a.code === 'other') return 1;
		if (b.code === 'other') return -1;
		return a.label.localeCompare(b.label, locale);
	});
	return options;
}

export function getTimezoneOptions(): SelectOption[] {
	const zones = Array.from(getTimezoneSet());
	zones.sort((a, b) => {
		if (a === 'UTC') return -1;
		if (b === 'UTC') return 1;
		return a.localeCompare(b, 'en');
	});
	return zones.map((zone) => ({
		code: zone,
		label: zone.replaceAll('_', ' '),
		searchText: `${zone} ${zone.replaceAll('_', ' ')}`.toLowerCase(),
	}));
}
