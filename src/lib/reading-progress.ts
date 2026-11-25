import type { Locale } from '../i18n/routing.ts';

export const READING_PROGRESS_STORAGE_KEY = 'petalwake-reading-progress';
export const READING_PROGRESS_MIN = 0.05;
export const READING_PROGRESS_MAX = 0.95;
const MAX_STORED_ITEMS = 20;

export interface ReadingProgressEntry {
	id: string;
	locale: Locale;
	path: string;
	title: string;
	contentType: string;
	progress: number;
	updatedAt: number;
}

export interface StorageLike {
	getItem(key: string): string | null;
	setItem(key: string, value: string): void;
	removeItem(key: string): void;
}

export function normalizeReadingRatio(
	viewportScrollY: number,
	regionTopDocument: number,
	regionHeight: number,
	viewportHeight: number,
): number {
	const travelDistance = Math.max(regionHeight - viewportHeight * 0.55, 1);
	const covered = viewportScrollY + viewportHeight * 0.35 - regionTopDocument;
	const raw = covered / travelDistance;
	return Math.min(1, Math.max(0, Math.round(raw * 1000) / 1000));
}

function isValidEntry(candidate: unknown): candidate is ReadingProgressEntry {
	if (!candidate || typeof candidate !== 'object') return false;
	const obj = candidate as Record<string, unknown>;
	return (
		typeof obj.id === 'string' &&
		obj.id.length > 0 &&
		(obj.locale === 'en' || obj.locale === 'ja') &&
		typeof obj.path === 'string' &&
		obj.path.startsWith('/') &&
		typeof obj.title === 'string' &&
		typeof obj.contentType === 'string' &&
		typeof obj.progress === 'number' &&
		Number.isFinite(obj.progress) &&
		obj.progress >= 0 &&
		obj.progress <= 1 &&
		typeof obj.updatedAt === 'number' &&
		Number.isFinite(obj.updatedAt)
	);
}

export function readReadingProgressList(storage: StorageLike | null | undefined): ReadingProgressEntry[] {
	if (!storage) return [];
	try {
		const raw = storage.getItem(READING_PROGRESS_STORAGE_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];
		return parsed.filter(isValidEntry);
	} catch {
		return [];
	}
}

export function saveReadingProgressEntry(
	storage: StorageLike | null | undefined,
	entry: Omit<ReadingProgressEntry, 'updatedAt'> & { updatedAt?: number },
): ReadingProgressEntry[] {
	if (!storage) return [];
	const current = readReadingProgressList(storage).filter((item) => item.id !== entry.id);

	// Completed works (> 95%) are removed so Continue Reading only shows genuine active reads.
	if (entry.progress > READING_PROGRESS_MAX) {
		try {
			if (current.length === 0) {
				storage.removeItem(READING_PROGRESS_STORAGE_KEY);
			} else {
				storage.setItem(READING_PROGRESS_STORAGE_KEY, JSON.stringify(current));
			}
		} catch {
			// Ignore blocked/quota-full localStorage safely.
		}
		return current;
	}

	if (entry.progress < READING_PROGRESS_MIN) {
		return current;
	}

	const nextEntry: ReadingProgressEntry = {
		...entry,
		progress: Math.min(READING_PROGRESS_MAX, Math.max(READING_PROGRESS_MIN, entry.progress)),
		updatedAt: entry.updatedAt ?? Date.now(),
	};

	const nextList = [nextEntry, ...current]
		.sort((a, b) => b.updatedAt - a.updatedAt)
		.slice(0, MAX_STORED_ITEMS);

	try {
		storage.setItem(READING_PROGRESS_STORAGE_KEY, JSON.stringify(nextList));
	} catch {
		// Ignore blocked/quota-full localStorage safely.
	}
	return nextList;
}

export function getInProgressWorksForLocale(
	storage: StorageLike | null | undefined,
	locale: Locale,
	limit = 3,
): ReadingProgressEntry[] {
	return readReadingProgressList(storage)
		.filter(
			(item) =>
				item.locale === locale &&
				item.progress >= READING_PROGRESS_MIN &&
				item.progress <= READING_PROGRESS_MAX,
		)
		.sort((a, b) => b.updatedAt - a.updatedAt)
		.slice(0, limit);
}

export function clearReadingProgress(storage: StorageLike | null | undefined): boolean {
	if (!storage) return false;
	try {
		storage.removeItem(READING_PROGRESS_STORAGE_KEY);
		return true;
	} catch {
		return false;
	}
}
