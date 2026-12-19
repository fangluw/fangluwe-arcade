import type { Handle, HandleFetch } from '@sveltejs/kit';
import { apiBase, callApi, wakeApi } from '$lib/server/api';
import { SESSION_COOKIE, clearSessionCookie } from '$lib/server/session';

export const handleFetch: HandleFetch = async ({ event, request, fetch }) => {
	const sid = event.cookies.get(SESSION_COOKIE);
	if (sid && request.url.startsWith(apiBase() + '/')) {
		request.headers.set('cookie', `${SESSION_COOKIE}=${sid}`);
	}
	return fetch(request);
};

const RELAY_ROUTES = new Set(['/games/battleship/[id]/shots', '/games/battleship/[id]/state', '/ticket']);

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.user = null;
	const sid = event.cookies.get(SESSION_COOKIE);

	if (!sid) wakeApi();

	if (sid && !RELAY_ROUTES.has(event.route.id ?? '')) {
		const res = await callApi(event.fetch, '/api/auth/me');
		if (res.ok) event.locals.user = res.data as App.Locals['user'];
		else if (res.status === 401) clearSessionCookie(event.cookies);
	}

	return resolve(event);
};
