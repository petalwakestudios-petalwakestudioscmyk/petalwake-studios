# Petalwake Studios feature setup

This guide covers the contact form, its Cloudflare services, browser storage, and appearance preferences. Do not deploy until the provider configuration below is complete.

## Letters (`/letters/`, `/ja/letters/`) email routing & LINE integration

The Worker sends email through Resend. Topic values are stable identifiers shared by the English and Japanese Letters forms; translated labels are presentation only.

| Topic (`LETTER_TOPICS`) | Category | Destination |
| --- | --- | --- |
| `work` | `work` | `hello@petalwakestudios.com` |
| `life` | `personal_reflection` | `japan@petalwakestudios.com` |
| `anxiety_loneliness` | `personal_reflection` | `japan@petalwakestudios.com` |
| `expectations` | `personal_reflection` | `japan@petalwakestudios.com` |
| `faith` | `faith_exploration` | `ministry@petalwakestudios.com` |
| `jesus` | `faith_exploration` | `ministry@petalwakestudios.com` |
| `bible` | `faith_exploration` | `ministry@petalwakestudios.com` |
| `prayer` | `prayer` | `ministry@petalwakestudios.com` |
| `business` | `business` | `media@petalwakestudios.com` |
| `other` | `other` | `contact@petalwakestudios.com` |

Legacy topic identifiers (`general`, `ministry`, `japan`, `media`, `collaboration`) remain supported in `src/server/contact-routing.ts` for backward compatibility. The centralized server configuration also defines `info@petalwakestudios.com` for appropriate administrative notifications. Visitors cannot choose a raw email recipient.

- **Reply vs. Anonymous submissions**: When `wantsResponse` is `yes`, a valid `email` is required and set as `reply_to` on the outbound Resend email. When `wantsResponse` is `no`, both `name` and `email` are optional so a visitor may write anonymously without receiving a reply.
- **LINE integration**: The verified LINE URL (`https://line.me/ti/p/T5XCLqFt88`) and unmodified QR code (`/images/contact/petalwake-line-qr.jpg`, 900×900) are configured in `src/consts.ts` and rendered by `src/components/LineContactCTA.astro`. Do not recolor, crop, blur, or overlay effects onto the QR code image.

### Resend setup

1. Add and verify `petalwakestudios.com` in Resend, including the DNS records Resend provides.
2. Confirm that Resend authorizes the sender address `noreply@petalwakestudios.com`.
3. Create a Resend API key with the minimum permissions required to send mail.
4. Configure the key as the encrypted Worker secret `RESEND_API_KEY`.
5. The Worker variable `RESEND_FROM_EMAIL` is set in `wrangler.json` to `noreply@petalwakestudios.com`. Change it there only to another verified sender address.

Delivery, provider logs, and retention are subject to Resend's service and account settings. The site does not set a retention period for Resend.

## Cloudflare Turnstile

1. Create a Turnstile widget for `petalwakestudios.com`.
2. Add both `petalwakestudios.com` and `www.petalwakestudios.com` as allowed widget hostnames if the `www` host is served. Do not add localhost to the production widget.
3. Configure the public site key as the build-time variable `PUBLIC_TURNSTILE_SITE_KEY`. It is intentionally public and is included in the contact page.
4. Configure the corresponding private key as the encrypted Worker secret `TURNSTILE_SECRET_KEY`.
5. The form requests the `contact` action. The Worker verifies the token through Siteverify and requires a successful response with a matching request hostname and action. Production hostnames are restricted in server code to the apex and `www` host.

Tokens are single-use and expire; the Worker fails closed on invalid, expired/reused, unverifiable, or mismatched tokens. Local testing must use a development Turnstile key and set `ENVIRONMENT=development` with suitable development hostnames. Never permit localhost in the production Worker.

## Cloudflare Worker and rate limiting

`wrangler.json` binds a Cloudflare Workers Rate Limiting API namespace as `CONTACT_RATE_LIMITER`, currently configured for 5 requests per 60 seconds per `CF-Connecting-IP` key. The handler requires this binding and trusted client-IP header; if either is unavailable, the endpoint fails closed rather than bypassing the limit. It does not trust `X-Forwarded-For`.

The Cloudflare binding must be provisioned and active for the deployed Worker. Confirm that `namespace_id` (`2026110401`) is unique within the Cloudflare account before using it; change it to an unused numeric namespace ID if needed. The Rate Limiting API is approximate and counters are maintained per Cloudflare location, so this is not a globally strict quota or a global duplicate-submission database. The site does not store message content for limiting.

### Required configuration

| Name | Location | Purpose |
| --- | --- | --- |
| `PUBLIC_TURNSTILE_SITE_KEY` | Build environment | Public Turnstile widget key |
| `TURNSTILE_SECRET_KEY` | Encrypted Worker secret | Server-side Siteverify credential |
| `RESEND_API_KEY` | Encrypted Worker secret | Resend email delivery credential |
| `RESEND_FROM_EMAIL` | Worker variable | Verified sender address; currently in `wrangler.json` |
| `ENVIRONMENT` | Worker variable | Production hostname enforcement; set to `production` in `wrangler.json` |
| `CONTACT_RATE_LIMITER` | Cloudflare Worker binding | Cloudflare-native per-IP request limiting |

Set secrets through the Cloudflare dashboard or Wrangler's interactive secret prompt, for example `npx wrangler secret put TURNSTILE_SECRET_KEY` and `npx wrangler secret put RESEND_API_KEY`. Enter the values at the prompt; do not put secret values in source control, build variables, shell history, or this guide. Re-run the production checks after setting the public build key. Local secrets may be supplied through Wrangler's local secret mechanism; do not commit local secret files.

## Privacy, cookies, and third-party services

- The contact Worker validates and temporarily processes submitted fields in memory before forwarding the email. It does not write contact messages to a site database. Error logs do not include message bodies.
- Cloudflare provides the connecting IP used for Turnstile verification and the per-IP rate-limit key. Cloudflare may process operational/security data as part of hosting.
- Resend handles the outbound email and may retain it subject to its service and account settings. No retention period or deletion guarantee is claimed by the site.
- The site does not set first-party cookies and does not use `sessionStorage`.
- The site uses `localStorage` keys `petalwake-language`, `petalwake-appearance`, and `petalwake-artwork-engagement` (random browser token + remembered appreciated artwork IDs).
- Turnstile loads on the contact page and may process browser/device information or storage under Cloudflare's own practices.
- The film player is click-to-load and uses YouTube's `youtube-nocookie.com` embed. YouTube processes information after the embed is activated or an external YouTube link is followed.
- No analytics or advertising tracking is present, so the site does not add a consent banner for optional tracking. Third-party providers remain subject to their own policies.

## Artwork engagement (`/api/artwork-engagement` & Cloudflare D1)

Phase B adds restrained **Appreciate** (`♡ Appreciate` / `♡ 心に留める`) and **Share** (`Share` / `共有する`) utilities on the English and Japanese artwork galleries without public counters, accounts, fingerprinting, or stored IP addresses.

### Required Cloudflare resources

`wrangler.json` includes `ARTWORK_ENGAGEMENT_RATE_LIMITER` (`namespace_id: "2026112301"`, `25` requests per `60` seconds per transient `CF-Connecting-IP`). Before deploying to production, confirm `2026112301` is unused in your Cloudflare account, provision the D1 database, bind it in `wrangler.json`, apply [migrations/0001_artwork_engagement.sql](./migrations/0001_artwork_engagement.sql), and set `ARTWORK_ENGAGEMENT_SALT`:

```sh
# 1. Authenticate if needed
npx wrangler login

# 2. Create the D1 database (note the database_id printed by Wrangler)
npx wrangler d1 create petalwake-artwork-engagement

# 3. Add the printed database_id to wrangler.json under "d1_databases":
# "d1_databases": [
#   {
#     "binding": "ARTWORK_ENGAGEMENT_DB",
#     "database_name": "petalwake-artwork-engagement",
#     "database_id": "<PASTE_REAL_D1_DATABASE_ID>"
#   }
# ]

# 4. Apply the schema migration remotely (and optionally locally for dev testing)
npx wrangler d1 migrations apply petalwake-artwork-engagement --remote

# 5. Provision a high-entropy random salt for HMAC-SHA256 hashing of browser tokens
npx wrangler secret put ARTWORK_ENGAGEMENT_SALT
```

Generate a random 32+ byte secret locally (for example with `openssl rand -hex 32`) when prompted by `npx wrangler secret put ARTWORK_ENGAGEMENT_SALT`. Never commit secrets or placeholder `database_id` values to source control. If the D1 database, salt secret, or rate limiter is unavailable, the gallery degrades gracefully and artwork viewing, lightbox navigation, sharing, and Letters remain fully functional.

### Private operator reporting queries

Use `npx wrangler d1 execute` to inspect aggregate totals privately:

```sh
# Active appreciations by artwork (all time)
npx wrangler d1 execute petalwake-artwork-engagement --remote --command "SELECT artwork_id, COUNT(*) AS active_appreciations FROM artwork_appreciations WHERE active = 1 GROUP BY artwork_id ORDER BY active_appreciations DESC, artwork_id;"

# Active appreciations by artwork (last 7 days / last 30 days)
npx wrangler d1 execute petalwake-artwork-engagement --remote --command "SELECT artwork_id, COUNT(*) AS active_7d FROM artwork_appreciations WHERE active = 1 AND updated_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-7 days') GROUP BY artwork_id ORDER BY active_7d DESC;"
npx wrangler d1 execute petalwake-artwork-engagement --remote --command "SELECT artwork_id, COUNT(*) AS active_30d FROM artwork_appreciations WHERE active = 1 AND updated_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days') GROUP BY artwork_id ORDER BY active_30d DESC;"

# Active appreciations by artwork + locale_at_action (all time / 7d / 30d)
npx wrangler d1 execute petalwake-artwork-engagement --remote --command "SELECT artwork_id, locale_at_action, COUNT(*) AS active_count FROM artwork_appreciations WHERE active = 1 GROUP BY artwork_id, locale_at_action ORDER BY artwork_id, locale_at_action;"
npx wrangler d1 execute petalwake-artwork-engagement --remote --command "SELECT artwork_id, locale_at_action, COUNT(*) AS active_7d FROM artwork_appreciations WHERE active = 1 AND updated_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-7 days') GROUP BY artwork_id, locale_at_action ORDER BY artwork_id, locale_at_action;"
npx wrangler d1 execute petalwake-artwork-engagement --remote --command "SELECT artwork_id, locale_at_action, COUNT(*) AS active_30d FROM artwork_appreciations WHERE active = 1 AND updated_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days') GROUP BY artwork_id, locale_at_action ORDER BY artwork_id, locale_at_action;"

# Share initiations by artwork (all time / 7d / 30d)
npx wrangler d1 execute petalwake-artwork-engagement --remote --command "SELECT artwork_id, COUNT(*) AS shares_all_time FROM artwork_share_events GROUP BY artwork_id ORDER BY shares_all_time DESC, artwork_id;"
npx wrangler d1 execute petalwake-artwork-engagement --remote --command "SELECT artwork_id, COUNT(*) AS shares_7d FROM artwork_share_events WHERE created_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-7 days') GROUP BY artwork_id ORDER BY shares_7d DESC;"
npx wrangler d1 execute petalwake-artwork-engagement --remote --command "SELECT artwork_id, COUNT(*) AS shares_30d FROM artwork_share_events WHERE created_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days') GROUP BY artwork_id ORDER BY shares_30d DESC;"

# Share initiations by artwork + locale
npx wrangler d1 execute petalwake-artwork-engagement --remote --command "SELECT artwork_id, locale, COUNT(*) AS share_count FROM artwork_share_events GROUP BY artwork_id, locale ORDER BY artwork_id, locale;"

# Share method breakdown: native_share vs copy_link (all time / 7d / 30d)
npx wrangler d1 execute petalwake-artwork-engagement --remote --command "SELECT method, COUNT(*) AS total FROM artwork_share_events GROUP BY method ORDER BY total DESC;"
npx wrangler d1 execute petalwake-artwork-engagement --remote --command "SELECT method, COUNT(*) AS last_7d FROM artwork_share_events WHERE created_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-7 days') GROUP BY method ORDER BY last_7d DESC;"
npx wrangler d1 execute petalwake-artwork-engagement --remote --command "SELECT method, COUNT(*) AS last_30d FROM artwork_share_events WHERE created_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-30 days') GROUP BY method ORDER BY last_30d DESC;"
```

## Appearance and localization

The navigation includes an accessible System / Light / Dark selector in English and Japanese, including mobile navigation. System is the default and follows `prefers-color-scheme`; explicit Light or Dark choices are saved in `petalwake-appearance`. A small inline head script reads the preference and applies the theme before page rendering to avoid a flash of the wrong theme. The Turnstile widget is rendered with the active light/dark theme.

## Testing

Run:

```sh
npm test
npm run check:production
```

The Node test suite exercises routing, stable English/Japanese topic identifiers, malformed and oversized requests, required fields, rate limiting, Turnstile success/failure/hostname/action checks, Resend request routing, and artwork engagement validation/idempotency/UI/responsive checks. `check:production` builds the site, type-checks it, runs Wrangler's deployment dry run, and checks generated SEO output.

These are automated unit/build checks, not live provider tests. A successful test does not verify Resend domain authorization, Cloudflare secrets/bindings, real Turnstile widget behavior, delivery to each inbox, or visual theme behavior in every browser. Before release, manually verify both contact routes in a browser with test credentials, retry after CAPTCHA failure, the desktop/mobile appearance selector, and representative page surfaces in system/light/dark modes. Do not deploy as part of these checks.
