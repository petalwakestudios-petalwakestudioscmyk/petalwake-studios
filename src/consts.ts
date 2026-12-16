import siteChrome from './data/cms/site-chrome.json' with { type: 'json' };

export const SITE_TITLE = siteChrome.siteTitle || "Petalwake Studios";
export const TURNSTILE_SITE_KEY = import.meta.env?.PUBLIC_TURNSTILE_SITE_KEY ?? "";
export const SITE_DESCRIPTION =
	siteChrome.siteDescription?.en ||
	"Petalwake Studios is an independent, Christian-founded studio creating original manga, short films, stories, and art in English and Japanese.";
export const ABOUT_DESCRIPTION =
	"About Petalwake Studios—an independent, Christian-founded studio creating original film, manga, stories, and art in English and Japanese.";
export const MANGA_DESCRIPTION =
	"Read ISHI: Prologue 01, Silence—an original bilingual sci-fi manga in development from Petalwake Studios, with future volumes planned for pixiv.";
export const WORK_DESCRIPTION =
	"Explore films and visual stories by Petalwake Studios, including The Last Winter, an animated short about memory, responsibility, and forgiveness.";
export const DISCOVER_HOPE_DESCRIPTION =
	"Discover the Christian hope behind Petalwake Studios: why your life has value, and how Jesus Christ offers forgiveness, renewal, and peace with God.";
export const GOSPEL_DESCRIPTION = DISCOVER_HOPE_DESCRIPTION;
export const LETTERS_DESCRIPTION =
	"Write a private letter to Petalwake Studios or message us on LINE about our stories, life, faith, prayer, or creative inquiries.";
export const CONTACT_DESCRIPTION = LETTERS_DESCRIPTION;
export const FOR_TONIGHT_DESCRIPTION =
	"Late-night reflections, Scripture, and prayer from Petalwake Studios for heavy, lonely, or sleepless hours. Take a moment to rest.";
export const FOR_TONIGHT_ALONE_DESCRIPTION =
	"A reflection, Scripture, and prayer for nights when you feel alone—plus ways to discover hope or write privately to Petalwake Studios.";
export const CREATIVE_PROCESS_DESCRIPTION =
	"How Petalwake Studios makes its work—using modern creative tools, including AI, while growing toward collaboration with independent artists.";
export const PRIVACY_DESCRIPTION =
	"Read Petalwake Studios' privacy policy on private letters, collaboration inquiries, outbound reading links, analytics, and third-party embeds.";
export const COLLABORATE_DESCRIPTION =
	"Create with Petalwake Studios: share your art, manga, Japanese–English localization, writing, film, or audio for voluntary creative collaboration.";
export const PORTFOLIO_DESCRIPTION =
	"Creative technology portfolio of Parker Chambliss: AI-assisted filmmaking, generative media, emerging creative workflows, and Petalwake Studios work.";

export const YOUTUBE_CHANNEL = siteChrome.contact?.youtubeChannel || "https://www.youtube.com/@PetalwakeStudios";
export const LINE_URL = siteChrome.contact?.lineUrl || "https://line.me/ti/p/T5XCLqFt88";
export const LINE_QR_PATH = siteChrome.contact?.lineQrPath || "/images/contact/petalwake-line-qr.jpg";
