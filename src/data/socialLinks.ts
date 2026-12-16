import siteChrome from './cms/site-chrome.json' with { type: 'json' };

export type SocialPlatform = 'instagram' | 'note' | 'line' | 'youtube';

export interface SocialLink {
	platform: SocialPlatform;
	name: string;
	url: string;
	accessibleLabel: string;
	accessibleLabelByLocale?: Record<'en' | 'ja', string>;
	icon?: 'instagram' | 'youtube';
	enabled: boolean;
}

export interface FeaturedInstagramPost {
	id: string;
	permalink: string;
	previewImage: string;
	previewAlt: Partial<Record<'en' | 'ja', string>>;
}

export const FEATURED_INSTAGRAM_POSTS: FeaturedInstagramPost[] =
	(siteChrome.featuredInstagramPosts as FeaturedInstagramPost[]) ?? [];

export function publicInstagramPosts(posts = FEATURED_INSTAGRAM_POSTS): FeaturedInstagramPost[] {
	return posts.filter((post) => {
		if (!post.id || !post.previewImage.startsWith('/images/') || post.previewImage.startsWith('//')) return false;
		try {
			const url = new URL(post.permalink);
			return url.protocol === 'https:'
				&& ['instagram.com', 'www.instagram.com'].includes(url.hostname)
				&& /^\/(p|reel)\/[\w-]+\/?$/.test(url.pathname);
		} catch {
			return false;
		}
	}).slice(0, 3);
}

export const SOCIAL_LINKS: SocialLink[] = (siteChrome.socialLinks as SocialLink[]) ?? [];

export function validSocialLinks(links: SocialLink[] = SOCIAL_LINKS): SocialLink[] {
	return links.filter((link) => {
		if (!link.enabled) return false;
		try {
			const url = new URL(link.url);
			return url.protocol === 'https:' && Boolean(url.hostname);
		} catch {
			return false;
		}
	});
}
