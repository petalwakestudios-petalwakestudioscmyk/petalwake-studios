// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";

import cloudflare from "@astrojs/cloudflare";

/**
 * Normalizes percent-encoded special characters (such as `~` encoded as `%7E` in macOS iCloud
 * paths like `Mobile Documents/com~apple~CloudDocs/`) in Astro directory URLs so that internal
 * route scanners and page filters match source file URLs during build time.
 * @returns {import("astro").AstroIntegration}
 */
function normalizePathEncoding() {
	return {
		name: "petalwake:normalize-path-encoding",
		hooks: {
			"astro:config:setup": ({ config, updateConfig }) => {
				/** @type {Record<string, URL>} */
				const normalized = {};
				const directoryKeys = /** @type {const} */ ([
					"root",
					"srcDir",
					"publicDir",
					"outDir",
					"cacheDir",
				]);
				for (const key of directoryKeys) {
					const url = config[key];
					if (url instanceof URL && url.href.includes("%7E")) {
						const fixed = new URL(url.href.replace(/%7E/gi, "~"));
						config[key] = fixed;
						normalized[key] = fixed;
					}
				}
				if (Object.keys(normalized).length > 0) {
					updateConfig(normalized);
				}
			},
		},
	};
}

const excludedSitemapPaths = new Set([
	"/404/",
	"/ja/404/",
	"/contact/",
	"/ja/contact/",
	"/gospel/",
	"/ja/gospel/",
	"/featured-work/ishi/read/",
]);

// https://astro.build/config
export default defineConfig({
	output: "static",
	site: "https://petalwakestudios.com",
	trailingSlash: "always",
	integrations: [
		normalizePathEncoding(),
		mdx(),
		sitemap({
			filter: (page) => !excludedSitemapPaths.has(new URL(page).pathname),
		}),
	],
	adapter: cloudflare({
		imageService: "passthrough",
		platformProxy: {
			enabled: true,
		},
	}),
});
