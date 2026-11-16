export interface BreadcrumbItem {
	name: string;
	path: string;
}

export function organizationRef(site: URL | undefined): { '@id': string } {
	return {
		'@id': new URL('/#organization', site ?? 'https://petalwakestudios.com').href,
	};
}

export function buildBreadcrumbSchema(
	site: URL | undefined,
	items: readonly BreadcrumbItem[],
): Record<string, unknown> {
	const base = site ?? 'https://petalwakestudios.com';
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: items.map((item, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: item.name,
			item: new URL(item.path, base).href,
		})),
	};
}
