import { fail, redirect } from '@sveltejs/kit';
import type { GameView } from '@fangluw/arcade-core/liars-dice';
import { apiError, callApi } from '$lib/server/api';
import type { Actions, PageServerLoad } from './$types';

type Room = {
	id: string;
	status: 'waiting' | 'playing' | 'finished';
	host: string;
	players: string[];
	joined: boolean;
};

type Lobby = { ok: true; open: Room[]; mine: Room[] } | { ok: false; message: string };

const ROOM_CODE = /^[a-f0-9]{24}$/;

export const load: PageServerLoad = ({ fetch }) => {
	return { lobby: loadLobby(fetch) };
};

async function loadLobby(fetch: typeof globalThis.fetch): Promise<Lobby> {
	const res = await callApi(fetch, '/api/liars-dice/games');
	if (!res.ok) return { ok: false, message: apiError(res, "The list of rooms didn't load.") };
	const data = res.data as { open: Room[]; mine: Room[] };
	return { ok: true, open: data.open, mine: data.mine };
}

export const actions = {
	create: async ({ fetch, locals }) => {
		if (!locals.user) return fail(401, { message: 'Log in to start a room.' });

		const res = await callApi(fetch, '/api/liars-dice/games', { method: 'POST' });
		if (!res.ok) return fail(res.status, { message: apiError(res, "The room wasn't created. Try again.") });

		redirect(303, `/games/liars-dice/${(res.data as GameView).id}`);
	},

	join: async ({ request }) => {
		const entered = String((await request.formData()).get('code') ?? '').trim();
		const code = (entered.split('/').filter(Boolean).pop() ?? '').toLowerCase();
		if (!ROOM_CODE.test(code)) {
			return fail(400, { code: entered, message: 'Room codes are 24 letters and numbers. Check the code and try again.' });
		}
		redirect(303, `/games/liars-dice/${code}`);
	}
} satisfies Actions;
