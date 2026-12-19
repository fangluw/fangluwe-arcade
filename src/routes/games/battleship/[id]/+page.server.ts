import { error, fail, redirect } from '@sveltejs/kit';
import { apiError, callApi } from '$lib/server/api';
import type { BattleView } from '$lib/battleship/types';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, fetch }) => {
	const res = await callApi(fetch, `/api/games/${encodeURIComponent(params.id)}`);
	if (!res.ok) error(res.status, apiError(res, "This game didn't load."));
	return { game: res.data as BattleView };
};

export const actions = {
	join: async function ({ params, fetch }) {
		const res = await callApi(fetch, `/api/games/${encodeURIComponent(params.id)}/players`, {
			method: 'POST'
		});
		if (!res.ok) return fail(res.status, { message: apiError(res, "You couldn't join this game.") });
		return { joined: true };
	},

	challengeAi: async function ({ fetch }) {
		const res = await callApi(fetch, '/api/games', { method: 'POST', body: { opponent: 'ai' } });
		if (!res.ok) return fail(res.status, { message: apiError(res, "The game against the computer wasn't created.") });
		redirect(303, `/games/battleship/${(res.data as BattleView).id}`);
	}
} satisfies Actions;
