import { redirect } from '@sveltejs/kit';
import { callApi } from '$lib/server/api';
import { SESSION_COOKIE, clearSessionCookie } from '$lib/server/session';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals }) => {
	if (!locals.user) redirect(303, '/');
	return {};
};

export const actions = {
	default: async function ({ fetch, cookies }) {
		if (cookies.get(SESSION_COOKIE)) {
			await callApi(fetch, '/api/auth/logout', { method: 'POST' });
		}
		clearSessionCookie(cookies);
		redirect(303, '/login?loggedOut');
	}
} satisfies Actions;
