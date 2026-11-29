import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import {
	ARTWORK_ENGAGEMENT_STORAGE_KEY,
	buildArtworkShareUrl,
	parseStoredEngagementState,
	readLocalEngagementState,
	readOrCreateLocalEngagementState,
} from '../src/lib/artwork-engagement.ts';
import {
	handleArtworkEngagementPost,
	hashVisitorToken,
	methodNotAllowedResponse,
} from '../src/server/artwork-engagement-handler.ts';
import { ALL, createArtworkEngagementPost } from '../src/pages/api/artwork-engagement.ts';

const TEST_UUID_A = '11111111-1111-4111-8111-111111111111';
const TEST_UUID_B = '22222222-2222-4222-8222-222222222222';
const TEST_SALT = 'test-artwork-engagement-salt-value-for-unit-tests';

function createMockD1({ failWrites = false } = {}) {
	const appreciations = new Map();
	const shareEvents = [];

	return {
		appreciations,
		shareEvents,
		prepare(sql) {
			return {
				bind(...args) {
					return {
						async run() {
							if (failWrites) throw new Error('Simulated D1 failure');

							if (sql.includes('INSERT INTO artwork_share_events')) {
								const [id, artworkId, locale, method, createdAt] = args;
								shareEvents.push({ id, artwork_id: artworkId, locale, method, created_at: createdAt });
								return { success: true, meta: { changes: 1 } };
							}

							if (sql.includes('INSERT INTO artwork_appreciations')) {
								const [artworkId, visitorHash, locale, nowIso] = args;
								const key = `${artworkId}::${visitorHash}`;
								const existing = appreciations.get(key);
								if (existing) {
									existing.active = 1;
									existing.locale_at_action = locale;
									existing.updated_at = nowIso;
								} else {
									appreciations.set(key, {
										artwork_id: artworkId,
										visitor_hash: visitorHash,
										locale_at_action: locale,
										active: 1,
										created_at: nowIso,
										updated_at: nowIso,
									});
								}
								return { success: true, meta: { changes: 1 } };
							}

							if (sql.includes('UPDATE artwork_appreciations')) {
								const [artworkId, visitorHash, locale, nowIso] = args;
								const key = `${artworkId}::${visitorHash}`;
								const existing = appreciations.get(key);
								if (existing) {
									existing.active = 0;
									existing.locale_at_action = locale;
									existing.updated_at = nowIso;
									return { success: true, meta: { changes: 1 } };
								}
								return { success: true, meta: { changes: 0 } };
							}

							throw new Error(`Unexpected SQL in mock D1: ${sql}`);
						},
					};
				},
			};
		},
	};
}

function createEnv({ rateLimitSuccess = true, omitRateLimiter = false, omitDb = false, omitSalt = false, failDb = false } = {}) {
	const db = createMockD1({ failWrites: failDb });
	const rateLimitKeys = [];
	const env = {
		ENVIRONMENT: 'production',
		ARTWORK_ENGAGEMENT_SALT: omitSalt ? undefined : TEST_SALT,
		ARTWORK_ENGAGEMENT_DB: omitDb ? undefined : db,
		ARTWORK_ENGAGEMENT_RATE_LIMITER: omitRateLimiter
			? undefined
			: {
					async limit({ key }) {
						rateLimitKeys.push(key);
						return { success: rateLimitSuccess };
					},
			  },
	};
	return { env, db, rateLimitKeys };
}

function createJsonRequest(body, headers = {}, url = 'https://petalwakestudios.com/api/artwork-engagement') {
	const serialized = typeof body === 'string' ? body : JSON.stringify(body);
	return new Request(url, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Origin: 'https://petalwakestudios.com',
			'cf-connecting-ip': '203.0.113.55',
			...headers,
		},
		body: serialized,
	});
}

test('valid appreciate add stores HMAC-hashed visitor identity, rejects raw token storage, and omits aggregate counts', async () => {
	const { env, db, rateLimitKeys } = createEnv();
	const res = await handleArtworkEngagementPost(
		createJsonRequest({
			action: 'appreciate',
			artworkId: 'little-lights-01',
			locale: 'en',
			visitorToken: TEST_UUID_A,
		}),
		env,
	);
	assert.equal(res.status, 200);
	const body = await res.json();
	assert.deepEqual(body, {
		ok: true,
		code: 'ok',
		action: 'appreciate',
		artworkId: 'little-lights-01',
	});

	assert.equal(db.appreciations.size, 1);
	const [record] = [...db.appreciations.values()];
	const expectedHash = await hashVisitorToken(TEST_UUID_A, TEST_SALT);
	assert.equal(record.visitor_hash, expectedHash);
	assert.notEqual(record.visitor_hash, TEST_UUID_A);
	assert.equal(record.active, 1);
	assert.equal(record.locale_at_action, 'en');
	assert.deepEqual(rateLimitKeys, ['203.0.113.55']);
	assert.equal(JSON.stringify(record).includes('203.0.113.55'), false);
});

test('repeated appreciate add across EN and JA is idempotent and tied to visitor + artwork', async () => {
	const { env, db } = createEnv();
	await handleArtworkEngagementPost(
		createJsonRequest({
			action: 'appreciate',
			artworkId: 'eternal-light-07',
			locale: 'en',
			visitorToken: TEST_UUID_A,
		}),
		env,
	);
	const secondRes = await handleArtworkEngagementPost(
		createJsonRequest({
			action: 'appreciate',
			artworkId: 'eternal-light-07',
			locale: 'ja',
			visitorToken: TEST_UUID_A,
		}),
		env,
	);
	assert.equal(secondRes.status, 200);
	assert.equal(db.appreciations.size, 1);
	const [record] = [...db.appreciations.values()];
	assert.equal(record.active, 1);
	assert.equal(record.locale_at_action, 'ja');

	// A second independent visitor creates a second row
	await handleArtworkEngagementPost(
		createJsonRequest({
			action: 'appreciate',
			artworkId: 'eternal-light-07',
			locale: 'ja',
			visitorToken: TEST_UUID_B,
		}),
		env,
	);
	assert.equal(db.appreciations.size, 2);
});

test('unappreciate toggles relationship inactive and repeated unappreciate is idempotent', async () => {
	const { env, db } = createEnv();
	await handleArtworkEngagementPost(
		createJsonRequest({
			action: 'appreciate',
			artworkId: 'eternal-light-10',
			locale: 'en',
			visitorToken: TEST_UUID_A,
		}),
		env,
	);
	const off1 = await handleArtworkEngagementPost(
		createJsonRequest({
			action: 'unappreciate',
			artworkId: 'eternal-light-10',
			locale: 'ja',
			visitorToken: TEST_UUID_A,
		}),
		env,
	);
	assert.equal(off1.status, 200);
	const off2 = await handleArtworkEngagementPost(
		createJsonRequest({
			action: 'unappreciate',
			artworkId: 'eternal-light-10',
			locale: 'ja',
			visitorToken: TEST_UUID_A,
		}),
		env,
	);
	assert.equal(off2.status, 200);
	assert.equal(db.appreciations.size, 1);
	assert.equal([...db.appreciations.values()][0].active, 0);
});

test('share_initiated records native_share and copy_link without PII or visitor hash', async () => {
	const { env, db } = createEnv();
	for (const method of ['native_share', 'copy_link']) {
		const res = await handleArtworkEngagementPost(
			createJsonRequest({
				action: 'share_initiated',
				artworkId: 'little-lights-12',
				locale: 'ja',
				method,
			}),
			env,
		);
		assert.equal(res.status, 200);
	}
	assert.equal(db.shareEvents.length, 2);
	assert.deepEqual(
		db.shareEvents.map((e) => ({ artwork_id: e.artwork_id, locale: e.locale, method: e.method })),
		[
			{ artwork_id: 'little-lights-12', locale: 'ja', method: 'native_share' },
			{ artwork_id: 'little-lights-12', locale: 'ja', method: 'copy_link' },
		],
	);
});

test('validation rejects invalid artwork ID, locale, action, token, extra properties, malformed JSON, content-type, and oversized bodies', async () => {
	const { env } = createEnv();

	// Invalid artwork ID
	assert.equal(
		(await handleArtworkEngagementPost(createJsonRequest({ action: 'appreciate', artworkId: 'unknown-99', locale: 'en', visitorToken: TEST_UUID_A }), env)).status,
		400,
	);
	// Invalid locale
	assert.equal(
		(await handleArtworkEngagementPost(createJsonRequest({ action: 'appreciate', artworkId: 'little-lights-01', locale: 'fr', visitorToken: TEST_UUID_A }), env)).status,
		400,
	);
	// Invalid action
	assert.equal(
		(await handleArtworkEngagementPost(createJsonRequest({ action: 'share_completed', artworkId: 'little-lights-01', locale: 'en', method: 'copy_link' }), env)).status,
		400,
	);
	// Invalid token
	assert.equal(
		(await handleArtworkEngagementPost(createJsonRequest({ action: 'appreciate', artworkId: 'little-lights-01', locale: 'en', visitorToken: 'not-a-uuid' }), env)).status,
		400,
	);
	// Extra unknown field
	assert.equal(
		(await handleArtworkEngagementPost(createJsonRequest({ action: 'appreciate', artworkId: 'little-lights-01', locale: 'en', visitorToken: TEST_UUID_A, ip: '1.2.3.4' }), env)).status,
		400,
	);
	// visitorToken on share_initiated rejected
	assert.equal(
		(await handleArtworkEngagementPost(createJsonRequest({ action: 'share_initiated', artworkId: 'little-lights-01', locale: 'en', method: 'copy_link', visitorToken: TEST_UUID_A }), env)).status,
		400,
	);
	// Malformed JSON
	assert.equal(
		(await handleArtworkEngagementPost(createJsonRequest('{broken json'), env)).status,
		400,
	);
	// Wrong Content-Type
	assert.equal(
		(await handleArtworkEngagementPost(createJsonRequest({ action: 'appreciate', artworkId: 'little-lights-01', locale: 'en', visitorToken: TEST_UUID_A }, { 'Content-Type': 'text/plain' }), env)).status,
		415,
	);
	// Oversized body (> 1024 bytes)
	const oversized = JSON.stringify({ action: 'appreciate', artworkId: 'little-lights-01', locale: 'en', visitorToken: TEST_UUID_A, pad: 'x'.repeat(1200) });
	assert.equal(
		(await handleArtworkEngagementPost(createJsonRequest(oversized), env)).status,
		413,
	);
});

test('enforces POST method, same-origin checks, rate limits, and fails closed cleanly on DB/binding unavailability', async () => {
	const { env } = createEnv();

	// Non-POST rejection
	const getRes = await handleArtworkEngagementPost(
		new Request('https://petalwakestudios.com/api/artwork-engagement', { method: 'GET' }),
		env,
	);
	assert.equal(getRes.status, 405);
	assert.equal(getRes.headers.get('Allow'), 'POST');
	assert.equal(methodNotAllowedResponse().status, 405);
	const allRes = await ALL({ request: new Request('https://petalwakestudios.com/api/artwork-engagement', { method: 'GET' }) });
	assert.equal(allRes.status, 405);

	// Cross-origin rejection
	const badOrigin = await handleArtworkEngagementPost(
		createJsonRequest(
			{ action: 'appreciate', artworkId: 'little-lights-01', locale: 'en', visitorToken: TEST_UUID_A },
			{ Origin: 'https://evil.example' },
		),
		env,
	);
	assert.equal(badOrigin.status, 403);
	const badFetchSite = await handleArtworkEngagementPost(
		createJsonRequest(
			{ action: 'appreciate', artworkId: 'little-lights-01', locale: 'en', visitorToken: TEST_UUID_A },
			{ 'Sec-Fetch-Site': 'cross-site' },
		),
		env,
	);
	assert.equal(badFetchSite.status, 403);

	// Rate-limited
	const limitedEnv = createEnv({ rateLimitSuccess: false }).env;
	const limitedRes = await handleArtworkEngagementPost(
		createJsonRequest({ action: 'appreciate', artworkId: 'little-lights-01', locale: 'en', visitorToken: TEST_UUID_A }),
		limitedEnv,
	);
	assert.equal(limitedRes.status, 429);

	// DB unavailable & missing bindings / salt
	for (const opts of [{ omitRateLimiter: true }, { omitDb: true }, { omitSalt: true }, { failDb: true }]) {
		const broken = createEnv(opts).env;
		const res = await handleArtworkEngagementPost(
			createJsonRequest({ action: 'appreciate', artworkId: 'little-lights-01', locale: 'en', visitorToken: TEST_UUID_A }),
			broken,
		);
		assert.equal(res.status, 503);
		const json = await res.json();
		assert.equal(json.ok, false);
		assert.equal('count' in json, false);
	}

	// Astro API factory forwards runtime env cleanly
	const postHandler = createArtworkEngagementPost();
	const routeRes = await postHandler({
		request: createJsonRequest({ action: 'share_initiated', artworkId: 'little-lights-01', locale: 'en', method: 'copy_link' }),
		locals: { runtime: { env } },
	});
	assert.equal(routeRes.status, 200);
});

test('localStorage helpers sanitize corrupted payloads, handle unavailable storage, and build localized fragment URLs', () => {
	assert.equal(buildArtworkShareUrl('https://petalwakestudios.com', 'en', 'eternal-light-10'), 'https://petalwakestudios.com/artwork/#eternal-light-10');
	assert.equal(buildArtworkShareUrl('https://petalwakestudios.com', 'ja', 'eternal-light-10'), 'https://petalwakestudios.com/ja/artwork/#eternal-light-10');

	assert.equal(parseStoredEngagementState('{corrupted'), null);
	assert.equal(parseStoredEngagementState(JSON.stringify({ visitorToken: 'bad', appreciatedIds: [] })), null);
	assert.deepEqual(
		parseStoredEngagementState(JSON.stringify({ visitorToken: TEST_UUID_A, appreciatedIds: ['little-lights-01', 'invalid-id', 'little-lights-01'] })),
		{ visitorToken: TEST_UUID_A, appreciatedIds: ['little-lights-01'] },
	);

	// Unavailable storage fails gracefully
	const noStorage = readOrCreateLocalEngagementState(null);
	assert.equal(noStorage.storageAvailable, false);
	assert.deepEqual(noStorage.state.appreciatedIds, []);

	// Throwing storage fails gracefully
	const throwingStorage = {
		getItem() { throw new Error('blocked'); },
		setItem() { throw new Error('blocked'); },
	};
	const blocked = readOrCreateLocalEngagementState(throwingStorage);
	assert.equal(blocked.storageAvailable, false);

	// Corrupted storage resets cleanly to a fresh UUID
	const store = new Map([[ARTWORK_ENGAGEMENT_STORAGE_KEY, '{corrupt']]);
	const mockStorage = {
		getItem: (k) => store.get(k) ?? null,
		setItem: (k, v) => store.set(k, v),
	};
	const recovered = readOrCreateLocalEngagementState(mockStorage);
	assert.equal(recovered.storageAvailable, true);
	assert.match(recovered.state.visitorToken, /^[0-9a-f-]{36}$/);
	assert.deepEqual(recovered.state.appreciatedIds, []);

	// Passive read on empty storage must not persist a UUID before visitor interaction
	let writes = 0;
	const passiveMock = {
		getItem: () => null,
		setItem: () => {
			writes += 1;
		},
	};
	const passive = readLocalEngagementState(passiveMock);
	assert.equal(passive.storageAvailable, true);
	assert.equal(writes, 0);
	assert.match(passive.state.visitorToken, /^[0-9a-f-]{36}$/);
	assert.deepEqual(passive.state.appreciatedIds, []);
});

test('wrangler config, SQL migration, and EN/JA privacy disclosures match Phase B architecture', async () => {
	const [wranglerRaw, migrationSql, privacyEn, privacyJa] = await Promise.all([
		readFile(new URL('../wrangler.json', import.meta.url), 'utf8'),
		readFile(new URL('../migrations/0001_artwork_engagement.sql', import.meta.url), 'utf8'),
		readFile(new URL('../src/pages/privacy.astro', import.meta.url), 'utf8'),
		readFile(new URL('../src/pages/ja/privacy.astro', import.meta.url), 'utf8'),
	]);

	const wrangler = JSON.parse(wranglerRaw);
	const engagementLimit = wrangler.ratelimits?.find((r) => r.name === 'ARTWORK_ENGAGEMENT_RATE_LIMITER');
	assert.ok(engagementLimit, 'wrangler.json must configure ARTWORK_ENGAGEMENT_RATE_LIMITER');
	assert.equal(engagementLimit.simple?.period, 60);
	assert.ok(engagementLimit.simple?.limit >= 20 && engagementLimit.simple?.limit <= 30);
	const engagementDb = wrangler.d1_databases?.find((d) => d.binding === 'ARTWORK_ENGAGEMENT_DB');
	assert.ok(engagementDb, 'wrangler.json must configure ARTWORK_ENGAGEMENT_DB');
	assert.equal(engagementDb.database_name, 'petalwake-artwork-engagement');
	assert.match(engagementDb.database_id, /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);

	assert.match(migrationSql, /CREATE TABLE IF NOT EXISTS artwork_appreciations/);
	assert.match(migrationSql, /UNIQUE\s*\(\s*artwork_id\s*,\s*visitor_hash\s*\)/);
	assert.match(migrationSql, /CREATE TABLE IF NOT EXISTS artwork_share_events/);

	for (const doc of [privacyEn, privacyJa]) {
		assert.match(doc, /petalwake-artwork-engagement/);
		assert.match(doc, /Cloudflare D1/);
		assert.match(doc, /share_initiated/);
	}
	assert.match(privacyEn, /do not store|exclude .* IP addresses/i);
	assert.match(privacyJa, /IPアドレスを含めない/);
});
