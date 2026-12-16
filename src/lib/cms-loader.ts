export type CmsLocale = 'en' | 'ja';

export type TranslationStatus = 'up-to-date' | 'needs-review' | 'draft' | 'not-translated';

/**
 * Loads JSON records from a Vite `import.meta.glob` map or falls back to `node:fs`
 * when executed directly by Node test scripts outside Vite.
 */
export async function loadCmsCollection<T>(
	globModules: Record<string, unknown> | null,
	relativeDir: string,
	callerMetaUrl: string,
): Promise<T[]> {
	if (globModules && Object.keys(globModules).length > 0) {
		return Object.values(globModules) as T[];
	}
	const fsSpecifier = ['node', 'fs'].join(':');
	const { existsSync, readdirSync, readFileSync } = await import(/* @vite-ignore */ fsSpecifier);
	const dirUrl = new URL(relativeDir, callerMetaUrl);
	if (!existsSync(dirUrl)) return [];
	return readdirSync(dirUrl)
		.filter((file: string) => file.endsWith('.json'))
		.sort()
		.map((file: string) => JSON.parse(readFileSync(new URL(file, dirUrl), 'utf8')) as T);
}

/**
 * Checks whether a CMS record is published for the requested locale.
 * Defaults to true if `publishedLanguages` is omitted for backward compatibility.
 */
export function isPublishedInLocale(
	record: { publicationStatus?: string; publishedLanguages?: readonly string[] },
	locale: CmsLocale,
): boolean {
	if (record.publicationStatus === 'draft') return false;
	if (Array.isArray(record.publishedLanguages) && record.publishedLanguages.length > 0) {
		return record.publishedLanguages.includes(locale);
	}
	return true;
}
