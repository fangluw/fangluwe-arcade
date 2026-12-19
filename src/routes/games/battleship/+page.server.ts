import { fail, redirect } from '@sveltejs/kit';
import { apiError, callApi } from '$lib/server/api';
import type { BattleLobby, BattleView } from '$lib/battleship/types';
import type { Actions, PageServerLoad } from './$types';

type Lobby = ({ ok: true } & BattleLobby) | { ok: false; message: string };

export const load: PageServerLoad = ({ fetch }) => {
	return { lobby: loadLobby(fetch) };
};

async function loadLobby(fetch: typeof globalThis.fetch): Promise<Lobby> {
	const res = await callApi(fetch, '/api/games');
	if (!res.ok) {
		return { ok: false, message: apiError(res, "The game list didn't load.") };
	}
	const data = res.data as BattleLobby;
	return { ok: true, waiting: data.waiting, mine: data.mine, finished: data.finished };
}

export const actions = {
	create: async function ({ fetch, locals }) {
		if (!locals.user) return fail(401, { message: 'Log in to start a game.' });

		const res = await callApi(fetch, '/api/games', { method: 'POST', body: { opponent: 'human' } });
		if (!res.ok) return fail(res.status, { message: apiError(res, "The game wasn't created. Try again.") });

		redirect(303, `/games/battleship/${(res.data as BattleView).id}`);
	},

	join: async function ({ request, fetch, locals }) {
		if (!locals.user) return fail(401, { message: 'Log in to join a game.' });

		const id = String((await request.formData()).get('gameId') ?? '');
		const res = await callApi(fetch, `/api/games/${encodeURIComponent(id)}/players`, { method: 'POST' });
		if (!res.ok) return fail(res.status, { message: apiError(res, "You couldn't join that game. Try again.") });

		redirect(303, `/games/battleship/${id}`);
	}
} satisfies Actions;
