import rawSettings from './site-settings.json';

export interface SiteSettings {
	showInstagramSpotlight: boolean;
	showRelatedStories: boolean;
	showStoryShareBar: boolean;
	showNewsletter: boolean;
	showHomeArtworkStrip: boolean;
}

export const SITE_SETTINGS: SiteSettings = {
	showInstagramSpotlight: rawSettings.showInstagramSpotlight ?? false,
	showRelatedStories: rawSettings.showRelatedStories ?? true,
	showStoryShareBar: rawSettings.showStoryShareBar ?? true,
	showNewsletter: rawSettings.showNewsletter ?? true,
	showHomeArtworkStrip: rawSettings.showHomeArtworkStrip ?? true,
};
