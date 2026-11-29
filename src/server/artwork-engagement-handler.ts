import {
	isValidArtworkId,
	isValidEngagementAction,
	isValidEngagementLocale,
	isValidShareMethod,
	isValidVisitorToken,
	type ArtworkEngagementAction,
	type ArtworkEngagementLocale,
	type ArtworkShareMethod,
} from '../lib/artwork-engagement.ts';

const MAX_REQUEST_BYTES = 1_024;
const PRODUCTION_HOSTNAMES = new Set(['petalwakestudios.com', 'www.petalwakestudios.com']);
const ALLOWED_APPRECIATE_KEYS = new Set(['action', 'artworkId', 'locale', 'visitorToken']);
const ALLOWED_SHARE_KEYS = new Set(['action', 'artworkId', 'locale', 'method']);

export interface ArtworkEngagementEnvironment {
	ARTWORK_ENGAGEMENT_DB?: D1Database;
	ARTWORK_ENGAGEMENT_RATE_LIMITER?: Pick<RateLimit, 'limit'>;
	ARTWORK_ENGAGEMENT_SALT?: string;
	ENVIRONMENT?: string;
	ALLOWED_ORIGINS?: string;
}

export type EngagementResponseCode =
	| 'ok'
	| 'method_not_allowed'
	| 'invalid_content_type'
	| 'invalid_content_length'
	| 'request_too_large'
	| 'origin_mismatch'
	| 'rate_limit_unavailable'
	| 'rate_limited'
	| 'malformed_request'
	| 'invalid_fields'
	| 'engagement_unavailable'
	| 'database_unavailable';

function jsonResponse(
	status: number,
	payload: { ok: boolean; code: EngagementResponseCode; action?: ArtworkEngagementAction; artworkId?: string },
	extraHeaders?: Record<string, string>,
) {
	return new Response(JSON.stringify(payload), {
		status,
		headers: {
			'Content-Type': 'application/json; charset=utf-8',
			'Cache-Control': 'no-store',
			'X-Content-Type-Options': 'nosniff',
			'X-Frame-Options': 'DENY',
			'Referrer-Policy': 'no-referrer',
			'Cross-Origin-Resource-Policy': 'same-origin',
			'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
			...extraHeaders,
		},
	});
}

export function methodNotAllowedResponse() {
	return jsonResponse(
		405,
		{ ok: false, code: 'method_not_allowed' },
		{ Allow: 'POST' },
	);
}

function isJsonContentType(contentType: string | null): boolean {
	if (!contentType) return false;
	const mediaType = contentType.split(';', 1)[0].trim().toLowerCase();
	return mediaType === 'application/json';
}

async function readBoundedBody(request: Request): Promise<{ text: string; tooLarge: boolean }> {
	const reader = request.body?.getReader();
	if (!reader) return { text: '', tooLarge: false };

	const chunks: Uint8Array[] = [];
	let size = 0;
	try {
		while (true) {
			const { done, value } = await reader.read();
			if (done) break;
			size += value.byteLength;
			if (size > MAX_REQUEST_BYTES) {
				await reader.cancel();
				return { text: '', tooLarge: true };
			}
			chunks.push(value);
		}
	} finally {
		reader.releaseLock();
	}

	const bytes = new Uint8Array(size);
	let offset = 0;
	for (const chunk of chunks) {
		bytes.set(chunk, offset);
		offset += chunk.byteLength;
	}
	return { text: new TextDecoder().decode(bytes), tooLarge: false };
}

function getAllowedHostnames(env: ArtworkEngagementEnvironment): Set<string> {
	if (env.ENVIRONMENT === 'production') return PRODUCTION_HOSTNAMES;
	return new Set([...PRODUCTION_HOSTNAMES, 'localhost', '127.0.0.1', '::1']);
}

function isValidSameOrigin(request: Request, env: ArtworkEngagementEnvironment): boolean {
	let requestUrl: URL;
	try {
		requestUrl = new URL(request.url);
	} catch {
		return false;
	}

	const allowedHostnames = getAllowedHostnames(env);
	if (!allowedHostnames.has(requestUrl.hostname.toLowerCase())) {
		return false;
	}

	const secFetchSite = request.headers.get('sec-fetch-site')?.trim().toLowerCase();
	if (secFetchSite === 'cross-site') {
		return false;
	}

	const originHeader = request.headers.get('origin')?.trim();
	if (originHeader) {
		try {
			const parsedOrigin = new URL(originHeader);
			if (parsedOrigin.origin !== requestUrl.origin) {
				return false;
			}
		} catch {
			return false;
		}
	}

	return true;
}

export async function hashVisitorToken(visitorToken: string, salt: string): Promise<string> {
	const encoder = new TextEncoder();
	const cryptoKey = await crypto.subtle.importKey(
		'raw',
		encoder.encode(salt),
		{ name: 'HMAC', hash: 'SHA-256' },
		false,
		['sign'],
	);
	const signature = await crypto.subtle.sign('HMAC', cryptoKey, encoder.encode(visitorToken));
	return [...new Uint8Array(signature)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function validatePayload(parsed: unknown):
	| {
			action: 'appreciate' | 'unappreciate';
			artworkId: string;
			locale: ArtworkEngagementLocale;
			visitorToken: string;
	  }
	| {
			action: 'share_initiated';
			artworkId: string;
			locale: ArtworkEngagementLocale;
			method: ArtworkShareMethod;
	  }
	| null {
	if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
	const record = parsed as Record<string, unknown>;
	const keys = Object.keys(record);
	if (!isValidEngagementAction(record.action)) return null;
	if (!isValidArtworkId(record.artworkId)) return null;
	if (!isValidEngagementLocale(record.locale)) return null;

	if (record.action === 'share_initiated') {
		if (keys.length !== ALLOWED_SHARE_KEYS.size || !keys.every((k) => ALLOWED_SHARE_KEYS.has(k))) {
			return null;
		}
		if (!isValidShareMethod(record.method)) return null;
		return {
			action: 'share_initiated',
			artworkId: record.artworkId,
			locale: record.locale,
			method: record.method,
		};
	}

	if (keys.length !== ALLOWED_APPRECIATE_KEYS.size || !keys.every((k) => ALLOWED_APPRECIATE_KEYS.has(k))) {
		return null;
	}
	if (!isValidVisitorToken(record.visitorToken)) return null;
	return {
		action: record.action,
		artworkId: record.artworkId,
		locale: record.locale,
		visitorToken: record.visitorToken.toLowerCase(),
	};
}

export async function handleArtworkEngagementPost(
	request: Request,
	env: ArtworkEngagementEnvironment,
): Promise<Response> {
	if (request.method.toUpperCase() !== 'POST') {
		return methodNotAllowedResponse();
	}

	if (!isJsonContentType(request.headers.get('content-type'))) {
		return jsonResponse(415, { ok: false, code: 'invalid_content_type' });
	}

	const contentLength = request.headers.get('content-length');
	if (contentLength !== null) {
		if (!/^\d+$/.test(contentLength)) {
			return jsonResponse(400, { ok: false, code: 'invalid_content_length' });
		}
		if (Number(contentLength) > MAX_REQUEST_BYTES) {
			return jsonResponse(413, { ok: false, code: 'request_too_large' });
		}
	}

	if (!isValidSameOrigin(request, env)) {
		return jsonResponse(403, { ok: false, code: 'origin_mismatch' });
	}

	const clientIp = request.headers.get('cf-connecting-ip')?.trim();
	if (!clientIp || clientIp.length > 64 || !env.ARTWORK_ENGAGEMENT_RATE_LIMITER) {
		return jsonResponse(503, { ok: false, code: 'rate_limit_unavailable' });
	}
	try {
		// Transient per-IP rate limiting only; IP is never written to D1.
		const { success } = await env.ARTWORK_ENGAGEMENT_RATE_LIMITER.limit({ key: clientIp });
		if (!success) {
			return jsonResponse(429, { ok: false, code: 'rate_limited' });
		}
	} catch {
		return jsonResponse(503, { ok: false, code: 'rate_limit_unavailable' });
	}

	let rawBody: { text: string; tooLarge: boolean };
	try {
		rawBody = await readBoundedBody(request);
	} catch {
		return jsonResponse(400, { ok: false, code: 'malformed_request' });
	}
	if (rawBody.tooLarge) {
		return jsonResponse(413, { ok: false, code: 'request_too_large' });
	}

	let parsedJson: unknown;
	try {
		parsedJson = JSON.parse(rawBody.text);
	} catch {
		return jsonResponse(400, { ok: false, code: 'malformed_request' });
	}

	const payload = validatePayload(parsedJson);
	if (!payload) {
		return jsonResponse(400, { ok: false, code: 'invalid_fields' });
	}

	if (!env.ARTWORK_ENGAGEMENT_DB) {
		return jsonResponse(503, { ok: false, code: 'engagement_unavailable' });
	}

	const nowIso = new Date().toISOString();

	if (payload.action === 'share_initiated') {
		try {
			const eventId = crypto.randomUUID();
			await env.ARTWORK_ENGAGEMENT_DB.prepare(
				'INSERT INTO artwork_share_events (id, artwork_id, locale, method, created_at) VALUES (?1, ?2, ?3, ?4, ?5)',
			)
				.bind(eventId, payload.artworkId, payload.locale, payload.method, nowIso)
				.run();
		} catch {
			return jsonResponse(503, { ok: false, code: 'database_unavailable' });
		}
		return jsonResponse(200, {
			ok: true,
			code: 'ok',
			action: payload.action,
			artworkId: payload.artworkId,
		});
	}

	const salt = env.ARTWORK_ENGAGEMENT_SALT?.trim();
	if (!salt) {
		return jsonResponse(503, { ok: false, code: 'engagement_unavailable' });
	}

	let visitorHash: string;
	try {
		visitorHash = await hashVisitorToken(payload.visitorToken, salt);
	} catch {
		return jsonResponse(503, { ok: false, code: 'engagement_unavailable' });
	}

	try {
		if (payload.action === 'appreciate') {
			await env.ARTWORK_ENGAGEMENT_DB.prepare(
				`INSERT INTO artwork_appreciations (artwork_id, visitor_hash, locale_at_action, active, created_at, updated_at)
				 VALUES (?1, ?2, ?3, 1, ?4, ?4)
				 ON CONFLICT(artwork_id, visitor_hash) DO UPDATE SET
				   active = 1,
				   locale_at_action = excluded.locale_at_action,
				   updated_at = excluded.updated_at`,
			)
				.bind(payload.artworkId, visitorHash, payload.locale, nowIso)
				.run();
		} else {
			await env.ARTWORK_ENGAGEMENT_DB.prepare(
				`UPDATE artwork_appreciations
				 SET active = 0, locale_at_action = ?3, updated_at = ?4
				 WHERE artwork_id = ?1 AND visitor_hash = ?2`,
			)
				.bind(payload.artworkId, visitorHash, payload.locale, nowIso)
				.run();
		}
	} catch {
		return jsonResponse(503, { ok: false, code: 'database_unavailable' });
	}

	return jsonResponse(200, {
		ok: true,
		code: 'ok',
		action: payload.action,
		artworkId: payload.artworkId,
	});
}
