export interface LetterArchiveEntry {
	id: string;
	publishedAt: string;
	permissionGranted: true;
	attribution: {
		en: string;
		ja: string;
	};
	topic: string;
	excerpt: {
		en: string;
		ja: string;
	};
	studioReplySummary?: {
		en: string;
		ja: string;
	};
}

/**
 * Schema-ready storage for real reader correspondence shared explicitly with permission.
 * Intentionally empty until authentic permission-granted Letters exist; never populate with
 * synthetic, composite, or fabricated reader messages.
 */
export const LETTERS_ARCHIVE_ENTRIES: readonly LetterArchiveEntry[] = [];
