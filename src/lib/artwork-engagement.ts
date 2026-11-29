import { ARTWORK } from '../data/artwork.ts';

export const ARTWORK_ENGAGEMENT_STORAGE_KEY = 'petalwake-artwork-engagement';
export const ARTWORK_ENGAGEMENT_LOCALES = ['en', 'ja'] as const;
export const ARTWORK_ENGAGEMENT_ACTIONS = ['appreciate', 'unappreciate', 'share_initiated'] as const;
export const ARTWORK_SHARE_METHODS = ['native_share', 'copy_link'] as const;

export type ArtworkEngagementLocale = (typeof ARTWORK_ENGAGEMENT_LOCALES)[number];
export type ArtworkEngagementAction = (typeof ARTWORK_ENGAGEMENT_ACTIONS)[number];
export type ArtworkShareMethod = (typeof ARTWORK_SHARE_METHODS)[number];

export const VALID_ARTWORK_IDS = ARTWORK.map((item) => item.id);
const VALID_ARTWORK_ID_SET = new Set<string>(VALID_ARTWORK_IDS);
const VALID_LOCALE_SET = new Set<string>(ARTWORK_ENGAGEMENT_LOCALES);
const VALID_ACTION_SET = new Set<string>(ARTWORK_ENGAGEMENT_ACTIONS);
const VALID_SHARE_METHOD_SET = new Set<string>(ARTWORK_SHARE_METHODS);

/** Random UUID v4 format generated client-side with zero device/browser attributes. */
export const VISITOR_TOKEN_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface LocalEngagementState {
	visitorToken: string;
	appreciatedIds: string[];
}

export function isValidArtworkId(value: unknown): value is string {
	return typeof value === 'string' && VALID_ARTWORK_ID_SET.has(value);
}

export function isValidEngagementLocale(value: unknown): value is ArtworkEngagementLocale {
	return typeof value === 'string' && VALID_LOCALE_SET.has(value);
}

export function isValidEngagementAction(value: unknown): value is ArtworkEngagementAction {
	return typeof value === 'string' && VALID_ACTION_SET.has(value);
}

export function isValidShareMethod(value: unknown): value is ArtworkShareMethod {
	return typeof value === 'string' && VALID_SHARE_METHOD_SET.has(value);
}

export function isValidVisitorToken(value: unknown): value is string {
	return typeof value === 'string' && VISITOR_TOKEN_PATTERN.test(value);
}

export function buildArtworkShareUrl(origin: string, locale: ArtworkEngagementLocale, artworkId: string): string {
	const cleanOrigin = origin.replace(/\/+$/, '');
	const basePath = locale === 'ja' ? '/ja/artwork/' : '/artwork/';
	return `${cleanOrigin}${basePath}#${encodeURIComponent(artworkId)}`;
}

export function parseStoredEngagementState(raw: string | null | undefined): LocalEngagementState | null {
	if (!raw) return null;
	try {
		const parsed = JSON.parse(raw) as unknown;
		if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
		const candidate = parsed as Record<string, unknown>;
		if (!isValidVisitorToken(candidate.visitorToken)) return null;
		if (!Array.isArray(candidate.appreciatedIds)) return null;
		const seen = new Set<string>();
		const appreciatedIds: string[] = [];
		for (const entry of candidate.appreciatedIds) {
			if (isValidArtworkId(entry) && !seen.has(entry)) {
				seen.add(entry);
				appreciatedIds.push(entry);
			}
		}
		return {
			visitorToken: candidate.visitorToken.toLowerCase(),
			appreciatedIds,
		};
	} catch {
		return null;
	}
}

export function generateRandomVisitorToken(): string | null {
	const cryptoApi = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
	if (!cryptoApi) return null;
	if (typeof cryptoApi.randomUUID === 'function') {
		return cryptoApi.randomUUID().toLowerCase();
	}
	if (typeof cryptoApi.getRandomValues === 'function') {
		const bytes = new Uint8Array(16);
		cryptoApi.getRandomValues(bytes);
		bytes[6] = (bytes[6] & 0x0f) | 0x40;
		bytes[8] = (bytes[8] & 0x3f) | 0x80;
		const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
		return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
	}
	return null;
}

export function readLocalEngagementState(storage?: Pick<Storage, 'getItem'> | null): {
	state: LocalEngagementState;
	storageAvailable: boolean;
} {
	const memoryToken = generateRandomVisitorToken() ?? '00000000-0000-4000-8000-000000000000';
	if (!storage) {
		return { state: { visitorToken: memoryToken, appreciatedIds: [] }, storageAvailable: false };
	}

	try {
		const existing = parseStoredEngagementState(storage.getItem(ARTWORK_ENGAGEMENT_STORAGE_KEY));
		if (existing) {
			return { state: existing, storageAvailable: true };
		}
		return { state: { visitorToken: memoryToken, appreciatedIds: [] }, storageAvailable: true };
	} catch {
		return { state: { visitorToken: memoryToken, appreciatedIds: [] }, storageAvailable: false };
	}
}

export function readOrCreateLocalEngagementState(storage?: Pick<Storage, 'getItem' | 'setItem'> | null): {
	state: LocalEngagementState;
	storageAvailable: boolean;
} {
	const fallbackToken = generateRandomVisitorToken() ?? '00000000-0000-4000-8000-000000000000';
	if (!storage) {
		return { state: { visitorToken: fallbackToken, appreciatedIds: [] }, storageAvailable: false };
	}

	try {
		const existing = parseStoredEngagementState(storage.getItem(ARTWORK_ENGAGEMENT_STORAGE_KEY));
		if (existing) {
			return { state: existing, storageAvailable: true };
		}
		const freshToken = generateRandomVisitorToken();
		if (!freshToken) {
			return { state: { visitorToken: fallbackToken, appreciatedIds: [] }, storageAvailable: false };
		}
		const freshState: LocalEngagementState = { visitorToken: freshToken, appreciatedIds: [] };
		storage.setItem(ARTWORK_ENGAGEMENT_STORAGE_KEY, JSON.stringify(freshState));
		return { state: freshState, storageAvailable: true };
	} catch {
		return { state: { visitorToken: fallbackToken, appreciatedIds: [] }, storageAvailable: false };
	}
}

export function saveLocalEngagementState(
	storage: Pick<Storage, 'setItem'> | null | undefined,
	state: LocalEngagementState,
): boolean {
	if (!storage) return false;
	try {
		storage.setItem(ARTWORK_ENGAGEMENT_STORAGE_KEY, JSON.stringify(state));
		return true;
	} catch {
		return false;
	}
}
