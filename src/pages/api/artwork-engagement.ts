import type { APIRoute } from 'astro';
import {
	handleArtworkEngagementPost,
	methodNotAllowedResponse,
} from '../../server/artwork-engagement-handler.ts';

export const prerender = false;

export function createArtworkEngagementPost(): APIRoute {
	return async ({ request, locals }) => {
		const runtimeEnv = locals.runtime?.env;
		return handleArtworkEngagementPost(request, runtimeEnv ?? {});
	};
}

export const POST = createArtworkEngagementPost();

export const ALL: APIRoute = async () => methodNotAllowedResponse();
