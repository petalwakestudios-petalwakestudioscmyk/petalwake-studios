// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";

import cloudflare from "@astrojs/cloudflare";

const excludedSitemapPaths = new Set([
	"/contact/",
	"/ja/contact/",
	"/gospel/",
	"/ja/gospel/",
	"/featured-work/ishi/read/",
]);

// https://astro.build/config
export default defineConfig({
	site: "https://petalwakestudios.com",
	trailingSlash: "always",
	integrations: [
		mdx(),
		sitemap({
			filter: (page) => !excludedSitemapPaths.has(new URL(page).pathname),
		}),
	],
	adapter: cloudflare({
		platformProxy: {
			enabled: true,
		},
	}),
});
