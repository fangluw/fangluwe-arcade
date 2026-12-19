import { error } from '@sveltejs/kit';
import type { GameView } from '@fangluw/arcade-core/liars-dice';
import { apiError, callApi, socketUrl } from '$lib/server/api';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, fetch }) => {
	const res = await callApi(fetch, `/api/liars-dice/games/${encodeURIComponent(params.id)}`);
	if (!res.ok) error(res.status, apiError(res, "This room didn't load."));
	return { game: res.data as GameView, socketUrl: socketUrl() };
};
